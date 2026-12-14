import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cp, mkdtemp, readFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ROOT } from '../scripts/lib.constants.ts';
import { json } from '../scripts/lib.ts';
import { recoverRelease } from '../scripts/recover-release.ts';
import { prepare } from '../scripts/semantic-release-prepare.ts';

const tag = 'v0.3.0';
const version = tag.slice(1);
const { name: packageName } = await json(path.join(ROOT, 'plugin.json'));
const source = {
  tagObject: 'tag-object',
  commit: 'tagged-commit',
  packageName,
  notes: 'Release notes for the tagged commit.',
};
const claude = `${packageName}-claude-${version}.zip`;
const openai = `${packageName}-openai-${version}.zip`;
const names = [claude, openai, 'checksums.json'];
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');

function fixtureGitHub(expectedTag = tag) {
  let release;
  let nextId = 1;
  const assets = new Map();
  const writes = [];
  const addAsset = (name, bytes, state = 'uploaded') => {
    const id = nextId++;
    assets.set(name, { id, name, bytes, state, size: bytes.length, digest: `sha256:${digest(bytes)}` });
    return id;
  };
  const fixture = {
    assets,
    writes,
    addAsset,
    tagObject: source.tagObject,
    seedDraft(body) {
      release = { id: 1, tag_name: expectedTag, draft: true, body };
    },
    async request(method, endpoint, { data, binary } = {}) {
      const url = new URL(endpoint, 'https://example.invalid');
      if (method !== 'GET') writes.push([method, endpoint]);
      if (method === 'GET' && url.pathname === `/git/ref/tags/${expectedTag}`)
        return { object: { sha: fixture.tagObject } };
      if (method === 'GET' && url.pathname === '/releases') return release ? [{ ...release }] : [];
      if (method === 'POST' && url.pathname === '/releases') {
        assert(!release, 'Only one release may be created');
        assert.equal(data.target_commitish, source.commit);
        assert.equal(data.tag_name, expectedTag);
        assert.equal(data.draft, true);
        release = { id: 1, ...data };
        return { ...release };
      }
      if (method === 'GET' && url.pathname === '/releases/1/assets') {
        return [...assets.values()].map(({ id, name, state, size, digest }) => ({ id, name, state, size, digest }));
      }
      if (method === 'POST' && url.pathname === '/releases/1/assets') {
        assert(release.draft);
        const name = url.searchParams.get('name');
        assert(!assets.has(name), 'GitHub rejects duplicate asset names');
        if (fixture.failUpload === name) {
          fixture.failUpload = undefined;
          addAsset(name, Buffer.alloc(0), 'starter');
          throw new Error('Simulated interrupted upload');
        }
        return { id: addAsset(name, data) };
      }
      const assetMatch = /^\/releases\/assets\/(\d+)$/.exec(url.pathname);
      if (assetMatch) {
        const asset = [...assets.values()].find(({ id }) => id === Number(assetMatch[1]));
        assert(asset);
        if (method === 'GET' && binary) return asset.bytes;
        if (method === 'DELETE') {
          assert(release.draft);
          assets.delete(asset.name);
          return undefined;
        }
      }
      if (method === 'PATCH' && url.pathname === '/releases/1') {
        assert(release.draft);
        assert.equal(data.draft, false);
        release = { ...release, ...data };
        return { ...release };
      }
      assert.fail(`Unexpected GitHub request ${method} ${endpoint}`);
    },
  };
  return fixture;
}

