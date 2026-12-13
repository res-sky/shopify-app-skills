import assert from 'node:assert/strict';
import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT } from './lib.constants.ts';
import { filesIn, isInside, json, parseYaml, skillsIn } from './lib.ts';
import type { PluginIdentity, PluginManifest } from './lib.types.ts';
import {
  CLAUDE_URL_FIELDS,
  PACKAGE_HOSTS,
  SETUP_HELPER_DIRECTORY,
  SETUP_HELPER_FILES,
  SETUP_HELPER_SCOPE,
  SETUP_HELPER_SCOPE_FILE,
  SETUP_HELPER_SCRIPT,
} from './package.constants.ts';
import { PACKAGE_IDENTIFIER_PATTERN, PACKAGE_VERSION_PATTERN } from './release.constants.ts';
import type {
  AssertPngParams,
  ClaudeManifest,
  CodexManifest,
  ContainedResource,
  ValidateBuild,
  ValidatePackage,
} from './validate.types.ts';

const categories = new Set([
  'Business & Operations',
  'Communication',
  'Creativity',
  'Data & Analytics',
  'Developer Tools',
  'Education & Research',
  'Entertainment',
  'Finance',
  'Healthcare',
  'Other',
  'Productivity',
  'Scientific Research',
  'Security',
  'Travel',
]);

const check: (condition: unknown, message: string) => asserts condition = (condition, message) => {
  if (!condition) throw new Error(message);
};

export const containedResource: ContainedResource = async (root, value) => {
  check(typeof value === 'string' && value.startsWith('./'), `Resource must start with ./: ${value}`);
  check(!value.split('/').includes('..'), `Resource cannot traverse: ${value}`);
  const file = path.resolve(root, value);
  check(isInside(root, file), `Resource escapes package: ${value}`);
  await access(file);
  return file;
};

const assertPng = async ({ root, value, minDimension }: AssertPngParams) => {
  const file = await containedResource(root, value);
  const image = await readFile(file);
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  check(image.length <= 5 * 1024 * 1024, `Icon exceeds 5 MiB: ${value}`);
  check(image.length >= 24 && image.subarray(0, 8).equals(signature), `Icon must be a PNG: ${value}`);
  const width = image.readUInt32BE(16);
  const height = image.readUInt32BE(20);
  check(
    width === height && width >= minDimension,
    `Icon must be square and at least ${minDimension}x${minDimension}: ${value}`,
  );
};

