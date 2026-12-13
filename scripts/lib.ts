import { readdir, readFile, lstat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const setupHelperDirectory = path.join('skills', 'setup', 'scripts');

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

export const json = async <T>(file: string): Promise<T> => JSON.parse(await readFile(file, 'utf8'));
export const isInside = (root: string, file: string) => {
  const relative = path.relative(root, file);
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
};

export function parseYaml<T>(text: string, file: string): T {
  const document = parseDocument(text, { uniqueKeys: true });
  if (document.errors.length) throw new Error(`${file}: ${document.errors[0].message}`);
  return document.toJS();
}

function frontmatter(text: string, file: string) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  if (!match) throw new Error(`${file}: missing YAML frontmatter`);
  return parseYaml<{ name: string; description: string }>(match[1], file);
}

export async function filesIn(root: string): Promise<string[]> {
  const result: string[] = [];
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const file = path.join(root, entry.name);
    const stat = await lstat(file);
    if (stat.isSymbolicLink()) throw new Error(`Symlinks are not packaged: ${file}`);
    if (stat.isDirectory()) result.push(...await filesIn(file));
    else if (stat.isFile()) result.push(file);
  }
  return result.sort();
}

export async function skillsIn(root: string) {
  const directory = path.join(root, 'skills');
  const entries = await readdir(directory, { withFileTypes: true });
  const skills = [];
  for (const entry of entries.filter((item) => item.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    const file = path.join(directory, entry.name, 'SKILL.md');
    const data = frontmatter(await readFile(file, 'utf8'), file);
    skills.push({ ...data, folder: entry.name, file });
  }
  return skills;
}
