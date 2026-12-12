/**
 * Face identity benchmark: runs the studio's identity check (vision.js + identity.js) on LFW pairs in
 * headless Chromium and prints how often the same person is accepted and different people are told
 * apart, for a range of thresholds.
 *
 *   node scripts/face-benchmark/run.cjs [data-dir]   # data-dir: pairs.json + lfw_funneled/ images
 */
const { chromium } = require('@playwright/test');
const http = require('http');
const fs = require('fs');
const path = require('path');

const frontend = path.resolve(__dirname, '..', '..');
const data = path.resolve(process.argv[2] || path.join(__dirname, 'data'));
const roots = {
  '/nm/': path.join(frontend, 'node_modules'), '/src/': path.join(frontend, 'src'),
  '/models/': path.join(frontend, 'public', 'models'), '/mediapipe/': path.join(frontend, 'public', 'mediapipe'),
  '/data/': data, '/': __dirname,
};
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.jpg': 'image/jpeg' };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const prefix = Object.keys(roots).find((p) => url.startsWith(p));
  const file = path.join(roots[prefix], url.slice(prefix.length) || 'index.html');
  fs.readFile(file, (err, body) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(body);
  });
}).listen(8766, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('page error:', e.message));
  await page.goto('http://127.0.0.1:8766/index.html');
  await page.waitForFunction('window.__result', null, { timeout: 1800000 });
  const r = await page.evaluate('window.__result');
  await browser.close();
  server.close();

  const scored = r.pairs.filter(([d]) => d !== null);
  const same = scored.filter(([, s]) => s).map(([d]) => d);
  const diff = scored.filter(([, s]) => !s).map(([d]) => d);
  console.log(`${r.images} images (${r.failed} without a usable face), ${same.length} same-person and ${diff.length} different-person pairs, ${r.msPerImage.toFixed(0)} ms per image\n`);
  console.log('threshold  same person accepted  different people caught  accuracy');
  for (const t of [0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7]) {
    const tar = same.filter((d) => d < t).length / same.length;
    const tnr = diff.filter((d) => d >= t).length / diff.length;
    console.log(t.toFixed(2).padStart(9), `${(tar * 100).toFixed(1)}%`.padStart(21), `${(tnr * 100).toFixed(1)}%`.padStart(24),
      `${(((tar * same.length + tnr * diff.length) / scored.length) * 100).toFixed(1)}%`.padStart(9));
  }
});
