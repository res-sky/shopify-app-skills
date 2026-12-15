import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { publishRollingReleases } from '../scripts/publish-rolling-releases.ts';
import { TOOLKIT_REPOSITORY_ID } from '../scripts/release.constants.ts';

const codexRef = 'refs/tags/openai-latest';
const claudeRef = 'refs/tags/claude-latest';
const manifest = '.codex-plugin/plugin.json';

const fixture = async (context) => {
  const scratch = await mkdtemp(path.join(tmpdir(), 'rolling-releases-test-'));
  context.after(() => rm(scratch, { recursive: true, force: true }));
  const root = path.join(scratch, 'repo');
  const remote = path.join(scratch, 'remote.git');
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  await mkdir(root);
  git('init', '--quiet');
  git('init', '--bare', '--quiet', remote);
  git('remote', 'add', 'origin', remote);

  let latest;
  const records = new Map();
  const written = [];
  const stableRecord = (tag_name) => ({ tag_name, draft: false, prerelease: false, published_at: 'today' });
  const releases = {
    latest: async () => stableRecord(latest),
    find: async (tag) => records.get(tag) ?? null,
    write: async ({ tag, existing, fields }) => {
      assert.equal(existing, records.get(tag) ?? null);
      assert.equal(fields.make_latest, 'false');
      const saved = { ...stableRecord(tag), ...fields, id: existing?.id ?? records.size + 1 };
      records.set(tag, saved);
      written.push({ tag, existing });
      return saved;
    },
  };
  const setLatest = (tag) => {
    latest = tag;
  };
  const setupRelease = async (version, label = version) => {
    const tag = `v${version}`;
    let commit = git('tag', '--list', tag);
    if (!commit) {
      git(
        '-c',
        'user.name=Test',
        '-c',
        'user.email=test@example.invalid',
        '-c',
        'commit.gpgsign=false',
        'commit',
        '--allow-empty',
        '-m',
        `Source release ${tag}`,
      );
      commit = git('rev-parse', 'HEAD');
      git('tag', tag, commit);
      git('push', 'origin', `${commit}:refs/tags/${tag}`);
      git('push', 'origin', `${commit}:refs/tags/claude-${tag}`);
      git('push', '--force', 'origin', `${commit}:${claudeRef}`);
    } else {
      commit = git('rev-parse', `refs/tags/${tag}`);
    }
    setLatest(tag);
    const staged = path.join(scratch, label);
    const bundle = path.join(staged, 'plugins/openai');
    const archives = path.join(staged, 'archives');
    await mkdir(path.dirname(path.join(bundle, manifest)), { recursive: true });
    await mkdir(archives);
    const packageManifest = JSON.stringify({ name: 'skill-mix', version });
    for (const file of ['plugin.json', manifest]) await writeFile(path.join(bundle, file), packageManifest);
    await writeFile(path.join(bundle, 'README.md'), `# ${label}\n`);
    const filename = `skill-mix-openai-${version}.zip`;
    const archive = path.join(archives, filename);
    execFileSync('python3', ['-m', 'zipfile', '-c', archive, 'plugin.json', '.codex-plugin', 'README.md'], {
      cwd: bundle,
    });
    const sha256 = createHash('sha256')
      .update(await readFile(archive))
      .digest('hex');
    const receipt = {
      repositoryId: TOOLKIT_REPOSITORY_ID,
      tag,
      commit,
      packages: [
        { host: 'claude', filename: `skill-mix-claude-${version}.zip`, sha256: '1'.repeat(64) },
        { host: 'openai', filename, sha256 },
      ],
    };
    return { root, repository: 'res-sky/skill-mix', staged, receipt, releases };
  };
  const ref = (tag) => git('ls-remote', '--refs', 'origin', tag).split('\t')[0];
  return { git, records, releases, setupRelease, setLatest, ref, written };
};

