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
