import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { CLAUDE_DIRECTORY_LATEST, CLAUDE_DIRECTORY_MANIFEST, STABLE_VERSION } from './claude-directory.constants.ts';
import { ROOT } from './lib.constants.ts';
import { filesIn, json } from './lib.ts';
import type { GitParams, PublishClaudeDirectory } from './publish-claude-directory.types.ts';
import { releaseIdentity } from './release-identity.ts';
import { RELEASE_BRANCH, TOOLKIT_REPOSITORY_ID } from './release.constants.ts';

const compareArchives = `import hashlib,io,pathlib,sys,tarfile,zipfile
archive=pathlib.Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(archive).hexdigest() == sys.argv[2], 'ZIP changed after validation'
with zipfile.ZipFile(io.BytesIO(archive)) as approved, tarfile.open(fileobj=sys.stdin.buffer, mode='r|') as tree:
 names=set()
 for member in tree:
  if member.isdir():
   continue
  assert member.isfile() and member.mode & 0o111 == 0, member.name
  assert tree.extractfile(member).read() == approved.read(member.name), member.name
  names.add(member.name)
 assert sorted(names) == sorted(approved.namelist()), 'Tagged file list differs from the verified ZIP'
`;

const versionedRef = (version: string) => `refs/tags/claude-v${version}`;

const compareVersions = (first: string, second: string) => {
  const right = second.split('.').map(BigInt);
  const difference = first
    .split('.')
    .map(BigInt)
    .map((part, index) => part - right[index])
    .find((part) => part !== 0n);
  return difference === undefined ? 0 : difference < 0n ? -1 : 1;
};

