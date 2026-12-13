import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './build.ts';
import { ROOT } from './lib.ts';
import { validateBuild } from './validate.ts';

export async function packageReleases(root = ROOT) {
  await build(root);
  const validation = await validateBuild(root);
  const directory = path.join(root, 'artifacts');
  await mkdir(directory, { recursive: true });
  const inventory = [];
  const script = `import json,pathlib,sys,zipfile
root=pathlib.Path(sys.argv[1])
out=pathlib.Path(sys.argv[2])
host=sys.argv[3]
expected=int(sys.argv[4])
version=sys.argv[5]
name=sys.argv[6]
display_name=sys.argv[7]
with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_DEFLATED) as z:
 for p in sorted(root.rglob('*')):
  if p.is_file():
   info=zipfile.ZipInfo(p.relative_to(root).as_posix(),date_time=(2026,1,1,0,0,0))
   info.compress_type=zipfile.ZIP_DEFLATED
   info.external_attr=0o100644 << 16
   z.writestr(info,p.read_bytes())
with zipfile.ZipFile(out) as z:
 names=z.namelist()
 assert z.testzip() is None
 assert len([p for p in names if p.startswith('skills/') and p.endswith('/SKILL.md')]) == expected
 assert 'README.md' in names and 'LICENSE' in names and 'NOTICE.md' in names and 'assets/logo.png' in names
 assert sorted(p for p in names if p.startswith('skills/setup/scripts/')) == ['skills/setup/scripts/doctor.js', 'skills/setup/scripts/package.json']
 assert json.loads(z.read('skills/setup/scripts/package.json')) == {'type': 'module'}
 assert not any(p.startswith(('tests/','evals/','fixtures/','node_modules/','artifacts/')) for p in names)
 manifest_path='.claude-plugin/plugin.json' if host == 'claude' else 'plugin.json'
 manifest=json.loads(z.read(manifest_path))
 assert manifest['name'] == name and manifest['version'] == version
 assert manifest['license'] == 'MIT'
 readme=z.read('README.md').decode('utf-8').lower()
 assert display_name.lower() in readme and 'private pilot' not in readme
 if host == 'claude':
  assert '.claude-plugin/marketplace.json' in names
  assert not any('/agents/openai.yaml' in p for p in names)
 else:
  assert '.codex-plugin/plugin.json' in names
  overlay=json.loads(z.read('.codex-plugin/plugin.json'))
  assert overlay['extensions']['com.openai']['onboardingSkill'] == './skills/setup/SKILL.md'
`;
  for (const host of ['claude', 'openai'] as const) {
    const { name, displayName, version, skills } = validation[host];
    const filename = `${name}-${host}-${version}.zip`;
    const file = path.join(directory, filename);
    execFileSync('python3', ['-c', script, path.join(root, 'dist', host), file, host, String(skills.length), version, name, displayName], { stdio: 'pipe' });
    const bytes = await readFile(file);
    inventory.push({ host, filename, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), skills });
  }
  await writeFile(path.join(directory, 'checksums.json'), `${JSON.stringify(inventory, null, 2)}\n`);
  return inventory;
}

if (import.meta.main ?? (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]))) {
  const inventory = await packageReleases();
  inventory.forEach((item) => process.stdout.write(`${item.filename}: ${item.bytes} bytes, ${item.skills.length} skills\n`));
}
