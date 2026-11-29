// Publishes the packaged game (../Game) as a GitHub release that the in-game auto-updater picks up.
//   npm run package        (build the exe first)
//   npm run release        (zip ../Game and create release v<version> on GitHub)
//   npm run release -- <dir>   (publish a packaged build from another folder, e.g. when ../Game is in use)
// Requires the GitHub CLI (gh) to be logged in with access to the repository.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { execFileSync } from 'child_process';

const REPO = 'Wmelon1/the-shape-road';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const top = path.resolve(root, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const version = pkg.version; // e.g. 1.2.0-alpha
const tag = 'v' + version;
const gameDir = process.argv[2] ? path.resolve(process.argv[2]) : path.join(top, 'Game');
if (!fs.existsSync(path.join(gameDir, 'The Shape Road.exe'))) {
  console.error('No packaged build found - run "npm run package" first.');
  process.exit(1);
}

const outDir = path.join(top, 'release');
fs.mkdirSync(outDir, { recursive: true });
const zipName = `The-Shape-Road-${tag}-win64.zip`;
const zip = path.join(outDir, zipName);
fs.rmSync(zip, { force: true });
console.log('Zipping', gameDir);
const TAR = path.join(process.env.SystemRoot || 'C:/Windows', 'System32', 'tar.exe'); // Windows bsdtar (not Git's GNU tar)
execFileSync(TAR, ['-a', '-c', '-f', zip, '-C', gameDir, '.'], { stdio: 'inherit' });
console.log('Zip size', (fs.statSync(zip).size / 1048576).toFixed(1), 'MB');

// Release notes from the newest changelog entry
const { CHANGELOG } = await import(pathToFileURL(path.join(root, 'src', 'data', 'changelog.js')).href);
const c = CHANGELOG[0];
const notes = [
  `## ${c.title}`,
  '',
  ...c.notes.map((n) => `- **${n.tag}:** ${n.text}`),
  '',
  '### Install',
  `Download **${zipName}**, unzip it anywhere and run **The Shape Road.exe**.`,
  'Already playing? The game offers this update automatically when it starts.',
].join('\n');
const notesFile = path.join(outDir, `notes-${tag}.md`);
fs.writeFileSync(notesFile, notes);

const args = ['release', 'create', tag, zip, '--repo', REPO, '--title', `The Shape Road ${c.version}`, '--notes-file', notesFile, '--latest'];
console.log('gh', args.join(' '));
execFileSync('gh', args, { stdio: 'inherit' });
console.log('Released', tag);
