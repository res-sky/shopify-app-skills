import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const surfaces = {
  general: { commands: ['node', 'git'], capabilities: ['documentation'] },
  admin: { commands: ['node', 'git'], capabilities: ['documentation', 'admin-surface-validation'] },
  storefront: { commands: ['node', 'git'], capabilities: ['documentation', 'relevant-api-or-theme-validation'] },
  extension: { commands: ['node', 'git', 'shopify'], capabilities: ['documentation', 'extension-validation'] },
  'function-rust': { commands: ['node', 'git', 'shopify', 'cargo'], capabilities: ['documentation', 'function-target-validation'] },
};

export function probeCommand(command) {
  const result = spawnSync(command, ['--version'], { encoding: 'utf8', timeout: 4000, shell: false,
    env: { ...process.env, SHOPIFY_CLI_NO_ANALYTICS: '1', SHOPIFY_CLI_NO_UPDATE_NOTIFIER: '1' } });
  return { command, available: !result.error && result.status === 0,
    version: result.status === 0 ? result.stdout.trim().split('\n')[0].slice(0, 160) : null,
    reason: result.error?.code ?? (result.status === 0 ? null : `exit-${result.status}`) };
}

export async function inspectProject(project, surface = 'general', probe = probeCommand) {
  if (!surfaces[surface]) throw new Error(`Unknown surface. Choose: ${Object.keys(surfaces).join(', ')}`);
  let pkg = null;
  try { pkg = JSON.parse(await readFile(path.join(project, 'package.json'), 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw new Error('Project package.json cannot be parsed'); }
  const commands = surfaces[surface].commands.map(probe);
  return {
    localStatus: commands.every((item) => item.available) ? 'local-probes-passed' : 'missing-local-capability',
    project: path.resolve(project), surface,
    projectToolchain: { engines: pkg?.engines ?? null, packageManager: pkg?.packageManager ?? null,
      scripts: Object.keys(pkg?.scripts ?? {}) },
    commands,
    toolkit: { state: 'unknown', requiredCapabilities: surfaces[surface].capabilities,
      reason: 'Current-session tool discovery and a successful relevant capability check are required. Local executables do not establish loaded Toolkit readiness.' },
    actionsPerformed: [],
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { values } = parseArgs({ options: { project: { type: 'string', default: process.cwd() }, surface: { type: 'string', default: 'general' }, help: { type: 'boolean', short: 'h' } } });
  if (values.help) process.stdout.write('doctor.mjs --project <directory> --surface general|admin|storefront|extension|function-rust\nRead-only local probes; chat Toolkit state always requires separate verification.\n');
  else {
    const result = await inspectProject(values.project, values.surface);
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    if (result.localStatus !== 'local-probes-passed') process.exitCode = 2;
  }
}
