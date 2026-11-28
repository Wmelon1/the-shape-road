// Auto-updater: checks the GitHub Releases of the project for a newer build, downloads the release
// zip, unpacks it to a temp folder and - once the player confirms - swaps the game folder with a
// tiny helper script that waits for the game to close, mirrors the new files in and relaunches.
// Player profiles live in %APPDATA% and are never touched.
const { app, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn, execFile } = require('child_process');

const REPO = 'Wmelon1/the-shape-road';
const ASSET_RE = /win64\.zip$/i;
const EXE = 'The Shape Road.exe';
const UA = 'TheShapeRoad-Updater';

let last = null; // last successful check (download only ever uses this, never a renderer-supplied URL)
let staged = null; // folder holding the unpacked new build

function currentVersion() {
  return process.env.SHAPE_FAKE_VERSION || app.getVersion();
}

function parse(v) {
  const m = String(v || '').replace(/^v/i, '').match(/^(\d+)\.(\d+)(?:\.(\d+))?(?:-([0-9A-Za-z.]+))?/);
  return m ? { n: [+m[1], +m[2], +(m[3] || 0)], pre: m[4] || '' } : null;
}

// true when version a is newer than version b
function newer(a, b) {
  const A = parse(a), B = parse(b);
  if (!A || !B) return false;
  for (let i = 0; i < 3; i++) if (A.n[i] !== B.n[i]) return A.n[i] > B.n[i];
  if (!A.pre && B.pre) return false; // same numbers: treat as the same build line
  if (A.pre && !B.pre) return false;
  return A.pre > B.pre;
}

function canInstall() {
  const dir = path.dirname(process.execPath);
  return app.isPackaged && path.basename(process.execPath) === EXE && fs.existsSync(path.join(dir, 'resources'));
}

async function check() {
  if (!app.isPackaged) return { ok: false, reason: 'Updates are only available in the installed game.' };
  let r;
  try {
    r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { 'User-Agent': UA, Accept: 'application/vnd.github+json' } });
  } catch (e) {
    return { ok: false, reason: 'Could not reach GitHub (offline?)' };
  }
  if (!r.ok) return { ok: false, reason: `GitHub answered ${r.status}` };
  const j = await r.json();
  const asset = (j.assets || []).find((a) => ASSET_RE.test(a.name));
  const latest = String(j.tag_name || '').replace(/^v/i, '');
  last = {
    ok: true,
    current: currentVersion(),
    latest,
    name: j.name || latest,
    notes: String(j.body || '').slice(0, 6000),
    size: asset ? asset.size : 0,
    url: asset ? asset.browser_download_url : null,
    page: j.html_url,
  };
  last.available = !!asset && newer(latest, last.current);
  return { ...last, url: undefined };
}

function run(file, args) {
  return new Promise((res, rej) => execFile(file, args, { windowsHide: true, maxBuffer: 1 << 24 }, (err) => (err ? rej(err) : res())));
}

function findBuild(dir, depth = 0) {
  if (fs.existsSync(path.join(dir, EXE))) return dir;
  if (depth > 1) return null;
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    if (d.isDirectory()) {
      const f = findBuild(path.join(dir, d.name), depth + 1);
      if (f) return f;
    }
  }
  return null;
}

async function download(sender) {
  if (!last || !last.available || !last.url) throw new Error('No update to download');
  const host = new URL(last.url).hostname;
  if (host !== 'github.com') throw new Error('Unexpected download host');
  const root = path.join(os.tmpdir(), 'shape-road-update');
  fs.rmSync(root, { recursive: true, force: true });
  fs.mkdirSync(root, { recursive: true });
  const zip = path.join(root, 'update.zip');
  const res = await fetch(last.url, { headers: { 'User-Agent': UA } });
  if (!res.ok || !res.body) throw new Error(`Download failed (${res.status})`);
  const total = +res.headers.get('content-length') || last.size || 0;
  const out = fs.createWriteStream(zip);
  const reader = res.body.getReader();
  let got = 0, lastSent = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    got += value.length;
    if (!out.write(Buffer.from(value))) await new Promise((r) => out.once('drain', r));
    const now = Date.now();
    if (now - lastSent > 120) {
      lastSent = now;
      sender.send('update:progress', { stage: 'download', got, total });
    }
  }
  await new Promise((r, j) => out.end((e) => (e ? j(e) : r())));
  sender.send('update:progress', { stage: 'extract', got, total });
  const dest = path.join(root, 'build');
  fs.mkdirSync(dest, { recursive: true });
  try {
    await run(path.join(process.env.SystemRoot || 'C:/Windows', 'System32', 'tar.exe'), ['-xf', zip, '-C', dest]);
  } catch (e) {
    await run('powershell', ['-NoProfile', '-Command', `Expand-Archive -LiteralPath '${zip.replace(/'/g, "''")}' -DestinationPath '${dest.replace(/'/g, "''")}' -Force`]);
  }
  const build = findBuild(dest);
  if (!build) throw new Error('The downloaded build looks incomplete');
  staged = build;
  sender.send('update:progress', { stage: 'ready', got, total });
  return { ok: true };
}

function install() {
  if (!staged) throw new Error('Nothing downloaded yet');
  if (!canInstall()) throw new Error('This copy of the game cannot update itself');
  const game = path.dirname(process.execPath);
  const helper = path.join(os.tmpdir(), 'shape-road-update', 'apply-update.cmd');
  const q = (p) => p.replace(/%/g, '%%');
  const script = [
    '@echo off',
    'title The Shape Road updater',
    ':wait',
    `tasklist /FI "PID eq ${process.pid}" 2>NUL | find "${process.pid}" >NUL`,
    'if not errorlevel 1 ( timeout /t 1 /nobreak >NUL & goto wait )',
    'timeout /t 2 /nobreak >NUL',
    `robocopy "${q(staged)}" "${q(game)}" /MIR /R:20 /W:1 /NFL /NDL /NJH /NJS /NP >NUL`,
    `start "" "${q(path.join(game, EXE))}"`,
    '',
  ].join('\r\n');
  fs.writeFileSync(helper, script);
  spawn('cmd.exe', ['/c', helper], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  setTimeout(() => app.quit(), 200);
  return { ok: true };
}

function registerUpdater() {
  ipcMain.handle('update:check', async () => {
    try {
      return await check();
    } catch (e) {
      return { ok: false, reason: String(e.message || e) };
    }
  });
  ipcMain.handle('update:download', async (e) => {
    try {
      return await download(e.sender);
    } catch (err) {
      return { ok: false, reason: String(err.message || err) };
    }
  });
  ipcMain.handle('update:install', async () => {
    try {
      return install();
    } catch (err) {
      return { ok: false, reason: String(err.message || err) };
    }
  });
  ipcMain.handle('update:info', async () => ({ current: currentVersion(), canInstall: canInstall(), repo: REPO }));
}

module.exports = { registerUpdater, newer };
