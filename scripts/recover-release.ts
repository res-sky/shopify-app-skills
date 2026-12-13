import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const baseline = 'v0.1.3';
const checksumFile = 'checksums.json';
const sha256 = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

interface ReleaseAsset {
  id: number;
  name: string;
  state: string;
  size: number;
  digest?: string | null;
}

interface GitHubRelease {
  id: number;
  tag_name: string;
  draft: boolean;
  body?: string | null;
  html_url: string;
}

interface GitHubRequestOptions {
  data?: Buffer | Record<string, unknown>;
  upload?: boolean;
  binary?: boolean;
  contentType?: string;
}

type GitHubMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';
type GitHubRequest = <T>(method: GitHubMethod, endpoint: string, options?: GitHubRequestOptions) => Promise<T>;
type TaggedSource = { tagObject: string; commit: string; packageName: string; notes: string };
type AssetBuild = { commit: string; version: string; notes: string; names: string[] };

function releaseVersion(tag: string) {
  if (!/^v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/.test(tag) || tag === baseline) {
    throw new Error(`Choose an existing stable toolkit release tag other than the ${baseline} baseline.`);
  }
  return tag.slice(1);
}

function expectedZips(packageName: string, version: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(packageName ?? '')) {
    throw new Error('The tagged source has an invalid plugin name.');
  }
  return ['claude', 'openai'].map((host) => `${packageName}-${host}-${version}.zip`);
}

async function list<T>(request: GitHubRequest, endpoint: string) {
  const entries: T[] = [];
  for (let page = 1; ; page++) {
    const batch = await request<T[]>('GET', `${endpoint}?per_page=100&page=${page}`);
    entries.push(...batch);
    if (batch.length < 100) return entries;
  }
}

function matchingAssets(assets: ReleaseAsset[], name: string): ReleaseAsset | undefined {
  const matches = assets.filter((asset) => asset.name === name);
  if (matches.length > 1) throw new Error(`More than one release asset has the name ${name}.`);
  return matches[0];
}

function matchesDigest(asset: ReleaseAsset | undefined, bytes: number, digest: string) {
  return asset?.state === 'uploaded' && asset.size === bytes && asset.digest === `sha256:${digest}`;
}

async function verifyInventory(request: GitHubRequest, assets: ReleaseAsset[], zipNames: string[]) {
  const checksums = matchingAssets(assets, checksumFile);
  if (checksums?.state !== 'uploaded') throw new Error('Release is missing its checksum inventory.');
  const contents = await request<Buffer>('GET', `/releases/assets/${checksums.id}`, { binary: true });
  const inventory: { filename: string; bytes: number; sha256: string }[] = JSON.parse(contents.toString('utf8'));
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

export async function recoverRelease({ tag, source, request, buildAssets }: {
  tag: string;
  source: TaggedSource;
  request: GitHubRequest;
  buildAssets: (input: AssetBuild) => Promise<Map<string, Buffer>>;
}) {
  const version = releaseVersion(tag);
  const zipNames = expectedZips(source.packageName, version);
  const ref = await request<{ object: { sha: string } }>('GET', `/git/ref/tags/${tag}`);
  if (ref.object.sha !== source.tagObject) throw new Error(`Local tag ${tag} differs from GitHub.`);

  const matches = (await list<GitHubRelease>(request, '/releases')).filter(({ tag_name }) => tag_name === tag);
  if (matches.length > 1) throw new Error(`More than one GitHub release exists for ${tag}.`);
  let [release] = matches;
  if (release && !release.draft) {
    const assets = await list<ReleaseAsset>(request, `/releases/${release.id}/assets`);
    await verifyInventory(request, assets, zipNames);
    return { status: 'already-published', release };
  }

  const notes = release?.body?.trim() || source.notes;
  const names = [...zipNames, checksumFile];
  const assets = await buildAssets({ commit: source.commit, version, notes, names });
  if (assets.size !== names.length || names.some((name) => !assets.has(name))) {
    throw new Error('Rebuilt release is missing a required asset.');
  }

  release ??= await request<GitHubRelease>('POST', '/releases', {
    data: { tag_name: tag, target_commitish: source.commit, name: tag, body: notes, draft: true },
  });
  if (!release.draft || release.tag_name !== tag) throw new Error(`Expected a draft release for ${tag}.`);
  const endpoint = `/releases/${release.id}`;
  const existing = await list<ReleaseAsset>(request, `${endpoint}/assets`);
  for (const [name, bytes] of assets) {
    const match = matchingAssets(existing, name);
    if (matchesDigest(match, bytes.length, sha256(bytes))) continue;
    if (match) await request('DELETE', `/releases/assets/${match.id}`);
    await request('POST', `${endpoint}/assets?name=${encodeURIComponent(name)}`, {
      upload: true, data: bytes, contentType: name === checksumFile ? 'application/json' : 'application/zip',
    });
  }
  const uploaded = await list<ReleaseAsset>(request, `${endpoint}/assets`);
  for (const [name, bytes] of assets) {
    if (!matchesDigest(matchingAssets(uploaded, name), bytes.length, sha256(bytes))) {
      throw new Error(`Draft release asset failed checksum verification: ${name}`);
    }
  }
  await verifyInventory(request, uploaded, zipNames);
  release = await request<GitHubRelease>('PATCH', endpoint, { data: { draft: false, make_latest: 'legacy' } });
  if (release.draft || release.tag_name !== tag) throw new Error(`GitHub did not publish the release for ${tag}.`);
  return { status: 'published', release };
}

function githubRequest(repository: string, token: string): GitHubRequest {
  return async <T>(method: GitHubMethod, endpoint: string, options: GitHubRequestOptions = {}): Promise<T> => {
    const { data, upload, binary, contentType } = options;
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
      body: upload && Buffer.isBuffer(data) ? new Uint8Array(data) : JSON.stringify(data),
    });
    if (binary && response.status === 302) {
      const location = response.headers.get('location');
      if (!location) throw new Error('GitHub asset download redirect is missing its location.');
      const url = new URL(location);
      if (url.protocol !== 'https:') throw new Error('Release asset download was redirected outside HTTPS.');
      const download = await fetch(url, { redirect: 'error' });
      if (!download.ok) throw new Error(`GitHub asset download returned HTTP ${download.status}.`);
      return Buffer.from(await download.arrayBuffer()) as T;
    }
    if (!response.ok) throw new Error(`GitHub ${method} ${endpoint} returned HTTP ${response.status}.`);
    if (binary) return Buffer.from(await response.arrayBuffer()) as T;
    return (response.status === 204 ? undefined : await response.json()) as T;
  };
}

