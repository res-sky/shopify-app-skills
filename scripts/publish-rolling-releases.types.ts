import type { DistributionReceipt } from './stage-marketplace.types.ts';

export type RollingTag = 'claude-latest' | 'openai-latest';

export type GitHubRelease = {
  id: number;
  tag_name: string;
  name: string | null;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  immutable: boolean;
  published_at: string | null;
};

export type ReleaseFields = {
  name: string;
  body: string;
  draft: false;
  prerelease: false;
  make_latest: 'false';
};

export type GitHubReleases = {
  latest: () => Promise<GitHubRelease>;
  find: (tag: RollingTag) => Promise<GitHubRelease | null>;
  write: (params: WriteReleaseParams) => Promise<GitHubRelease>;
};

export type WriteReleaseParams = {
  tag: RollingTag;
  existing: GitHubRelease | null;
  fields: ReleaseFields;
};

export type RollingReleaseParams = {
  root: string;
  repository: string;
  staged: string;
  receipt: DistributionReceipt;
  releases: GitHubReleases;
  gitEnv?: NodeJS.ProcessEnv;
};
export type PublishRollingReleases = (params: RollingReleaseParams) => Promise<'superseded' | 'updated' | 'unchanged'>;

export type GitHubRequestParams = {
  endpoint: string;
  method?: 'GET' | 'POST' | 'PATCH';
  data?: object;
};
