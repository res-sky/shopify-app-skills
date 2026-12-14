export type GitParams = {
  args: string[];
  env?: NodeJS.ProcessEnv;
  input?: string;
};

export type PublishClaudeDirectoryParams = {
  root: string;
  bundle: string;
  archive: string;
  tag: string;
  sourceCommit: string;
  zipSha256: string;
  confirmLatest: () => string;
  gitEnv?: NodeJS.ProcessEnv;
};

export type PublishClaudeDirectory = (params: PublishClaudeDirectoryParams) => Promise<{
  status: 'published' | 'unchanged' | 'superseded';
  commit: string;
}>;
