import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { RpcResponse, SkillListResponse } from './check-codex-host.types.ts';
import { ROOT } from './lib.constants.ts';
import { json } from './lib.ts';
import type { PluginIdentity } from './lib.types.ts';

// Exercise the installed native loader without running a model or changing settings.
const child = spawn('codex', ['app-server', '--stdio'], { stdio: ['pipe', 'pipe', 'pipe'] });
const pending = new Map<number, { resolve: (result: unknown) => void; reject: (error: Error) => void }>();
let nextId = 0;
let stderr = '';
child.stderr.on('data', (chunk) => { stderr = (stderr + chunk).slice(-4000); });
const failPending = (error: Error) => {
  for (const request of pending.values()) request.reject(error);
  pending.clear();
};
child.on('error', failPending);
child.on('exit', (code) => failPending(new Error(`Codex exited (${code}): ${stderr}`)));
const lines = createInterface({ input: child.stdout });
lines.on('line', (line) => {
  let response: RpcResponse;
  try { response = JSON.parse(line); } catch { return; }
  const request = pending.get(response.id);
  if (!request) return;
  pending.delete(response.id);
  if (response.error) request.reject(new Error(JSON.stringify(response.error)));
  else request.resolve(response.result);
});
const request = (method: string, params: object) => new Promise<unknown>((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, { resolve, reject });
  child.stdin.write(`${JSON.stringify({ id, method, params })}\n`);
});
const timer = setTimeout(() => {
  failPending(new Error(`Native discovery timed out: ${stderr}`));
  child.kill('SIGTERM');
}, 30_000);

try {
  const manifest = await json<PluginIdentity>(path.join(ROOT, 'plugin.json'));
  await request('initialize', { clientInfo: { name: 'res-sky-host-check', version: manifest.version } });
  child.stdin.write(`${JSON.stringify({ method: 'initialized', params: {} })}\n`);
  const response = await request('skills/list', { cwds: [ROOT], forceReload: true }) as SkillListResponse;
  const selected = response.data.flatMap((group) => group.skills)
    .filter((skill) => skill.path.includes(`/res-sky-private/${manifest.name}/${manifest.version}/`));
  const expected = (await readdir(path.join(ROOT, 'skills')))
    .map((name) => `${manifest.name}:${name}`).sort();
  const discovered = selected.map((skill) => skill.name).sort();
  const relevantErrors = response.data.flatMap((group) => group.errors ?? [])
    .filter((error) => JSON.stringify(error).includes('/res-sky-private/'));
  if (JSON.stringify(expected) !== JSON.stringify(discovered) || relevantErrors.length ||
      selected.some((skill) => skill.enabled !== true)) {
    throw new Error(JSON.stringify({ expected, discovered, relevantErrors, enabled: selected.map((s) => s.enabled) }));
  }
  const result = { check: 'Codex native skills/list', status: 'passed', date: new Date().toISOString(),
    plugin: `${manifest.name}@res-sky-private`, version: manifest.version, skills: discovered,
    allEnabled: true, pluginErrors: 0, modelInvoked: false,
    boundary: 'Native loader discovery; does not establish an authenticated model task or Shopify behavior.' };
  const output = path.join(ROOT, 'artifacts', 'evals');
  await mkdir(output, { recursive: true });
  await writeFile(path.join(output, 'codex-host.json'), `${JSON.stringify(result, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
} finally {
  clearTimeout(timer);
  lines.close();
  child.stdin.end();
  child.kill('SIGTERM');
}
