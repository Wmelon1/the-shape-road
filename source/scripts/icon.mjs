// Draws the app icon procedurally (no image assets) and writes app/icon.ico + app/icon.png.
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, px) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const mix = (a, b, t) => a + (b - a) * t;
const hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const sdBox = (x, y, w, h, r) => {
  const qx = Math.abs(x) - w + r, qy = Math.abs(y) - h + r;
  return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r;
};
const sdTri = (x, y, r) => {
  const k = Math.sqrt(3);
  x = Math.abs(x) - r;
  y = y + r / k;
  if (x + k * y > 0) [x, y] = [(x - k * y) / 2, (-k * x - y) / 2];
  x -= Math.max(-2 * r, Math.min(0, x));
  return -Math.hypot(x, y) * Math.sign(y);
};

// Returns [r,g,b,a] for a point in unit coordinates (-1..1)
function shade(x, y) {
  let c = [0, 0, 0, 0];
  const put = (col, a) => {
    c = [mix(c[0], col[0], a), mix(c[1], col[1], a), mix(c[2], col[2], a), Math.max(c[3], a)];
  };
  const bg = sdBox(x, y, 0.94, 0.94, 0.26);
  if (bg < 0) {
    const t = (y + 1) / 2;
    put([mix(70, 120, t), mix(160, 215, t), mix(255, 90, t)].map(Math.round), 1);
    // grass band
    if (y > 0.25) put(hex(0x6cc23a), 1);
    // road S-curve
    const roadY = 0.55 + Math.sin(x * 3.2) * 0.12;
    if (Math.abs(y - roadY) < 0.11 && y > 0.25) put(hex(0xe8c58a), 1);
    if (Math.abs(Math.abs(y - roadY) - 0.11) < 0.025 && y > 0.25) put(hex(0x8a5a34), 1);
  }
  // outline
  if (Math.abs(bg) < 0.045) put(hex(0x1b1530), 1);
  // floating shapes
  const tri = sdTri(x + 0.02, y + 0.1, 0.42);
  if (tri < 0.05) put(hex(0x1b1530), 1);
  if (tri < 0) put(y < -0.1 ? hex(0xffe066) : hex(0xffb347), 1);
  const cir = Math.hypot(x - 0.55, y + 0.52) - 0.17;
  if (cir < 0.04) put(hex(0x1b1530), 1);
  if (cir < 0) put(hex(0xff8fd0), 1);
  const sq = sdBox(x + 0.56, y + 0.5, 0.14, 0.14, 0.03);
  if (sq < 0.04) put(hex(0x1b1530), 1);
  if (sq < 0) put(hex(0x7fe8ff), 1);
  return c;
}

function render(size) {
  const px = Buffer.alloc(size * size * 4);
  const ss = 4;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) {
        const u = ((x + (sx + 0.5) / ss) / size) * 2 - 1, v = ((y + (sy + 0.5) / ss) / size) * 2 - 1;
        const c = shade(u, v);
        r += c[0] * c[3]; g += c[1] * c[3]; b += c[2] * c[3]; a += c[3];
      }
      const i = (y * size + x) * 4;
      const n = ss * ss;
      px[i] = a ? Math.round(r / a) : 0;
      px[i + 1] = a ? Math.round(g / a) : 0;
      px[i + 2] = a ? Math.round(b / a) : 0;
      px[i + 3] = Math.round((a / n) * 255);
    }
  }
  return png(size, px);
}

const sizes = [256, 64, 48, 32, 16];
const pngs = sizes.map(render);
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const dir = [];
sizes.forEach((s, i) => {
  const e = Buffer.alloc(16);
  e[0] = s >= 256 ? 0 : s;
  e[1] = s >= 256 ? 0 : s;
  e[2] = 0; e[3] = 0;
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(pngs[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += pngs[i].length;
  dir.push(e);
});
fs.writeFileSync(path.join(root, 'app', 'icon.ico'), Buffer.concat([header, ...dir, ...pngs]));
fs.writeFileSync(path.join(root, 'app', 'icon.png'), pngs[0]);
console.log('icon written');
