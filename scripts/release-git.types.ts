export type GitParams = {
  args: string[];
  env?: NodeJS.ProcessEnv;
  input?: string;
};

export type Git = (params: GitParams) => string;
export type ReleaseGitParams = { root: string; gitEnv?: NodeJS.ProcessEnv };
export type ReleaseGit = (params: ReleaseGitParams) => Git;

export type BundleCommitParams = {
  git: Git;
  bundle: string;
  sourceCommit: string;
  message: string;
};
export type BundleCommit = (params: BundleCommitParams) => Promise<string>;

export type RemoteTags = (git: Git, refs: string[]) => Map<string, string>;
export type CompareVersions = (first: string, second: string) => number;

export type VerifyBundleCommitParams = {
  root: string;
  archive: string;
  commit: string;
  sha256: string;
};
export type VerifyBundleCommit = (params: VerifyBundleCommitParams) => void;
