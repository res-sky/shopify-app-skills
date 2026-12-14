import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Build } from './build.types.ts';
import { ROOT } from './lib.constants.ts';
import { json, skillsIn } from './lib.ts';
import type { PluginManifest, VersionedPackage } from './lib.types.ts';
import {
  PACKAGE_HOSTS,
  SETUP_HELPER_DIRECTORY,
  SETUP_HELPER_SCOPE,
  SETUP_HELPER_SCOPE_FILE,
  SETUP_HELPER_SCRIPT,
} from './package.constants.ts';

const title = (value: string) =>
  value
    .split('-')
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ');
const skillTitles: Record<string, string | undefined> = {
  'admin-graphql': 'Shopify Admin GraphQL',
  'admin-ui': 'Shopify Embedded Admin UI',
  'api-client': 'Storefront API Client',
  e2e: 'Browser Testing',
  'function-change': 'Shopify Functions',
  sdlc: 'Shopify App Delivery',
  setup: 'Shopify App Setup',
  'storefront-flow': 'Shopper Interactions',
};
const writeJson = async (file: string, data: object) => {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(data, null, 2)}\n`);
};

const compileSetupHelper = async (root: string) => {
  const staging = await mkdtemp(path.join(tmpdir(), 'rss-setup-helper-'));
  try {
    const compiler = fileURLToPath(import.meta.resolve('typescript/bin/tsc'));
    execFileSync(
      process.execPath,
      [compiler, '--project', path.resolve(root, 'tsconfig.doctor.json'), '--outDir', staging],
      { stdio: 'inherit' },
    );
    return await readFile(path.join(staging, SETUP_HELPER_SCRIPT));
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
};

export const build: Build = async (root = ROOT) => {
  const manifest = await json<PluginManifest>(path.join(root, 'plugin.json'));
  const pkg = await json<VersionedPackage>(path.join(root, 'package.json'));
  if (pkg.version !== manifest.version) throw new Error('Package and plugin version differ');
  const skills = await skillsIn(root);
  const destination = path.join(root, 'dist');
  await rm(destination, { recursive: true, force: true });
  const helperSource = path.resolve(root, SETUP_HELPER_DIRECTORY);
  const compiledHelper = await compileSetupHelper(root);
  for (const host of PACKAGE_HOSTS) {
    const directory = path.join(destination, host);
    await mkdir(directory, { recursive: true });
    for (const resource of ['skills', 'references', 'assets', 'LICENSE', 'NOTICE.md']) {
      await cp(path.join(root, resource), path.join(directory, resource), {
        recursive: true,
        dereference: false,
        filter: (source) => path.resolve(source) !== helperSource,
      });
    }
    const helperDirectory = path.join(directory, SETUP_HELPER_DIRECTORY);
    await writeJson(path.join(helperDirectory, SETUP_HELPER_SCOPE_FILE), SETUP_HELPER_SCOPE);
    await writeFile(path.join(helperDirectory, SETUP_HELPER_SCRIPT), compiledHelper);
    await cp(path.join(root, 'docs/release-readme.md'), path.join(directory, 'README.md'));
    if (host === 'openai') {
      for (const skill of skills) {
        const displayName = skillTitles[skill.name] ?? `Shopify ${title(skill.name)}`;
        const ui = [
          'interface:',
          `  display_name: ${JSON.stringify(displayName)}`,
          `  short_description: ${JSON.stringify(`${displayName} workflow and checks`)}`,
          `  default_prompt: ${JSON.stringify(`Use $${skill.name} for the requested Shopify app task.`)}`,
          '',
        ].join('\n');
        const file = path.join(directory, 'skills', skill.name, 'agents', 'openai.yaml');
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, ui);
      }
    }
    const settings = manifest.extensions['com.openai'];
    if (host === 'claude') {
      await writeJson(path.join(directory, '.claude-plugin', 'plugin.json'), {
        name: manifest.name,
        displayName: settings.interface.displayName,
        version: manifest.version,
        description: manifest.description,
        author: manifest.author,
        license: manifest.license,
        icon: settings.interface.logo,
        keywords: manifest.keywords,
      });
      await writeJson(path.join(directory, '.claude-plugin', 'marketplace.json'), {
        name: 'mix-systems-shopify',
        owner: { name: manifest.author.name },
        description: manifest.description,
        plugins: [{ name: manifest.name, source: './', description: manifest.description }],
      });
    } else {
      await writeJson(path.join(directory, 'plugin.json'), manifest);
      await writeJson(path.join(directory, '.codex-plugin', 'plugin.json'), {
        name: manifest.name,
        version: manifest.version,
        description: manifest.description,
        author: manifest.author,
        license: manifest.license,
        skills: './skills/',
        requires_local_executor: settings.requires_local_executor,
        interface: settings.interface,
        extensions: { 'com.openai': { onboardingSkill: settings.onboardingSkill } },
      });
    }
  }
  const entry = { name: manifest.name, version: manifest.version };
  await writeJson(path.join(root, '.claude-plugin', 'marketplace.json'), {
    name: 'res-sky-private',
    owner: manifest.author,
    description: manifest.description,
    plugins: [{ ...entry, source: './dist/claude', description: manifest.description }],
  });
  await writeJson(path.join(root, '.agents', 'plugins', 'marketplace.json'), {
    name: 'res-sky-private',
    interface: { displayName: manifest.extensions['com.openai'].interface.displayName },
    plugins: [
      {
        ...entry,
        source: { source: 'local', path: './dist/openai' },
        policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
        category: 'Developer Tools',
      },
    ],
  });
  return { version: manifest.version, skills: skills.map((skill) => skill.name), destination };
};

if (import.meta.main ?? (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]))) {
  const result = await build();
  process.stdout.write(`Built Claude and OpenAI v${result.version}: ${result.skills.length} skills each.\n`);
}
