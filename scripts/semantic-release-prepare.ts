import { copyFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { json } from './lib.ts';
import type { PluginManifest, VersionedPackage } from './lib.ts';
import { packageReleases } from './package.ts';

const semver = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

export async function prepare(_pluginConfig: unknown, context: {
  cwd: string;
  nextRelease?: { version?: string; notes?: string };
  logger: Pick<Console, 'log'>;
}) {
  const version = context.nextRelease?.version;
  if (typeof version !== 'string' || !semver.test(version)) throw new Error(`Invalid semantic-release version: ${version}`);
  const notes = context.nextRelease?.notes;
  if (typeof notes !== 'string' || !notes.trim()) throw new Error('Semantic Release did not generate release notes.');

  const root = context.cwd;
  const packagePath = path.join(root, 'package.json');
  const pluginPath = path.join(root, 'plugin.json');
  const pkg = await json<VersionedPackage>(packagePath);
  const manifest = await json<PluginManifest>(pluginPath);
  pkg.version = version;
  manifest.version = version;
  manifest.extensions['com.openai'].publication.release_notes = notes.trim();
  await writeFile(packagePath, `${JSON.stringify(pkg, null, 2)}\n`);
  await writeFile(pluginPath, `${JSON.stringify(manifest, null, 2)}\n`);

  const inventory = await packageReleases(root);
  const artifacts = path.join(root, 'artifacts');
  // The GitHub plugin templates upload names, but resolves paths as literal globs.
  for (const { host, filename } of inventory) {
    await copyFile(path.join(artifacts, filename), path.join(artifacts, `release-${host}.zip`));
  }
  context.logger.log(`Prepared Claude and Codex plugin packages for v${version}: ${inventory.length} archives.`);
}
