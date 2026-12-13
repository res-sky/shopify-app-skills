export type BuildResult = {
  version: string;
  skills: string[];
  destination: string;
};

export type Build = (root?: string) => Promise<BuildResult>;
