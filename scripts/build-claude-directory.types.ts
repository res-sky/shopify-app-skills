export type BuildClaudeDirectoryParams = {
  source: string;
  bundle: string;
  archive: string;
  tag: string;
};

export type BuildClaudeDirectory = (params: BuildClaudeDirectoryParams) => Promise<{
  sha256: string;
  files: number;
  skills: number;
}>;
