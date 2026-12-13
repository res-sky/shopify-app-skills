import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { ROOT } from './lib.constants.ts';
import { json } from './lib.ts';
import { MARKETPLACE_BRANCH, MARKETPLACE_NAME, MARKETPLACE_RECEIPT } from './marketplace.constants.ts';
import { TOOLKIT_REPOSITORY_ID } from './release.constants.ts';
import type { DistributionReceipt } from './stage-marketplace.types.ts';

const versionParts = (tag: string) => {
  assert.match(tag, /^v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/);
  return tag.slice(1).split('.').map(BigInt);
};

const olderThan = (candidate: string, prior: string) => {
  const left = versionParts(candidate);
  const right = versionParts(prior);
  const index = left.findIndex((part, at) => part !== right[at]);
  return index !== -1 && left[index] < right[index];
};

const publish = async (directory: string, repository: string) => {
  const receipt = await json<DistributionReceipt>(path.join(directory, MARKETPLACE_RECEIPT));
  assert.equal(receipt.marketplace, MARKETPLACE_NAME);
  assert.equal(receipt.repositoryId, TOOLKIT_REPOSITORY_ID);
  const privateRepository = execFileSync('gh', ['api', `repos/${repository}`, '--jq', '.private'], {
    encoding: 'utf8',
  }).trim();
  assert.equal(privateRepository, 'true', 'The toolkit repository must be private to publish its marketplace.');
  const latest = execFileSync('gh', ['api', `repos/${repository}/releases/latest`, '--jq', '.tag_name'], {
    encoding: 'utf8',
  }).trim();
  if (latest !== receipt.tag) {
    console.log(
      `${receipt.tag} is not the latest published release. The marketplace was left at its current revision.`,
    );
    return;
  }

  const scratch = await mkdtemp(path.join(tmpdir(), 'shopify-marketplace-index-'));
  try {
    const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
    const ref = `refs/heads/${MARKETPLACE_BRANCH}`;
    const existing = git('ls-remote', '--heads', 'origin', ref);
    let parent: string | undefined;
    if (existing) {
      git('fetch', '--no-tags', 'origin', ref);
      parent = git('rev-parse', 'FETCH_HEAD');
      const previous: DistributionReceipt = JSON.parse(git('show', `${parent}:${MARKETPLACE_RECEIPT}`));
      assert.equal(previous.marketplace, MARKETPLACE_NAME);
      assert.equal(previous.repositoryId, TOOLKIT_REPOSITORY_ID);
      assert(!olderThan(receipt.tag, previous.tag), 'Marketplace publication would move backwards.');
      if (previous.tag === receipt.tag)
        assert.deepEqual(receipt, previous, 'Published assets changed for an existing tag.');
    }

    const treeGit = (...args: string[]) =>
      execFileSync(
        'git',
        [
          '-c',
          'core.autocrlf=false',
          `--git-dir=${git('rev-parse', '--absolute-git-dir')}`,
          `--work-tree=${directory}`,
          ...args,
        ],
        { cwd: directory, encoding: 'utf8', env: { ...process.env, GIT_INDEX_FILE: path.join(scratch, 'index') } },
      ).trim();
    treeGit('add', '--all', '--force');
    const tree = treeGit('write-tree');
    if (parent && git('rev-parse', `${parent}^{tree}`) === tree) {
      console.log(`Marketplace already contains ${receipt.tag}.`);
      return;
    }
    const commit = git(
      '-c',
      'user.name=github-actions[bot]',
      '-c',
      'user.email=41898282+github-actions[bot]@users.noreply.github.com',
      'commit-tree',
      tree,
      ...(parent ? ['-p', parent] : []),
      '-m',
      `Publish Shopify App Skills ${receipt.tag}`,
    );
    git('push', 'origin', `${commit}:${ref}`);
    console.log(`Published ${receipt.tag} to ${MARKETPLACE_BRANCH} at ${commit}.`);
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
};

const {
  values: { directory },
} = parseArgs({ options: { directory: { type: 'string' } } });
const repository = process.env.GITHUB_REPOSITORY;
if (!directory || !repository || Number(process.env.GITHUB_REPOSITORY_ID) !== TOOLKIT_REPOSITORY_ID) {
  throw new Error('Marketplace publication requires the private toolkit repository and --directory.');
}
await publish(path.resolve(directory), repository);
