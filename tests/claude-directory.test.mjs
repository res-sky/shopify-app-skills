import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { CLAUDE_DIRECTORY_LATEST, CLAUDE_DIRECTORY_MANIFEST } from '../scripts/claude-directory.constants.ts';
import { publishClaudeDirectory } from '../scripts/publish-claude-directory.ts';

const fixture = async (context) => {
  const scratch = await mkdtemp(path.join(tmpdir(), 'claude-directory-test-'));
  context.after(() => rm(scratch, { recursive: true, force: true }));
  const root = path.join(scratch, 'repo');
  const remote = path.join(scratch, 'remote.git');
  const git = (...args) =>
    execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  await mkdir(root);
  git('init', '--quiet');
  git('init', '--bare', '--quiet', remote);
  git('remote', 'add', 'origin', remote);
  git(
    '-c',
    'user.name=Test',
    '-c',
    'user.email=test@example.invalid',
    '-c',
    'commit.gpgSign=false',
    'commit',
    '--allow-empty',
    '-m',
    'Source release',
  );
  const sourceCommit = git('rev-parse', 'HEAD');
  const bundleFor = async (version, label = version) => {
    const bundle = path.join(scratch, label);
    const archive = path.join(scratch, `${label}.zip`);
    const tag = `v${version}`;
    if (!git('tag', '--list', tag)) git('tag', tag);
    await mkdir(path.join(bundle, '.claude-plugin'), { recursive: true });
    await writeFile(
      path.join(bundle, CLAUDE_DIRECTORY_MANIFEST),
      JSON.stringify({ name: version === '0.3.3' ? 'mix-systems-app-engineering' : 'skill-mix', version }),
    );
    await writeFile(path.join(bundle, 'README.md'), `# ${label}\n`);
    execFileSync(
      'python3',
      [
        '-c',
        `import sys,zipfile
with zipfile.ZipFile(sys.argv[1], 'x') as archive:
 for name in sys.argv[2:]:
  archive.write(name, name)
`,
        archive,
        CLAUDE_DIRECTORY_MANIFEST,
        'README.md',
      ],
      { cwd: bundle },
    );
    const zipSha256 = createHash('sha256')
      .update(await readFile(archive))
      .digest('hex');
    return { root, bundle, archive, tag, sourceCommit, zipSha256, confirmLatest: () => tag };
  };
  const ref = (tag) => git('ls-remote', '--refs', 'origin', tag).split('\t')[0];
  return { git, bundleFor, ref };
};

test('Claude tags bootstrap together, retry idempotently and keep earlier versions immutable', async (context) => {
  const { git, bundleFor, ref } = await fixture(context);
  const first = await bundleFor('0.3.3');
  const initial = await publishClaudeDirectory(first);
  assert.equal(initial.status, 'published');
  assert.equal(git('rev-list', '--parents', '-n', '1', initial.commit), initial.commit);
  assert.equal(ref('refs/tags/claude-v0.3.3'), initial.commit);
  assert.equal(ref(CLAUDE_DIRECTORY_LATEST), initial.commit);
  assert.deepEqual(await publishClaudeDirectory(first), { ...initial, status: 'unchanged' });

  const next = await bundleFor('0.3.4');
  const upgrade = await publishClaudeDirectory(next);
  assert.equal(upgrade.status, 'published');
  assert.equal(ref(CLAUDE_DIRECTORY_LATEST), upgrade.commit);
  assert.equal(ref('refs/tags/claude-v0.3.3'), initial.commit);
  assert.deepEqual(await publishClaudeDirectory(first), { ...initial, status: 'superseded' });
  const conflicting = await bundleFor('0.3.4', 'conflicting');
  await assert.rejects(publishClaudeDirectory(conflicting), /different bundle/);
  assert.equal(ref('refs/tags/claude-v0.3.4'), upgrade.commit);
  assert.equal(ref(CLAUDE_DIRECTORY_LATEST), upgrade.commit);
});

test('Claude tags stay unchanged after altered bytes, release drift or a lost rolling-tag lease', async (context) => {
  const { git, bundleFor, ref } = await fixture(context);
  const first = await bundleFor('0.3.3');
  const initial = await publishClaudeDirectory(first);
  const next = await bundleFor('0.3.4');
  await writeFile(path.join(next.bundle, 'README.md'), '# Modified after validation\n');
  await assert.rejects(publishClaudeDirectory(next), /compare|Command failed/);
  assert.equal(ref('refs/tags/claude-v0.3.4'), '');
  assert.equal(ref(CLAUDE_DIRECTORY_LATEST), initial.commit);

  const clean = await bundleFor('0.3.4', 'clean');
  const future = await bundleFor('0.3.5');
  const winner = await publishClaudeDirectory({ ...future, confirmLatest: () => 'v0.3.6' });
  assert.equal(winner.status, 'superseded');
  assert.equal(ref('refs/tags/claude-v0.3.5'), '');
  await assert.rejects(
    publishClaudeDirectory({
      ...clean,
      confirmLatest: () => {
        git(
          'push',
          '--atomic',
          `--force-with-lease=${CLAUDE_DIRECTORY_LATEST}:${initial.commit}`,
          'origin',
          `${winner.commit}:refs/tags/claude-v0.3.5`,
          `${winner.commit}:${CLAUDE_DIRECTORY_LATEST}`,
        );
        return clean.tag;
      },
    }),
    /stale info|atomic push failed/,
  );
  assert.equal(ref('refs/tags/claude-v0.3.4'), '');
  assert.equal(ref('refs/tags/claude-v0.3.5'), winner.commit);
  assert.equal(ref(CLAUDE_DIRECTORY_LATEST), winner.commit);
});
