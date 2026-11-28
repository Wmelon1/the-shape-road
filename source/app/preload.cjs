// Bridges a small, safe API from the Electron main process into the game.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('shapeNative', {
  isElectron: true,
  net: {
    host: (info) => ipcRenderer.invoke('net:host', info),
    hostInfo: (info) => ipcRenderer.send('net:hostInfo', info),
    stop: () => ipcRenderer.invoke('net:stop'),
    kick: (id) => ipcRenderer.send('net:kick', id),
    join: (ip, port) => ipcRenderer.invoke('net:join', { ip, port }),
    send: (data, to) => ipcRenderer.send('net:send', { data, to }),
    discover: (on) => ipcRenderer.send('net:discover', !!on),
    localIPs: () => ipcRenderer.invoke('net:ips'),
    onEvent: (cb) => {
      ipcRenderer.removeAllListeners('net:event');
      ipcRenderer.on('net:event', (_e, d) => cb(d));
    },
  },
  update: {
    check: () => ipcRenderer.invoke('update:check'),
    download: () => ipcRenderer.invoke('update:download'),
    install: () => ipcRenderer.invoke('update:install'),
    info: () => ipcRenderer.invoke('update:info'),
    onProgress: (cb) => {
      ipcRenderer.removeAllListeners('update:progress');
      ipcRenderer.on('update:progress', (_e, d) => cb(d));
    },
  },
  app: {
    fullscreen: (v) => ipcRenderer.send('app:fullscreen', v),
    quit: () => ipcRenderer.send('app:quit'),
    gpuInfo: () => ipcRenderer.invoke('app:gpu'),
  },
});
