import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { buildClaudeDirectory } from '../scripts/build-claude-directory.ts';
import { build } from '../scripts/build.ts';
import { CLAUDE_DIRECTORY_MANIFEST } from '../scripts/claude-directory.constants.ts';
import { ROOT } from '../scripts/lib.constants.ts';
import { json, skillsIn } from '../scripts/lib.ts';
import { prepare } from '../scripts/semantic-release-prepare.ts';
import { validateBuild, validatePackage } from '../scripts/validate.ts';

test('both hosts ship the same complete skill/resource source', async () => {
  await build();
  const result = await validateBuild();
  const sourceSkills = (await skillsIn(ROOT)).map(({ name }) => name);
  assert.deepEqual(result.openai.skills, sourceSkills);
  assert.deepEqual(result.claude.skills, sourceSkills);
  for (const entryPoint of [
    'setup',
    'sdlc',
    'app-foundation',
    'admin-graphql',
    'app-editions',
    'app-billing',
    'app-launch',
    'function-change',
    'theme-app-extension',
  ]) {
    assert(result.openai.skills.includes(entryPoint), `${entryPoint} is missing from the release`);
  }
});

test('Claude Directory adds listing links from v0.3.5 while older bundles and host manifests keep their fields', async (t) => {
  const directory = await mkdtemp(path.join(tmpdir(), 'rss-claude-listing-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const source = path.join(directory, 'source');
  await cp(path.join(ROOT, 'dist/claude'), source, { recursive: true });
  const sourceManifest = path.join(source, CLAUDE_DIRECTORY_MANIFEST);
  const manifest = await json(sourceManifest);
  const expected = {
    homepage: 'https://discount-mixer.com/skill-mix',
    repository: 'https://github.com/res-sky/skill-mix',
    documentationUrl:
      'https://github.com/res-sky/skill-mix/blob/main/docs/installation.md#git-marketplace-installation',
    supportUrl: 'https://discount-mixer.com/skill-mix#contact-support',
    privacyPolicyUrl: 'https://discount-mixer.com/privacy-and-policy#shopify-app-engineering-data-handling',
    termsOfServiceUrl: 'https://discount-mixer.com/terms-of-service#shopify-app-engineering-terms',
  };
  for (const version of ['0.3.4', '0.3.5']) {
    const bundle = path.join(directory, version);
    const hostManifest = { ...manifest, version };
    await writeFile(sourceManifest, JSON.stringify(hostManifest));
    const { skills } = await buildClaudeDirectory({
      source,
      bundle,
      archive: path.join(directory, `claude-directory-${version}.zip`),
      tag: `v${version}`,
    });
    const listing = await json(path.join(bundle, CLAUDE_DIRECTORY_MANIFEST));
    assert.equal(skills, (await skillsIn(source)).length);
    assert.equal(listing.name, 'skill-mix');
    assert.equal(listing.displayName, 'Skill Mix');
    assert.equal(listing.author.name, 'Mix Systems');
    assert.equal(listing.version, version);
    for (const [key, value] of Object.entries(expected)) {
      assert.equal(listing[key], version === '0.3.5' ? value : undefined, key);
      assert.equal(hostManifest[key], undefined, key);
    }
    assert.deepEqual(await json(sourceManifest), hostManifest);
  }
});

test('OpenAI listing targets all supported countries and fits the public title limit', async () => {
  const manifest = await json(path.join(ROOT, 'plugin.json'));
  const listing = await json(path.join(ROOT, 'publication/listing-draft.json'));
  assert.deepEqual(manifest.extensions['com.openai'].publication.countries, []);
  const { interface: metadata, publication } = listing.extensions['com.openai'];
  assert.deepEqual(publication.countries, []);
  assert(metadata.displayName.trim().length > 0 && metadata.displayName.length <= 30);
});

test('release preparation stages the configured GitHub assets with matching checksums', async (t) => {
  const directory = await mkdtemp(path.join(tmpdir(), 'rss-release-assets-test-'));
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
  const extracted = await mkdtemp(path.join(tmpdir(), 'rss-unpacked-helper-test-'));
  t.after(() => rm(extracted, { recursive: true, force: true }));

  const version = '1.2.3-rc.1';
  await prepare({}, { cwd: directory, nextRelease: { version, notes: 'Package test release.' }, logger: { log() {} } });
  const config = await json(path.join(ROOT, '.releaserc.json'));
  const [, { assets }] = config.plugins.find(
    (plugin) => Array.isArray(plugin) && plugin[0] === '@semantic-release/github',
  );
  const inventory = await json(path.join(directory, 'artifacts/checksums.json'));
  assert.equal(inventory.length, 2);
  assert(assets.some(({ path: assetPath }) => assetPath === 'artifacts/checksums.json'));
  for (const { host, filename, sha256 } of inventory) {
    const asset = assets.find(({ name }) => name?.replace('${nextRelease.version}', version) === filename);
    assert(asset, `${filename} is missing from the release configuration`);
    const bytes = await readFile(path.join(directory, asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256);
    const packageRoot = path.join(extracted, host);
    execFileSync('python3', ['-m', 'zipfile', '-e', path.join(directory, asset.path), packageRoot]);
    const scripts = path.join(packageRoot, 'skills', 'setup', 'scripts');
    assert.deepEqual(await json(path.join(scripts, 'package.json')), { type: 'module' });
    const output = execFileSync(
      process.execPath,
      ['--no-strip-types', path.join(scripts, 'doctor.js'), '--project', extracted, '--surface', 'general'],
      { cwd: extracted, encoding: 'utf8' },
    );
    const report = JSON.parse(output);
    assert.equal(report.localStatus, 'local-probes-passed');
    assert.deepEqual(
      report.commands.map(({ command }) => command),
      ['node', 'git'],
    );
    assert.deepEqual(report.actionsPerformed, []);
  }
});

async function copiedPackage(t) {
  const directory = await mkdtemp(path.join(tmpdir(), 'rss-package-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await cp(path.join(ROOT, 'dist/openai'), directory, { recursive: true });
  return directory;
}

test('validation rejects a package resource that escapes containment', async (t) => {
  const directory = await copiedPackage(t);
  const file = path.join(directory, 'plugin.json');
  const data = await json(file);
  data.extensions['com.openai'].interface.logo = './../outside.svg';
  await writeFile(file, JSON.stringify(data));
  await assert.rejects(validatePackage(directory), /cannot traverse/);
});

test('validation rejects broken local skill resources', async (t) => {
  const directory = await copiedPackage(t);
  await rm(path.join(directory, 'references/cache.md'));
  await assert.rejects(validatePackage(directory), /ENOENT/);
});

test('validation detects duplicate YAML keys instead of accepting a different instruction contract', async (t) => {
  const directory = await copiedPackage(t);
  const file = path.join(directory, 'skills/setup/SKILL.md');
  const text = await readFile(file, 'utf8');
  await writeFile(file, text.replace('name: setup', 'name: setup\nname: changed'));
  await assert.rejects(validatePackage(directory), /unique|map keys|Map keys/i);
});

test('validation rejects metadata drift between portable and compatibility manifests', async (t) => {
  const directory = await copiedPackage(t);
  const file = path.join(directory, '.codex-plugin/plugin.json');
  const data = await json(file);
  data.version = '9.0.0';
  await writeFile(file, JSON.stringify(data));
  await assert.rejects(validatePackage(directory), /Compatibility version differs/);
});

test('a host cannot silently ship a different shared workflow from the maintained source', async (t) => {
  const directory = await mkdtemp(path.join(tmpdir(), 'rss-host-parity-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  for (const resource of ['dist', 'skills', 'references', 'plugin.json']) {
    await cp(path.join(ROOT, resource), path.join(directory, resource), { recursive: true });
  }
  const file = path.join(directory, 'dist/claude/references/workflow.md');
  await writeFile(file, `${await readFile(file, 'utf8')}\nAn unreviewed divergent rule.\n`);
  await assert.rejects(validateBuild(directory), /Stale claude resource/);
});
