import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { filesIn } from './lib.ts';
import type { BundleCommit, CompareVersions, ReleaseGit, RemoteTags, VerifyBundleCommit } from './release-git.types.ts';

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
 assert sorted(names) == sorted(member.filename for member in approved.infolist() if not member.is_dir()), 'Tagged file list differs from the verified ZIP'
`;

export const releaseGit: ReleaseGit =
  ({ root, gitEnv }) =>
  ({ args, env, input }) =>
    execFileSync('git', args, {
      cwd: root,
      env: { ...process.env, ...gitEnv, ...env },
      encoding: 'utf8',
      input,
    }).trim();

export const bundleCommit: BundleCommit = async ({ git, bundle, sourceCommit, message }) => {
  const date = git({ args: ['show', '-s', '--format=%cI', sourceCommit] });
  const scratch = await mkdtemp(path.join(tmpdir(), 'release-bundle-index-'));
  try {
    const index = { GIT_INDEX_FILE: path.join(scratch, 'index') };
    const entries = (await filesIn(bundle)).map((file) => {
      const blob = git({ args: ['hash-object', '-w', '--no-filters', '--', file] });
      return `100644 ${blob}\t${path.relative(bundle, file)}\0`;
    });
    git({ args: ['update-index', '-z', '--index-info'], env: index, input: entries.join('') });
    const tree = git({ args: ['write-tree'], env: index });
    return git({
      args: ['-c', 'commit.gpgSign=false', 'commit-tree', tree, '-m', message],
      env: {
        GIT_AUTHOR_NAME: 'github-actions[bot]',
        GIT_AUTHOR_EMAIL: '41898282+github-actions[bot]@users.noreply.github.com',
        GIT_AUTHOR_DATE: date,
        GIT_COMMITTER_NAME: 'github-actions[bot]',
        GIT_COMMITTER_EMAIL: '41898282+github-actions[bot]@users.noreply.github.com',
        GIT_COMMITTER_DATE: date,
      },
    });
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
};

export const remoteTags: RemoteTags = (git, refs) =>
  new Map(
    git({ args: ['ls-remote', '--refs', 'origin', ...refs] })
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [sha, ref] = line.split('\t');
        return [ref, sha];
      }),
  );

export const compareVersions: CompareVersions = (first, second) => {
  const right = second.split('.').map(BigInt);
  const difference = first
    .split('.')
    .map(BigInt)
    .map((part, index) => part - right[index])
    .find((part) => part !== 0n);
  return difference === undefined ? 0 : difference < 0n ? -1 : 1;
};

export const verifyBundleCommit: VerifyBundleCommit = ({ root, archive, commit, sha256 }) => {
  const tree = execFileSync('git', ['archive', '--format=tar', commit], {
    cwd: root,
    maxBuffer: 64 * 1024 * 1024,
  });
  execFileSync('python3', ['-c', compareArchives, archive, sha256], { input: tree });
};