function git(...args: string[]) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
}

function taggedSource(tag: string): TaggedSource {
  const tagRef = `refs/tags/${tag}`;
  const tagObject = git('rev-parse', '--verify', tagRef);
  const commit = git('rev-parse', '--verify', `${tagRef}^{commit}`);
  git('merge-base', '--is-ancestor', baseline, commit);
  git('merge-base', '--is-ancestor', commit, 'refs/remotes/origin/main');
  const { name: packageName }: { name: string } = JSON.parse(git('show', `${commit}:plugin.json`));
  const notes = `Recovered release from tagged commit ${commit}.\n\n${git('show', '-s', '--format=%s', commit)}`;
  return { tagObject, commit, packageName, notes };
}

async function buildTaggedAssets({ commit, version, notes, names }: AssetBuild) {
  const scratch = await mkdtemp(path.join(tmpdir(), 'rss-release-recovery-'));
  try {
    const archive = path.join(scratch, 'source.tar');
    execFileSync('git', ['archive', '--format=tar', `--output=${archive}`, commit], { cwd: ROOT });
    execFileSync('tar', ['-xf', archive, '-C', scratch]);
    const prepareBase = path.join(scratch, 'scripts', 'semantic-release-prepare');
    const prepareFile = existsSync(`${prepareBase}.ts`) ? `${prepareBase}.ts` : `${prepareBase}.mjs`;
    const env = { ...process.env };
    delete env.GITHUB_TOKEN;
    delete env.GH_TOKEN;
    const options = { cwd: scratch, env, stdio: 'inherit' as const };
    execFileSync('pnpm', ['install', '--frozen-lockfile', '--ignore-scripts'], options);
    execFileSync(process.execPath, ['--input-type=module', '--eval', `
      const [prepareUrl, version, notes] = process.argv.slice(1);
      const { prepare } = await import(prepareUrl);
      await prepare({}, { cwd: process.cwd(), nextRelease: { version, notes }, logger: console });
    `, '--', pathToFileURL(prepareFile).href, version, notes], options);
    const assets = new Map<string, Buffer>();
    for (const name of names) {
      assets.set(name, await readFile(path.join(scratch, 'artifacts', name)));
    }
    return assets;
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

if (import.meta.main ?? (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]))) {
  const { values: { tag } } = parseArgs({ options: { tag: { type: 'string' } } });
  if (!tag) throw new Error('Pass the existing release tag with --tag.');
  releaseVersion(tag);
  const repository = process.env.GITHUB_REPOSITORY;
  if (!repository || !/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(repository)) {
    throw new Error('Set GITHUB_REPOSITORY to the current GitHub owner/repository name.');
  }
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('Set GITHUB_TOKEN with release write access.');
  const result = await recoverRelease({ tag, source: taggedSource(tag), request: githubRequest(repository, token), buildAssets: buildTaggedAssets });
  process.stdout.write(`${result.status}: ${result.release.html_url}\n`);
}