export const validatePackage: ValidatePackage = async (root, host = 'openai') => {
  const allFiles = await filesIn(root);
  check(allFiles.length > 0, 'Empty package');
  const manifestPath = host === 'claude' ? '.claude-plugin/plugin.json' : 'plugin.json';
  const manifest = await json<PluginIdentity & { hooks?: unknown; apps?: unknown; dependencies?: unknown }>(
    path.join(root, manifestPath),
  );
  check(PACKAGE_IDENTIFIER_PATTERN.test(manifest.name ?? '') && manifest.name.length <= 64, 'Invalid plugin name');
  check(PACKAGE_VERSION_PATTERN.test(manifest.version ?? ''), 'Invalid plugin version');
  check(typeof manifest.description === 'string' && manifest.description.trim(), 'Missing plugin description');
  check(manifest.author?.name?.trim(), 'Missing local publisher label');
  check(manifest.license === 'MIT', 'Public package must declare the selected MIT license');
  check(
    !manifest.hooks && !manifest.apps && !manifest.dependencies,
    'Expected a skills-only package without native hard dependencies',
  );
  let displayName: string;
  if (host === 'openai') {
    const portable = manifest as PluginManifest;
    const allowed = new Set([
      '$schema',
      'name',
      'version',
      'description',
      'author',
      'keywords',
      'homepage',
      'repository',
      'license',
      'extensions',
    ]);
    for (const key of Object.keys(manifest)) check(allowed.has(key), `Unexpected portable root field: ${key}`);
    check(
      portable.$schema === 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',
      'Incorrect portable schema',
    );
    const settings = portable.extensions?.['com.openai'];
    check(settings && settings.requires_local_executor === true, 'Expected desktop execution requirement');
    check(
      Array.isArray(settings.publication?.countries) && settings.publication.countries.length === 0,
      'Expected all supported countries',
    );
    check(!settings.apps && !settings.hooks, 'Public-incompatible component unexpectedly included');
    const ui = settings.interface;
    for (const key of ['displayName', 'shortDescription', 'longDescription', 'developerName'] as const)
      check(typeof ui?.[key] === 'string' && ui[key].trim(), `Missing interface ${key}`);
    displayName = ui.displayName;
    check(ui.displayName.length <= 80, 'Package display name exceeds 80 characters');
    check(ui.shortDescription.length <= 30, 'Listing subtitle exceeds 30 characters');
    check(ui.longDescription.length <= 4000, 'Listing description exceeds 4000 characters');
    check(ui.developerName.length <= 80, 'Listing developer name exceeds 80 characters');
    check(categories.has(ui.category), 'Unsupported category');
    check(
      Array.isArray(ui.capabilities) && ui.capabilities.every((item) => typeof item === 'string' && item.trim()),
      'Invalid capabilities',
    );
    check(
      Array.isArray(ui.defaultPrompt) &&
        ui.defaultPrompt.length <= 3 &&
        ui.defaultPrompt.every((item) => typeof item === 'string' && item.length <= 128),
      'Invalid starter prompts',
    );
    check(
      new Set(ui.defaultPrompt.map((item) => item.trim().replace(/\s+/g, ' '))).size === ui.defaultPrompt.length,
      'Duplicate starter prompts',
    );
    await assertPng({ root, value: ui.logo, minDimension: 256 });
    await assertPng({ root, value: ui.composerIcon, minDimension: 48 });
    if (settings.onboardingSkill) await containedResource(root, settings.onboardingSkill);
    const overlay = await json<CodexManifest>(path.join(root, '.codex-plugin/plugin.json'));
    for (const key of ['name', 'version', 'description', 'author', 'license'] as const)
      assert.deepEqual(overlay[key], manifest[key], `Compatibility ${key} differs`);
    assert.deepEqual(overlay.interface, ui, 'Compatibility presentation differs');
    check(overlay.requires_local_executor === true && overlay.skills === './skills/', 'Compatibility loading differs');
    check(
      overlay.extensions?.['com.openai']?.onboardingSkill === settings.onboardingSkill,
      'Compatibility onboarding skill differs',
    );
  } else {
    const claude = manifest as ClaudeManifest;
    const allowed = new Set([
      'name',
      'displayName',
      'version',
      'description',
      'author',
      'license',
      'icon',
      'keywords',
      'homepage',
      'repository',
      'documentationUrl',
      'supportUrl',
      'privacyPolicyUrl',
      'termsOfServiceUrl',
    ]);
    for (const key of Object.keys(manifest)) check(allowed.has(key), `Unexpected Claude field: ${key}`);
    check(typeof claude.displayName === 'string' && claude.displayName.trim(), 'Missing Claude display name');
    displayName = claude.displayName;
    check(manifest.author.name === 'Mix Systems', 'Claude publisher label is out of sync');
    await assertPng({ root, value: claude.icon, minDimension: 48 });
    for (const key of CLAUDE_URL_FIELDS) {
      const url = claude[key];
      if (url !== undefined) check(String(url).startsWith('https://'), `Claude ${key} must be an HTTPS URL`);
    }
    const marketplace = await json<{ name: string; description: string; plugins: { name: string; source: string }[] }>(
      path.join(root, '.claude-plugin/marketplace.json'),
    );
    check(
      marketplace.name === 'mix-systems-shopify' && marketplace.plugins?.length === 1,
      'Claude public marketplace metadata is invalid',
    );
    check(
      typeof marketplace.description === 'string' && marketplace.description.trim(),
      'Claude marketplace description is required',
    );
    check(
      marketplace.plugins[0].name === manifest.name && marketplace.plugins[0].source === './',
      'Claude marketplace entry differs from plugin identity',
    );
  }
  const helperDirectory = path.join(root, SETUP_HELPER_DIRECTORY);
  assert.deepEqual((await readdir(helperDirectory)).sort(), SETUP_HELPER_FILES, 'Unexpected setup helper files');
  assert.deepEqual(
    await json(path.join(helperDirectory, SETUP_HELPER_SCOPE_FILE)),
    SETUP_HELPER_SCOPE,
    'Setup helper must use an explicit ESM scope',
  );
  const skills = await skillsIn(root);
  check(skills.length > 0, 'No skills');
  const names = new Set<string>();
  for (const skill of skills) {
    check(
      PACKAGE_IDENTIFIER_PATTERN.test(skill.name ?? '') && skill.name.length <= 64 && skill.folder === skill.name,
      `Invalid skill identity: ${skill.folder}`,
    );
    check(!names.has(skill.name), `Duplicate skill: ${skill.name}`);
    names.add(skill.name);
    check(
      typeof skill.description === 'string' && skill.description.trim() && skill.description.length <= 1024,
      `Invalid description: ${skill.name}`,
    );
    const text = await readFile(skill.file, 'utf8');
    check(text.length <= 1024 * 1024, `Oversized skill: ${skill.name}`);
    if (host === 'openai') {
      const uiFile = path.join(path.dirname(skill.file), 'agents/openai.yaml');
      const metadata = parseYaml<{
        interface?: { display_name?: string; short_description?: string; default_prompt?: string };
      }>(await readFile(uiFile, 'utf8'), uiFile);
      const ui = metadata.interface;
      check(ui?.display_name?.trim(), `Missing UI title: ${skill.name}`);
      const summaryLength = ui?.short_description?.length ?? 0;
      check(summaryLength >= 25 && summaryLength <= 64, `Invalid UI summary length: ${skill.name}`);
      check(ui?.default_prompt?.includes(`$${skill.name}`), `Prompt omits skill: ${skill.name}`);
    }
  }
  for (const file of allFiles) {
    const relative = path.relative(root, file).split(path.sep).join('/');
    check(
      !/(^|\/)(node_modules|evals|tests|artifacts|test-results)(\/|$)/.test(relative),
      `Authoring content leaked: ${relative}`,
    );
    if (!/\.(md|m?js|json|ya?ml|svg)$/.test(file)) continue;
    const text = await readFile(file, 'utf8');
    check(
      !/\/Users\/|\/home\/[A-Za-z0-9_-]+\/|\.codex\/plugins\/cache\//.test(text),
      `Personal path leaked: ${relative}`,
    );
    check(!/\b(TODO|TBD|FIXME|SKILL_NAME)\b/.test(text), `Unfinished scaffold: ${relative}`);
    if (!file.endsWith('.md')) continue;
    for (const match of text.matchAll(/\]\(([^)]+)\)/g)) {
      const target = match[1].split('#')[0];
      if (!target || /^https?:\/\//.test(target)) continue;
      check(!path.isAbsolute(target), `Absolute resource link: ${relative} -> ${target}`);
      const destination = path.resolve(path.dirname(file), target);
      check(isInside(root, destination), `Link escapes package: ${relative} -> ${target}`);
      await access(destination);
    }
  }
  const readme = await readFile(path.join(root, 'README.md'), 'utf8');
  check(readme.split(/\s+/).length >= 40, 'README too short');
  check(
    !/private pilot|unlicensed|no public redistribution/i.test(readme),
    'Private-pilot copy remains in release README',
  );
  return {
    name: manifest.name,
    displayName,
    version: manifest.version,
    skills: [...names].sort(),
    files: allFiles.length,
  };
};

