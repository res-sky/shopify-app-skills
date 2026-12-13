import { execFileSync } from 'node:child_process';
import { PATCH_RELEASE_LABEL, RELEASE_BRANCH, TOOLKIT_REPOSITORY_ID } from './release.constants.ts';
import type {
  AnalyzeCommits,
  AssociatedPullRequest,
  FindMergedPullRequests,
  GenerateNotes,
  MergedPullRequest,
  ReleaseContext,
  TimelineEvent,
} from './semantic-release-pull-requests.types.ts';

export const findMergedPullRequests: FindMergedPullRequests = async ({ commits, list }) => {
  const merged = new Map<number, MergedPullRequest>();
  for (const commit of commits) {
    const associated = await list<AssociatedPullRequest>(`/commits/${commit}/pulls`);
    for (const pull of associated) {
      if (
        !pull.merged_at ||
        pull.merge_commit_sha !== commit ||
        pull.base.ref !== RELEASE_BRANCH ||
        pull.base.repo.id !== TOOLKIT_REPOSITORY_ID ||
        merged.has(pull.number)
      )
        continue;

      // The timeline freezes the label decision at merge, including when a release is retried.
      const events = await list<TimelineEvent>(`/issues/${pull.number}/timeline`);
      const merge = events.findIndex((entry) => entry.event === 'merged' && entry.commit_id === commit);
      if (merge === -1) throw new Error(`Missing merge event for pull request #${pull.number}.`);
      const label = events
        .slice(0, merge)
        .reverse()
        .find(
          (entry) =>
            entry.label?.name === PATCH_RELEASE_LABEL && (entry.event === 'labeled' || entry.event === 'unlabeled'),
        );
      merged.set(pull.number, { number: pull.number, title: pull.title, patch: label?.event === 'labeled' });
    }
  }
  return [...merged.values()];
};

const pullRequestsInRelease = async ({ cwd, env, lastRelease, nextRelease, commits }: ReleaseContext) => {
  const { GITHUB_REPOSITORY: repository, GITHUB_REPOSITORY_ID: repositoryId, GITHUB_TOKEN, GH_TOKEN } = env;
  if (!repository && !env.GITHUB_ACTIONS) return [];
  const token = GITHUB_TOKEN || GH_TOKEN;
  if (
    !repository ||
    !/^[\w.-]+\/[\w.-]+$/.test(repository) ||
    !token ||
    (repositoryId && Number(repositoryId) !== TOOLKIT_REPOSITORY_ID)
  ) {
    throw new Error('The release label hook requires the toolkit GitHub repository and an authenticated token.');
  }

  const head = nextRelease?.gitHead ?? 'HEAD';
  const revision = lastRelease.gitHead ? `${lastRelease.gitHead}..${head}` : head;
  const eligible = new Set(
    commits.filter(({ message }) => !/\[(?:skip\s+release|release\s+skip)\]/i.test(message)).map(({ hash }) => hash),
  );
  const firstParents = execFileSync('git', ['rev-list', '--first-parent', '--reverse', revision], {
    cwd,
    encoding: 'utf8',
  })
    .trim()
    .split('\n')
    .filter((hash) => eligible.has(hash));
  return findMergedPullRequests({
    commits: firstParents,
    list: async <T>(endpoint: string) => {
      const entries: T[] = [];
      for (let page = 1; ; page++) {
        const response = await fetch(
          `https://api.github.com/repos/${repository}${endpoint}?per_page=100&page=${page}`,
          {
            redirect: 'error',
            headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` },
          },
        );
        if (!response.ok) throw new Error(`GitHub release metadata ${endpoint} returned HTTP ${response.status}.`);
        const batch = (await response.json()) as T[];
        entries.push(...batch);
        if (batch.length < 100) return entries;
      }
    },
  });
};

const noteTitle = (title: string) =>
  title
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[&<>@*_`[\]~\\]/g, (character) => `&#${character.charCodeAt(0)};`);

export const analyzeCommits: AnalyzeCommits = async (_config, context) =>
  (await pullRequestsInRelease(context)).some((pull) => pull.patch) ? 'patch' : undefined;

export const generateNotes: GenerateNotes = async (_config, context) => {
  const pulls = await pullRequestsInRelease(context);
  if (!pulls.some((pull) => pull.patch)) return '';
  const repository = context.env.GITHUB_REPOSITORY;
  return [
    '### Merged pull requests',
    '',
    ...pulls.map(
      ({ number, title }) => `- ${noteTitle(title)} ([#${number}](https://github.com/${repository}/pull/${number}))`,
    ),
  ].join('\n');
};
