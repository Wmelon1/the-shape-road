// Packages the game into a Windows exe at ../Game (next to this source folder).
import { packager } from '@electron/packager';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const top = path.resolve(root, '..');
const outTmp = path.join(top, '.build-tmp');
const gameDir = path.join(top, 'Game');

execSync('node scripts/icon.mjs', { cwd: root, stdio: 'inherit' });

fs.rmSync(outTmp, { recursive: true, force: true });
const paths = await packager({
  dir: root,
  out: outTmp,
  name: 'The Shape Road',
  executableName: 'The Shape Road',
  platform: 'win32',
  arch: 'x64',
  icon: path.join(root, 'app', 'icon.ico'),
  asar: true,
  overwrite: true,
  prune: true,
  appVersion: '1.2.0',
  buildVersion: '1.2.0-alpha',
  appCopyright: 'The Shape Road',
  win32metadata: { CompanyName: 'The Shape Road', FileDescription: 'The Shape Road', ProductName: 'The Shape Road', InternalName: 'The Shape Road' },
  ignore: [/^\/src($|\/)/, /^\/scripts($|\/)/, /^\/node_modules($|\/)/, /^\/\.build-tmp/, /^\/\.claude/, /\.map$/],
});

const built = paths[0];
fs.rmSync(gameDir, { recursive: true, force: true });
fs.renameSync(built, gameDir);
fs.rmSync(outTmp, { recursive: true, force: true });
console.log('Packaged to', gameDir);

// Shortcut + readme at the top-level folder
try {
  const lnk = path.join(top, 'The Shape Road.lnk');
  const exe = path.join(gameDir, 'The Shape Road.exe');
  const ps = `$s=(New-Object -ComObject WScript.Shell).CreateShortcut('${lnk.replace(/'/g, "''")}');$s.TargetPath='${exe.replace(/'/g, "''")}';$s.WorkingDirectory='${gameDir.replace(/'/g, "''")}';$s.IconLocation='${exe.replace(/'/g, "''")},0';$s.Save()`;
  execSync(`powershell -NoProfile -Command "${ps}"`, { stdio: 'inherit' });
  console.log('Shortcut created');
} catch (e) {
  console.warn('Could not create shortcut:', e.message);
}
