// Bundles the game with esbuild into ./dist. `--serve` runs a live dev server (browser testing only).
import * as esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const serve = process.argv.includes('--serve');
fs.mkdirSync(dist, { recursive: true });

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self' 'unsafe-inline' data: blob:; img-src 'self' data: blob:;">
<title>The Shape Road</title>
<link rel="stylesheet" href="main.css">
</head>
<body>
<canvas id="gl"></canvas>
<div id="ui"></div>
<div id="boot"><div class="boot-logo">THE SHAPE ROAD</div><div class="boot-bar"><i></i></div><div class="boot-tip">Loading shapes...</div></div>
<script src="main.js"></script>
</body>
</html>`;
fs.writeFileSync(path.join(dist, 'index.html'), html);

// 1.5: map soundtracks are plain files next to the bundle
const musicSrc = path.join(root, 'assets', 'music');
if (fs.existsSync(musicSrc)) {
  fs.mkdirSync(path.join(dist, 'music'), { recursive: true });
  for (const f of fs.readdirSync(musicSrc)) fs.copyFileSync(path.join(musicSrc, f), path.join(dist, 'music', f));
}

const opts = {
  entryPoints: [path.join(root, 'src', 'main.js')],
  bundle: true,
  outfile: path.join(dist, 'main.js'),
  format: 'iife',
  target: ['chrome120'],
  minify: !serve,
  sourcemap: serve ? 'inline' : false,
  loader: { '.woff2': 'file', '.woff': 'file' },
  assetNames: 'fonts/[name]',
  legalComments: 'none',
  logLevel: 'info',
  define: { __DEV__: serve ? 'true' : 'false' },
};

if (serve) {
  const ctx = await esbuild.context(opts);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: dist, port: 5173 });
  console.log(`Dev server on http://localhost:${port}`);
} else {
  await esbuild.build(opts);
  console.log('Build complete');
}
