import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { inspectProject } from '../skills/setup/scripts/doctor.mjs';

async function fixture(t) {
  const directory = await mkdtemp(path.join(tmpdir(), 'rss-doctor-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return directory;
}

const available = (command) => ({ command, available: true, version: 'fixture', reason: null });

test('all local commands available never certifies current-chat Toolkit readiness', async (t) => {
  const directory = await fixture(t);
  const result = await inspectProject(directory, 'storefront', available);
  assert.equal(result.localStatus, 'local-probes-passed');
  assert.equal(result.toolkit.state, 'unknown');
  assert.deepEqual(result.actionsPerformed, []);
  assert.deepEqual(result.commands.map((item) => item.command), ['node', 'git']);
});

test('missing task-specific tools are reported without installing or probing unrelated tools', async (t) => {
  const directory = await fixture(t);
  const result = await inspectProject(directory, 'function-rust', (command) => ({ command, available: command !== 'cargo', version: null }));
  assert.equal(result.localStatus, 'missing-local-capability');
  assert(result.commands.some((item) => item.command === 'cargo' && !item.available));
  assert.deepEqual(result.actionsPerformed, []);
});

test('project script names are discovered without executing or printing their contents', async (t) => {
  const directory = await fixture(t);
  await writeFile(path.join(directory, 'package.json'), JSON.stringify({ engines: { node: '>=24' }, scripts: { build: 'do-not-run-secret-fixture' }, packageManager: 'pnpm@11.19.0' }));
  const result = await inspectProject(directory, 'general', available);
  assert.deepEqual(result.projectToolchain.scripts, ['build']);
  assert(!JSON.stringify(result).includes('do-not-run-secret-fixture'));
  assert.equal(result.projectToolchain.packageManager, 'pnpm@11.19.0');
});

test('unsupported task surface is rejected rather than silently applying another prerequisite list', async (t) => {
  const directory = await fixture(t);
  await assert.rejects(inspectProject(directory, 'unsupported', available), /Unknown surface/);
  await assert.rejects(inspectProject(directory, 'constructor', available), /Unknown surface/);
});

test('a missing project is rejected before any command runs', async (t) => {
  const directory = await fixture(t);
  await assert.rejects(inspectProject(path.join(directory, 'missing'), 'app', () => {
    assert.fail('No project commands should run');
  }), /Project directory does not exist/);
});

test('app and Function probes use the selected project and do not assert engine compatibility', async (t) => {
  const directory = await fixture(t);
  await writeFile(path.join(directory, 'package.json'), JSON.stringify({ engines: { node: '>=999' } }));
  const result = await inspectProject(directory, 'function-js', (command, project) => {
    assert.equal(project, directory);
    return available(command);
  });
  assert.deepEqual(result.commands.map(({ command }) => command), ['node', 'git', 'shopify']);
  assert.equal(result.projectToolchain.packageManifest, 'read');
  assert.equal(result.projectToolchain.versionCompatibility, 'not-checked');
  assert.equal(result.toolkit.state, 'unknown');
});
