import { execFileSync } from 'node:child_process';
import { RELEASE_BASELINE_TAG, RELEASE_BASELINE_VERSION } from './release.constants.ts';

const git = (...args: string[]) => {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
};

try {
  git('merge-base', '--is-ancestor', RELEASE_BASELINE_TAG, 'HEAD');
} catch {
  throw new Error(
    `Release baseline ${RELEASE_BASELINE_TAG} is missing or not in this branch's history. Publish the fresh-history bootstrap before releasing later versions.`,
  );
}

const root = git('rev-list', '--parents', '-n', '1', RELEASE_BASELINE_TAG);
if (root.includes(' ')) {
  throw new Error(`${RELEASE_BASELINE_TAG} must identify the parentless source release.`);
}

for (const file of ['package.json', 'plugin.json']) {
  const contents = JSON.parse(git('show', `${RELEASE_BASELINE_TAG}:${file}`));
  if (contents.version !== RELEASE_BASELINE_VERSION) {
    throw new Error(
      `${RELEASE_BASELINE_TAG}:${file} must have version ${RELEASE_BASELINE_VERSION}; found ${contents.version}.`,
    );
  }
}

process.stdout.write(`Release baseline ${RELEASE_BASELINE_TAG} is present and valid.\n`);
