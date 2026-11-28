// The Shape Road - Electron main process
// Window management, GPU flags and the LAN networking layer (TCP game link + UDP discovery).
const { app, BrowserWindow, ipcMain, Menu, screen } = require('electron');
const path = require('path');
const net = require('net');
const dgram = require('dgram');
const os = require('os');
const { registerUpdater } = require('./updater.cjs');

const GAME_TAG = 'shape-road';
const DISCOVERY_PORT = 47820;
const BASE_TCP_PORT = 47821;

// ---- GPU: always prefer the discrete / high performance graphics device ----
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('enable-zero-copy');
app.commandLine.appendSwitch('enable-webgl2-compute-context');
app.commandLine.appendSwitch('disable-background-timer-throttling');

// Allow a second copy on the same PC (for LAN testing) with its own profile.
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.setPath('userData', app.getPath('userData') + '-player2');
}

let win = null;

function createWindow() {
  const wa = screen.getPrimaryDisplay().workAreaSize;
  win = new BrowserWindow({
    width: Math.min(1720, wa.width),
    height: Math.min(980, wa.height),
    minWidth: 1100,
    minHeight: 640,
    backgroundColor: '#0e1a2c',
    title: 'The Shape Road',
    icon: path.join(__dirname, 'icon.ico'),
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
      spellcheck: false,
    },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  win.once('ready-to-show', () => {
    win.maximize();
    win.show();
  });
  win.on('closed', () => {
    win = null;
    shutdownNet();
  });
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen());
      e.preventDefault();
    }
    if (input.type === 'keyDown' && input.key === 'F12' && input.control && input.shift) {
      win.webContents.toggleDevTools();
    }
  });
}

app.whenReady().then(createWindow);
registerUpdater();
app.on('window-all-closed', () => app.quit());

// ---------------------------------------------------------------- app IPC
ipcMain.on('app:fullscreen', (_e, v) => {
  if (!win) return;
  win.setFullScreen(typeof v === 'boolean' ? v : !win.isFullScreen());
});
ipcMain.on('app:quit', () => app.quit());
ipcMain.handle('app:gpu', async () => {
  let info = {};
  try {
    info = await app.getGPUInfo('basic');
  } catch (e) {}
  const devices = (info.gpuDevice || []).map((d) => ({
    active: !!d.active,
    vendor: d.vendorId,
    device: d.deviceId,
    driver: d.driverVersion || '',
  }));
  return { status: app.getGPUFeatureStatus(), devices, renderer: (info.auxAttributes && info.auxAttributes.glRenderer) || '' };
});

// ---------------------------------------------------------------- networking
function emit(payload) {
  if (win && !win.isDestroyed()) win.webContents.send('net:event', payload);
}

function attachReader(sock, onLine) {
  let buf = '';
  sock.setEncoding('utf8');
  sock.on('data', (chunk) => {
    buf += chunk;
    if (buf.length > 8e6) buf = ''; // runaway protection
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i);
      buf = buf.slice(i + 1);
      if (line.length) onLine(line);
    }
  });
}

function localIPv4() {
  const out = [];
  const ifs = os.networkInterfaces();
  for (const name of Object.keys(ifs)) {
    for (const a of ifs[name] || []) {
      if (a.family === 'IPv4' && !a.internal) out.push({ name, address: a.address, netmask: a.netmask });
    }
  }
  return out;
}

function broadcastAddresses() {
  const list = new Set(['255.255.255.255', '127.0.0.1']);
  for (const a of localIPv4()) {
    const ip = a.address.split('.').map(Number);
    const mask = a.netmask.split('.').map(Number);
    if (ip.length === 4 && mask.length === 4) {
      list.add(ip.map((v, k) => (v & mask[k]) | (~mask[k] & 255)).join('.'));
    }
  }
  return [...list];
}

// --- host state
let server = null;
let serverPort = 0;
const peers = new Map(); // id -> socket
let nextPeer = 1;
let beaconSock = null;
let beaconTimer = null;
let hostInfo = {};
// --- client state
let clientSock = null;
// --- discovery
let discoverSock = null;

function stopHost() {
  if (beaconTimer) clearInterval(beaconTimer);
  beaconTimer = null;
  if (beaconSock) {
    try { beaconSock.close(); } catch (e) {}
  }
  beaconSock = null;
  for (const s of peers.values()) {
    try { s.destroy(); } catch (e) {}
  }
  peers.clear();
  if (server) {
    try { server.close(); } catch (e) {}
  }
  server = null;
}

function stopClient() {
  if (clientSock) {
    try { clientSock.destroy(); } catch (e) {}
  }
  clientSock = null;
}

function stopDiscovery() {
  if (discoverSock) {
    try { discoverSock.close(); } catch (e) {}
  }
  discoverSock = null;
}

