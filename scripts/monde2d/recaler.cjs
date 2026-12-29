// Ramène sur le sol de marche tout objet dont le pied tombe dans la roche (cherche la case de sol la plus proche).
module.exports = (carte, exceptions = /tunnel/) => {
  const T = carte.T, g = carte.grille, sol = (x, y) => g[Math.floor(y / T)]?.[Math.floor(x / T)] === 'm';
  const ok = (x, y) => sol(x, y - 6) && sol(x - 8, y - 6) && sol(x + 8, y - 6);
  let n = 0;
  for (const p of carte.objets) {
    if (exceptions.test(p[0]) || ok(p[1], p[2])) continue;
    let best = null;
    for (let r = 1; r < 6 && !best; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = p[1] + dx * 10, y = p[2] + dy * 10; if (ok(x, y) && (!best || Math.hypot(dx, dy) < best[2])) best = [x, y, Math.hypot(dx, dy)] }
    if (best) { p[1] = best[0]; p[2] = best[1]; n++ }
  }
  console.log('recalés :', n);
};
