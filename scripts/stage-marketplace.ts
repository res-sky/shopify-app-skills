import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { json, skillsIn } from './lib.ts';
import type { PluginIdentity } from './lib.types.ts';
import { MARKETPLACE_NAME, MARKETPLACE_RECEIPT } from './marketplace.constants.ts';
import { PACKAGE_HOSTS, SETUP_HELPER_DIRECTORY, SETUP_HELPER_FILES, SETUP_HELPER_SCOPE } from './package.constants.ts';
import type { ReleaseArchive } from './package.types.ts';
import { releaseIdentity } from './release-identity.ts';
import { RELEASE_CHECKSUM_FILE, TOOLKIT_REPOSITORY_ID } from './release.constants.ts';
import type { PublishedRelease, StageMarketplace, VerifyPackageParams } from './stage-marketplace.types.ts';

const extract = `import io,pathlib,stat,sys,zipfile
with zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())) as archive:
 names=set()
 for member in archive.infolist():
  name=pathlib.PurePosixPath(member.filename)
  assert not name.is_absolute() and '..' not in name.parts and chr(92) not in member.filename
  assert not stat.S_ISLNK(member.external_attr >> 16) and member.filename not in names
  names.add(member.filename)
 archive.extractall(sys.argv[1])
`;

const sha256 = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

const verifyPackage = async ({ host, bytes, version, packageId, destination, skills }: VerifyPackageParams) => {
  const root = path.join(destination, 'plugins', host);
  await mkdir(root, { recursive: true });
  execFileSync('python3', ['-c', extract, root], { input: bytes });
  const helper = path.join(root, SETUP_HELPER_DIRECTORY);
  assert.deepEqual((await readdir(helper)).sort(), SETUP_HELPER_FILES);
  assert.deepEqual(await json(path.join(helper, 'package.json')), SETUP_HELPER_SCOPE);

  const manifestPaths =
    host === 'claude' ? ['.claude-plugin/plugin.json'] : ['plugin.json', '.codex-plugin/plugin.json'];
  for (const manifestPath of manifestPaths) {
    const manifest = await json<PluginIdentity>(path.join(root, manifestPath));
    assert.equal(manifest.name, packageId);
    assert.equal(manifest.version, version);
    assert.equal(manifest.author.name, 'Mix Systems');
  }
  assert.deepEqual((await skillsIn(root)).map((skill) => skill.name).sort(), [...skills].sort());
};

export const stageMarketplace: StageMarketplace = async ({
  repository,
  tag,
  commit,
  destination,
  archiveDirectory,
}) => {
  assert.match(repository, /^[\w.-]+\/[\w.-]+$/);
  assert.match(tag, /^v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/);
  assert.match(commit, /^[a-f0-9]{40}$/);
  const api = (endpoint: string, accept = 'application/vnd.github+json') =>
    execFileSync('gh', ['api', '--method', 'GET', '-H', `Accept: ${accept}`, `repos/${repository}${endpoint}`], {
      maxBuffer: 64 * 1024 * 1024,
    });
  const upstream = JSON.parse(api('').toString());
  assert.equal(upstream.id, TOOLKIT_REPOSITORY_ID, 'Expected the canonical toolkit repository.');
  const tagObject = JSON.parse(api(`/git/ref/tags/${tag}`).toString()).object;
  assert.deepEqual({ type: tagObject.type, sha: tagObject.sha }, { type: 'commit', sha: commit });
  const release: PublishedRelease = JSON.parse(api(`/releases/tags/${tag}`).toString());
  assert(release.tag_name === tag && release.published_at && !release.draft && !release.prerelease);

  const download = (name: string) => {
    const assets = release.assets.filter((asset) => asset.name === name);
    assert(assets.length === 1 && assets[0].state === 'uploaded', `Missing or duplicate release asset: ${name}`);
    const asset = assets[0];
    const bytes = api(`/releases/assets/${asset.id}`, 'application/octet-stream');
    assert.equal(bytes.length, asset.size, name);
    assert.equal(`sha256:${sha256(bytes)}`, asset.digest, name);
    return bytes;
  };

  const version = tag.slice(1);
  const { packageId, packageTitle } = releaseIdentity(tag);
  const inventory: ReleaseArchive[] = JSON.parse(download(RELEASE_CHECKSUM_FILE).toString());
  assert.deepEqual(inventory.map(({ host }) => host).sort(), [...PACKAGE_HOSTS].sort());
  await mkdir(destination);
  if (archiveDirectory) await mkdir(archiveDirectory);
  for (const { host, filename, bytes, sha256: digest, skills } of inventory) {
    assert.equal(filename, `${packageId}-${host}-${version}.zip`);
    const archive = download(filename);
    assert.equal(archive.length, bytes, filename);
    assert.equal(sha256(archive), digest, filename);
    await verifyPackage({ host, bytes: archive, version, packageId, destination, skills });
    if (archiveDirectory) await writeFile(path.join(archiveDirectory, filename), archive);
  }

  const writeCatalog = async (relative: string, catalog: object) => {
    const filename = path.join(destination, relative);
    await mkdir(path.dirname(filename), { recursive: true });
    await writeFile(filename, `${JSON.stringify(catalog, null, 2)}\n`);
  };
  await writeCatalog('.claude-plugin/marketplace.json', {
    name: MARKETPLACE_NAME,
    owner: { name: 'Mix Systems' },
    description: packageTitle,
    plugins: [{ name: packageId, version, source: './plugins/claude', description: packageTitle }],
  });
  await writeCatalog('.agents/plugins/marketplace.json', {
    name: MARKETPLACE_NAME,
    interface: { displayName: packageTitle },
    plugins: [
      {
        name: packageId,
        source: { source: 'local', path: './plugins/openai' },
        policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
        category: 'Developer Tools',
      },
    ],
  });
  const receipt = {
    marketplace: MARKETPLACE_NAME,
    repositoryId: TOOLKIT_REPOSITORY_ID,
    tag,
    commit,
    packages: inventory.map(({ host, filename, sha256 }) => ({ host, filename, sha256 })),
  };
  await writeCatalog(MARKETPLACE_RECEIPT, receipt);
  return receipt;
};

if (import.meta.main) {
  const {
    values: { tag, commit, destination },
  } = parseArgs({
    options: {
      tag: { type: 'string' },
      commit: { type: 'string' },
      destination: { type: 'string' },
    },
  });
  const repository = process.env.GITHUB_REPOSITORY;
  if (!repository || !tag || !commit || !destination)
    throw new Error('Set GITHUB_REPOSITORY and pass --tag, --commit, and --destination.');
  console.log(JSON.stringify(await stageMarketplace({ repository, tag, commit, destination }), null, 2));
}
