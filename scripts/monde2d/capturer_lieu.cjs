// Capture d'un lieu du monde 2D en vue téléphone : node scripts/monde2d/capturer_lieu.cjs <lieu> <x> <y> <sortie.png> [largeur hauteur]
// (carte seule, mode démo de monde2d.html ; sert à regarder le décor, pas l'histoire)
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const R = path.join(__dirname, '..', '..'), [lieu, x, y, sortie, w = 390, h = 844] = process.argv.slice(2);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(R, u === '/' ? 'monde2d.html' : u); if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
(async () => {
  await new Promise(ok => srv.listen(0, ok)); const b = await chromium.launch(), p = await b.newPage({ locale: 'fr-FR', viewport: { width: +w, height: +h }, deviceScaleFactor: 2 });
  p.on('pageerror', e => console.log('ERREUR', e.message));
  await p.goto(`http://localhost:${srv.address().port}/?lieu=${lieu}`); await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 30000 }); await p.waitForTimeout(500);
  await p.evaluate(([x, y]) => window.m2.mettre(+x, +y), [x, y]); await p.waitForTimeout(900); await p.screenshot({ path: sortie }); await b.close(); srv.close();
})();
