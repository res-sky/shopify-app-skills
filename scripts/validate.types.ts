import type { OpenAiSettings, PluginIdentity } from './lib.types.ts';
import type { CLAUDE_URL_FIELDS } from './package.constants.ts';
import type { PackageHost } from './package.types.ts';

export type ClaudeManifest = PluginIdentity & { displayName: string; icon: string } & Partial<
    Record<(typeof CLAUDE_URL_FIELDS)[number], string>
  >;
export type CodexManifest = PluginIdentity &
  Pick<OpenAiSettings, 'interface' | 'requires_local_executor'> & {
    skills: string;
    extensions?: { 'com.openai'?: Pick<OpenAiSettings, 'onboardingSkill'> };
  };

export type AssertPngParams = {
  root: string;
  value: string;
  minDimension: number;
};

export type ValidatePackageResult = {
  name: string;
  displayName: string;
  version: string;
  skills: string[];
  files: number;
};

export type ContainedResource = (root: string, value: string) => Promise<string>;
export type ValidatePackage = (root: string, host?: PackageHost) => Promise<ValidatePackageResult>;
export type ValidateBuild = (root?: string) => Promise<Record<PackageHost, ValidatePackageResult>>;
