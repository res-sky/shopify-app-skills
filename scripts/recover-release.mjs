import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const baseline = 'v0.1.3';
const checksumFile = 'checksums.json';
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

function releaseVersion(tag) {
  if (!/^v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/.test(tag) || tag === baseline) {
    throw new Error(`Choose an existing stable toolkit release tag other than the ${baseline} baseline.`);
  }
  return tag.slice(1);
}

function expectedZips(packageName, version) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(packageName ?? '')) {
    throw new Error('The tagged source has an invalid plugin name.');
  }
  return ['claude', 'openai'].map((host) => `${packageName}-${host}-${version}.zip`);
}

async function list(request, endpoint) {
  const entries = [];
  for (let page = 1; ; page++) {
    const batch = await request('GET', `${endpoint}?per_page=100&page=${page}`);
    entries.push(...batch);
    if (batch.length < 100) return entries;
  }
}

function matchingAssets(assets, name) {
  const matches = assets.filter((asset) => asset.name === name);
  if (matches.length > 1) throw new Error(`More than one release asset has the name ${name}.`);
  return matches[0];
}

function matchesDigest(asset, bytes, digest) {
  return asset?.state === 'uploaded' && asset.size === bytes && asset.digest === `sha256:${digest}`;
}

async function verifyInventory(request, assets, zipNames) {
  const checksums = matchingAssets(assets, checksumFile);
  if (checksums?.state !== 'uploaded') throw new Error('Release is missing its checksum inventory.');
  const contents = await request('GET', `/releases/assets/${checksums.id}`, { binary: true });
  const inventory = JSON.parse(contents.toString('utf8'));
  if (!Array.isArray(inventory) || inventory.length !== 2 || !matchesDigest(checksums, contents.length, sha256(contents))) {
    throw new Error('Release checksum inventory could not be verified.');
  }
  for (const name of zipNames) {
    const item = inventory.find(({ filename }) => filename === name);
    if (!item || !matchesDigest(matchingAssets(assets, name), item.bytes, item.sha256)) {
      throw new Error(`Release asset failed checksum verification: ${name}`);
    }
  }
}

export async function recoverRelease({ tag, source, request, buildAssets }) {
  const version = releaseVersion(tag);
  const zipNames = expectedZips(source.packageName, version);
  const ref = await request('GET', `/git/ref/tags/${tag}`);
  if (ref.object.sha !== source.tagObject) throw new Error(`Local tag ${tag} differs from GitHub.`);

  const matches = (await list(request, '/releases')).filter(({ tag_name }) => tag_name === tag);
  if (matches.length > 1) throw new Error(`More than one GitHub release exists for ${tag}.`);
  let [release] = matches;
  if (release && !release.draft) {
    const assets = await list(request, `/releases/${release.id}/assets`);
    await verifyInventory(request, assets, zipNames);
    return { status: 'already-published', release };
  }

  const notes = release?.body?.trim() || source.notes;
  const names = [...zipNames, checksumFile];
  const assets = await buildAssets({ commit: source.commit, version, notes, names });
  if (assets.size !== names.length || names.some((name) => !assets.has(name))) {
    throw new Error('Rebuilt release is missing a required asset.');
  }

  release ??= await request('POST', '/releases', {
    data: { tag_name: tag, target_commitish: source.commit, name: tag, body: notes, draft: true },
  });
  if (!release.draft || release.tag_name !== tag) throw new Error(`Expected a draft release for ${tag}.`);
  const endpoint = `/releases/${release.id}`;
  const existing = await list(request, `${endpoint}/assets`);
  for (const [name, bytes] of assets) {
    const match = matchingAssets(existing, name);
    if (matchesDigest(match, bytes.length, sha256(bytes))) continue;
    if (match) await request('DELETE', `/releases/assets/${match.id}`);
    await request('POST', `${endpoint}/assets?name=${encodeURIComponent(name)}`, {
      upload: true, data: bytes, contentType: name === checksumFile ? 'application/json' : 'application/zip',
    });
  }
  const uploaded = await list(request, `${endpoint}/assets`);
  for (const [name, bytes] of assets) {
    if (!matchesDigest(matchingAssets(uploaded, name), bytes.length, sha256(bytes))) {
      throw new Error(`Draft release asset failed checksum verification: ${name}`);
    }
  }
  await verifyInventory(request, uploaded, zipNames);
  release = await request('PATCH', endpoint, { data: { draft: false, make_latest: 'legacy' } });
  if (release.draft || release.tag_name !== tag) throw new Error(`GitHub did not publish the release for ${tag}.`);
  return { status: 'published', release };
}

