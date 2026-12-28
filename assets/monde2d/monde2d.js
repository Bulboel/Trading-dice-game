// Monde 2D de Hackénia — essai : une rue de Dassom (quartier des primes) et la taverne du Griffon Doré.
// Deux styles : « a » pixel art (inspiré des RPG 16 bits) et « b » papier découpé (inspiré des livres animés).
// Tout le décor vient d'images PNG/WebP listées dans sprites.json : pour remplacer un décor, on remplace l'image.
const BASE = new URL('./', import.meta.url);
const tr = x => { try { return window.HackeniaI18n?.t?.(x) ?? x } catch { return x } };
const img = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = new URL(src, BASE).href });
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function rng(seed) { let s = seed >>> 0; return () => ((s = Math.imul(s ^ s >>> 15, 2246822507) + 374761393 >>> 0), (s ^ s >>> 13) / 4294967296 + .5) % 1 }

// ---------------------------------------------------------------- plan de la rue (unités = pixels du style A)
const W = 620, H = 880, SPAWN = [312, 800];
const ROUTES = [ // rectangles de chaussée : x0, y0, x1, y1
  [258, 300, 366, 880], [196, 300, 428, 410], [90, 474, 540, 518], [90, 650, 540, 694], [90, 836, 560, 880],
];
// décors : id, centre x, pied y, bande de collision (hauteur), marge latérale
const DECOR = [
  ['taverne', 351, 300, 0, 0, 'taverne'],
  ['auberge', 100, 474, 30, 8], ['tour', 484, 474, 30, 8],
  ['chaumiere', 114, 650, 34, 8], ['blanche', 462, 650, 30, 8],
  ['cottage', 108, 836, 28, 8], ['manoir', 492, 836, 34, 8],
  ['puits', 226, 398, 22, 12], ['etal-epices', 394, 398, 16, 6], ['banc', 270, 408, 10, 4],
  ['haie', 224, 562, 12, 0], ['haie', 224, 610, 12, 0], ['haie', 400, 562, 12, 0], ['haie', 400, 610, 12, 0],
  ['etal-fruits', 424, 770, 16, 6], ['banc', 196, 770, 10, 4], ['fleurs', 232, 520, 8, 2], ['fleurs', 392, 520, 8, 2],
  ['buisson', 214, 455, 8, 2], ['buisson', 404, 455, 8, 2], ['fleurs', 226, 680, 8, 2], ['fleurs', 398, 680, 8, 2],
  ['bouleau', 214, 740, 10, 10, 'arbre'], ['cerisier', 404, 730, 10, 14, 'arbre'], ['chene', 56, 330, 10, 16, 'arbre'],
  ['cerisier', 560, 360, 10, 14, 'arbre'], ['erable', 560, 270, 10, 14, 'arbre'], ['chene', 574, 560, 10, 16, 'arbre'],
  ['sapin', 40, 540, 10, 10, 'arbre'], ['sapin', 44, 720, 10, 10, 'arbre'], ['erable', 50, 410, 10, 14, 'arbre'],
  ['sapin', 580, 740, 10, 10, 'arbre'], ['sapin', 596, 640, 10, 10, 'arbre'],
  // lisière nord (fond de décor, hors zone de marche)
  ['sapin', 40, 150, 0, 0, 'fond'], ['sapin', 90, 110, 0, 0, 'fond'], ['chene', 150, 170, 0, 0, 'fond'], ['sapin', 210, 120, 0, 0, 'fond'], ['erable', 60, 240, 0, 0, 'fond'],
  ['sapin', 130, 260, 0, 0, 'fond'], ['cerisier', 520, 150, 0, 0, 'fond'], ['sapin', 580, 110, 0, 0, 'fond'], ['bouleau', 540, 230, 0, 0, 'fond'], ['sapin', 490, 100, 0, 0, 'fond'],
  ['chene', 590, 190, 0, 0, 'fond'], ['sapin', 20, 70, 0, 0, 'fond'], ['sapin', 300, 40, 0, 0, 'fond'], ['erable', 400, 36, 0, 0, 'fond'],
];
const PORTE = { x: 312, y: 300 }, BUMPER = { x: 312, y: 366, r: 30 };
const LIM = { x0: 14, x1: W - 14, y0: 236, y1: H - 6 };
// salle de la taverne
const SALLE = { w: 320, h: 210, hauteurMur: 84, spawn: [160, 190], porte: [160, 206] };
const SALLE_SOLIDES = [[0, 0, 320, 100], [20, 100, 100, 122], [200, 100, 300, 118], [34, 138, 76, 160], [244, 146, 286, 168], [118, 140, 150, 156], [172, 150, 204, 166]];

// ---------------------------------------------------------------- textes de démonstration (si le jeu n'est pas là)
const DEMO = [
  { s: 'Ébérien', t: 'Le Griffon Doré… On y est enfin !', e: 'joyeux' },
  { s: 'Ébérien', t: 'Maebril nous attend sûrement. Elle sait toujours tout sur le quartier des brumes.', e: 'parle' },
  { s: 'Ébérien', t: 'Je me demande ce qu’elle a découvert depuis hier…', e: 'reflechit' },
  { s: 'Ébérien', t: 'Hé ! Cette porte vient de s’ouvrir toute seule !', e: 'surpris' },
  { s: 'Ébérien', t: 'Cette odeur de fond de tonneau, par contre…', e: 'degout' },
  { s: 'Ébérien', t: 'Et si c’était un piège ? Tout est trop calme ici.', e: 'peur' },
  { s: 'Ébérien', t: 'Pas question qu’on nous refasse le coup du golem de l’autre jour !', e: 'colere' },
  { s: 'Ébérien', t: 'Si quelqu’un ose toucher à mon bâton, il aura affaire à moi !', e: 'furieux' },
  { s: 'Ébérien', t: 'Bon… tout ce suspense m’a donné sommeil.', e: 'endormi' },
  { s: 'Ébérien', t: 'Allons-y. Un mage ne recule pas devant une porte.', e: 'fier' },
  { s: 'Ébérien', t: 'Maebril ? C’est nous !', e: 'neutre' },
];
const EMO = { neutral: 'neutre', happy: 'joyeux', joy: 'joyeux', proud: 'fier', angry: 'colere', mad: 'colere', disgust: 'degout', disgusted: 'degout', sad: 'triste', scared: 'peur', afraid: 'peur', dizzy: 'etourdi', stunned: 'etourdi', sleep: 'endormi', asleep: 'endormi' };

