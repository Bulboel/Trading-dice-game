// Captures des lieux des chapitres 10 à 12 (sans l'histoire) : node scripts/monde2d/capturer_ch10_12.cjs <dossier> [lieu...]   (téléphone 390x844)
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const R = path.join(__dirname, '..', '..'), out = process.argv[2] || '/tmp/cap', lieux = process.argv.slice(3);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(R, u === '/' ? 'monde2d.html' : u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)) });
(async () => {
  fs.mkdirSync(out, { recursive: true }); await new Promise(ok => srv.listen(0, ok)); const base = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  for (const l of lieux) { const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, locale: 'fr-FR' }); p.on('pageerror', e => console.log(l, 'ERREUR', e.message));
    await p.goto(base + '?lieu=' + l); await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 30000 }).catch(() => console.log(l, 'pas prêt')); await p.waitForTimeout(900);
    await p.screenshot({ path: `${out}/${l}.png` }); await p.close(); console.log('capture', l) }
  await b.close(); srv.close();
})();
