import path from 'node:path';

export const PACKAGE_HOSTS = ['claude', 'openai'] as const;
export const SETUP_HELPER_DIRECTORY = path.join('skills', 'setup', 'scripts');
export const SETUP_HELPER_SCRIPT = 'doctor.js';
export const SETUP_HELPER_SCOPE_FILE = 'package.json';
export const SETUP_HELPER_FILES: readonly string[] = [SETUP_HELPER_SCRIPT, SETUP_HELPER_SCOPE_FILE];
export const SETUP_HELPER_SCOPE = { type: 'module' } as const;
export const CLAUDE_URL_FIELDS = [
  'homepage',
  'repository',
  'documentationUrl',
  'supportUrl',
  'privacyPolicyUrl',
  'termsOfServiceUrl',
] as const;
