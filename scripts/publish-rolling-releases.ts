import assert from 'node:assert/strict';
import path from 'node:path';
import { CLAUDE_DIRECTORY_LATEST } from './claude-directory.constants.ts';
import { ROOT } from './lib.constants.ts';
import { json } from './lib.ts';
import { MARKETPLACE_RECEIPT } from './marketplace.constants.ts';
import type {
  GitHubRelease,
  GitHubReleases,
  GitHubRequestParams,
  PublishRollingReleases,
  ReleaseFields,
} from './publish-rolling-releases.types.ts';
import { bundleCommit, compareVersions, releaseGit, remoteTags, verifyBundleCommit } from './release-git.ts';
import { releaseIdentity } from './release-identity.ts';
import { RELEASE_BRANCH, RELEASE_CHECKSUM_FILE, STABLE_VERSION, TOOLKIT_REPOSITORY_ID } from './release.constants.ts';
import type { DistributionReceipt } from './stage-marketplace.types.ts';

const codexManifest = '.codex-plugin/plugin.json';
const codexLatest = 'refs/tags/openai-latest';
const managed = '<!-- skill-mix:rolling-release -->';

export const publishRollingReleases: PublishRollingReleases = async ({
  root,
  repository,
  staged,
  receipt,
  releases,
  gitEnv,
}) => {
  const { tag, commit: sourceCommit, packages } = receipt;
  const version = tag.slice(1);
  assert(tag.startsWith('v') && STABLE_VERSION.test(version));
  assert.match(sourceCommit, /^[a-f0-9]{40}$/);
  assert.equal(receipt.repositoryId, TOOLKIT_REPOSITORY_ID);
  assert.match(repository, /^[\w.-]+\/[\w.-]+$/);
  const current = async () => {
    const release = await releases.latest();
    assert(
      release.tag_name.startsWith('v') &&
        STABLE_VERSION.test(release.tag_name.slice(1)) &&
        release.published_at &&
        !release.draft &&
        !release.prerelease,
      'GitHub Latest must be a published, canonical stable release.',
    );
    return release.tag_name === tag;
  };
  if (!(await current())) return 'superseded';

  const { packageId } = releaseIdentity(tag);
  const claude = packages.find(({ host }) => host === 'claude');
  const openai = packages.find(({ host }) => host === 'openai');
  assert.equal(packages.length, 2);
  assert(claude && openai);
  for (const entry of [claude, openai]) {
    assert.equal(entry.filename, `${packageId}-${entry.host}-${version}.zip`);
    assert.match(entry.sha256, /^[a-f0-9]{64}$/);
  }
  const git = releaseGit({ root, gitEnv });
  const claudeVersioned = `refs/tags/claude-${tag}`;
  const stable = `refs/tags/${tag}`;
  const aliases = [CLAUDE_DIRECTORY_LATEST, claudeVersioned, codexLatest, stable];
  const refs = remoteTags(git, aliases);
  assert.equal(refs.get(stable), sourceCommit, 'The canonical source tag changed.');
  const claudeCommit = refs.get(claudeVersioned);
  assert(
    claudeCommit && refs.get(CLAUDE_DIRECTORY_LATEST) === claudeCommit,
    'Claude latest must match its versioned bundle.',
  );
  const previous = refs.get(codexLatest);
  let previousVersion: string | undefined;
  if (previous) {
    git({ args: ['fetch', '--no-tags', 'origin', codexLatest] });
    assert.equal(
      git({ args: ['rev-parse', 'FETCH_HEAD'] }),
      previous,
      'OpenAI latest changed during publication. Rerun.',
    );
    const old: { name: unknown; version: unknown } = JSON.parse(
      git({ args: ['show', `${previous}:${codexManifest}`] }),
    );
    assert(typeof old.version === 'string' && STABLE_VERSION.test(old.version));
    previousVersion = old.version;
    assert.equal(old.name, releaseIdentity(`v${previousVersion}`).packageId);
    if (compareVersions(version, previousVersion) < 0) return 'superseded';
  }

  const repoUrl = `https://github.com/${repository}`;
  const canonical = `${repoUrl}/releases/tag/${tag}`;
  const download = `${repoUrl}/releases/download/${tag}`;
  const footer = `[Canonical release](${canonical}) · [Published checksums](${download}/${RELEASE_CHECKSUM_FILE})`;
  const entries = [
    {
      tag: 'claude-latest',
      name: 'Claude Latest',
      body: [
        `[Download the Claude Code plugin ZIP](${download}/${claude.filename}) for **${tag}**.`,
        `SHA-256: \`${claude.sha256}\`.`,
        `The Git tag contains the separate [Claude Directory source bundle](${repoUrl}/tree/claude-${tag}). Use the plugin ZIP above for ordinary Claude Code installation.`,
      ],
    },
    {
      tag: 'openai-latest',
      name: 'OpenAI Latest',
      body: [
        `[Download the Codex plugin ZIP](${download}/${openai.filename}) for **${tag}**.`,
        `SHA-256: \`${openai.sha256}\`.`,
        'The Git tag contains the verified Codex ZIP payload at the repository root.',
      ],
    },
  ] as const;
  const records = await Promise.all(entries.map(({ tag: alias }) => releases.find(alias)));
  for (const [index, record] of records.entries()) {
    if (!record) continue;
    assert.equal(record.tag_name, entries[index].tag);
    assert(
      !record.immutable && !record.draft && !record.prerelease && record.body?.startsWith(managed),
      `Refusing to overwrite an unmanaged or immutable release for ${record.tag_name}.`,
    );
  }

  const codexCommit = await bundleCommit({
    git,
    bundle: path.join(staged, 'plugins/openai'),
    sourceCommit,
    message: `OpenAI plugin ${tag}\n\nSource: ${sourceCommit}\nArchive SHA-256: ${openai.sha256}`,
  });
  verifyBundleCommit({
    root,
    archive: path.join(staged, 'archives', openai.filename),
    commit: codexCommit,
    sha256: openai.sha256,
  });

  if (previousVersion === version) {
    assert.equal(previous, codexCommit, 'OpenAI latest already has a different bundle for this version.');
  }

  if (!(await current())) return 'superseded';
  let changed = previous !== codexCommit;
  if (changed) {
    git({
      args: [
        'push',
        '--no-follow-tags',
        `--force-with-lease=${codexLatest}:${previous ?? ''}`,
        'origin',
        `${codexCommit}:${codexLatest}`,
      ],
    });
  }

  for (const [index, entry] of entries.entries()) {
    if (!(await current())) return 'superseded';
    const live = remoteTags(git, aliases);
    assert(
      live.get(CLAUDE_DIRECTORY_LATEST) === claudeCommit &&
        live.get(claudeVersioned) === claudeCommit &&
        live.get(codexLatest) === codexCommit &&
        live.get(stable) === sourceCommit,
      'A release tag changed during publication. Rerun.',
    );
    const existing = records[index];
    const fields: ReleaseFields = {
      name: entry.name,
      body: [managed, ...entry.body, footer].join('\n\n'),
      draft: false,
      prerelease: false,
      make_latest: 'false',
    };
    if (existing?.body === fields.body && existing.name === fields.name) continue;
    const saved = await releases.write({ tag: entry.tag, existing, fields });
    assert.equal(saved.tag_name, entry.tag);
    assert.equal(saved.body, fields.body);
    assert.equal(saved.name, fields.name);
    assert(saved.published_at && !saved.draft && !saved.prerelease);
    changed = true;
  }
  if (!(await current())) return 'superseded';
  return changed ? 'updated' : 'unchanged';
};

