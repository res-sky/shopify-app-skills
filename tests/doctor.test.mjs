import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { inspectProject } from '../skills/setup/scripts/doctor.ts';

async function fixture(t) {
  const directory = await mkdtemp(path.join(tmpdir(), 'rss-doctor-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return directory;
}

const available = (command) => ({ command, available: true, version: 'fixture', reason: null });

test(
  'version checks ignore project commands and report the local Shopify CLI',
  { skip: process.platform === 'win32' },
  async (t) => {
    const root = await fixture(t);
    const project = path.join(root, 'project');
    const projectBin = path.join(project, 'node_modules', '.bin');
    const trustedBin = path.join(root, 'host-tools');
    const alias = path.join(root, 'alias-to-project-bin');
    await mkdir(projectBin, { recursive: true });
    await mkdir(trustedBin);
    await symlink(projectBin, alias);
    for (const command of ['node', 'git', 'shopify']) {
      await writeFile(path.join(projectBin, command), '#!/bin/sh\nprintf "project command ran\\n"\n', { mode: 0o755 });
    }
    await mkdir(path.join(project, 'tools'));
    await symlink(path.join(projectBin, 'git'), path.join(trustedBin, 'git'));
    const fallbackBin = path.join(root, 'host-fallback');
    await mkdir(fallbackBin);
    await writeFile(
      path.join(fallbackBin, 'git'),
      '#!/bin/sh\ntest -z "$DOCTOR_FIXTURE_SECRET" || exit 1\nprintf "host git\\n"\n',
      { mode: 0o755 },
    );

    const script = fileURLToPath(new URL('../skills/setup/scripts/doctor.ts', import.meta.url));
    const result = spawnSync(process.execPath, [script, '--project', project, '--surface', 'app'], {
      cwd: project,
      env: {
        ...process.env,
        PATH: ['tools', projectBin, alias, trustedBin, fallbackBin].join(path.delimiter),
        DOCTOR_FIXTURE_SECRET: 'private-fixture',
      },
      encoding: 'utf8',
    });
    assert.equal(result.status, 2, result.stderr);
    const report = JSON.parse(result.stdout);
    assert.deepEqual(report.projectToolchain.shopifyCli, {
      path: path.join(projectBin, 'shopify'),
      execution: 'not-run',
    });
    assert.deepEqual(
      report.commands.map(({ command, version }) => [command, version]),
      [
        ['node', process.version],
        ['git', 'host git'],
        ['shopify', null],
      ],
    );
    assert.equal(report.commands[2].reason, 'trusted-command-not-found');
  },
);

test(
  'version checks preserve the name of a trusted command symlink',
  { skip: process.platform === 'win32' },
  async (t) => {
    const root = await fixture(t);
    const project = path.join(root, 'project');
    const projectAliasBin = path.join(root, 'project-aliases');
    const trustedBin = path.join(root, 'host-tools');
    await mkdir(project);
    await mkdir(projectAliasBin);
    await mkdir(trustedBin);

    const projectTool = path.join(project, 'project-tool');
    await writeFile(projectTool, '#!/bin/sh\nprintf "project command ran\\n"\n', { mode: 0o755 });
    await symlink(projectTool, path.join(projectAliasBin, 'cargo'));

    const dispatcher = path.join(trustedBin, 'rustup');
    await writeFile(dispatcher, '#!/bin/sh\nprintf "%s fixture version\\n" "${0##*/}"\n', { mode: 0o755 });
    await symlink(dispatcher, path.join(trustedBin, 'cargo'));

    const script = fileURLToPath(new URL('../skills/setup/scripts/doctor.ts', import.meta.url));
    const result = spawnSync(process.execPath, [script, '--project', project, '--surface', 'function-rust'], {
      cwd: project,
      env: { ...process.env, PATH: [projectAliasBin, trustedBin].join(path.delimiter) },
      encoding: 'utf8',
    });
    assert.ok([0, 2].includes(result.status), result.stderr);
    const report = JSON.parse(result.stdout);
    assert.deepEqual(
      report.commands.find(({ command }) => command === 'cargo'),
      {
        command: 'cargo',
        available: true,
        version: 'cargo fixture version',
        reason: null,
      },
    );
  },
);

test('all local commands available never certifies current-chat Toolkit readiness', async (t) => {
  const directory = await fixture(t);
  const result = await inspectProject(directory, 'storefront', available);
  assert.equal(result.localStatus, 'local-probes-passed');
  assert.equal(result.toolkit.state, 'unknown');
  assert.deepEqual(result.actionsPerformed, []);
  assert.deepEqual(
    result.commands.map((item) => item.command),
    ['node', 'git'],
  );
});

test('missing task-specific tools are reported without installing or probing unrelated tools', async (t) => {
  const directory = await fixture(t);
  const result = await inspectProject(directory, 'function-rust', (command) => ({
    command,
    available: command !== 'cargo',
    version: null,
  }));
  assert.equal(result.localStatus, 'missing-local-capability');
  assert(result.commands.some((item) => item.command === 'cargo' && !item.available));
  assert.deepEqual(result.actionsPerformed, []);
});

test('project script names are discovered without executing or printing their contents', async (t) => {
  const directory = await fixture(t);
  await writeFile(
    path.join(directory, 'package.json'),
    JSON.stringify({
      engines: { node: '>=24' },
      scripts: { build: 'do-not-run-secret-fixture' },
      packageManager: 'pnpm@11.19.0',
    }),
  );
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
  await assert.rejects(
    inspectProject(path.join(directory, 'missing'), 'app', () => {
      assert.fail('No project commands should run');
    }),
    /Project directory does not exist/,
  );
});

test('app and Function probes use the selected project and do not assert engine compatibility', async (t) => {
  const directory = await fixture(t);
  await writeFile(path.join(directory, 'package.json'), JSON.stringify({ engines: { node: '>=999' } }));
  const result = await inspectProject(directory, 'function-js', (command, project) => {
    assert.equal(project, directory);
    return available(command);
  });
  assert.deepEqual(
    result.commands.map(({ command }) => command),
    ['node', 'git', 'shopify'],
  );
  assert.equal(result.projectToolchain.packageManifest, 'read');
  assert.equal(result.projectToolchain.versionCompatibility, 'not-checked');
  assert.equal(result.toolkit.state, 'unknown');
});
