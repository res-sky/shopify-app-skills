import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { discoverCodexSkills } from './check-codex-host.ts';
import { filesIn, json, skillsIn } from './lib.ts';
import { MARKETPLACE_BRANCH, MARKETPLACE_NAME, MARKETPLACE_RECEIPT } from './marketplace.constants.ts';
import { PACKAGE_HOSTS, SETUP_HELPER_DIRECTORY, SETUP_HELPER_SCRIPT } from './package.constants.ts';
import { releaseIdentity } from './release-identity.ts';
import type { DistributionReceipt } from './stage-marketplace.types.ts';

const hashes = async (directory: string) =>
  Promise.all(
    (await filesIn(directory)).map(async (file) => ({
      file: path.relative(directory, file),
      digest: createHash('sha256')
        .update(await readFile(file))
        .digest('hex'),
    })),
  );

const verify = async (directory: string) => {
  const receipt = await json<DistributionReceipt>(path.join(directory, MARKETPLACE_RECEIPT));
  assert.equal(receipt.marketplace, MARKETPLACE_NAME);
  const version = receipt.tag.slice(1);
  const { packageId } = releaseIdentity(receipt.tag);
  const scratch = await realpath(await mkdtemp(path.join(tmpdir(), 'shopify-marketplace-hosts-')));
  try {
    const gitSource = path.join(scratch, 'git-source');
    const project = path.join(scratch, 'project');
    await cp(directory, gitSource, { recursive: true });
    await mkdir(project);
    const git = (...args: string[]) => execFileSync('git', args, { cwd: gitSource, encoding: 'utf8' });
    git('init', '--quiet', `--initial-branch=${MARKETPLACE_BRANCH}`);
    git('add', '--all');
    git(
      '-c',
      'user.name=Marketplace smoke',
      '-c',
      'user.email=smoke@example.invalid',
      '-c',
      'commit.gpgsign=false',
      'commit',
      '--quiet',
      '-m',
      `Smoke test ${receipt.tag}`,
    );

    const url = 'https://marketplace-smoke.invalid/skill-mix.git';
    const env = {
      ...process.env,
      GIT_CONFIG_COUNT: '1',
      GIT_CONFIG_KEY_0: `url.${pathToFileURL(gitSource).href}.insteadOf`,
      GIT_CONFIG_VALUE_0: url,
      GIT_TERMINAL_PROMPT: '0',
    };
    for (const name of Object.keys(env)) {
      if (/^(ANTHROPIC_|CLAUDE_CODE_OAUTH_TOKEN$|OPENAI_API_KEY$|GH_TOKEN$|GITHUB_TOKEN$)/.test(name)) {
        delete (env as NodeJS.ProcessEnv)[name];
      }
    }
    const claudeConfig = path.join(scratch, 'claude-profile');
    const codexProfile = path.join(scratch, 'codex-profile');
    await mkdir(claudeConfig);
    await mkdir(codexProfile);
    const claudeEnv = { ...env, CLAUDE_CONFIG_DIR: claudeConfig };
    const codexEnv = { ...env, CODEX_HOME: codexProfile };
    const claude = (args: string[], input?: string) =>
      execFileSync('claude', args, {
        cwd: project,
        env: claudeEnv,
        encoding: 'utf8',
        input,
        timeout: 45_000,
      });
    const codex = (...args: string[]) =>
      execFileSync('codex', args, { cwd: project, env: codexEnv, encoding: 'utf8', timeout: 45_000 });
    const selector = `${packageId}@${MARKETPLACE_NAME}`;

    for (const host of PACKAGE_HOSTS) {
      const root = path.join(directory, 'plugins', host);
      const script = path.join(root, SETUP_HELPER_DIRECTORY, SETUP_HELPER_SCRIPT);
      const probe = JSON.parse(
        execFileSync(process.execPath, ['--no-strip-types', script, '--project', project, '--surface', 'general'], {
          cwd: project,
          encoding: 'utf8',
          timeout: 20_000,
        }),
      );
      assert.equal(probe.localStatus, 'local-probes-passed');
      assert.deepEqual(probe.actionsPerformed, []);
      const expected = (await skillsIn(root)).map((skill) => `${packageId}:${skill.name}`).sort();
      assert(
        expected.length > 0 &&
          expected.includes(`${packageId}:setup`) &&
          expected.includes(`${packageId}:admin-graphql`),
      );

      if (host === 'claude') {
        claude(['plugin', 'validate', '--strict', gitSource]);
        claude(['plugin', 'marketplace', 'add', `${url}#${MARKETPLACE_BRANCH}`]);
        claude(['plugin', 'install', selector, '--scope', 'user']);
        const installed = JSON.parse(claude(['plugin', 'list', '--json'])).find(
          ({ id }: { id: string }) => id === selector,
        );
        assert.equal(installed?.version, version);
        assert((await realpath(installed.installPath)).startsWith(`${claudeConfig}${path.sep}`));
        assert.deepEqual(await hashes(installed.installPath), await hashes(root));
        const request = JSON.stringify({
          type: 'control_request',
          request_id: 'marketplace-load',
          request: { subtype: 'initialize' },
        });
        const response = claude(
          [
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
          `${request}\n`,
        );
        const messages = response
          .split('\n')
          .filter((line) => line.startsWith('{'))
          .map((line) => JSON.parse(line));
        const load = messages.find((entry) => entry.type === 'control_response')?.response?.response;
        const commands = load?.commands
          .map(({ name }: { name: string }) => name)
          .filter((name: string) => name.startsWith(`${packageId}:`));
        assert.deepEqual(commands?.sort(), expected);
      } else {
        codex('plugin', 'marketplace', 'add', url, '--ref', MARKETPLACE_BRANCH);
        codex('plugin', 'add', selector, '--json');
        const installed = path.join(codexProfile, 'plugins', 'cache', MARKETPLACE_NAME, packageId, version);
        assert.deepEqual(await hashes(installed), await hashes(root));
        const response = await discoverCodexSkills({ cwd: project, version, env: codexEnv });
        const found = response.data
          .flatMap((group) => group.skills)
          .filter((skill) => skill.path.startsWith(`${installed}${path.sep}`));
        assert(found.every((skill) => skill.enabled));
        assert.deepEqual(found.map((skill) => skill.name).sort(), expected);
        assert(
          !response.data
            .flatMap((group) => group.errors ?? [])
            .some((error) => JSON.stringify(error).includes(MARKETPLACE_NAME)),
        );
      }
      const archive = receipt.packages.find((entry) => entry.host === host);
      console.log(
        `${host}: ${expected.length} skills discovered from ${archive?.filename} (${archive?.sha256}); compiled setup probe passed.`,
      );
    }
  } finally {
    await rm(scratch, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
  }
};

const {
  values: { directory },
} = parseArgs({ options: { directory: { type: 'string' } } });
if (!directory) throw new Error('Pass the verified marketplace path with --directory.');
await verify(path.resolve(directory));
