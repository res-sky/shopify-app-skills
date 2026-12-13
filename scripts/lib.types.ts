export interface VersionedPackage {
  version: string;
}

export interface PluginIdentity extends VersionedPackage {
  name: string;
  description: string;
  author: { name: string };
  license: string;
}

export interface OpenAiSettings {
  requires_local_executor: boolean;
  onboardingSkill?: string;
  interface: {
    displayName: string;
    shortDescription: string;
    longDescription: string;
    developerName: string;
    category: string;
    capabilities: string[];
    defaultPrompt: string[];
    logo: string;
    composerIcon: string;
  };
  publication: { release_notes: string; countries: string[] };
  apps?: unknown;
  hooks?: unknown;
}

export interface PluginManifest extends PluginIdentity {
  $schema: string;
  keywords: string[];
  extensions: { 'com.openai': OpenAiSettings };
}

export type SkillFrontmatter = {
  name: string;
  description: string;
};

export interface SkillMetadata extends SkillFrontmatter {
  folder: string;
  file: string;
}

export type ReadJson = <T>(file: string) => Promise<T>;
export type IsInside = (root: string, file: string) => boolean;
export type ParseYaml = <T>(text: string, file: string) => T;
export type FilesIn = (root: string) => Promise<string[]>;
export type SkillsIn = (root: string) => Promise<SkillMetadata[]>;
