/**
 * Phone-detector benchmark: runs COCO-SSD (old) and EfficientDet (new) on labelled images in headless
 * Chromium and prints the share of phones found and false alarms for each model and cut-off.
 *
 *   node scripts/phone-benchmark/run.cjs <data-dir>
 *
 * <data-dir> holds set.json ({"phone": [ids], "no_phone": [ids]}) and img/<id>.jpg. Make one from COCO
 * with select_images.py, or put your own webcam frames there to measure real conditions.
 */
const { chromium } = require('@playwright/test');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { comb } = { comb: (n, k) => { let r = 1; for (let i = 1; i <= k; i += 1) r = (r * (n - k + i)) / i; return r; } };

const frontend = path.resolve(__dirname, '..', '..');
const data = path.resolve(process.argv[2] || path.join(__dirname, 'data'));
const roots = { '/nm/': path.join(frontend, 'node_modules'), '/public/': path.join(frontend, 'public'), '/data/': data, '/': __dirname };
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
}).listen(8765, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('page error:', e.message));
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.waitForFunction('window.__result', null, { timeout: 900000 });
  const r = await page.evaluate('window.__result');
  await browser.close();
  server.close();

  const labels = r.labels;
  const pos = labels.filter(Boolean).length;
  const neg = labels.length - pos;
  console.log(`${pos} phone images, ${neg} without a phone\n`);
  console.log('model'.padEnd(30), 'cut-off  found  false alarms  ms/frame  found with 3-of-5 vote*');
  for (const m of ['coco-ssd lite_mobilenet_v2', 'coco-ssd mobilenet_v2', 'efficientdet_lite0', 'efficientdet_lite2', 'efficientdet_lite2 halves']) {
    for (const t of [0.3, 0.35, 0.4, 0.5, 0.6]) {
      const tp = r[m].filter((s, i) => labels[i] && s >= t).length / pos;
      const fp = r[m].filter((s, i) => !labels[i] && s >= t).length / neg;
      const vote = [3, 4, 5].reduce((sum, k) => sum + comb(5, k) * tp ** k * (1 - tp) ** (5 - k), 0);
      console.log(m.padEnd(30), t.toFixed(2).padStart(7), `${(tp * 100).toFixed(0)}%`.padStart(6),
        `${(fp * 100).toFixed(0)}%`.padStart(13), r[`${m} ms`].toFixed(0).padStart(9), `${(vote * 100).toFixed(0)}%`.padStart(14));
    }
  }
  console.log('\n* estimate for a phone held in view for 5 seconds, treating frames as independent.');
});