export const validateBuild: ValidateBuild = async (root = ROOT) => {
  const claude = await validatePackage(path.join(root, 'dist/claude'), 'claude');
  const openai = await validatePackage(path.join(root, 'dist/openai'), 'openai');
  assert.deepEqual(claude.skills, openai.skills, 'Host skill inventories differ');
  assert.equal(claude.version, openai.version, 'Host versions differ');
  const source = await json<PluginManifest>(path.join(root, 'plugin.json'));
  assert.equal(source.version, openai.version, 'Build is stale');
  for (const host of PACKAGE_HOSTS) {
    const build = host === 'claude' ? claude : openai;
    assert.equal(build.name, source.name, `${host} plugin ID differs from source`);
    assert.equal(
      build.displayName,
      source.extensions['com.openai'].interface.displayName,
      `${host} display name differs from source`,
    );
    const shipped = await filesIn(path.join(root, 'dist', host));
    for (const file of shipped) {
      const relative = path.relative(path.join(root, 'dist', host), file);
      if (!relative.startsWith(`skills${path.sep}`) && !relative.startsWith(`references${path.sep}`)) continue;
      if (relative.includes(`${path.sep}agents${path.sep}`)) continue;
      if (path.dirname(relative) === SETUP_HELPER_DIRECTORY && SETUP_HELPER_FILES.includes(path.basename(relative)))
        continue;
      assert.deepEqual(
        await readFile(file),
        await readFile(path.join(root, relative)),
        `Stale ${host} resource: ${relative}`,
      );
    }
  }
  const helper = path.join(SETUP_HELPER_DIRECTORY, SETUP_HELPER_SCRIPT);
  assert.deepEqual(
    await readFile(path.join(root, 'dist/claude', helper)),
    await readFile(path.join(root, 'dist/openai', helper)),
    'Compiled setup helpers differ',
  );
  return { claude, openai };
};

if (import.meta.main ?? (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]))) {
  const results = await validateBuild();
  process.stdout.write(
    `Validated both packages: ${results.openai.skills.length} skills, matching versions and contained resources.\n`,
  );
}
