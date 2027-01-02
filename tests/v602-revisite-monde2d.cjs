// v602 — un joueur qui a tout fini (137/137) ou qui est au chapitre IV doit pouvoir entrer dans le monde 2D des chapitres I à III,
// par le vrai menu, sur écran de téléphone, et rejouer une partie de chaque chapitre sans toucher à sa progression.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const http = require('http');
const R = path.join(__dirname, '..') + '/'; global.window = {}; eval(fs.readFileSync(R + 'assets/story-data-v193.js', 'utf8')); const ST = window.HACKENIA_STORY;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm' };
const srv = http.createServer((q, s) => { let f = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); s.end(d) }) });
const ok = (c, m) => { if (!c) { console.error('ÉCHEC :', m); process.exitCode = 1; throw new Error(m) } };
async function essai(nom, jusqu) {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: +(process.env.VW || 390), height: +(process.env.VH || 844) }, locale: 'fr-FR', isMobile: true, hasTouch: true, serviceWorkers: 'block' }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const done = ST.filter(q => q.chapter <= jusqu && !q.optional).map(q => q.id), save = JSON.parse(fs.readFileSync(R + 'saves-test/sauvegarde-sans-pack.json', 'utf8'));
  save.story = { done: Object.fromEntries(done.map(i => [i, true])), rewarded: Object.fromEntries(done.map(i => [i, true])) };
  await p.addInitScript(([s]) => { if (!localStorage.getItem('hackenia-dice-profile-v1')) { localStorage.setItem('hackenia-dice-profile-v1', JSON.stringify(s)); localStorage.setItem('hackenia-story-view', 'monde') } }, [save]);
  await p.goto('http://localhost:8767/index.html'); await p.waitForTimeout(2500);
  const closeD = async () => { for (const t of ['Plus tard', 'J’ai compris']) { const bt = p.getByText(t, { exact: true }); if (await bt.count()) await bt.first().click().catch(() => { }) } await p.evaluate(() => document.querySelectorAll('dialog').forEach(d => { try { d.close() } catch (e) { } })) };
  const profil = () => p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('hackenia-dice-profile-v1')).story));
  await closeD(); const avant = await profil();
  for (const c of [1, 2, 3]) {
    await p.evaluate(() => localStorage.setItem('hackenia-story-view', 'monde')); await p.goto('http://localhost:8767/index.html'); await p.waitForTimeout(2500); await closeD();
    await p.getByText('Histoire', { exact: true }).first().click({ force: true }); await p.waitForTimeout(4500); await closeD();
    const bt = p.locator(`[data-chapitre="${c}"]`); ok(await bt.count() === 1, `${nom} : bouton « Chapitre ${c} » visible`);
    ok(!(await p.locator('.story-soon').count()) || jusqu < 99, nom + ' : pas de message « bientôt » pour un joueur qui a tout fini');
    await bt.click(); await p.waitForTimeout(4000); await closeD();
    ok(await p.evaluate(() => !!document.querySelector('.m2') && !!window.m2), `${nom} : le monde 2D du chapitre ${c} s'ouvre`);
    const et = await p.evaluate(() => window.m2.etapes()); ok(et.length > 0, `${nom} : étape visible au chapitre ${c}`);
    await p.evaluate(e => window.m2.mettre(e.x, e.y), et[0]); await p.waitForTimeout(800); await closeD();
    const lib = await p.evaluate(() => document.querySelector('.m2 .go')?.textContent || ''); ok(/Revoir/.test(lib), `${nom} : chapitre ${c}, l'étape se rejoue (« ${lib} »)`);
    await p.locator('.m2 .go').click({ timeout: 5000 }); await p.waitForTimeout(1500);
    ok(await p.evaluate(() => !!document.querySelector('.m2 .dlg,.m2 .box,.m2 [class*=dial]')), `${nom} : chapitre ${c}, le dialogue de la partie s'ouvre`);
    console.log(nom, 'chapitre', c, 'ok', et[0].id, lib);
    await p.evaluate(() => window.m2.quitter?.()); await p.waitForTimeout(1500); await closeD();
  }
  ok(await profil() === avant, nom + ' : progression et récompenses inchangées');
  ok(!errs.length, nom + ' : aucune erreur JS ' + errs.join('|'));
  await b.close();
}

// v603 : le chapitre IV se joue en 2D, un joueur qui l'a atteint entre directement dans le monde (au toit du palais) au lieu de l'écran classique
async function essaiSuite() {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: +(process.env.VW || 390), height: +(process.env.VH || 844) }, locale: 'fr-FR', isMobile: true, hasTouch: true, serviceWorkers: 'block' }), p = await ctx.newPage();
  const done = ST.filter(q => q.chapter <= 3 && !q.optional).map(q => q.id), save = JSON.parse(fs.readFileSync(R + 'saves-test/sauvegarde-sans-pack.json', 'utf8'));
  save.story = { done: Object.fromEntries(done.map(i => [i, true])), rewarded: Object.fromEntries(done.map(i => [i, true])) };
  await p.addInitScript(([s]) => { if (!localStorage.getItem('hackenia-dice-profile-v1')) { localStorage.setItem('hackenia-dice-profile-v1', JSON.stringify(s)); localStorage.setItem('hackenia-story-view', 'monde') } }, [save]);
  await p.goto('http://localhost:8767/index.html'); await p.waitForTimeout(2500);
  for (const t of ['Plus tard', 'J’ai compris']) { const bt = p.getByText(t, { exact: true }); if (await bt.count()) await bt.first().click().catch(() => { }) }
  await p.evaluate(() => window.HackeniaPortal.open('story')); await p.waitForFunction(() => window.m2 && window.m2.lieu, null, { timeout: 25000 }).catch(() => { }); await p.waitForTimeout(500);
  ok(await p.evaluate(() => !!window.m2 && window.m2.lieu === 'toit'), 'chapitre IV : le monde 2D s\'ouvre directement au toit du palais');
  await b.close();
}
srv.listen(8767, async () => { try { await essai('137/137', 99); await essaiSuite(); console.log('v602 revisite ok') } catch (e) { console.error(e.message); process.exitCode = 1 } srv.close() });