const CSS = `
.m2{position:fixed;inset:0;background:#10131f;z-index:99990;touch-action:none;user-select:none;-webkit-user-select:none;font-family:Georgia,'Trebuchet MS',serif;overflow:hidden}
.m2 canvas{position:absolute;left:0;top:0;display:block}
.m2-a canvas{image-rendering:pixelated}
.m2 .bar{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:flex-start;padding:max(8px,env(safe-area-inset-top)) 10px 0;pointer-events:none}
.m2 .quete{flex:1;padding:7px 11px;font-size:13px;line-height:1.25;color:#fff6e0;border-radius:10px;max-width:70%}
.m2 .quete b{display:block;font-size:14px;color:#ffd23f}
.m2 button{font:inherit;cursor:pointer;pointer-events:auto}
.m2 .btn{padding:8px 12px;border-radius:10px;border:0;font-size:13px;color:#1b1230;background:#fff6e0}
.m2 .go{position:absolute;transform:translate(-50%,-100%);padding:10px 16px;font-size:15px;font-weight:700;border-radius:14px;border:0;white-space:nowrap;color:#1b1230;background:linear-gradient(#ffe678,#ffc12e);box-shadow:0 3px 0 #a56a00,0 0 18px #ffd23f;animation:m2p 1s ease-in-out infinite}
@keyframes m2p{50%{transform:translate(-50%,-108%)}}
.m2 .stick{position:absolute;width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;border:3px solid rgba(255,255,255,.55);background:rgba(255,255,255,.12);display:none;pointer-events:none}
.m2 .stick i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(255,255,255,.7)}
.m2 .voile{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .28s}
.m2 .dlg{position:absolute;left:0;right:0;bottom:0;display:none;padding:0 8px max(8px,env(safe-area-inset-bottom))}
.m2 .dlg .por{position:absolute;bottom:100%;left:10px;height:min(50vh,300px);margin-bottom:-14px;filter:drop-shadow(0 4px 0 rgba(0,0,0,.35));pointer-events:none}
.m2 .dlg .box{position:relative;padding:12px 14px 22px;min-height:92px;font-size:16px;line-height:1.35;cursor:pointer}
.m2 .dlg .nom{font-weight:700;font-size:14px;margin-bottom:4px}
.m2 .dlg .suite{position:absolute;right:12px;bottom:6px;animation:m2p2 .8s steps(2) infinite}
@keyframes m2p2{50%{transform:translateY(3px)}}
.m2.parle .style{display:none}
.m2 .dlg .passer{position:absolute;right:10px;top:-34px;padding:5px 10px;border-radius:8px;border:0;font-size:12px;opacity:.9}
.m2 .style{position:absolute;right:10px;bottom:max(10px,env(safe-area-inset-bottom));display:flex;gap:6px}
.m2 .style button{padding:6px 10px;border-radius:8px;border:2px solid #fff6e0;background:rgba(0,0,0,.45);color:#fff6e0;font-size:12px}
.m2 .style button.on{background:#ffd23f;color:#1b1230;border-color:#ffd23f}
.m2 .nom-lieu{position:absolute;left:50%;top:64px;transform:translateX(-50%);padding:6px 16px;border-radius:8px;font-size:15px;color:#fff6e0;opacity:0;transition:opacity .5s;pointer-events:none;white-space:nowrap}
/* A : boîtes de dialogue bleues façon RPG 16 bits */
.m2-a .quete,.m2-a .nom-lieu{background:linear-gradient(#2b4ad6,#1a2a8c);border:3px solid #fff6e0;box-shadow:0 0 0 2px #1b1230,3px 3px 0 #1b1230;border-radius:6px;font-family:'Courier New',monospace;font-weight:700}
.m2-a .btn,.m2-a .go{border-radius:4px;font-family:'Courier New',monospace}
.m2-a .dlg .box{background:linear-gradient(#2b4ad6,#1a2a8c);color:#fff;border:4px solid #fff6e0;border-radius:6px;box-shadow:0 0 0 3px #1b1230,0 5px 0 3px #1b1230;font-family:'Courier New',monospace;font-weight:700;text-shadow:2px 2px 0 #10186a}
.m2-a .dlg .nom{color:#ffd23f}
.m2-a .dlg .passer{background:#fff6e0;font-family:'Courier New',monospace}
/* B : cartes de papier */
.m2-b .quete,.m2-b .nom-lieu{background:#fff6e0;color:#3a2a1c;border-radius:6px;box-shadow:0 3px 0 rgba(0,0,0,.25);transform:rotate(-.6deg);border:2px solid #fffdf5;outline:1px solid #cdb98f}
.m2-b .quete b{color:#c2410c}
.m2-b .dlg .box{background:#fffaf0;color:#3a2a1c;border-radius:10px 14px 9px 13px;border:3px solid #fff;outline:2px solid #3a2a1c;box-shadow:0 6px 0 rgba(0,0,0,.28);transform:rotate(-.4deg)}
.m2-b .dlg .nom{color:#c2410c;font-size:15px}
.m2-b .dlg .passer{background:#fffaf0;outline:1px solid #3a2a1c}
`;

