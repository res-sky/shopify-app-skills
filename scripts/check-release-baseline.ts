import { execFileSync } from 'node:child_process';

const baselineTag = 'v0.1.3';
const baselineVersion = '0.1.3';

function git(...args: string[]) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

try {
  git('merge-base', '--is-ancestor', baselineTag, 'HEAD');
} catch {
  throw new Error(`Release baseline ${baselineTag} is missing or not in this branch's history. Create and push it at c17286e5cbea613fc09d7f0486aabe60f3477845 before releasing.`);
}

for (const file of ['package.json', 'plugin.json']) {
  const contents = JSON.parse(git('show', `${baselineTag}:${file}`));
  if (contents.version !== baselineVersion) {
    throw new Error(`${baselineTag}:${file} must have version ${baselineVersion}; found ${contents.version}.`);
  }
}

process.stdout.write(`Release baseline ${baselineTag} is present and valid.\n`);
