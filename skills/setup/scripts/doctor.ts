import { spawnSync } from 'node:child_process';
import { accessSync, constants, realpathSync, statSync } from 'node:fs';
import { lstat, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import type { InspectProject, ProbeCommand, ProbeSurface, ProjectPackage, ProjectShopifyCli } from './doctor.types.ts';

const surfaces: Record<string, ProbeSurface> = {
  general: { commands: ['node', 'git'], capabilities: ['documentation'] },
  app: { commands: ['node', 'git', 'shopify'], capabilities: ['documentation', 'app-configuration-validation'] },
  admin: { commands: ['node', 'git'], capabilities: ['documentation', 'admin-surface-validation'] },
  'admin-graphql': { commands: ['node', 'git'], capabilities: ['documentation', 'admin-graphql-validation'] },
  storefront: { commands: ['node', 'git'], capabilities: ['documentation', 'relevant-api-or-theme-validation'] },
  extension: { commands: ['node', 'git', 'shopify'], capabilities: ['documentation', 'extension-validation'] },
  'function-js': {
    commands: ['node', 'git', 'shopify'],
    capabilities: ['documentation', 'function-target-validation'],
  },
  'function-rust': {
    commands: ['node', 'git', 'shopify', 'cargo'],
    capabilities: ['documentation', 'function-target-validation'],
  },
};

const insideProject = (project: string, location: string) => {
  const relative = path.relative(project, location);
  return relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
};

const trustedLocation = (candidate: string, project: string) => {
  const workspaceBin = `${path.sep}node_modules${path.sep}.bin${path.sep}`;
  if (
    !path.isAbsolute(candidate) ||
    insideProject(project, candidate) ||
    `${candidate}${path.sep}`.includes(workspaceBin)
  )
    return null;
  try {
    const location = realpathSync(candidate);
    // Package-manager bins from an enclosing workspace are also project tools.
    return insideProject(project, location) || `${location}${path.sep}`.includes(workspaceBin) ? null : location;
  } catch {
    return null;
  }
};

const trustedExecutable = (candidate: string, project: string) => {
  const location = trustedLocation(candidate, project);
  if (!location) return null;
  try {
    accessSync(location, constants.X_OK);
    // The invoked name selects the command for tools such as Cargo's Rustup proxy.
    return statSync(location).isFile() ? candidate : null;
  } catch {
    return null;
  }
};

export const probeCommand: ProbeCommand = (command, project = process.cwd()) => {
  const projectRoot = realpathSync(project);
  const node = trustedExecutable(process.execPath, projectRoot);
  const paths = [node && path.dirname(node), ...(process.env.PATH ?? '').split(path.delimiter)]
    .filter((entry): entry is string => entry !== null && entry !== '')
    .map((entry) => trustedLocation(entry, projectRoot))
    .filter((entry) => entry !== null);
  // Run native Windows executables directly. Batch shims require a shell.
  const filename = process.platform === 'win32' ? `${command}.exe` : command;
  const executable =
    command === 'node'
      ? node
      : paths.map((entry) => trustedExecutable(path.join(entry, filename), projectRoot)).find(Boolean);
  if (!executable) return { command, available: false, version: null, reason: 'trusted-command-not-found' };

  const env: NodeJS.ProcessEnv = {
    PATH: paths.join(path.delimiter),
    SHOPIFY_CLI_NO_ANALYTICS: '1',
    SHOPIFY_CLI_NO_UPDATE_NOTIFIER: '1',
  };
  for (const key of ['HOME', 'USERPROFILE', 'SystemRoot', 'WINDIR', 'LANG', 'LC_ALL']) {
    if (process.env[key]) env[key] = process.env[key];
  }
  const result = spawnSync(executable, ['--version'], {
    cwd: path.dirname(executable),
    encoding: 'utf8',
    timeout: 4000,
    shell: false,
    env,
  });
  return {
    command,
    available: !result.error && result.status === 0,
    version: result.status === 0 ? result.stdout.trim().split('\n')[0].slice(0, 160) : null,
    reason:
      (result.error as NodeJS.ErrnoException | undefined)?.code ??
      (result.status === 0 ? null : `exit-${result.status}`),
  };
};

const findProjectShopifyCli = async (project: string): Promise<ProjectShopifyCli | null> => {
  const names = process.platform === 'win32' ? ['shopify.cmd', 'shopify.exe', 'shopify'] : ['shopify'];
  for (const name of names) {
    const bin = path.join(project, 'node_modules', '.bin', name);
    try {
      const entry = await lstat(bin);
      if (entry.isFile() || entry.isSymbolicLink()) return { path: bin, execution: 'not-run' };
    } catch (error) {
      const { code } = error as NodeJS.ErrnoException;
      if (code !== 'ENOENT' && code !== 'ENOTDIR') throw error;
    }
  }
  return null;
};

export const inspectProject: InspectProject = async (project, surface = 'general', probe = probeCommand) => {
  if (!Object.hasOwn(surfaces, surface))
    throw new Error(`Unknown surface. Choose: ${Object.keys(surfaces).join(', ')}`);
  const directory = path.resolve(project);
  const projectStat = await stat(directory).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null;
    throw error;
  });
  if (!projectStat?.isDirectory()) throw new Error(`Project directory does not exist: ${directory}`);

  let pkg: ProjectPackage | null = null;
  try {
    const metadata = await readFile(path.join(directory, 'package.json'), 'utf8');
    pkg = JSON.parse(metadata);
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error('Project package.json cannot be parsed', { cause: error });
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
  const shopifyCli = await findProjectShopifyCli(directory);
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
      shopifyCli,
    },
    commands,
    toolkit: {
      state: 'unknown',
      requiredCapabilities: surfaces[surface].capabilities,
      reason:
        'Current-session tool discovery and a successful relevant capability check are required. Local executables do not establish loaded Toolkit readiness.',
    },
    actionsPerformed: [],
  };
};

const isMain = () => {
  if (!process.argv[1]) return false;
  try {
    return fileURLToPath(import.meta.url) === realpathSync(process.argv[1]);
  } catch {
    return false;
  }
};

if (isMain()) {
  const { values } = parseArgs({
    options: {
      project: { type: 'string', default: process.cwd() },
      surface: { type: 'string', default: 'general' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help)
    process.stdout.write(
      `doctor.js --project <directory> --surface ${Object.keys(surfaces).join('|')}\nRead-only command availability probes. Check project version compatibility and chat Toolkit readiness separately.\n`,
    );
  else {
    const result = await inspectProject(values.project, values.surface);
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    if (result.localStatus !== 'local-probes-passed') process.exitCode = 2;
  }
}