if (import.meta.main) {
  const { GITHUB_REPOSITORY: repository, GITHUB_REF, GH_TOKEN, TAG, COMMIT, RUNNER_TEMP } = process.env;
  assert(repository && /^[\w.-]+\/[\w.-]+$/.test(repository));
  assert(GH_TOKEN && TAG && COMMIT && RUNNER_TEMP);
  assert.equal(GITHUB_REF, `refs/heads/${RELEASE_BRANCH}`);
  const api = ({ endpoint, method = 'GET', data }: GitHubRequestParams) =>
    fetch(`https://api.github.com/repos/${repository}${endpoint}`, {
      method,
      redirect: 'error',
      signal: AbortSignal.timeout(30_000),
      headers: {
        Authorization: `Bearer ${GH_TOKEN}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2026-03-10',
        'Content-Type': 'application/json',
      },
      body: data === undefined ? undefined : JSON.stringify(data),
    });
  const read = async <T>(response: Response): Promise<T> => {
    assert(response.ok, `GitHub ${new URL(response.url).pathname} returned HTTP ${response.status}.`);
    return response.json() as Promise<T>;
  };
  assert.equal((await read<{ id: number }>(await api({ endpoint: '' }))).id, TOOLKIT_REPOSITORY_ID);
  const git = releaseGit({ root: ROOT });
  const origin = git({ args: ['remote', 'get-url', '--push', 'origin'] });
  const url = `https://github.com/${repository}`;
  assert(origin === url || origin === `${url}.git`, 'Expected the canonical HTTPS push remote.');
  const releases: GitHubReleases = {
    latest: async () => read(await api({ endpoint: '/releases/latest' })),
    find: async (alias) => {
      const response = await api({ endpoint: `/releases/tags/${alias}` });
      return response.status === 404 ? null : read<GitHubRelease>(response);
    },
    write: async ({ tag, existing, fields }) =>
      read(
        existing
          ? await api({ endpoint: `/releases/${existing.id}`, method: 'PATCH', data: fields })
          : await api({ endpoint: '/releases', method: 'POST', data: { ...fields, tag_name: tag } }),
      ),
  };
  const staged = path.join(RUNNER_TEMP, 'claude-directory-release');
  const receipt = await json<DistributionReceipt>(path.join(staged, MARKETPLACE_RECEIPT));
  assert.equal(receipt.tag, TAG);
  assert.equal(receipt.commit, COMMIT);
  const result = await publishRollingReleases({
    root: ROOT,
    repository,
    staged,
    receipt,
    releases,
    gitEnv: {
      GIT_CONFIG_COUNT: '1',
      GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader',
      GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${Buffer.from(`x-access-token:${GH_TOKEN}`).toString('base64')}`,
      GIT_TERMINAL_PROMPT: '0',
    },
  });
  console.log(`Rolling GitHub releases for ${TAG}: ${result}.`);
}
