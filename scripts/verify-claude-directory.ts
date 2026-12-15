import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { buildClaudeDirectory } from './build-claude-directory.ts';
import { skillsIn } from './lib.ts';
import { releaseIdentity } from './release-identity.ts';
import { stageMarketplace } from './stage-marketplace.ts';

const { GITHUB_REPOSITORY: repository, TAG: tag, COMMIT: commit, RUNNER_TEMP: scratch } = process.env;
assert(repository && tag && commit && scratch);
const { directoryId } = releaseIdentity(tag);
const release = path.join(scratch, 'claude-directory-release');
const bundle = path.join(scratch, 'claude-directory-bundle');
const receipt = await stageMarketplace({
  repository,
  tag,
  commit,
  destination: release,
  archiveDirectory: path.join(release, 'archives'),
});
const { sha256, files, skills } = await buildClaudeDirectory({
  tag,
  source: path.join(release, 'plugins/claude'),
  bundle,
  archive: path.join(scratch, `claude-directory-${tag}.zip`),
});
const project = path.join(scratch, 'claude-directory-project');
const profile = path.join(scratch, 'claude-directory-profile');
await mkdir(project);
await mkdir(profile);
const env = { ...process.env, CLAUDE_CONFIG_DIR: profile };
for (const name of Object.keys(env)) {
  if (/^(ANTHROPIC_|CLAUDE_CODE_OAUTH_TOKEN$|OPENAI_API_KEY$|GH_TOKEN$|GITHUB_TOKEN$)/.test(name)) {
    delete (env as NodeJS.ProcessEnv)[name];
  }
}
const claude = (args: string[], input?: string) =>
  execFileSync('claude', args, { cwd: project, env, input, encoding: 'utf8', timeout: 45_000 });
const validation = claude(['plugin', 'validate', '--profile', 'directory', '--strict', '--json', bundle]);
console.error(validation.trim());
const report = JSON.parse(validation);
assert.equal(report.success, true);
assert.equal(report.strict, true);
assert.equal(report.directory?.profile, 'directory');
assert.equal(report.directory.incomplete, false);
assert.equal(report.directory.failure, null);
assert.deepEqual(report.directory.findings, []);
assert.deepEqual(report.directory.undecided, []);
const input = JSON.stringify({
  type: 'control_request',
  request_id: 'directory-load',
  request: { subtype: 'initialize' },
});
const response = claude(
  [
    '--plugin-dir',
    bundle,
    '--print',
    '--verbose',
    '--input-format',
    'stream-json',
    '--output-format',
    'stream-json',
    '--no-session-persistence',
    '--strict-mcp-config',
    '--setting-sources',
    'user',
  ],
  `${input}\n`,
);
const loaded = response
  .split('\n')
  .filter((line) => line.startsWith('{'))
  .map((line) => JSON.parse(line))
  .find((entry) => entry.type === 'control_response' && entry.response?.request_id === 'directory-load');
const commands = loaded?.response?.response?.commands
  .map(({ name }: { name: string }) => name)
  .filter((name: string) => name.startsWith(`${directoryId}:`));
const expected = (await skillsIn(bundle)).map(({ name }) => `${directoryId}:${name}`).sort();
assert.deepEqual(commands?.sort(), expected);
const publishedClaude = receipt.packages.find(({ host }) => host === 'claude');
console.error(`Claude Directory: ${files} files, ${skills} native skills from published ${publishedClaude?.filename}.`);
console.log(sha256);
