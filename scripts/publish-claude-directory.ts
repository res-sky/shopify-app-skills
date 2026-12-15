import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { CLAUDE_DIRECTORY_LATEST, CLAUDE_DIRECTORY_MANIFEST } from './claude-directory.constants.ts';
import { ROOT } from './lib.constants.ts';
import { json } from './lib.ts';
import type { PublishClaudeDirectory } from './publish-claude-directory.types.ts';
import { bundleCommit, compareVersions, releaseGit, remoteTags, verifyBundleCommit } from './release-git.ts';
import { releaseIdentity } from './release-identity.ts';
import { RELEASE_BRANCH, STABLE_VERSION, TOOLKIT_REPOSITORY_ID } from './release.constants.ts';

const versionedRef = (version: string) => `refs/tags/claude-v${version}`;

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
  const git = releaseGit({ root, gitEnv });
  assert.equal(git({ args: ['rev-parse', '--verify', `refs/tags/${tag}^{commit}`] }), sourceCommit);
  const commit = await bundleCommit({
    git,
    bundle,
    sourceCommit,
    message: `Claude Directory ${tag}\n\nSource: ${sourceCommit}\nArchive SHA-256: ${zipSha256}`,
  });
  verifyBundleCommit({ root, archive, commit, sha256: zipSha256 });

  const fixed = versionedRef(version);
  const refs = remoteTags(git, [fixed, CLAUDE_DIRECTORY_LATEST]);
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
    assert.equal(remoteTags(git, [currentRef]).get(currentRef), latest, 'Claude latest must match a versioned tag.');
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
