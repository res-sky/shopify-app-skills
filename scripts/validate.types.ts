import type { OpenAiSettings, PluginIdentity } from './lib.types.ts';
import type { CLAUDE_URL_FIELDS, PACKAGE_HOSTS } from './package.constants.ts';

export type PackageHost = typeof PACKAGE_HOSTS[number];
export type ClaudeManifest = PluginIdentity
  & { displayName: string; icon: string }
  & Partial<Record<typeof CLAUDE_URL_FIELDS[number], string>>;
export type CodexManifest = PluginIdentity & Pick<OpenAiSettings, 'interface' | 'requires_local_executor'> & {
  skills: string;
  extensions?: { 'com.openai'?: Pick<OpenAiSettings, 'onboardingSkill'> };
};
