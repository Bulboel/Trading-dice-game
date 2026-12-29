// Captures d'un lieu du monde 2D en vue téléphone : node scripts/monde2d/capturer_lieu.cjs sortie_dossier lieu[:x:y] [lieu[:x:y] ...]   (profil : histoire finie jusqu'au chapitre 4, locale fr-FR ; AVANT=c5p3 pour voir la partie c5p3)
// FINI=1 : profil qui a tout fini (137/137), comme celui de Jo. LARGE=1 : fenêtre d'ordinateur.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright'), R = path.join(__dirname, '..', '..');
global.window = {}; require('../../assets/story-data-v193.js'); const histoire = window.HACKENIA_STORY;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.css': 'text/css', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(R, u === '/' ? 'index.html' : u); if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
(async () => {
  const [dossier, ...lieux] = process.argv.slice(2); fs.mkdirSync(dossier, { recursive: true });
  await new Promise(ok => srv.listen(0, ok)); const base = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  const p = await b.newPage({ locale: 'fr-FR', viewport: process.env.LARGE ? { width: 1280, height: 800 } : { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const err = []; p.on('pageerror', e => { if (!/recordEvent/.test(e.stack || '')) err.push(e.message) });
  const done = {}; const AVANT = process.env.AVANT;   // AVANT=c5p3 : tout est fini avant cette partie (elle devient la prochaine)
  for (const s of histoire) { if (AVANT && s.id === AVANT) break; if (AVANT || process.env.FINI || s.chapter <= 4) done[s.id] = true }
  const profil = JSON.parse(fs.readFileSync(R + '/saves-test/sauvegarde-sans-pack.json', 'utf8')); profil.story = { done, rewarded: {} };
  await p.goto(base); await p.evaluate(([pr]) => { localStorage.setItem('hackenia-dice-profile-v1', JSON.stringify(pr)); localStorage.setItem('hackenia-monde2d-pos', JSON.stringify({ lieu: 'dassom', x: 360, y: 640 })); localStorage.setItem('hackenia-story-view', 'monde') }, [profil]); await p.reload();
  const fermer = () => p.evaluate(() => { document.querySelectorAll('dialog,.modal,[class*=overlay]').forEach(d => { if (!d.closest('.m2')) d.remove() }); for (const t of ['Plus tard', 'J’ai compris', 'J\'ai compris']) document.querySelectorAll('button').forEach(x => { if (x.textContent.trim() === t) x.click() }) });
  await p.waitForTimeout(1500); await fermer(); await p.evaluate(() => window.openMonde2D()); await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 30000 }); await p.waitForTimeout(600);
  for (const l of lieux) { const [id, x, y] = l.split(':');
    await p.evaluate(([v, dep]) => { window.__ancien = window.m2; window.m2.aller(v, dep) }, [id, x ? [+x, +y] : undefined]); await p.waitForFunction(() => window.m2 !== window.__ancien && window.m2.libre, null, { timeout: 20000 }); await p.waitForTimeout(900); await fermer();
    await p.screenshot({ path: path.join(dossier, id + (x ? '-' + x + '-' + y : '') + '.png') }); console.log('capture', l) }
  console.log('erreurs JS :', err.length ? err.join(' | ') : 'aucune'); await b.close(); srv.close();
})().catch(e => { console.error(e.message); process.exit(1) });
