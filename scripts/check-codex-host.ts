import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { setTimeout as delay } from 'node:timers/promises';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { DiscoverCodexSkills, RpcResponse, SkillListResponse } from './check-codex-host.types.ts';
import { ROOT } from './lib.constants.ts';
import { json } from './lib.ts';
import type { PluginIdentity } from './lib.types.ts';

// Exercise the installed native loader without running a model or changing settings.
export const discoverCodexSkills: DiscoverCodexSkills = async ({ cwd, version, env }) => {
  const child = spawn('codex', ['app-server', '--stdio'], { cwd, env, stdio: ['pipe', 'pipe', 'pipe'] });
  const closed = new Promise<true>((resolve) => child.once('close', () => resolve(true)));
  const pending = new Map<number, { resolve: (result: unknown) => void; reject: (error: Error) => void }>();
  let nextId = 0;
  let stderr = '';
  let stopped: Error | undefined;
  child.stderr.on('data', (chunk) => {
    stderr = (stderr + chunk).slice(-4000);
  });
  const failPending = (error: Error) => {
    stopped = error;
    for (const request of pending.values()) request.reject(error);
    pending.clear();
  };
  child.on('error', failPending);
  child.stdin.on('error', failPending);
  child.on('exit', (code) => failPending(new Error(`Codex exited (${code}): ${stderr}`)));
  const lines = createInterface({ input: child.stdout });
  lines.on('line', (line) => {
    let response: RpcResponse;
    try {
      response = JSON.parse(line);
    } catch {
      return;
    }
    const request = pending.get(response.id);
    if (!request) return;
    pending.delete(response.id);
    if (response.error) request.reject(new Error(JSON.stringify(response.error)));
    else request.resolve(response.result);
  });
  const request = (method: string, params: object) =>
    new Promise<unknown>((resolve, reject) => {
      if (stopped) return reject(stopped);
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      child.stdin.write(`${JSON.stringify({ id, method, params })}\n`);
    });
  const timer = setTimeout(() => failPending(new Error(`Native discovery timed out: ${stderr}`)), 30_000);

  let result: SkillListResponse;
  let closeConfirmed: boolean;
  try {
    await request('initialize', { clientInfo: { name: 'res-sky-host-check', version } });
    child.stdin.write(`${JSON.stringify({ method: 'initialized', params: {} })}\n`);
    await request('thread/start', { cwd, ephemeral: true });
    result = (await request('skills/list', { cwds: [cwd], forceReload: true })) as SkillListResponse;
  } finally {
    clearTimeout(timer);
    lines.close();
    child.stdin.end();
    child.kill('SIGTERM');
    closeConfirmed = await Promise.race([closed, delay(2_000, false, { ref: false })]);
    if (!closeConfirmed) {
      child.kill('SIGKILL');
      closeConfirmed = await Promise.race([closed, delay(2_000, false, { ref: false })]);
    }
  }
  if (!closeConfirmed) throw new Error('Codex did not close after termination.');
  return result;
};

if (import.meta.main) {
  const manifest = await json<PluginIdentity>(path.join(ROOT, 'plugin.json'));
  const response = await discoverCodexSkills({ cwd: ROOT, version: manifest.version });
  const selected = response.data
    .flatMap((group) => group.skills)
    .filter((skill) => skill.path.includes(`/res-sky-private/${manifest.name}/${manifest.version}/`));
  const expected = (await readdir(path.join(ROOT, 'skills'))).map((name) => `${manifest.name}:${name}`).sort();
  const discovered = selected.map((skill) => skill.name).sort();
  const relevantErrors = response.data
    .flatMap((group) => group.errors ?? [])
    .filter((error) => JSON.stringify(error).includes('/res-sky-private/'));
  if (
    JSON.stringify(expected) !== JSON.stringify(discovered) ||
    relevantErrors.length ||
    selected.some((skill) => skill.enabled !== true)
  ) {
    throw new Error(JSON.stringify({ expected, discovered, relevantErrors, enabled: selected.map((s) => s.enabled) }));
  }
  const result = {
    check: 'Codex native skills/list',
    status: 'passed',
    date: new Date().toISOString(),
    plugin: `${manifest.name}@res-sky-private`,
    version: manifest.version,
    skills: discovered,
    allEnabled: true,
    pluginErrors: 0,
    modelInvoked: false,
    boundary: 'Native loader discovery; does not establish an authenticated model task or Shopify behavior.',
  };
  const output = path.join(ROOT, 'artifacts', 'evals');
  await mkdir(output, { recursive: true });
  await writeFile(path.join(output, 'codex-host.json'), `${JSON.stringify(result, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}
