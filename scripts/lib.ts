import { readdir, readFile, lstat } from 'node:fs/promises';
import path from 'node:path';
import { parseDocument } from 'yaml';
import type { FilesIn, IsInside, ParseYaml, ReadJson, SkillFrontmatter, SkillMetadata, SkillsIn } from './lib.types.ts';

export const json: ReadJson = async (file) => JSON.parse(await readFile(file, 'utf8'));
export const isInside: IsInside = (root, file) => {
  const relative = path.relative(root, file);
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
};

export const parseYaml: ParseYaml = (text, file) => {
  const document = parseDocument(text, { uniqueKeys: true });
  if (document.errors.length) throw new Error(`${file}: ${document.errors[0].message}`);
  return document.toJS();
};

const frontmatter = (text: string, file: string) => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  if (!match) throw new Error(`${file}: missing YAML frontmatter`);
  return parseYaml<SkillFrontmatter>(match[1], file);
};

export const filesIn: FilesIn = async (root) => {
  const result: string[] = [];
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const file = path.join(root, entry.name);
    const stat = await lstat(file);
    if (stat.isSymbolicLink()) throw new Error(`Symlinks are not packaged: ${file}`);
    if (stat.isDirectory()) result.push(...(await filesIn(file)));
    else if (stat.isFile()) result.push(file);
  }
  return result.sort();
};

export const skillsIn: SkillsIn = async (root) => {
  const directory = path.join(root, 'skills');
  const entries = await readdir(directory, { withFileTypes: true });
  const skills: SkillMetadata[] = [];
  for (const entry of entries.filter((item) => item.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    const file = path.join(directory, entry.name, 'SKILL.md');
    const data = frontmatter(await readFile(file, 'utf8'), file);
    skills.push({ ...data, folder: entry.name, file });
  }
  return skills;
};