test('backfills both GitHub releases, preserves stable Latest and advances the OpenAI payload at the root', async (context) => {
  const { git, records, releases, setupRelease, ref, written } = await fixture(context);
  const first = await setupRelease('0.3.4');
  assert.equal(await publishRollingReleases(first), 'updated');
  const originalCodex = ref(codexRef);
  const originalClaude = ref('refs/tags/claude-v0.3.4');
  assert(originalCodex && originalCodex !== first.receipt.commit);
  assert.equal(ref(claudeRef), originalClaude);
  assert.equal(git('rev-list', '--parents', '-n', '1', originalCodex), originalCodex);
  assert.equal(git('ls-tree', '-r', '--name-only', originalCodex), '.codex-plugin/plugin.json\nREADME.md\nplugin.json');
  assert.deepEqual(JSON.parse(git('show', `${originalCodex}:${manifest}`)), { name: 'skill-mix', version: '0.3.4' });
  assert.match(records.get('claude-latest').body, /releases\/download\/v0\.3\.4\/skill-mix-claude-0\.3\.4\.zip/);
  assert.match(records.get('claude-latest').body, /tree\/claude-v0\.3\.4/);
  assert.match(records.get('openai-latest').body, /releases\/download\/v0\.3\.4\/skill-mix-openai-0\.3\.4\.zip/);
  assert.equal((await releases.latest()).tag_name, 'v0.3.4');
  assert.equal(await publishRollingReleases(first), 'unchanged');
  assert.equal(written.length, 2);

  const next = await setupRelease('0.3.5');
  assert.equal(await publishRollingReleases(next), 'updated');
  assert.equal(ref(codexRef) === originalCodex, false);
  assert.equal(ref('refs/tags/claude-v0.3.4'), originalClaude);
  assert.equal(ref('refs/tags/v0.3.4'), first.receipt.commit);
  assert.equal((await releases.latest()).tag_name, 'v0.3.5');
  assert.deepEqual(
    written.map(({ existing }) => existing?.id),
    [undefined, undefined, 1, 2],
  );
  assert.equal(await publishRollingReleases(first), 'superseded');
  assert.equal(written.length, 4);
});

test('retries a partial publication without recreating the successful release', async (context) => {
  const { releases, setupRelease, ref, records, written } = await fixture(context);
  const first = await setupRelease('0.3.4');
  await assert.rejects(
    publishRollingReleases({
      ...first,
      releases: {
        ...releases,
        write: async (params) => {
          if (params.tag === 'openai-latest') throw new Error('Temporarily unavailable');
          return releases.write(params);
        },
      },
    }),
    /Temporarily unavailable/,
  );
  const codex = ref(codexRef);
  assert(codex);
  assert.deepEqual([...records.keys()], ['claude-latest']);
  assert.equal(await publishRollingReleases(first), 'updated');
  assert.equal(ref(codexRef), codex);
  assert.deepEqual(
    written.map(({ tag }) => tag),
    ['claude-latest', 'openai-latest'],
  );
});

test('blocks changed bytes, conflicting tags and unmanaged releases before writes', async (context) => {
  const { records, releases, setupRelease, ref, written } = await fixture(context);
  const first = await setupRelease('0.3.4');
  records.set('openai-latest', { tag_name: 'openai-latest', body: 'Unrelated release' });
  await assert.rejects(publishRollingReleases(first), /unmanaged or immutable/);
  records.clear();
  assert.equal(ref(codexRef), '');
  const altered = await setupRelease('0.3.4', 'altered');
  await writeFile(path.join(altered.staged, 'plugins/openai/README.md'), 'changed after verification');
  await assert.rejects(publishRollingReleases(altered), /Command failed/);
  assert.equal(ref(codexRef), '');
  assert.equal(await publishRollingReleases(first), 'updated');
  const original = ref(codexRef);
  const conflict = await setupRelease('0.3.4', 'conflict');
  await assert.rejects(publishRollingReleases(conflict), /different bundle for this version/);
  assert.equal(ref(codexRef), original);
  assert.equal(written.length, 2);

  await assert.rejects(
    publishRollingReleases({ ...first, releases: { ...releases, latest: async () => records.get('openai-latest') } }),
    /Latest must be a published, canonical stable release/,
  );
});

test('skips an outdated retry even if the latest-release response still points to the older version', async (context) => {
  const { git, setupRelease, ref, setLatest, written } = await fixture(context);
  const first = await setupRelease('0.3.4');
  const next = await setupRelease('0.3.5');
  assert.equal(await publishRollingReleases(next), 'updated');
  const newest = ref(codexRef);
  git('push', '--force', 'origin', `${first.receipt.commit}:${claudeRef}`);
  setLatest(first.receipt.tag);
  assert.equal(await publishRollingReleases(first), 'superseded');
  assert.equal(ref(codexRef), newest);
  assert.equal(written.length, 2);
});