export async function start(opt = {}) {
  const root = opt.root || document.body;
  let style = opt.style === 'b' ? 'b' : 'a';
  const meta = await (await fetch(new URL('sprites.json', BASE))).json();
  const emotions = await (await fetch(new URL('emotions/liste.json', BASE))).json().catch(() => ['neutre']);
  const GS = opt.gs ?? window.HackeniaStory ?? null;

  const el = document.createElement('div');
  el.innerHTML = `<style>${CSS}</style><canvas></canvas>
  <div class="bar"><div class="quete"><b></b><span></span></div>${opt.quit ? '<button class="btn quit" type="button">✕ Quitter</button>' : ''}</div>
  <div class="nom-lieu"></div><div class="stick"><i></i></div><button class="go" type="button" hidden></button>
  <div class="dlg"><button class="passer" type="button">Passer</button><img class="por" alt=""><div class="box"><div class="nom"></div><div class="txt"></div><span class="suite">▼</span></div></div>
  ${opt.choixStyle === false ? '' : '<div class="style"><button data-s="a" type="button">Pixel art</button><button data-s="b" type="button">Papier</button></div>'}
  <div class="voile"></div>`;
  el.className = 'm2'; root.append(el);
  const $ = s => el.querySelector(s), cv = $('canvas'), ctx = cv.getContext('2d');

  // ------------------------------------------------------------ état
  const hero = { x: SPAWN[0], y: SPAWN[1], dir: 3 - 3, vx: 0, vy: 0, marche: 0, t: 0 }; // dir : 0 bas, 1 gauche, 2 haut, 3 droite
  hero.dir = 2;
  let scene = 'rue', cam = { x: 0, y: 0 }, S = 2, vw = 0, vh = 0, T = 0, last = performance.now(), parlant = false, fin = false;
  const keys = new Set(); let stick = null, bascule = false;
  const partie = (() => {
    const p = GS?.parts?.find(q => q.id === (opt.etape || 'c2p5'));
    if (!p) return { id: 'demo', title: 'Partie 6 : Maebril et le quartier des brumes féeriques', demo: true, intro: DEMO };
    return p;
  })();
  const etat = () => partie.demo ? 'next' : (GS?.done?.(partie.id) || window.HackeniaPortal?.profile?.()?.story?.done?.[partie.id]) ? 'done' : (GS?.unlocked?.(partie.id) === false ? 'locked' : 'next');

  // ------------------------------------------------------------ images
  const cache = {};
  async function charger() {
    const ids = [...new Set(DECOR.map(d => d[0]))], jobs = [];
    for (const st of ['a', 'b']) {
      cache[st] = {};
      for (const id of ids) jobs.push(img(`${st}/${id}.${st === 'a' ? 'png' : 'webp'}`).then(i => cache[st][id] = i));
      jobs.push(img(`${st}/perso-eberien.${st === 'a' ? 'png' : 'webp'}`).then(i => cache[st].hero = i));
    }
    await Promise.all(jobs);
  }
  const portraits = {};
  const portrait = n => portraits[n] ??= (() => { const i = new Image(); i.src = new URL(`emotions/eberien-${n}.webp`, BASE).href; return i })();
  emotions.forEach(portrait);

  // ------------------------------------------------------------ obstacles
  const solides = { rue: [], salle: SALLE_SOLIDES.map(r => r.slice()) };
  const props = DECOR.map(([id, cx, bottom, band, marge, genre]) => ({ id, cx, bottom, genre, sway: (cx * 7 + bottom) % 6 }));
  for (const p of props) {
    const m = meta.pieces[p.id], band = DECOR.find(d => d === DECOR[props.indexOf(p)])[3], marge = DECOR[props.indexOf(p)][4];
    const w = m.aw - 2; p.w = w; p.h = m.ah - 2;
    if (p.genre === 'fond') continue;
    if (p.genre === 'taverne') {
      const g = [296, 328];
      solides.rue.push([p.cx - w / 2 + 8, 236, g[0], 300], [g[1], 236, p.cx + w / 2 - 8, 300], [g[0], 236, g[1], 262]);
    } else if (p.genre === 'arbre') solides.rue.push([p.cx - marge / 2, p.bottom - band, p.cx + marge / 2, p.bottom]);
    else solides.rue.push([p.cx - w / 2 + marge, p.bottom - band, p.cx + w / 2 - marge, p.bottom]);
  }
  const touche = (list, x, y) => list.some(r => x + 5 > r[0] && x - 5 < r[2] && y > r[1] && y - 4 < r[3]);

  // ------------------------------------------------------------ sols dessinés par le code (pas d'image)
  const sols = {};
  function solRue(st) {
    const K = st === 'a' ? 1 : 3, c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const g = c.getContext('2d'); g.scale(K, K);
    const R = rng(11);
    if (st === 'a') {
      const herbe = ['#4fb83c', '#5cc443', '#47ab38'];
      for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) { g.fillStyle = herbe[(x / 8 + y / 8 * 3 + (R() * 2 | 0)) % 3 | 0]; g.fillRect(x, y, 8, 8) }
      for (let i = 0; i < 1500; i++) { const x = R() * W | 0, y = R() * H | 0; g.fillStyle = R() < .5 ? '#7ed957' : '#2f8f3a'; g.fillRect(x, y, 1, R() < .5 ? 2 : 1); if (R() < .4) g.fillRect(x + 2, y + 1, 1, 2) }
      for (let i = 0; i < 90; i++) { const x = R() * W | 0, y = R() * H | 0; g.fillStyle = ['#fff6e0', '#ff5d8f', '#ffd23f', '#8f6bff'][R() * 4 | 0]; g.fillRect(x, y, 2, 2); g.fillStyle = '#ffd23f'; g.fillRect(x, y, 1, 1) }
      for (const [x0, y0, x1, y1] of ROUTES) {
        g.fillStyle = '#7d6b58'; g.fillRect(x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 6); g.fillStyle = '#e6c88a'; g.fillRect(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2);
      }
      const pierres = ['#c9b79c', '#d8c8ae', '#b9a68a', '#cfbfa2'];
      for (const [x0, y0, x1, y1] of ROUTES) for (let y = y0; y < y1; y += 8) for (let x = x0 - ((y / 8 & 1) * 6); x < x1; x += 12) {
        const a = Math.max(x, x0), b = Math.min(x + 12, x1), t = Math.min(y + 8, y1); if (b <= a) continue;
        g.fillStyle = pierres[R() * 4 | 0]; g.fillRect(a, y, b - a, t - y); g.fillStyle = '#a8957a'; g.fillRect(a, t - 1, b - a, 1); g.fillRect(b - 1, y, 1, t - y); g.fillStyle = '#e8dcc6'; g.fillRect(a, y, b - a - 1, 1);
      }
    } else {
      g.fillStyle = '#5bc542'; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * H, r = 20 + R() * 50; g.fillStyle = R() < .5 ? 'rgba(160,240,110,.22)' : 'rgba(30,140,60,.18)'; g.beginPath(); g.ellipse(x, y, r, r * .55, R() * 3, 0, TAU); g.fill() }
      for (let i = 0; i < 420; i++) { // brins d'herbe en papier
        const x = R() * W, y = R() * H, s = 3 + R() * 4; g.fillStyle = R() < .5 ? '#2f9a3a' : '#8be35a'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * .5, y - s * 1.6); g.lineTo(x + s, y); g.closePath(); g.fill()
      }
      for (let i = 0; i < 18000; i++) { g.fillStyle = `rgba(255,255,255,${R() * .05})`; g.fillRect(R() * W, R() * H, 1 / 2, 3 / 2) }
      for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * H, c = ['#ff5d8f', '#ffd23f', '#8f6bff', '#fff6e0'][R() * 4 | 0]; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x, y, .9, 0, TAU); g.fill() }
      const J = rng(5);
      const papier = (x0, y0, x1, y1) => { // bande de papier au bord déchiré
        g.beginPath(); const pas = 7; let x = x0, y = y0;
        const pt = (a, b) => g.lineTo(a + (J() - .5) * 2.4, b + (J() - .5) * 2.4);
        g.moveTo(x0, y0); for (x = x0; x < x1; x += pas) pt(x, y0); for (y = y0; y < y1; y += pas) pt(x1, y); for (x = x1; x > x0; x -= pas) pt(x, y1); for (y = y1; y > y0; y -= pas) pt(x0, y); g.closePath();
      };
      for (const [x0, y0, x1, y1] of ROUTES) { g.save(); g.shadowColor = 'rgba(30,20,10,.45)'; g.shadowBlur = 6; g.shadowOffsetY = 3; g.fillStyle = '#fffaf0'; papier(x0 - 5, y0 - 5, x1 + 5, y1 + 5); g.fill(); g.restore(); g.fillStyle = '#f1dcae'; papier(x0 - 1, y0 - 1, x1 + 1, y1 + 1); g.fill() }
      const pierres = ['#e0d2b6', '#d3c3a4', '#eadfc8', '#dcc9a5', '#f0d9ae'];
      for (const [x0, y0, x1, y1] of ROUTES) for (let y = y0 + 3; y < y1 - 6; y += 10) for (let x = x0 + 3 - ((y / 10 & 1) * 7); x < x1 - 6; x += 14) {
        const a = Math.max(x, x0 + 3), b = Math.min(x + 12, x1 - 3); if (b - a < 4) continue;
        g.fillStyle = pierres[R() * 5 | 0]; g.strokeStyle = 'rgba(110,80,50,.55)'; g.lineWidth = .7; g.beginPath(); g.roundRect(a, y, b - a, 8, 2.2); g.fill(); g.stroke();
      }
    }
    return c;
  }
  function solSalle(st) {
    const K = st === 'a' ? 1 : 3, c = document.createElement('canvas'); c.width = SALLE.w * K; c.height = SALLE.h * K; const g = c.getContext('2d'); g.scale(K, K); const R = rng(3);
    const sh = (x, y, w, h, c1, c2) => { g.fillStyle = c1; g.fillRect(x, y, w, h); if (c2) { g.fillStyle = c2; g.fillRect(x, y + h - 1, w, 1) } };
    const bois = st === 'a' ? ['#8b5a2b', '#9a6631', '#7d4f25'] : ['#c88a48', '#d49a58', '#bd7f3e'];
    for (let y = 84; y < SALLE.h; y += 10) for (let x = -(y / 10 & 1) * 20; x < SALLE.w; x += 40) { sh(x, y, 40, 10, bois[R() * 3 | 0], '#5b3a1e'); g.fillStyle = '#5b3a1e'; g.fillRect(x + 39, y, 1, 10) }
    sh(0, 0, SALLE.w, SALLE.hauteurMur, st === 'a' ? '#c9b79c' : '#f4e6c8'); // mur
    for (let x = 0; x < SALLE.w; x += 20) { g.fillStyle = st === 'a' ? '#b9a68a' : '#e9d6ae'; g.fillRect(x, 0, 2, SALLE.hauteurMur) }
    sh(0, 60, SALLE.w, 24, st === 'a' ? '#8b5a2b' : '#b87333', '#5b3a1e');       // lambris
    sh(0, 0, SALLE.w, 6, '#5b3a1e');
    for (const x of [60, 220]) { sh(x, 14, 34, 34, '#5b3a1e'); sh(x + 3, 17, 28, 28, '#8fd8ff'); g.fillStyle = '#ffe678'; g.fillRect(x + 3, 17, 28, 6); g.fillStyle = '#5b3a1e'; g.fillRect(x + 16, 17, 2, 28); g.fillRect(x + 3, 30, 28, 2) }
    // étendard du griffon
    sh(140, 8, 40, 46, '#2b4ad6'); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(160, 16); g.lineTo(172, 30); g.lineTo(160, 46); g.lineTo(148, 30); g.closePath(); g.fill(); g.fillStyle = '#fff6e0'; g.fillRect(158, 26, 4, 8);
    // comptoir
    sh(200, 100, 100, 18, '#7d4f25', '#3d2410'); sh(196, 94, 108, 8, '#c8934d', '#5b3a1e');
    for (let i = 0; i < 5; i++) { g.fillStyle = ['#e23d3d', '#ffd23f', '#4bb8e8', '#7ed957', '#8f6bff'][i]; g.fillRect(208 + i * 18, 84, 6, 10); g.fillStyle = '#fff6e0'; g.fillRect(209 + i * 18, 86, 1, 4) }
    // cheminée
    sh(20, 100, 80, 22, '#7d6b58', '#3a2a1c'); sh(30, 86, 60, 20, '#1b1230'); sh(14, 96, 92, 8, '#a8957a', '#3a2a1c');
    // tables rondes + chopes
    for (const [x, y] of [[55, 150], [265, 157]]) { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x, y + 8, 22, 8, 0, 0, TAU); g.fill(); sh(x - 3, y - 2, 6, 12, '#5b3a1e'); g.fillStyle = '#c8934d'; g.beginPath(); g.ellipse(x, y - 4, 20, 9, 0, 0, TAU); g.fill(); g.strokeStyle = '#5b3a1e'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#ffd23f'; g.fillRect(x - 8, y - 11, 5, 6); g.fillRect(x + 4, y - 10, 5, 6) }
    sh(118, 144, 32, 14, '#8b5a2b', '#3d2410'); sh(172, 154, 32, 14, '#8b5a2b', '#3d2410');
    // tapis jusqu'à la porte
    g.fillStyle = st === 'a' ? '#e23d3d' : '#ef5a4a'; g.fillRect(140, 150, 40, 60); g.fillStyle = '#ffd23f'; g.fillRect(140, 150, 40, 3); g.fillRect(140, 150, 3, 60); g.fillRect(177, 150, 3, 60);
    // porte (en bas)
    sh(146, SALLE.h - 8, 28, 8, '#5b3a1e', '#1b1230'); g.fillStyle = '#ffd23f'; g.fillRect(170, SALLE.h - 5, 2, 2);
    if (st === 'b') { g.strokeStyle = 'rgba(80,50,20,.5)'; g.lineWidth = 1; g.strokeRect(.5, .5, SALLE.w - 1, SALLE.h - 1) }
    return c;
  }
  for (const st of ['a', 'b']) sols[st] = {};
  const sol = (st, sc) => sols[st][sc] ??= sc === 'rue' ? solRue(st) : solSalle(st);

  // ------------------------------------------------------------ mise en page
  function taille() {
    vw = innerWidth; vh = innerHeight; const dpr = Math.min(3, devicePixelRatio || 1);
    S = style === 'a' ? Math.max(2, Math.round(Math.min(vw, vh * 1.1) / 210)) : Math.max(1.9, Math.min(vw, vh * 1.1) / 225);
    if (style === 'a') { cv.width = Math.ceil(vw / S); cv.height = Math.ceil(vh / S); cv.style.width = cv.width * S + 'px'; cv.style.height = cv.height * S + 'px' }
    else { cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); cv.style.width = vw + 'px'; cv.style.height = vh + 'px'; cv._dpr = dpr }
  }
  addEventListener('resize', taille);
  const vue = () => style === 'a' ? [cv.width, cv.height] : [vw / S, vh / S];

  // ------------------------------------------------------------ dessin
  function ombre(x, y, rx, ry, a = .3) { ctx.fillStyle = `rgba(20,12,40,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill() }
  function sprite(p) {
    const m = meta.pieces[p.id], im = cache[style][p.id];
    if (style === 'a') { ctx.drawImage(im, Math.round(p.cx - m.aw / 2), Math.round(p.bottom - (m.ah - 1))) }
    else {
      const k = meta.k, w = m.bw / k, h = m.bh / k, b = m.bord / k;
      ctx.save(); ctx.translate(p.cx, p.bottom + b * .4);
      const bal = (p.genre === 'arbre' || p.genre === 'fond' || p.id === 'fleurs' || p.id === 'buisson') ? Math.sin(T * 1.4 + p.sway) * .018 : 0;
      ctx.rotate(bal); ctx.drawImage(im, -w / 2, -(h - b), w, h); ctx.restore();
    }
  }
  function ombreProp(p) {
    const m = meta.pieces[p.id]; const w = m.aw * .5;
    if (p.genre === 'fond') return ombre(p.cx, p.bottom - 1, w * .6, 4, .22);
    const big = p.w > 90; ctx.save();
    if (style === 'b') { ctx.fillStyle = 'rgba(20,12,40,.26)'; ctx.beginPath(); ctx.ellipse(p.cx + 5, p.bottom + 2, p.w * .52, big ? 7 : 4, 0, 0, TAU); ctx.fill() }
    else { ctx.fillStyle = 'rgba(20,12,40,.30)'; ctx.fillRect(Math.round(p.cx - p.w / 2 + 3), p.bottom - 1, Math.round(p.w - 4), big ? 6 : 3) }
    ctx.restore();
  }
  function heros() {
    const m = meta.persos.eberien, im = cache[style].hero, n = m.n, fr = hero.marche ? Math.floor(hero.t * 8) % n : 1;
    if (style === 'a') {
      ombre(Math.round(hero.x), Math.round(hero.y) - 1, 9, 3, .35);
      ctx.drawImage(im, fr * m.aw, hero.dir * m.ah, m.aw, m.ah, Math.round(hero.x - m.aw / 2), Math.round(hero.y - (m.ah - 1)), m.aw, m.ah);
    } else {
      const k = meta.k, w = m.bw / k, h = m.bh / k, b = m.bord / k;
      ctx.fillStyle = 'rgba(20,12,40,.3)'; ctx.beginPath(); ctx.ellipse(hero.x + 3, hero.y, 11, 4, 0, 0, TAU); ctx.fill();
      ctx.save(); ctx.translate(hero.x, hero.y + b * .4); const pas = hero.marche ? Math.sin(hero.t * 16) : 0;
      ctx.rotate(pas * .045); ctx.scale(1 + Math.abs(pas) * .015, 1 - Math.abs(pas) * .02);
      ctx.drawImage(im, fr * m.bw, hero.dir * m.bh, m.bw, m.bh, -w / 2, -(h - b), w, h); ctx.restore();
    }
  }
  function bumper(ctx, x, y, t, etat, st) {
    const col = etat === 'locked' ? ['#9a9aa8', '#6b6b78'] : etat === 'done' ? ['#ffd23f', '#e6a800'] : null;
    if (st === 'a') {
      const ell = (rx, ry, c, dy = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y + dy, rx, ry, 0, 0, TAU); ctx.fill() };
      if (etat === 'next') { // aura arc-en-ciel, pixel par pixel
        for (let dy = -14; dy <= 14; dy++) for (let dx = -34; dx <= 34; dx++) {
          const d = Math.hypot(dx / 28, dy / 11); if (d < 1.0 || d > 1.2 + .07 * Math.sin(Math.atan2(dy, dx) * 3 + t * 3)) continue;
          const a = Math.atan2(dy, dx) / TAU + t * .35, hue = Math.floor(((a % 1) + 1) % 1 * 8) / 8 * 360;
          ctx.fillStyle = `hsl(${hue},100%,${(dx + dy & 1) ? 60 : 68}%)`; ctx.fillRect(x + dx, y + dy, 1, 1);
        }
      }
      ell(24, 10, '#1b1230', 2); ell(23, 9, '#7d6b58'); ell(21, 7.6, col ? col[1] : '#c9b79c');
      ctx.strokeStyle = col ? col[0] : '#ffd23f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 17, 6.2, 0, 0, TAU); ctx.stroke();
      ctx.fillStyle = col ? col[0] : '#fff6e0'; ctx.beginPath(); ctx.ellipse(x, y - 2, 10, 4.2, 0, Math.PI, TAU); ctx.fill(); ctx.fillRect(x - 10, y - 2, 20, 2);
      ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(x - 6, y - 5, 3, 1);
      if (etat === 'next') for (let i = 0; i < 12; i++) { // rayon de lumière en bandes
        const yy = y - 8 - i * 5, hue = ((i * 40 + t * 120) % 360); ctx.fillStyle = `hsla(${hue},100%,70%,${.5 - i * .035})`; ctx.fillRect(x - 5 + (i & 1), yy, 10 - (i & 1) * 2, 4);
      }
    } else {
      ctx.save(); ctx.translate(x, y);
      if (etat === 'next') {
        ctx.save(); ctx.scale(1, .38); const g = ctx.createConicGradient(t * .8, 0, 0);
        ['#ff4d6d', '#ffb02e', '#ffe94d', '#4be36a', '#35c8ff', '#7b6bff', '#ff5ad1', '#ff4d6d'].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
        ctx.strokeStyle = g; ctx.lineWidth = 13; ctx.shadowColor = 'rgba(255,255,255,.9)'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.stroke(); ctx.restore();
        const bm = ctx.createLinearGradient(0, -70, 0, 0); bm.addColorStop(0, 'rgba(255,255,255,0)'); bm.addColorStop(1, `hsla(${(t * 90) % 360},100%,75%,.55)`);
        ctx.fillStyle = bm; ctx.fillRect(-9, -70, 18, 70);
      }
      ctx.fillStyle = 'rgba(20,12,40,.3)'; ctx.beginPath(); ctx.ellipse(3, 5, 25, 10, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.ellipse(0, 0, 25, 10, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = col ? col[1] : '#d8c8ae'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 8.3, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = col ? col[0] : '#ffc12e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 17, 6.2, 0, 0, TAU); ctx.stroke();
      ctx.fillStyle = col ? col[0] : '#fffaf0'; ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, -2, 10, 4.4, 0, Math.PI, TAU); ctx.lineTo(10, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (etat === 'next') for (let i = 0; i < 7; i++) { // étincelles qui montent
      const ph = (t * .5 + i / 7) % 1, a = i * 2.4 + t * .3, px = x + Math.cos(a) * 22 * (1 - ph * .4), py = y - ph * 54 + Math.sin(a) * 4;
      ctx.fillStyle = `hsla(${(i * 55 + t * 90) % 360},100%,75%,${1 - ph})`; if (st === 'a') ctx.fillRect(Math.round(px), Math.round(py), 2, 2); else { ctx.beginPath(); ctx.arc(px, py, 2.1, 0, TAU); ctx.fill() }
    }
  }
  function feu(g, st) { // flamme de la cheminée
    const x = 60, y = 110;
    for (let i = 0; i < 5; i++) { const h = 8 + 5 * Math.sin(T * 9 + i * 2), c = ['#e23d3d', '#ff8a3d', '#ffd23f'][i % 3]; g.fillStyle = c; if (st === 'a') g.fillRect(x - 14 + i * 7, y - h + 12, 5, h); else { g.beginPath(); g.ellipse(x - 12 + i * 6, y + 12 - h / 2, 3, h / 2, 0, 0, TAU); g.fill() } }
  }

  function dessiner() {
    const dprs = style === 'a' ? 1 : cv._dpr;
    const [vwu, vhu] = vue(), sc = scene === 'rue' ? 'rue' : 'salle', Wm = sc === 'rue' ? W : SALLE.w, Hm = sc === 'rue' ? H : SALLE.h;
    cam.x = Wm <= vwu ? (Wm - vwu) / 2 : clamp(hero.x - vwu / 2, 0, Wm - vwu);
    cam.y = Hm <= vhu ? (Hm - vhu) / 2 : clamp(hero.y - 14 - vhu / 2, 0, Hm - vhu);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#10131f'; ctx.fillRect(0, 0, cv.width, cv.height);
    if (style === 'a') { cam.x = Math.round(cam.x); cam.y = Math.round(cam.y); ctx.setTransform(1, 0, 0, 1, -cam.x, -cam.y); ctx.imageSmoothingEnabled = false }
    else { ctx.setTransform(S * dprs, 0, 0, S * dprs, -cam.x * S * dprs, -cam.y * S * dprs); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high' }
    ctx.drawImage(sol(style, sc), 0, 0, Wm, Hm);
    if (sc === 'rue') {
      bumper(ctx, BUMPER.x, BUMPER.y, T, etat(), style);
      const liste = props.slice().sort((a, b) => a.bottom - b.bottom);
      for (const p of liste) ombreProp(p);
      let h = false;
      for (const p of liste) { if (!h && p.bottom > hero.y) { heros(); h = true } sprite(p) } if (!h) heros();
      if (style === 'b') { // pétales qui tombent
        for (let i = 0; i < 18; i++) { const ph = (T * .06 + i * .137) % 1, x = (i * 97 + Math.sin(T + i) * 14 + ph * 40) % W, y = ph * H; if (Math.abs(x - hero.x) > vwu || Math.abs(y - hero.y) > vhu) continue; ctx.fillStyle = i % 3 ? 'rgba(255,200,220,.8)' : 'rgba(255,240,170,.8)'; ctx.beginPath(); ctx.ellipse(x, y, 2.4, 1.3, T + i, 0, TAU); ctx.fill() }
      }
    } else {
      feu(ctx, style); heros();
      ctx.fillStyle = 'rgba(255,170,60,.07)'; ctx.fillRect(0, 0, SALLE.w, SALLE.h);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  const ecran = (x, y) => [(x - cam.x) * S, (y - cam.y) * S];

  // ------------------------------------------------------------ boucle
  function pas(dt) {
    let ax = 0, ay = 0;
    if (keys.has('arrowleft') || keys.has('q') || keys.has('a')) ax -= 1; if (keys.has('arrowright') || keys.has('d')) ax += 1;
    if (keys.has('arrowup') || keys.has('z') || keys.has('w')) ay -= 1; if (keys.has('arrowdown') || keys.has('s')) ay += 1;
    if (stick) { ax += stick.x; ay += stick.y }
    const n = Math.hypot(ax, ay); if (n > 1) { ax /= n; ay /= n }
    hero.marche = !parlant && n > .15;
    if (!hero.marche) return;
    const v = 82; hero.t += dt;
    if (Math.abs(ax) > Math.abs(ay) * .8) hero.dir = ax < 0 ? 1 : 3; else hero.dir = ay < 0 ? 2 : 0;
    const liste = scene === 'rue' ? solides.rue : solides.salle;
    let nx = hero.x + ax * v * dt, ny = hero.y + ay * v * dt;
    const lim = scene === 'rue' ? LIM : { x0: 8, x1: SALLE.w - 8, y0: 100, y1: SALLE.h - 2 };
    nx = clamp(nx, lim.x0, lim.x1); ny = clamp(ny, lim.y0, lim.y1);
    if (!touche(liste, nx, hero.y)) hero.x = nx; if (!touche(liste, hero.x, ny)) hero.y = ny;
    if (scene === 'rue' && hero.y <= 299 && Math.abs(hero.x - PORTE.x) < 15 && hero.y > 262) passer('salle');
    if (scene === 'salle' && hero.y >= SALLE.h - 5 && Math.abs(hero.x - SALLE.porte[0]) < 22) passer('rue');
  }
  let enPassage = false;
  function passer(vers) {
    if (enPassage) return; enPassage = true; const v = $('.voile'); v.style.opacity = 1;
    setTimeout(() => {
      scene = vers; if (vers === 'salle') { hero.x = SALLE.spawn[0]; hero.y = SALLE.spawn[1]; hero.dir = 2; annonce('La taverne du Griffon Doré') } else { hero.x = PORTE.x; hero.y = 322; hero.dir = 0; annonce('Quartier des primes') }
      v.style.opacity = 0; setTimeout(() => enPassage = false, 300);
    }, 300);
  }
  function annonce(t) { const n = $('.nom-lieu'); n.textContent = tr(t); n.style.opacity = 1; clearTimeout(n._t); n._t = setTimeout(() => n.style.opacity = 0, 2200) }
  function interface_() {
    const b = $('.go'), proche = scene === 'rue' && !parlant && Math.abs(hero.x - BUMPER.x) < 30 && Math.abs(hero.y - BUMPER.y) < 24;
    if (proche && etat() !== 'locked') {
      b.hidden = false; const lib = tr(etat() === 'done' ? 'Revoir la partie' : 'Lancer la partie'); if (b.textContent !== lib) b.textContent = lib;
      const [sx, sy] = ecran(BUMPER.x, BUMPER.y - 34); b.style.left = clamp(sx, 90, vw - 90) + 'px'; b.style.top = clamp(sy, 90, vh - 160) + 'px';
    } else b.hidden = true;
  }
  function boucle(now) {
    if (fin) return; const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt;
    if (!enPassage) pas(dt); dessiner(); interface_(); requestAnimationFrame(boucle);
  }

  // ------------------------------------------------------------ dialogue : chaque réplique peut porter une émotion
  let lignes = [], li = 0;
  const emotionDe = l => {
    if (l.e) return l.e; // émotion directe (ex. 'colere')
    const c = (l.cast || []).find(c => c.n && (c.n === l.s || l.s.startsWith(c.n)));
    return EMO[(c?.mm || c?.e || 'neutral')] || 'neutre';
  };
  function ligne() {
    const l = lignes[li]; if (!l) return finDialogue();
    $('.nom').textContent = tr(l.s); $('.txt').textContent = tr(l.t);
    const p = $('.por'), nom = /b[ée]rien/i.test(l.s) ? 'eberien' : null; // autres personnages : à brancher dans PORTRAITS
    if (nom) { const e = emotions.includes(emotionDe(l)) ? emotionDe(l) : 'neutre', im = portrait(e), k = Math.min(innerHeight * .5, 300) / 420; // même échelle pour toutes les poses
      const poser = () => p.style.height = Math.round(im.naturalHeight * k) + 'px'; p.src = im.src; p.style.display = ''; p.dataset.e = e; im.naturalHeight ? poser() : (p.onload = poser) } else p.style.display = 'none';
  }
  function dialogue() { parlant = true; el.classList.add('parle'); lignes = partie.intro || []; li = 0; $('.dlg').style.display = 'block'; ligne() }
  function finDialogue() {
    $('.dlg').style.display = 'none'; parlant = false; el.classList.remove('parle');
    if (partie.demo) { annonce('Démo : la partie se lancerait ici'); return }
    try { if (partie.duel) { window.__m2Duel = partie.id; quitter(); GS.duel(partie.id) } else GS.complete(partie.id) } catch (e) { console.error(e) }
  }
  $('.box').onclick = () => { li++; ligne() };
  $('.dlg .passer').onclick = e => { e.stopPropagation(); finDialogue() };
  $('.go').onclick = () => { $('.go').hidden = true; dialogue() };

  // ------------------------------------------------------------ commandes
  const kd = e => { const k = e.key.toLowerCase(); if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(k)) e.preventDefault(); if (parlant && (k === ' ' || k === 'enter')) { li++; ligne(); return } if (!parlant && (k === ' ' || k === 'enter') && !$('.go').hidden) $('.go').click(); keys.add(k) };
  const ku = e => keys.delete(e.key.toLowerCase());
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  el.addEventListener('pointerdown', e => { if (e.target.closest('button,.dlg')) return; stick = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 }; const s = $('.stick'); s.style.display = 'block'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.firstChild.style.transform = '' });
  el.addEventListener('pointermove', e => { if (!stick || e.pointerId !== stick.id) return; let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const d = Math.hypot(dx, dy), r = 46; if (d > r) { dx *= r / d; dy *= r / d } stick.x = Math.abs(dx) < 8 ? 0 : dx / r; stick.y = Math.abs(dy) < 8 ? 0 : dy / r; if (d < 8) { stick.x = stick.y = 0 } $('.stick i').style.transform = `translate(${dx}px,${dy}px)` });
  const fini = e => { if (stick && e.pointerId === stick.id) { stick = null; $('.stick').style.display = 'none' } };
  el.addEventListener('pointerup', fini); el.addEventListener('pointercancel', fini);

  function choisir(s) { style = s; el.classList.remove('m2-a', 'm2-b'); el.classList.add('m2-' + s); el.querySelectorAll('.style button').forEach(b => b.classList.toggle('on', b.dataset.s === s)); taille(); try { localStorage.setItem('m2style', s) } catch {} }
  el.querySelectorAll('.style button').forEach(b => b.onclick = () => choisir(b.dataset.s));
  function quitter() { fin = true; removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('resize', taille); el.remove(); opt.onQuit?.() }
  $('.quit') && ($('.quit').onclick = quitter);

  await charger();
  $('.quete b').textContent = tr(partie.title || 'Partie 6'); $('.quete span').textContent = tr('Avance jusqu’au bumper arc-en-ciel devant la taverne.');
  choisir(style); annonce('Dassom — le quartier des primes'); requestAnimationFrame(boucle);
  return { quitter, choisir, get hero() { return hero }, get scene() { return scene }, entrerTaverne: () => passer('salle'), parler: dialogue, etat: () => ({ scene, parlant, style, x: hero.x, y: hero.y }), mettre: (x, y) => { hero.x = x; hero.y = y } };
}
window.HackeniaMonde2D = { enter: opt => import('./monde2d.js').then(m => m.start({ quit: true, choixStyle: false, ...opt })) };