test('release recovery for an existing tag', async (t) => {
  const directory = await mkdtemp(path.join(tmpdir(), 'rss-release-recovery-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  for (const resource of [
    'skills',
    'references',
    'assets',
    'docs',
    'LICENSE',
    'NOTICE.md',
    'package.json',
    'plugin.json',
    'tsconfig.json',
    'tsconfig.doctor.json',
  ]) {
    await cp(path.join(ROOT, resource), path.join(directory, resource), { recursive: true });
  }
  await symlink(path.join(ROOT, 'node_modules'), path.join(directory, 'node_modules'), 'junction');
  await prepare({}, { cwd: directory, nextRelease: { version, notes: source.notes }, logger: { log() {} } });
  const expected = new Map();
  for (const name of names) {
    expected.set(name, await readFile(path.join(directory, 'artifacts', name)));
  }
  const buildAssets = async (input) => {
    assert.deepEqual(input, { version, commit: source.commit, notes: source.notes, names });
    return expected;
  };

  function assertChecksums(github) {
    const inventory = JSON.parse(github.assets.get('checksums.json').bytes);
    assert.deepEqual(
      inventory.map(({ filename }) => filename),
      [claude, openai],
    );
    for (const { filename, sha256, bytes } of inventory) {
      const payload = github.assets.get(filename).bytes;
      assert.equal(payload.length, bytes);
      assert.equal(digest(payload), sha256);
      assert.deepEqual(payload, expected.get(filename));
    }
  }

  await t.test(
    'publishes one release when Semantic Release left only the tag, then does no writes on retry',
    async () => {
      const github = fixtureGitHub();
      const options = { tag, source, request: github.request, buildAssets };
      const first = await recoverRelease(options);
      assert.equal(first.status, 'published');
      assertChecksums(github);
      assert.equal(github.writes.filter((entry) => entry.join(' ') === 'POST /releases').length, 1);
      const writes = github.writes.length;
      const repeat = await recoverRelease({
        ...options,
        buildAssets: () => assert.fail('Published release must not rebuild'),
      });
      assert.equal(repeat.status, 'already-published');
      assert.equal(repeat.release.id, first.release.id);
      assert.equal(github.writes.length, writes);
    },
  );

  await t.test(
    'resumes the same draft after an upload interruption and replaces only the invalid expected copies',
    async () => {
      const github = fixtureGitHub();
      const draftNotes = `\n${source.notes}\n\n`;
      github.seedDraft(draftNotes);
      const validId = github.addAsset(claude, expected.get(claude));
      const corruptId = github.addAsset(openai, Buffer.from('wrong archive'));
      const extraId = github.addAsset('support.txt', Buffer.from('keep this'));
      github.failUpload = 'checksums.json';
      const options = { tag, source: { ...source, notes: 'Fallback notes.' }, request: github.request, buildAssets };

      await assert.rejects(recoverRelease(options), /Simulated interrupted upload/);
      assert(!github.writes.some(([method]) => method === 'PATCH'));
      const goodOpenAiId = github.assets.get(openai).id;
      const result = await recoverRelease(options);
      assert.equal(result.release.id, 1);
      assert.equal(result.release.body, draftNotes);
      assert.equal(github.assets.get(claude).id, validId);
      assert.notEqual(goodOpenAiId, corruptId);
      assert.equal(github.assets.get(openai).id, goodOpenAiId);
      assert.equal(github.assets.get('support.txt').id, extraId);
      assert(!github.writes.some((entry) => entry.join(' ') === 'POST /releases'));
      assert.equal(github.writes.filter(([method]) => method === 'PATCH').length, 1);
      assertChecksums(github);

      github.assets.delete(openai);
      const writes = github.writes.length;
      await assert.rejects(recoverRelease(options), /failed checksum verification/);
      assert.equal(github.writes.length, writes);
    },
  );

  await t.test('refuses recovery when the local tag differs from GitHub', async () => {
    const github = fixtureGitHub();
    github.tagObject = 'different-tag-object';
    await assert.rejects(recoverRelease({ tag, source, request: github.request, buildAssets }), /differs from GitHub/);
    assert.deepEqual(github.writes, []);
  });

  await t.test('refuses malformed and non-stable tags before contacting GitHub', async () => {
    for (const invalidTag of ['toolkit-history-root', 'v0.3.0-rc.1', 'v00.3.0']) {
      await assert.rejects(
        recoverRelease({
          tag: invalidTag,
          source,
          request: () => assert.fail('Invalid tags must not reach the release API'),
          buildAssets,
        }),
        /existing stable toolkit release tag/,
      );
    }
  });

  await t.test('rebuilds an older tagged release using the plugin ID from that tag', async () => {
    const oldTag = 'v0.2.0';
    const oldSource = { ...source, packageName: 'res-sky-shopify' };
    const github = fixtureGitHub(oldTag);
    const files = new Map([
      ['res-sky-shopify-claude-0.2.0.zip', Buffer.from('historical Claude package')],
      ['res-sky-shopify-openai-0.2.0.zip', Buffer.from('historical OpenAI package')],
    ]);
    const inventory = Array.from(files, ([filename, bytes]) => ({
      filename,
      bytes: bytes.length,
      sha256: digest(bytes),
    }));
    files.set('checksums.json', Buffer.from(JSON.stringify(inventory)));
    const result = await recoverRelease({
      tag: oldTag,
      source: oldSource,
      request: github.request,
      buildAssets: async ({ names: requestedNames }) => {
        assert.deepEqual(requestedNames, [...files.keys()]);
        return files;
      },
    });
    assert.equal(result.status, 'published');
    assert.deepEqual([...github.assets.keys()], [...files.keys()]);
  });
});