function shutdownNet() {
  stopHost();
  stopClient();
  stopDiscovery();
}

function listenOn(port) {
  return new Promise((resolve, reject) => {
    const srv = net.createServer((sock) => {
      const id = nextPeer++;
      peers.set(id, sock);
      sock.setNoDelay(true);
      emit({ ev: 'peer-join', id, address: sock.remoteAddress });
      attachReader(sock, (line) => emit({ ev: 'msg', from: id, data: line }));
      const drop = () => {
        if (peers.get(id) === sock) {
          peers.delete(id);
          emit({ ev: 'peer-leave', id });
        }
      };
      sock.on('close', drop);
      sock.on('error', drop);
    });
    srv.once('error', reject);
    srv.listen(port, '0.0.0.0', () => resolve(srv));
  });
}

ipcMain.handle('net:host', async (_e, info) => {
  stopHost();
  stopClient();
  hostInfo = info || {};
  let lastErr = null;
  for (let p = BASE_TCP_PORT; p < BASE_TCP_PORT + 12; p++) {
    try {
      server = await listenOn(p);
      serverPort = p;
      break;
    } catch (e) {
      lastErr = e;
    }
  }
  if (!server) return { ok: false, error: String(lastErr && lastErr.message) };
  // UDP discovery beacon
  try {
    beaconSock = dgram.createSocket({ type: 'udp4', reuseAddr: true });
    beaconSock.on('error', () => {});
    beaconSock.bind(() => {
      try { beaconSock.setBroadcast(true); } catch (e) {}
    });
    const beat = () => {
      if (!beaconSock) return;
      const msg = Buffer.from(JSON.stringify({ game: GAME_TAG, port: serverPort, ...hostInfo, players: peers.size + 1 }));
      for (const addr of broadcastAddresses()) {
        try { beaconSock.send(msg, DISCOVERY_PORT, addr); } catch (e) {}
      }
    };
    beaconTimer = setInterval(beat, 1000);
    setTimeout(beat, 150);
  } catch (e) {}
  return { ok: true, port: serverPort, ips: localIPv4().map((a) => a.address) };
});

ipcMain.on('net:hostInfo', (_e, info) => {
  hostInfo = { ...hostInfo, ...(info || {}) };
});

ipcMain.handle('net:stop', async () => {
  stopHost();
  stopClient();
  return true;
});

ipcMain.on('net:kick', (_e, id) => {
  const s = peers.get(id);
  if (s) {
    try { s.destroy(); } catch (e) {}
  }
});

ipcMain.handle('net:join', async (_e, { ip, port }) => {
  stopClient();
  stopHost();
  return new Promise((resolve) => {
    let done = false;
    const sock = net.connect({ host: ip, port: port || BASE_TCP_PORT });
    sock.setNoDelay(true);
    const timer = setTimeout(() => {
      if (!done) {
        done = true;
        try { sock.destroy(); } catch (e) {}
        resolve({ ok: false, error: 'Connection timed out' });
      }
    }, 5000);
    sock.once('connect', () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      clientSock = sock;
      attachReader(sock, (line) => emit({ ev: 'msg', from: 0, data: line }));
      sock.on('close', () => {
        if (clientSock === sock) {
          clientSock = null;
          emit({ ev: 'disconnected' });
        }
      });
      resolve({ ok: true });
    });
    sock.on('error', (err) => {
      if (!done) {
        done = true;
        clearTimeout(timer);
        resolve({ ok: false, error: err.message });
      }
    });
  });
});

ipcMain.on('net:send', (_e, { data, to }) => {
  const line = data + '\n';
  if (server) {
    if (to === undefined || to === null || to === 'all') {
      for (const s of peers.values()) {
        try { s.write(line); } catch (e) {}
      }
    } else if (Array.isArray(to)) {
      for (const id of to) {
        const s = peers.get(id);
        if (s) try { s.write(line); } catch (e) {}
      }
    } else {
      const s = peers.get(to);
      if (s) try { s.write(line); } catch (e) {}
    }
  } else if (clientSock) {
    try { clientSock.write(line); } catch (e) {}
  }
});

ipcMain.on('net:discover', (_e, on) => {
  stopDiscovery();
  if (!on) return;
  try {
    discoverSock = dgram.createSocket({ type: 'udp4', reuseAddr: true });
    discoverSock.on('error', () => {});
    discoverSock.on('message', (msg, rinfo) => {
      try {
        const info = JSON.parse(msg.toString('utf8'));
        if (info && info.game === GAME_TAG) emit({ ev: 'found', ip: rinfo.address, info });
      } catch (e) {}
    });
    discoverSock.bind(DISCOVERY_PORT);
  } catch (e) {}
});

ipcMain.handle('net:ips', async () => localIPv4().map((a) => a.address));
