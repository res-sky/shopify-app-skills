export type AssociatedPullRequest = {
  number: number;
  title: string;
  merged_at: string | null;
  merge_commit_sha: string | null;
  base: { ref: string; repo: { id: number } };
};

export type TimelineEvent = {
  event: string;
  commit_id?: string;
  label?: { name: string };
};

export type MergedPullRequest = {
  number: number;
  title: string;
  patch: boolean;
};

export type PullRequestLookupParams = {
  commits: string[];
  list: <T>(endpoint: string) => Promise<T[]>;
};

export type FindMergedPullRequests = (params: PullRequestLookupParams) => Promise<MergedPullRequest[]>;

export type ReleaseContext = {
  cwd: string;
  env: NodeJS.ProcessEnv;
  lastRelease: { gitHead?: string };
  nextRelease?: { gitHead: string };
  commits: { hash: string; message: string }[];
};

export type AnalyzeCommits = (config: unknown, context: ReleaseContext) => Promise<'patch' | undefined>;
export type GenerateNotes = (config: unknown, context: ReleaseContext) => Promise<string>;
