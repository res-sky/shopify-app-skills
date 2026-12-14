import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { PATCH_RELEASE_LABEL, TOOLKIT_REPOSITORY_ID } from '../scripts/release.constants.ts';

const { default: loadPlugins } = await import(
  new URL('./lib/plugins/index.js', import.meta.resolve('semantic-release'))
);
const config = JSON.parse(await readFile(new URL('../.releaserc.json', import.meta.url), 'utf8'));
const hook = './scripts/semantic-release-pull-requests.ts';
assert(config.plugins.includes(hook));
const releasePlugins = config.plugins
  .slice(0, config.plugins.indexOf(hook) + 1)
  .map((plugin) => (plugin === hook ? fileURLToPath(new URL(`../${hook}`, import.meta.url)) : plugin));

const label = (event) => ({ event, label: { name: PATCH_RELEASE_LABEL } });

test('Semantic Release uses the trusted merge-time label alongside conventional releases', async (t) => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'rss-label-release-'));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  git('init', '-q', '-b', 'main');
  const pullRequests = new Map();
  const timeline = new Map();
  const add = (message, { number, before = [], after = [], title = message } = {}) => {
    git(
      '-c',
      'user.name=Fixture',
      '-c',
      'user.email=fixture@example.invalid',
      '-c',
      'commit.gpgsign=false',
      'commit',
      '--allow-empty',
      '-qm',
      message,
    );
    const hash = git('rev-parse', 'HEAD');
    if (number) {
      pullRequests.set(hash, [
        {
          number,
          title,
          merged_at: '2026-01-01T00:00:00Z',
          merge_commit_sha: hash,
          base: { ref: 'main', repo: { id: TOOLKIT_REPOSITORY_ID } },
        },
      ]);
      timeline.set(number, [...before, { event: 'merged', commit_id: hash }, ...after]);
    }
    return hash;
  };
  const base = add('chore: release baseline');
  const env = { GITHUB_REPOSITORY: 'res-sky/shopify-app-skills', GITHUB_TOKEN: 'fake-read-token' };
  const logger = { log() {}, error() {}, warn() {}, success() {}, scope: () => logger };
  const options = { plugins: releasePlugins, repositoryUrl: 'https://github.com/res-sky/shopify-app-skills' };
  const context = (from = base) => ({
    cwd,
    env,
    options,
    logger,
    lastRelease: { gitHead: from, version: '0.3.1' },
    commits: git('rev-list', `${from}..HEAD`)
      .split('\n')
      .filter(Boolean)
      .map((hash) => ({ hash, message: git('show', '-s', '--format=%B', hash) })),
    nextRelease: { gitHead: git('rev-parse', 'HEAD'), version: '0.3.2' },
  });
  const plugins = await loadPlugins(context(), {});

  let temporaryFailure = false;
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (input, init) => {
    const url = new URL(input);
    assert.equal(url.origin, 'https://api.github.com');
    assert.equal(init.headers.Authorization, 'Bearer fake-read-token');
    assert.equal(url.searchParams.get('page'), '1');
    requests.push(url.pathname);
    if (temporaryFailure) {
      temporaryFailure = false;
      return Response.json({}, { status: 503 });
    }
    const associated = /\/commits\/([a-f0-9]{40})\/pulls$/.exec(url.pathname);
    if (associated) return Response.json(pullRequests.get(associated[1]) ?? []);
    const issue = /\/issues\/(\d+)\/timeline$/.exec(url.pathname);
    assert(issue);
    return Response.json(timeline.get(Number(issue[1])));
  });

  await t.test('docs, ordinary refactors, and labels set after merge do not release', async () => {
    add('docs: document setup', { number: 1, after: [label('labeled')] });
    add('refactor: group reusable types', { number: 2, before: [label('labeled'), label('unlabeled')] });
    assert.equal(await plugins.analyzeCommits(context()), undefined);
    assert.doesNotMatch(await plugins.generateNotes(context()), /Merged pull requests/);
  });

  let marked;
  await t.test('a release-worthy refactor generates a patch and substantive notes', async () => {
    marked = add('refactor: simplify the compiled helper', {
      number: 3,
      before: [label('labeled')],
      title: 'Simplify the compiled helper @team',
    });
    const notes = await plugins.generateNotes(context());
    assert.equal(await plugins.analyzeCommits(context()), 'patch');
    assert.match(notes, /Simplify the compiled helper &#64;team \(\[#3\]/);
    assert.match(notes, /group reusable types/);
    timeline.get(3).push(label('unlabeled'));
    assert.equal(await plugins.analyzeCommits(context()), 'patch');
    assert.equal(await plugins.generateNotes(context()), notes);
  });

  await t.test(
    'tagged commits, skipped changes, and merely associated PRs do not trigger another release',
    async () => {
      add('refactor: [release   skip] avoid a release', { number: 4, before: [label('labeled')] });
      const unmarked = add('docs: document release recovery');
      pullRequests.set(unmarked, pullRequests.get(marked));
      assert.equal(await plugins.analyzeCommits(context(marked)), undefined);
      assert.doesNotMatch(await plugins.generateNotes(context(marked)), /Merged pull requests/);
      assert(!requests.some((entry) => entry.endsWith('/issues/4/timeline')));
    },
  );

  await t.test('GitHub failure is retryable and the highest conventional version still wins', async () => {
    temporaryFailure = true;
    await assert.rejects(plugins.analyzeCommits(context()), /HTTP 503/);
    assert.equal(await plugins.analyzeCommits(context()), 'patch');
    const fix = add('fix: retain setup probe behavior');
    assert.equal(await plugins.analyzeCommits(context(marked)), 'patch');
    const feature = add('feat: add a toolkit capability');
    assert.equal(await plugins.analyzeCommits(context()), 'minor');
    assert.equal(await plugins.analyzeCommits(context(fix)), 'minor');
    add('feat!: change a toolkit contract\n\nBREAKING CHANGE: consumers must update');
    assert.equal(await plugins.analyzeCommits(context()), 'major');
    assert.equal(await plugins.analyzeCommits(context(feature)), 'major');
  });
});
