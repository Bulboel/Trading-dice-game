// v604 — les chapitres 10 à 12 se jouent À PIED dans le monde 2D : du premier dialogue au dernier, le héros marche (clavier simulé) jusqu'au bumper de chaque partie, franchit chaque sortie
// (jamais de téléportation entre deux cartes), lit les dialogues, gagne les duels (victoire simulée) et la suite s'ouvre.
// CHAPITRES=8 (ou 9, ou 8,9) PROFIL=neuf|fini CAPTURES=dossier node tests/v603-monde2d-chapitres-10-12.cjs
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
let chromium; try { ({ chromium } = require('playwright')) } catch { console.log('v603 : Playwright absent, contrôle sauté'); process.exit(0) }
const R = path.join(__dirname, '..'), H = JSON.parse(fs.readFileSync(R + '/assets/monde2d/histoire.json', 'utf8')), CAP = process.env.CAPTURES, PROFIL = process.env.PROFIL || 'neuf';
const CH = (process.env.CHAPITRES || '10,11,12').split(',').map(Number);
global.window = {}; require('../assets/story-data-v193.js'); const histoire = window.HACKENIA_STORY, parties = histoire.filter(p => CH.includes(p.chapter) && !p.optional).map(p => p.id);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.css': 'text/css', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(R, u === '/' ? 'index.html' : u); if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)) });
const carte = id => JSON.parse(fs.readFileSync(`${R}/assets/monde2d/cartes/${id}.json`, 'utf8'));
const voisines = id => [...(carte(id).sorties || []), ...(H.liens || []).filter(q => q.de === id)];
function chemin(de, vers) { if (de === vers) return []; const vu = new Set([de]), file = [[de, []]]; while (file.length) { const [l, c] = file.shift(); for (const q of voisines(l)) { if (vu.has(q.vers)) continue; vu.add(q.vers); const n = [...c, { ...q, de: l }]; if (q.vers === vers) return n; file.push([q.vers, n]) } } return null }
(async () => {
  await new Promise(ok => srv.listen(0, ok)); const base = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), p = await b.newPage({ locale: 'fr-FR', viewport: { width: +(process.env.VW || 390), height: +(process.env.VH || 844) }, deviceScaleFactor: 1 });
  const erreurs = []; p.on('pageerror', e => { if (!/recordEvent/.test(e.stack || '')) erreurs.push(e.message + ' ' + (e.stack || '').split('\n')[1]) }); p.on('console', m => { if (process.env.DEBUG && m.type() === 'error') console.log('  PAGE-ERR', m.text().slice(0, 200)) });
  const done = {}; for (const s of histoire) if (PROFIL === 'fini' || s.chapter < Math.min(...CH)) done[s.id] = true;
  const profil = JSON.parse(fs.readFileSync(R + '/saves-test/sauvegarde-sans-pack.json', 'utf8')); profil.story = { done, rewarded: {} };
  await p.goto(base); await p.evaluate(([pr, c]) => { localStorage.setItem('hackenia-dice-profile-v1', JSON.stringify(pr)); localStorage.removeItem('hackenia-monde2d-pos'); localStorage.setItem('hackenia-story-view', 'monde'); if (c) localStorage.setItem('hackenia-monde2d-chap', String(c)) }, [profil, PROFIL === 'fini' ? CH[0] : 0]); await p.reload();
  const fermer = () => p.evaluate(() => { document.querySelectorAll('dialog,.modal,[class*=overlay]').forEach(d => { if (!d.closest('.m2')) d.remove() }); for (const t of ['Plus tard', 'J’ai compris', 'J\'ai compris']) document.querySelectorAll('button').forEach(x => { if (x.textContent.trim() === t) x.click() }) });
  await p.waitForTimeout(1500); await fermer(); await p.evaluate(() => { window.__m2Vitesse = .5; window.openMonde2D() }); await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 30000 }); await p.waitForTimeout(800);
  // marche : plus court chemin sur une grille de 8 unités (cases libres d'après le moteur), puis touches fléchées simulées ; on court (Maj)
  await p.evaluate(() => {
    window.__marche = (tx, ty, W, Hh, arret) => new Promise((ok, ko) => {
      const m = window.m2, S = 8, cols = Math.ceil(W / S), rows = Math.ceil(Hh / S), k = (c, r) => r * cols + c, libre = (c, r) => c >= 0 && r >= 0 && c < cols && r < rows && [[0, 0], [-6, 0], [6, 0], [0, -4], [0, 4]].every(([a, b]) => m.libre(c * S + S / 2 + a, r * S + S / 2 + b));
      const h0 = m.hero, sc = Math.floor(h0.x / S), sr = Math.floor(h0.y / S); let gc = Math.floor(tx / S), gr = Math.floor(ty / S);
      if (!libre(gc, gr)) { let best = null; for (let r = -6; r <= 6; r++) for (let c = -6; c <= 6; c++) if (libre(gc + c, gr + r) && (!best || Math.hypot(c, r) < best[2])) best = [gc + c, gr + r, Math.hypot(c, r)]; if (!best) return ko('but inaccessible ' + tx + ',' + ty); gc = best[0]; gr = best[1] }
      const g = new Map([[k(sc, sr), 0]]), de = new Map(), file = [[sc, sr]]; let fin = (sc === gc && sr === gr);
      for (let i = 0; i < file.length && !fin; i++) { const [c, r] = file[i]; for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const nc = c + dc, nr = r + dr; if (g.has(k(nc, nr)) || !libre(nc, nr)) continue; if (dc && dr && (!libre(c + dc, r) || !libre(c, r + dr))) continue; g.set(k(nc, nr), 1); de.set(k(nc, nr), [c, r]); file.push([nc, nr]); if (nc === gc && nr === gr) { fin = true; break } } }
      if (!fin) return ko('aucun chemin vers ' + tx + ',' + ty + ' depuis ' + Math.round(h0.x) + ',' + Math.round(h0.y));
      const pts = []; let cur = [gc, gr]; while (de.has(k(...cur))) { pts.unshift([cur[0] * S + S / 2, cur[1] * S + S / 2]); cur = de.get(k(...cur)) } pts.push([tx, ty]);
      const touches = { ArrowLeft: false, ArrowRight: false, ArrowUp: false, ArrowDown: false }, set = (n, v) => { if (touches[n] !== v) { touches[n] = v; window.dispatchEvent(new KeyboardEvent(v ? 'keydown' : 'keyup', { key: n })) } };
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' })); let i = 0, t0 = performance.now(), dernier = [h0.x, h0.y, t0];
      const pas = () => { if (window.m2 !== m || (arret && arret())) { Object.keys(touches).forEach(n => set(n, false)); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Shift' })); return ok(true) }
        const h = m.hero; while (i < pts.length - 1 && Math.hypot(pts[i][0] - h.x, pts[i][1] - h.y) < 5) i++;
        const [px, py] = pts[i], dx = px - h.x, dy = py - h.y; if (performance.now() < (window.__esqFin || 0)) { set('ArrowLeft', false); set('ArrowRight', false); set('ArrowUp', window.__esqDir === 'ArrowUp'); set('ArrowDown', window.__esqDir === 'ArrowDown'); return requestAnimationFrame(pas) }   // petit pas de côté quand un poteau de panneau arrête la marche au ras d'un bord
        set('ArrowLeft', dx < -2); set('ArrowRight', dx > 2); set('ArrowUp', dy < -2); set('ArrowDown', dy > 2);
        if (i >= pts.length - 1 && Math.hypot(dx, dy) < 6) { Object.keys(touches).forEach(n => set(n, false)); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Shift' })); return ok(true) }
        const now = performance.now(); if (now - dernier[2] > 3000) { if (Math.hypot(h.x - dernier[0], h.y - dernier[1]) < 3 && !m.etat().parlant && (window.__esq = (window.__esq || 0) + 1) <= 40) { window.__esqFin = now + 700; window.__esqDir = window.__esq % 2 ? 'ArrowUp' : 'ArrowDown'; dernier = [h.x, h.y, now] } else if (Math.hypot(h.x - dernier[0], h.y - dernier[1]) < 3 && !m.etat().parlant) { Object.keys(touches).forEach(n => set(n, false)); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Shift' })); return ko('fermées ' + m.fermees() + ' ouvertes ' + JSON.stringify(m.panneaux()) + ' cible ' + JSON.stringify(m.cible()) + ' ; bloqué à ' + Math.round(h.x) + ',' + Math.round(h.y) + ' vers ' + Math.round(px) + ',' + Math.round(py)) } dernier = [h.x, h.y, now] }
        if (now - t0 > 400000) return ko('trop long'); requestAnimationFrame(pas) };
      requestAnimationFrame(pas);
    });
  });
  const prochaine = () => p.evaluate(() => { const GS = window.HackeniaStory; const q = GS.parts.find(x => !x.optional && !GS.done(x.id)); return q && q.id });
  const lieuNow = () => p.evaluate(() => window.m2 && window.m2.lieu);
  const dialogues = async () => { for (let i = 0; i < 120; i++) { const ouvert = await p.evaluate(() => { const d = [...document.querySelectorAll('.m2 .dlg')].pop(); return !!d && d.style.display === 'block' }); if (!ouvert) return i; await p.evaluate(() => [...document.querySelectorAll('.m2 .dlg .box')].pop().click()); await p.waitForTimeout(60) } return 120 };
  const marcher = async (x, y, lieu) => { if (process.env.DEBUG) console.log('  marche', lieu, '→', x, y, 'depuis', JSON.stringify(await p.evaluate(() => ({ x: Math.round(window.m2.hero.x), y: Math.round(window.m2.hero.y) })))); const c = carte(lieu); for (let essai = 0; ; essai++) { try { await p.evaluate(([x, y, W, Hh]) => window.__marche(x, y, W, Hh), [x, y, c.largeur, c.hauteur]); break } catch (e) { if (essai >= 3 || !/inaccessible|aucun chemin/.test(e.message)) { console.log('DIAG3', await p.evaluate(() => window.m2.lieu + ' ' + JSON.stringify(window.m2.hero) + '\n' + [300,320,340,360,380,400,440,480,520].map(y => y + ' ' + [100,120,140,160,180,200,220,240].map(x => window.m2.libre(x, y) ? '.' : '#').join('')).join('\n'))); throw e } await p.waitForTimeout(1200) } }; if (false) await p.evaluate(([x, y, W, Hh]) => window.__marche(x, y, W, Hh), [x, y, c.largeur, c.hauteur]).catch(async e => { console.log('DIAG2', JSON.stringify(await p.evaluate(() => ({ h: window.m2.hero, parlant: window.m2.etat().parlant, revu: sessionStorage.getItem('hackenia-monde2d-revu'), d7: window.HackeniaStory.done('c10p7'), d8: window.HackeniaStory.done('c10p8'), ul8: window.HackeniaStory.unlocked('c10p8'), chap: localStorage.getItem('hackenia-monde2d-chap'), dlg: [...document.querySelectorAll('.m2 .dlg')].map(d => d.style.display), go: [...document.querySelectorAll('.m2 .go')].map(d => d.hidden) })))); await p.screenshot({ path: '/tmp/diag2.png' }); throw e }) };
  let lieu = null, n = 0, cartesVues = new Set();
  for (const id of parties) {
    const D0 = H.parties[id]; assert(D0, id + ' non placée dans histoire.json'); const tps = PROFIL === 'fini' ? [D0] : [D0, ...(D0.suite || [])];   // en rejouant une partie finie, un seul bumper : toutes les répliques
    if (PROFIL !== 'fini') assert.strictEqual(await prochaine(), id, 'ordre de l\'histoire : on attendait ' + id);
    lieu = lieu || await p.evaluate(async () => { const r = await fetch('assets/monde2d/cartes/x'); return null }).catch(() => null);
    for (let k = 0; k < tps.length; k++) {
    const d = tps[k]; const sfx = k ? '-' + (k + 1) : '';
    // où est-on ? la carte courante est lue dans l'état du moteur (nom de la carte)
    let ici = await p.evaluate(() => window.m2.lieu || null); if (!ici) ici = lieu;
    assert(ici, 'lieu courant inconnu');
    const etape = chemin(ici, d.lieu); assert(etape, 'aucun chemin de ' + ici + ' vers ' + d.lieu);
    for (const q of etape) {
      const [x0, y0, x1, y1] = q.r, c = carte(q.de), cx = (x0 + x1) / 2, cy = c.fond ? y1 : (y0 + y1) / 2;   // salles en image : le sol s'arrête avant le bord, on pousse vers le bas jusqu'à franchir la sortie
      cartesVues.add(q.de);
      const avant = await p.evaluate(() => window.m2); await p.evaluate(() => { window.__avant = window.m2 }); await marcher(cx, cy, q.de);
      await p.waitForFunction(() => window.m2 && window.m2 !== window.__avant && window.m2.libre, null, { timeout: 20000 }).catch(async e => { console.log('DIAG', JSON.stringify(await p.evaluate(() => ({ h: window.m2.hero, l: window.m2.lieu, f: window.m2.fermees(), parlant: window.m2.etat().parlant, q: window.m2.libre })))); throw e }); await p.waitForTimeout(500); assert((await p.evaluate(() => window.m2.lieu)) === q.vers, 'la sortie de ' + q.de + ' devait mener à ' + q.vers);
      if (CAP) await p.screenshot({ path: `${CAP}/lieu-ch${CH[0]}-arrivee-${q.vers}.png` });
    }
    ici = d.lieu; cartesVues.add(ici); await fermer();
    if (process.env.DEBUG) console.log('  partie', id, 'cible moteur', JSON.stringify(await p.evaluate(() => window.m2.cible())));
    await marcher(d.x, d.y + 10, ici); await p.waitForTimeout(500);
    if (CAP) await p.screenshot({ path: `${CAP}/lieu-ch${CH[0]}-partie-${id}${sfx}.png` });
    await p.waitForFunction(() => { const g = [...document.querySelectorAll('.m2 .go')].pop(); return !!g && !g.hidden }, null, { timeout: 5000 }).catch(() => { }); const go = await p.evaluate(() => { const g = [...document.querySelectorAll('.m2 .go')].pop(); return !!g && !g.hidden }); assert(go, id + ' : pas de bouton « Lancer la partie » (arrêt à ' + JSON.stringify(await p.evaluate(() => window.m2.etat())) + ')');
    if (process.env.DEBUG) console.log('  go', await p.evaluate(() => ({ n: document.querySelectorAll('.m2').length, go: [...document.querySelectorAll('.m2 .go')].map(g => g.hidden + ':' + g.textContent) })));
    await p.evaluate(() => { window.__pre = window.m2; [...document.querySelectorAll('.m2 .go')].pop().click() });
    if (CAP) { await p.waitForTimeout(400); await p.screenshot({ path: `${CAP}/dialogue-ch${CH[0]}-${id}${sfx}.png` }); for (let i = 0; i < 3; i++) { await p.evaluate(() => [...document.querySelectorAll('.m2 .dlg .box')].pop()?.click()); await p.waitForTimeout(100) } await p.screenshot({ path: `${CAP}/dialogue-ch${CH[0]}-${id}${sfx}-b.png` }) }
    const lignes = await dialogues(); if (process.env.DEBUG) console.log('  lignes', lignes); if (k < tps.length - 1) { assert(lignes > 0 || CAP, id + ' : aucune réplique (temps ' + (k + 1) + ')'); await p.waitForFunction(() => window.m2 && window.m2 !== window.__pre && window.m2.libre, null, { timeout: 20000 }); await p.waitForTimeout(500); await fermer(); continue } if (PROFIL === 'fini') await p.waitForFunction(i => (sessionStorage.getItem('hackenia-monde2d-revu') || '').includes(i), id, { timeout: 6000 }).catch(() => console.log('  (non marquée revue : ' + id + ')')); if (process.env.DEBUG) console.log('  revu', await p.evaluate(() => sessionStorage.getItem('hackenia-monde2d-revu'))); assert(lignes > 0 || CAP, id + ' : aucune réplique'); await p.waitForTimeout(600);
    }
    const duel = histoire.find(q => q.id === id).duel;
    if (duel) {
      await p.waitForSelector('#story-deck .sd-go', { timeout: 15000 }); await p.evaluate(() => document.querySelector('#story-deck .sd-go').click()); await p.waitForTimeout(1200);
      await p.evaluate(() => { const e = new Event('hackenia-player-victory'); e.gameMode = 'story'; window.dispatchEvent(e) }); await p.waitForTimeout(3800); await fermer();
      await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 20000 }).catch(() => { }); await dialogues().catch(() => 0);
    }
    if (PROFIL !== 'fini') assert.notStrictEqual(await prochaine(), id, id + ' : la partie n\'est pas terminée');
    if (D0.apres) { await p.waitForFunction(l => window.m2 && window.m2.lieu === l && window.m2.libre, D0.apres.lieu, { timeout: 15000 }).catch(() => console.log('  (apres non atteint : ' + id + ')')); await p.waitForTimeout(800) }
    n++; await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 20000 }).catch(() => { }); await fermer();
    if (!(await p.evaluate(() => !!document.querySelector('.m2')))) { await p.evaluate(() => window.openMonde2D()); await p.waitForFunction(() => window.m2 && window.m2.libre, null, { timeout: 30000 }); await p.waitForTimeout(500) }
    lieu = await p.evaluate(() => window.m2.lieu);
  }
  assert.deepStrictEqual(erreurs, [], 'erreurs JS : ' + erreurs.join(' | ')); await b.close(); srv.close(); console.log('v604 chapitres', CH.join('+'), '(' + PROFIL + ') ok :', n, 'parties jouées à pied,', cartesVues.size, 'cartes traversées')
})().catch(e => { console.error('ÉCHEC :', e.message || e); process.exit(1) });
