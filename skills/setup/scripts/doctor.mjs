import { spawnSync } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const surfaces = {
  general: { commands: ['node', 'git'], capabilities: ['documentation'] },
  app: { commands: ['node', 'git', 'shopify'], capabilities: ['documentation', 'app-configuration-validation'] },
  admin: { commands: ['node', 'git'], capabilities: ['documentation', 'admin-surface-validation'] },
  'admin-graphql': { commands: ['node', 'git'], capabilities: ['documentation', 'admin-graphql-validation'] },
  storefront: { commands: ['node', 'git'], capabilities: ['documentation', 'relevant-api-or-theme-validation'] },
  extension: { commands: ['node', 'git', 'shopify'], capabilities: ['documentation', 'extension-validation'] },
  'function-js': { commands: ['node', 'git', 'shopify'], capabilities: ['documentation', 'function-target-validation'] },
  'function-rust': { commands: ['node', 'git', 'shopify', 'cargo'], capabilities: ['documentation', 'function-target-validation'] },
};

export function probeCommand(command, project = process.cwd()) {
  const paths = [path.join(project, 'node_modules', '.bin'), process.env.PATH].filter(Boolean);
  const result = spawnSync(command, ['--version'], {
    cwd: project,
    encoding: 'utf8',
    timeout: 4000,
    shell: false,
    env: { ...process.env, PATH: paths.join(path.delimiter), SHOPIFY_CLI_NO_ANALYTICS: '1', SHOPIFY_CLI_NO_UPDATE_NOTIFIER: '1' },
  });
  return { command, available: !result.error && result.status === 0,
    version: result.status === 0 ? result.stdout.trim().split('\n')[0].slice(0, 160) : null,
    reason: result.error?.code ?? (result.status === 0 ? null : `exit-${result.status}`) };
}

export async function inspectProject(project, surface = 'general', probe = probeCommand) {
  if (!Object.hasOwn(surfaces, surface)) throw new Error(`Unknown surface. Choose: ${Object.keys(surfaces).join(', ')}`);
  const directory = path.resolve(project);
  const projectStat = await stat(directory).catch((error) => {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null;
    throw error;
  });
  if (!projectStat?.isDirectory()) throw new Error(`Project directory does not exist: ${directory}`);

  let pkg = null;
  try {
    const metadata = await readFile(path.join(directory, 'package.json'), 'utf8');
    pkg = JSON.parse(metadata);
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error('Project package.json cannot be parsed', { cause: error });
    if (error.code !== 'ENOENT') throw error;
  }
  const commands = surfaces[surface].commands.map((command) => probe(command, directory));
  return {
    localStatus: commands.every((item) => item.available) ? 'local-probes-passed' : 'missing-local-capability',
    project: directory,
    surface,
    projectToolchain: {
      packageManifest: pkg === null ? 'absent' : 'read',
      engines: pkg?.engines ?? null,
      packageManager: pkg?.packageManager ?? null,
      scripts: Object.keys(pkg?.scripts ?? {}),
      versionCompatibility: 'not-checked',
    },
    commands,
    toolkit: { state: 'unknown', requiredCapabilities: surfaces[surface].capabilities,
      reason: 'Current-session tool discovery and a successful relevant capability check are required. Local executables do not establish loaded Toolkit readiness.' },
    actionsPerformed: [],
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { values } = parseArgs({ options: { project: { type: 'string', default: process.cwd() }, surface: { type: 'string', default: 'general' }, help: { type: 'boolean', short: 'h' } } });
  if (values.help) process.stdout.write(`doctor.mjs --project <directory> --surface ${Object.keys(surfaces).join('|')}\nRead-only command availability probes. Check project version compatibility and chat Toolkit readiness separately.\n`);
  else {
    const result = await inspectProject(values.project, values.surface);
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    if (result.localStatus !== 'local-probes-passed') process.exitCode = 2;
  }
}