export const publishClaudeDirectory: PublishClaudeDirectory = async ({
  root,
  bundle,
  archive,
  tag,
  sourceCommit,
  zipSha256,
  confirmLatest,
  gitEnv,
}) => {
  const version = tag.slice(1);
  assert(tag.startsWith('v') && STABLE_VERSION.test(version));
  assert.match(sourceCommit, /^[a-f0-9]{40}$/);
  assert.match(zipSha256, /^[a-f0-9]{64}$/);
  const manifest = await json<{ name: string; version: string }>(path.join(bundle, CLAUDE_DIRECTORY_MANIFEST));
  assert.equal(manifest.name, releaseIdentity(tag).directoryId);
  assert.equal(manifest.version, version);
  const git = ({ args, env, input }: GitParams) =>
    execFileSync('git', args, {
      cwd: root,
      env: { ...process.env, ...gitEnv, ...env },
      encoding: 'utf8',
      input,
    }).trim();
  assert.equal(git({ args: ['rev-parse', '--verify', `refs/tags/${tag}^{commit}`] }), sourceCommit);
  const date = git({ args: ['show', '-s', '--format=%cI', sourceCommit] });
  const scratch = await mkdtemp(path.join(tmpdir(), 'claude-directory-index-'));
  try {
    const index = { GIT_INDEX_FILE: path.join(scratch, 'index') };
    const entries = (await filesIn(bundle)).map((file) => {
      const blob = git({ args: ['hash-object', '-w', '--no-filters', '--', file] });
      return `100644 ${blob}\t${path.relative(bundle, file)}\0`;
    });
    git({ args: ['update-index', '-z', '--index-info'], env: index, input: entries.join('') });
    const tree = git({ args: ['write-tree'], env: index });
    const commit = git({
      args: [
        '-c',
        'commit.gpgSign=false',
        'commit-tree',
        tree,
        '-m',
        `Claude Directory ${tag}\n\nSource: ${sourceCommit}\nArchive SHA-256: ${zipSha256}`,
      ],
      env: {
        GIT_AUTHOR_NAME: 'github-actions[bot]',
        GIT_AUTHOR_EMAIL: '41898282+github-actions[bot]@users.noreply.github.com',
        GIT_AUTHOR_DATE: date,
        GIT_COMMITTER_NAME: 'github-actions[bot]',
        GIT_COMMITTER_EMAIL: '41898282+github-actions[bot]@users.noreply.github.com',
        GIT_COMMITTER_DATE: date,
      },
    });
    const treeArchive = execFileSync('git', ['archive', '--format=tar', commit], {
      cwd: root,
      maxBuffer: 64 * 1024 * 1024,
    });
    execFileSync('python3', ['-c', compareArchives, archive, zipSha256], { input: treeArchive });

    const remoteRefs = (refs: string[]) =>
      new Map(
        git({ args: ['ls-remote', '--refs', 'origin', ...refs] })
          .split('\n')
          .filter(Boolean)
          .map((line) => {
            const [sha, ref] = line.split('\t');
            return [ref, sha];
          }),
      );
    const fixed = versionedRef(version);
    const refs = remoteRefs([fixed, CLAUDE_DIRECTORY_LATEST]);
    const existing = refs.get(fixed);
    const latest = refs.get(CLAUDE_DIRECTORY_LATEST);
    assert(!existing || existing === commit, `${fixed} already points to a different bundle.`);
    if (latest) {
      git({ args: ['fetch', '--no-tags', 'origin', CLAUDE_DIRECTORY_LATEST] });
      assert.equal(
        git({ args: ['rev-parse', 'FETCH_HEAD'] }),
        latest,
        'Claude latest changed during publication. Rerun.',
      );
      const current = JSON.parse(git({ args: ['show', `${latest}:${CLAUDE_DIRECTORY_MANIFEST}`] }));
      assert(typeof current.version === 'string' && STABLE_VERSION.test(current.version));
      assert.equal(current.name, releaseIdentity(`v${current.version}`).directoryId);
      const currentRef = versionedRef(current.version);
      assert.equal(remoteRefs([currentRef]).get(currentRef), latest, 'Claude latest must match a versioned tag.');
      const order = compareVersions(version, current.version);
      if (order < 0) return { status: 'superseded', commit };
      if (order === 0) {
        assert.equal(latest, commit, 'The rolling tag already has a different bundle for this version.');
        return { status: 'unchanged', commit };
      }
    }

    if (confirmLatest() !== tag) return { status: 'superseded', commit };
    git({
      args: [
        'push',
        '--atomic',
        '--no-follow-tags',
        `--force-with-lease=${CLAUDE_DIRECTORY_LATEST}:${latest ?? ''}`,
        'origin',
        `${commit}:${fixed}`,
        `${commit}:${CLAUDE_DIRECTORY_LATEST}`,
      ],
    });
    return { status: 'published', commit };
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
};

if (import.meta.main) {
  const {
    GITHUB_REPOSITORY: repository,
    GITHUB_REF,
    GH_TOKEN,
    TAG,
    COMMIT,
    RUNNER_TEMP,
    DIRECTORY_SHA256,
  } = process.env;
  assert(repository && /^[\w.-]+\/[\w.-]+$/.test(repository));
  assert(TAG && COMMIT && RUNNER_TEMP && GH_TOKEN && DIRECTORY_SHA256);
  assert.equal(GITHUB_REF, `refs/heads/${RELEASE_BRANCH}`);
  const api = (route: string) =>
    JSON.parse(execFileSync('gh', ['api', `repos/${repository}${route}`], { encoding: 'utf8' }));
  const upstream = api('');
  assert.equal(upstream.id, TOOLKIT_REPOSITORY_ID);
  const origin = execFileSync('git', ['remote', 'get-url', '--push', 'origin'], { cwd: ROOT, encoding: 'utf8' }).trim();
  const url = `https://github.com/${repository}`;
  assert(origin === url || origin === `${url}.git`, 'Expected the canonical HTTPS push remote.');
  const result = await publishClaudeDirectory({
    root: ROOT,
    bundle: path.join(RUNNER_TEMP, 'claude-directory-bundle'),
    archive: path.join(RUNNER_TEMP, `claude-directory-${TAG}.zip`),
    tag: TAG,
    sourceCommit: COMMIT,
    zipSha256: DIRECTORY_SHA256,
    confirmLatest: () => api('/releases/latest').tag_name,
    gitEnv: {
      GIT_CONFIG_COUNT: '1',
      GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader',
      GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${Buffer.from(`x-access-token:${GH_TOKEN}`).toString('base64')}`,
      GIT_TERMINAL_PROMPT: '0',
    },
  });
  console.log(`Claude Directory ${TAG}: ${result.status} (${result.commit}, ZIP SHA-256 ${DIRECTORY_SHA256}).`);
}