function githubRequest(repository, token) {
  return async (method, endpoint, { data, upload, binary, contentType } = {}) => {
    const base = upload ? 'https://uploads.github.com' : 'https://api.github.com';
    const response = await fetch(`${base}/repos/${repository}${endpoint}`, {
      method,
      redirect: binary ? 'manual' : 'error',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: binary ? 'application/octet-stream' : 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2026-03-10',
        ...(data === undefined ? {} : { 'Content-Type': contentType ?? 'application/json' }),
      },
      body: data === undefined || upload ? data : JSON.stringify(data),
    });
    if (binary && response.status === 302) {
      const url = new URL(response.headers.get('location'));
      if (url.protocol !== 'https:') throw new Error('Release asset download was redirected outside HTTPS.');
      const download = await fetch(url, { redirect: 'error' });
      if (!download.ok) throw new Error(`GitHub asset download returned HTTP ${download.status}.`);
      return Buffer.from(await download.arrayBuffer());
    }
    if (!response.ok) throw new Error(`GitHub ${method} ${endpoint} returned HTTP ${response.status}.`);
    if (binary) return Buffer.from(await response.arrayBuffer());
    return response.status === 204 ? undefined : response.json();
  };
}

function git(...args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
}

function taggedSource(tag) {
  const tagRef = `refs/tags/${tag}`;
  const tagObject = git('rev-parse', '--verify', tagRef);
  const commit = git('rev-parse', '--verify', `${tagRef}^{commit}`);
  git('merge-base', '--is-ancestor', baseline, commit);
  git('merge-base', '--is-ancestor', commit, 'refs/remotes/origin/main');
  const { name: packageName } = JSON.parse(git('show', `${commit}:plugin.json`));
  const notes = `Recovered release from tagged commit ${commit}.\n\n${git('show', '-s', '--format=%s', commit)}`;
  return { tagObject, commit, packageName, notes };
}

async function buildTaggedAssets({ commit, version, notes, names }) {
  const scratch = await mkdtemp(path.join(tmpdir(), 'rss-release-recovery-'));
  try {
    const archive = path.join(scratch, 'source.tar');
    execFileSync('git', ['archive', '--format=tar', `--output=${archive}`, commit], { cwd: ROOT });
    execFileSync('tar', ['-xf', archive, '-C', scratch]);
    const env = { ...process.env };
    delete env.GITHUB_TOKEN;
    delete env.GH_TOKEN;
    const options = { cwd: scratch, env, stdio: 'inherit' };
    execFileSync('pnpm', ['install', '--frozen-lockfile', '--ignore-scripts'], options);
    execFileSync(process.execPath, ['--input-type=module', '--eval', `
      import { prepare } from './scripts/semantic-release-prepare.mjs';
      const [version, notes] = process.argv.slice(1);
      await prepare({}, { cwd: process.cwd(), nextRelease: { version, notes }, logger: console });
    `, '--', version, notes], options);
    const assets = new Map();
    for (const name of names) {
      assets.set(name, await readFile(path.join(scratch, 'artifacts', name)));
    }
    return assets;
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { values: { tag } } = parseArgs({ options: { tag: { type: 'string' } } });
  releaseVersion(tag);
  const repository = process.env.GITHUB_REPOSITORY;
  if (!/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(repository ?? '')) {
    throw new Error('Set GITHUB_REPOSITORY to the current GitHub owner/repository name.');
  }
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('Set GITHUB_TOKEN with release write access.');
  const result = await recoverRelease({ tag, source: taggedSource(tag), request: githubRequest(repository, token), buildAssets: buildTaggedAssets });
  process.stdout.write(`${result.status}: ${result.release.html_url}\n`);
}
