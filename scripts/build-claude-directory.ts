import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { BuildClaudeDirectory } from './build-claude-directory.types.ts';
import {
  CLAUDE_DIRECTORY_LISTING_LINKS,
  CLAUDE_DIRECTORY_LISTING_MIN_VERSION,
  CLAUDE_DIRECTORY_MANIFEST,
} from './claude-directory.constants.ts';
import { ROOT } from './lib.constants.ts';
import { filesIn, json, skillsIn } from './lib.ts';
import { compareVersions } from './release-git.ts';
import { releaseIdentity } from './release-identity.ts';
import { RELEASE_BASELINE_TAG, STABLE_VERSION } from './release.constants.ts';

// Preserve the reviewed ZIP headers, ordering and compression.
const writeZip = `import pathlib,sys,zipfile
root=pathlib.Path(sys.argv[1])
with zipfile.ZipFile(sys.argv[2], 'x') as archive:
 for name in sys.argv[3:]:
  info=zipfile.ZipInfo(name, (2026,12,14,0,0,0))
  info.create_system=3
  info.external_attr=0o100644 << 16
  archive.writestr(info, (root/name).read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
`;

export const buildClaudeDirectory: BuildClaudeDirectory = async ({ source, bundle, archive, tag }) => {
  const version = tag.slice(1);
  assert(tag.startsWith('v') && STABLE_VERSION.test(version), 'Expected a stable source release tag.');
  const { packageId, packageTitle, directoryId, directoryTitle } = releaseIdentity(tag);
  const manifest = await json<Record<string, unknown>>(path.join(source, CLAUDE_DIRECTORY_MANIFEST));
  assert.equal(manifest.name, packageId);
  assert.equal(manifest.displayName, packageTitle);
  assert.equal(manifest.version, version);
  assert.equal(manifest.icon, './assets/logo.png');
  const manifestKeys = ['name', 'displayName', 'version', 'description', 'author', 'license', 'icon', 'keywords'];
  assert(
    Object.keys(manifest).every((key) => manifestKeys.includes(key)),
    'Review new Directory manifest fields.',
  );
  await filesIn(source);
  await mkdir(bundle);
  await cp(source, bundle, { recursive: true });
  execFileSync('git', ['apply', '--whitespace=nowarn', path.join(ROOT, 'publication/claude-directory.patch')], {
    cwd: bundle,
    stdio: 'inherit',
  });
  const readme = path.join(bundle, 'README.md');
  const sourceReadme = await readFile(readme, 'utf8');
  const heading = `# ${packageTitle}\n`;
  assert(sourceReadme.startsWith(heading), 'Expected the release title in the package README.');
  await writeFile(readme, `# ${directoryTitle}\n${sourceReadme.slice(heading.length)}`);
  const notice = path.join(bundle, 'NOTICE.md');
  const sourceNotice = await readFile(notice, 'utf8');
  const provenance =
    tag === RELEASE_BASELINE_TAG ? `authored for the ${packageTitle}.` : `authored for ${packageTitle}.`;
  assert(sourceNotice.includes(provenance), 'Expected the release title in the provenance notice.');
  await writeFile(notice, sourceNotice.replace(provenance, 'authored by Mix Systems for Shopify app development.'));
  manifest.name = directoryId;
  manifest.displayName = directoryTitle;
  delete manifest.icon;
  // Retries must reproduce the already tagged Directory archives.
  if (compareVersions(version, CLAUDE_DIRECTORY_LISTING_MIN_VERSION) >= 0) {
    Object.assign(manifest, CLAUDE_DIRECTORY_LISTING_LINKS);
  }
  await writeFile(path.join(bundle, CLAUDE_DIRECTORY_MANIFEST), `${JSON.stringify(manifest, null, 2)}\n`);
  await rename(path.join(bundle, 'assets/logo.png'), path.join(bundle, '.claude-plugin/icon.png'));
  for (const relative of [
    '.claude-plugin/marketplace.json',
    'assets/logo.svg',
    'skills/setup/scripts/doctor.js',
    'skills/setup/scripts/package.json',
  ]) {
    await rm(path.join(bundle, relative));
  }

  const files = (await filesIn(bundle)).map((file) => path.relative(bundle, file)).sort();
  const manifestFiles = [CLAUDE_DIRECTORY_MANIFEST, '.claude-plugin/icon.png', 'LICENSE'];
  assert(
    files.every((file) => manifestFiles.includes(file) || /^(?:[^/]+|(?:references|skills)\/.+)\.md$/.test(file)),
    'The Directory bundle may contain only packaged Markdown, the license, the manifest, and its icon.',
  );
  const skills = (await skillsIn(bundle)).map(({ name }) => name).sort();
  assert.deepEqual(skills, (await skillsIn(source)).map(({ name }) => name).sort());
  assert(skills.includes('setup') && skills.includes('admin-graphql'));
  execFileSync('python3', ['-c', writeZip, bundle, archive, ...files]);
  const sha256 = createHash('sha256')
    .update(await readFile(archive))
    .digest('hex');
  if (tag === 'v0.3.3') {
    assert.equal(files.length, 52);
    assert.equal(skills.length, 23);
    assert.equal(sha256, 'b28200706f7ce7f036a127c86a90699753c2ab1e43e6e472d9d50954aa2263b7');
  }
  return { sha256, files: files.length, skills: skills.length };
};
