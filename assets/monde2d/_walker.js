window.__walk = async function(vers, maxMs = 90000, lieu = location.search.match(/lieu=([^&]+)/)[1]) {
  const c = await (await fetch('assets/monde2d/cartes/' + lieu + '.json')).json();
  const T = c.T, g = c.grille, key = (t, k) => window.dispatchEvent(new KeyboardEvent(t, { key: k, bubbles: true }));
  const s = vers === 'bumper' ? { r: [c.bumper[0] - 2, c.bumper[1] + 20, c.bumper[0] + 2, c.bumper[1] + 24] } : c.sorties.find(s => s.vers === vers); if (!s) return 'pas de sortie vers ' + vers;
  const tx = (s.r[0] + s.r[2]) / 2, ty = (s.r[1] + s.r[3]) / 2, interior = !g.length;
  let pts = [[tx, ty]];
  if (!interior) { // BFS sur les cases franchissables
    const w = (x, y) => { const ch = g[y]?.[x]; return ch !== undefined && ch !== 'f' && (c.sol !== 'foret' || ch !== 'e') && ch !== 'q' };
    const R = g.length, C = g[0].length, sx = Math.floor(m2.hero.x / T), sy = Math.floor(m2.hero.y / T), gx = Math.floor(tx / T), gy = Math.floor(ty / T), prev = new Map(), qu = [[sx, sy]]; prev.set(sx + ',' + sy, null);
    while (qu.length) { const [x, y] = qu.shift(); if (x === gx && y === gy) break; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!prev.has(k) && (w(nx, ny) || (nx === gx && ny === gy))) { prev.set(k, [x, y]); qu.push([nx, ny]) } } }
    let cur = [gx, gy]; const ch = []; while (cur) { ch.unshift(cur); cur = prev.get(cur[0] + ',' + cur[1]) } if (ch.length < 2 && (sx !== gx || sy !== gy)) return 'pas de chemin';
    pts = ch.filter((_, i) => i % 2 === 0 || i === ch.length - 1).map(([x, y]) => [x * T + T / 2, y * T + T / 2]); pts.push([tx, ty]);
  }
  const t0 = performance.now(); let i = 0, last = [m2.hero.x, m2.hero.y], lt = t0, scene0 = document.querySelector('.quete b')?.textContent, held = new Set();
  const set = (ks) => { for (const k of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']) { const on = ks.includes(k); if (on && !held.has(k)) { key('keydown', k); held.add(k) } if (!on && held.has(k)) { key('keyup', k); held.delete(k) } } };
  while (performance.now() - t0 < maxMs) {
    await new Promise(r => setTimeout(r, 60));
    if (document.querySelector('.quete b')?.textContent !== scene0 || !window.m2) { set([]); return 'sorti après ' + ((performance.now() - t0) / 1000 | 0) + ' s' }
    const [px, py] = pts[Math.min(i, pts.length - 1)], dx = px - m2.hero.x, dy = py - m2.hero.y;
    if (Math.hypot(dx, dy) < 6 && i < pts.length - 1) { i++; continue }
    const ks = []; if (Math.abs(dx) > 3) ks.push(dx > 0 ? 'ArrowRight' : 'ArrowLeft'); if (Math.abs(dy) > 3) ks.push(dy > 0 ? 'ArrowDown' : 'ArrowUp'); set(ks);
    if (performance.now() - lt > 3500) { if (Math.hypot(m2.hero.x - last[0], m2.hero.y - last[1]) < 3) { set([]); return 'BLOQUÉ en ' + (m2.hero.x | 0) + ',' + (m2.hero.y | 0) + ' vers ' + (px | 0) + ',' + (py | 0) } last = [m2.hero.x, m2.hero.y]; lt = performance.now() }
  }
  set([]); return 'délai dépassé en ' + (m2.hero.x | 0) + ',' + (m2.hero.y | 0);
};
// marche vers une liste de points (x, y) du monde ; s'arrête si la scène change ou si le héros reste coincé
window.__goto = async function(pts, ms = 60000) {
  const key = (t, k) => window.dispatchEvent(new KeyboardEvent(t, { key: k, bubbles: true })), held = new Set(), set = ks => { for (const k of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']) { const on = ks.includes(k); if (on && !held.has(k)) { key('keydown', k); held.add(k) } if (!on && held.has(k)) { key('keyup', k); held.delete(k) } } };
  const t0 = performance.now(); let i = 0, last = [m2.hero.x, m2.hero.y], lt = t0; const scene0 = document.querySelector('.quete b')?.textContent;
  while (performance.now() - t0 < ms) {
    await new Promise(r => setTimeout(r, 60)); if (document.querySelector('.quete b')?.textContent !== scene0) { set([]); return 'sorti' }
    const [px, py] = pts[i], dx = px - m2.hero.x, dy = py - m2.hero.y; if (Math.hypot(dx, dy) < 6) { if (++i >= pts.length) { set([]); return 'arrivé en ' + (m2.hero.x | 0) + ',' + (m2.hero.y | 0) } continue }
    const ks = []; if (Math.abs(dx) > 3) ks.push(dx > 0 ? 'ArrowRight' : 'ArrowLeft'); if (Math.abs(dy) > 3) ks.push(dy > 0 ? 'ArrowDown' : 'ArrowUp'); set(ks);
    if (performance.now() - lt > 3000) { if (Math.hypot(m2.hero.x - last[0], m2.hero.y - last[1]) < 3) { set([]); return 'BLOQUÉ en ' + (m2.hero.x | 0) + ',' + (m2.hero.y | 0) + ' vers ' + (px | 0) + ',' + (py | 0) } last = [m2.hero.x, m2.hero.y]; lt = performance.now() }
  }
  set([]); return 'délai en ' + (m2.hero.x | 0) + ',' + (m2.hero.y | 0);
};
