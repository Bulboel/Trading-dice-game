// Monde 2D de Hackénia — essai « papier découpé » : une rue de Dassom (quartier des primes), ses remparts, la taverne du Griffon Doré.
// Tout le décor vient d'images (papier/*.webp, listées dans sprites.json) : pour remplacer un décor, on remplace l'image.
// Le code n'ajoute que de la vie : ombres douces, lueurs vacillantes, balancement, relief de livre animé.
const BASE = new URL('./', import.meta.url);
const tr = x => { try { return window.HackeniaI18n?.t?.(x) ?? x } catch { return x } };
const img = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = new URL(src, BASE).href });
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function rng(seed) { let s = seed >>> 0; return () => ((s = Math.imul(s ^ s >>> 15, 2246822507) + 374761393 >>> 0), (s ^ s >>> 13) / 4294967296 + .5) % 1 }

// ---------------------------------------------------------------- plan de la rue (unités du monde ; le héros mesure 44)
const W = 720, H = 900, SPAWN = [360, 888];
const CHAUSSEE = [ // pavés : x0, y0, x1, y1
  [8, 300, 712, 372], [240, 372, 480, 900],
  [60, 540, 240, 590], [480, 540, 660, 590], [60, 760, 240, 810], [480, 760, 660, 810],
];
// décors : id, centre x, pied y, options { f: miroir, a: balancement, t: genre }
const DECOR = [
  // rangée du fond : la taverne au centre, les maisons alignées de chaque côté
  ['maison-rouge', 68, 300], ['maison-turquoise', 190, 300], ['taverne', 360, 300, { t: 'taverne' }], ['maison-violette', 526, 300], ['maison-rouge', 650, 300, { f: 1 }],
  // rangées du milieu et du bas, collées à l'allée
  ['maison-turquoise', 180, 540], ['maison-violette', 540, 540, { f: 1 }], ['maison-rouge', 180, 760], ['maison-turquoise', 540, 760, { f: 1 }],
  // parvis de la taverne
  ['jardiniere', 292, 340], ['jardiniere', 428, 340, { f: 1 }],
  ['lampadaire', 232, 340, { a: 1 }], ['lampadaire', 488, 340, { a: 1 }], ['lampadaire', 128, 344, { a: 1 }], ['lampadaire', 592, 344, { a: 1 }],
  // place : puits et étal de chaque côté de l'allée
  ['lampadaire', 250, 412, { a: 1 }], ['lampadaire', 470, 412, { a: 1 }], ['puits', 296, 478], ['etal-fruits', 436, 482], ['jardiniere', 270, 530], ['jardiniere', 450, 530, { f: 1 }],
  // allée du bas
  ['lampadaire', 252, 620, { a: 1 }], ['lampadaire', 468, 620, { a: 1 }], ['banc', 112, 588], ['banc', 608, 590, { f: 1 }], ['banc', 112, 808], ['banc', 608, 810, { f: 1 }],
  ['lampadaire', 252, 740, { a: 1 }], ['lampadaire', 468, 740, { a: 1 }], ['tonneau', 276, 832], ['caisse', 448, 834], ['jardiniere', 330, 800], ['jardiniere', 390, 802, { f: 1 }],
  // arbres sur les bords et entre les maisons
  ['arbre', 40, 400, { a: 1, t: 'arbre' }], ['arbre', 680, 404, { a: 1, t: 'arbre', f: 1 }], ['arbre', 52, 520, { a: 1, t: 'arbre', f: 1 }], ['arbre', 668, 524, { a: 1, t: 'arbre' }],
  ['arbre', 40, 640, { a: 1, t: 'arbre' }], ['arbre', 680, 646, { a: 1, t: 'arbre', f: 1 }], ['arbre', 52, 740, { a: 1, t: 'arbre', f: 1 }], ['arbre', 668, 744, { a: 1, t: 'arbre' }],
  ['arbre', 44, 840, { a: 1, t: 'arbre' }], ['arbre', 676, 842, { a: 1, t: 'arbre', f: 1 }],
  // remparts au sud : porte de la ville, pans de mur, tours
  ['rempart-porte', 360, 900, { a: 1, t: 'rempart' }],
  ['rempart-mur', 100, 900, { t: 'rempart' }], ['rempart-mur', 176, 900, { f: 1, t: 'rempart' }], ['rempart-mur', 252, 900, { t: 'rempart' }],
  ['rempart-mur', 468, 900, { f: 1, t: 'rempart' }], ['rempart-mur', 544, 900, { t: 'rempart' }], ['rempart-mur', 620, 900, { f: 1, t: 'rempart' }],
  ['rempart-tour', 32, 900, { a: 1, t: 'rempart' }], ['rempart-tour', 688, 900, { a: 1, f: 1, t: 'rempart' }],
];
const PORTE = { x: 360, y: 300 }, BUMPER = { x: 360, y: 358, r: 30 };
const LIM = { x0: 12, x1: W - 12, y0: 236, y1: H - 2 };
const REMPART_SOLIDES = [[0, 882, 343, 900], [377, 882, 720, 900]];
// intérieur de la taverne : une image large ; on marche sur le plancher du premier plan
const SALLE_SOLIDES = [[0, 100, 34, 170], [40, 100, 156, 154], [152, 100, 310, 154], [318, 100, 384, 160]];
const SALLE_LIM = { x0: 6, x1: 378, y0: 150, y1: 213 }, SALLE_SPAWN = [192, 204];
const LANTERNES = [[48, 270], [716, 160], [1148, 160], [1254, 70], [750, 325], [1108, 325], [1510, 300]]; // pixels de l'image
const FEU = [400, 470, 330, 395, 150, 150];                                                                // centre x/y + cadre de la flamme dans l'image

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
.m2 .bar{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:flex-start;padding:max(8px,env(safe-area-inset-top)) 10px 0;pointer-events:none}
.m2 .quete{flex:1;padding:7px 11px;font-size:13px;line-height:1.25;border-radius:6px;max-width:70%;background:#fff6e0;color:#3a2a1c;box-shadow:0 3px 0 rgba(0,0,0,.25);transform:rotate(-.6deg);border:2px solid #fffdf5;outline:1px solid #cdb98f}
.m2 .quete b{display:block;font-size:14px;color:#c2410c}
.m2 button{font:inherit;cursor:pointer;pointer-events:auto}
.m2 .btn{padding:8px 12px;border-radius:10px;border:0;font-size:13px;color:#1b1230;background:#fff6e0;box-shadow:0 3px 0 rgba(0,0,0,.25)}
.m2 .go{position:absolute;transform:translate(-50%,-100%);padding:10px 16px;font-size:15px;font-weight:700;border-radius:14px;border:0;white-space:nowrap;color:#1b1230;background:linear-gradient(#ffe678,#ffc12e);box-shadow:0 3px 0 #a56a00,0 0 18px #ffd23f;animation:m2p 1s ease-in-out infinite}
@keyframes m2p{50%{transform:translate(-50%,-108%)}}
.m2 .stick{position:absolute;width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;border:3px solid rgba(255,255,255,.55);background:rgba(255,255,255,.12);display:none;pointer-events:none}
.m2 .stick i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(255,255,255,.7)}
.m2 .voile{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .28s}
.m2 .dlg{position:absolute;left:0;right:0;bottom:0;display:none;padding:0 8px max(8px,env(safe-area-inset-bottom))}
.m2 .dlg .por{position:absolute;bottom:100%;left:10px;height:min(50vh,300px);margin-bottom:-14px;filter:drop-shadow(0 4px 0 rgba(0,0,0,.35));pointer-events:none}
.m2 .dlg .box{position:relative;padding:12px 14px 22px;min-height:92px;font-size:16px;line-height:1.35;cursor:pointer;background:#fffaf0;color:#3a2a1c;border-radius:10px 14px 9px 13px;border:3px solid #fff;outline:2px solid #3a2a1c;box-shadow:0 6px 0 rgba(0,0,0,.28);transform:rotate(-.4deg)}
.m2 .dlg .nom{font-weight:700;font-size:15px;margin-bottom:4px;color:#c2410c}
.m2 .dlg .suite{position:absolute;right:12px;bottom:6px;animation:m2p2 .8s steps(2) infinite}
@keyframes m2p2{50%{transform:translateY(3px)}}
.m2 .dlg .passer{position:absolute;right:10px;top:-34px;padding:5px 10px;border-radius:8px;border:0;font-size:12px;background:#fffaf0;outline:1px solid #3a2a1c}
.m2 .nom-lieu{position:absolute;left:50%;bottom:22%;transform:translateX(-50%) rotate(-.6deg);padding:6px 16px;border-radius:6px;font-size:15px;background:#fff6e0;color:#3a2a1c;box-shadow:0 3px 0 rgba(0,0,0,.25);border:2px solid #fffdf5;outline:1px solid #cdb98f;opacity:0;transition:opacity .5s;pointer-events:none;white-space:nowrap}
`;

export async function start(opt = {}) {
  const root = opt.root || document.body;
  const meta = await (await fetch(new URL('sprites.json', BASE))).json();
  const emotions = await (await fetch(new URL('emotions/liste.json', BASE))).json().catch(() => ['neutre']);
  const GS = opt.gs ?? window.HackeniaStory ?? null;
  const K = meta.k, SW = meta.salle.w / meta.salle.k, SH = meta.salle.h / meta.salle.k;

  const el = document.createElement('div');
  el.innerHTML = `<style>${CSS}</style><canvas></canvas>
  <div class="bar"><div class="quete"><b></b><span></span></div>${opt.quit ? '<button class="btn quit" type="button">✕ Quitter</button>' : ''}</div>
  <div class="nom-lieu"></div><div class="stick"><i></i></div><button class="go" type="button" hidden></button>
  <div class="dlg"><button class="passer" type="button">Passer</button><img class="por" alt=""><div class="box"><div class="nom"></div><div class="txt"></div><span class="suite">▼</span></div></div>
  <div class="voile"></div>`;
  el.className = 'm2'; root.append(el);
  const $ = s => el.querySelector(s), cv = $('canvas'), ctx = cv.getContext('2d');

  // ------------------------------------------------------------ état
  const hero = { x: SPAWN[0], y: SPAWN[1], dir: 2, marche: 0, t: 0 }; // dir : 0 bas, 1 gauche, 2 haut, 3 droite
  let decal = 0, scene = 'rue', cam = { x: 0, y: 0 }, S = 2, vw = 0, vh = 0, dpr = 1, T = 0, last = performance.now(), parlant = false, fin = false;
  const keys = new Set(); let stick = null;
  const partie = (() => {
    const p = GS?.parts?.find(q => q.id === (opt.etape || 'c2p5'));
    return p || { id: 'demo', title: 'Partie 6 : Maebril et le quartier des brumes féeriques', demo: true, intro: DEMO };
  })();
  const etat = () => partie.demo ? 'next' : (GS?.done?.(partie.id) || window.HackeniaPortal?.profile?.()?.story?.done?.[partie.id]) ? 'done' : (GS?.unlocked?.(partie.id) === false ? 'locked' : 'next');

  // ------------------------------------------------------------ images
  const cache = {};
  async function charger() {
    const ids = [...new Set(DECOR.map(d => d[0]))];
    await Promise.all([
      ...ids.map(id => img(`papier/${id}.webp`).then(i => cache[id] = i)),
      img('papier/perso-eberien.webp').then(i => cache.hero = i),
      img(meta.sol.tuile).then(i => cache.sol = i),
      img(meta.salle.image).then(i => cache.salle = i),
    ]);
  }
  const portraits = {};
  const portrait = n => portraits[n] ??= (() => { const i = new Image(); i.src = new URL(`emotions/eberien-${n}.webp`, BASE).href; return i })();
  emotions.forEach(portrait);

  // ------------------------------------------------------------ décors et obstacles
  const dimsDe = id => { const m = meta.pieces[id]; return { w: m.bw / K, h: m.bh / K, b: m.bord / K } };
  const props = [], solides = [...REMPART_SOLIDES];
  DECOR.forEach(([id, cx, bottom, o = {}], n) => {
    const d = dimsDe(id), cw = d.w - 2 * d.b, ch = d.h - 2 * d.b, p = { id, cx, bottom, f: o.f, a: o.a, t: o.t, w: cw, h: ch, ph: n * 1.7 };
    props.push(p);
    if (o.t === 'rempart') return;
    if (o.t === 'taverne') solides.push([0, 236, cx - 16, 300], [cx + 16, 236, W, 300], [cx - 16, 236, cx + 16, 262]);
    else if (id.startsWith('maison')) { if (bottom > 300) solides.push([cx - cw / 2 + 8, bottom - ch * .8, cx + cw / 2 - 8, bottom]) }
    else if (id === 'arbre') solides.push([cx - 7, bottom - 8, cx + 7, bottom]);
    else if (id === 'lampadaire') solides.push([cx - 3, bottom - 5, cx + 3, bottom]);
    else solides.push([cx - cw / 2 + 5, bottom - (id === 'puits' ? 16 : id === 'etal-fruits' ? 16 : 9), cx + cw / 2 - 5, bottom]);
  });
  props.sort((a, b) => a.bottom - b.bottom);
  const touche = (list, x, y) => list.some(r => x + 5 > r[0] && x - 5 < r[2] && y > r[1] && y - 4 < r[3]);

  // ------------------------------------------------------------ sol : herbe en papier + pavé (image) découpés à bord blanc
  const G = 2; let sol = null;
  function fabriquerSol() {
    const c = document.createElement('canvas'); c.width = W * G; c.height = H * G; const g = c.getContext('2d'); g.scale(G, G); const R = rng(11);
    g.fillStyle = '#5bc542'; g.fillRect(0, 200, W, H - 200);
    for (let i = 0; i < 110; i++) { const x = R() * W, y = 200 + R() * (H - 200), r = 24 + R() * 60; g.fillStyle = R() < .5 ? 'rgba(160,240,110,.2)' : 'rgba(30,140,60,.16)'; g.beginPath(); g.ellipse(x, y, r, r * .55, R() * 3, 0, TAU); g.fill() }
    for (let i = 0; i < 900; i++) { const x = R() * W, y = 200 + R() * (H - 200), s = 3 + R() * 4; g.fillStyle = R() < .5 ? '#2f9a3a' : '#8be35a'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * .5, y - s * 1.6); g.lineTo(x + s, y); g.closePath(); g.fill() }
    for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(255,255,255,${R() * .05})`; g.fillRect(R() * W, 200 + R() * (H - 200), .5, 1.5) }
    for (let i = 0; i < 110; i++) { const x = R() * W, y = 330 + R() * (H - 400), c2 = ['#ff5d8f', '#ffd23f', '#8f6bff', '#fff6e0'][R() * 4 | 0]; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); g.fillStyle = c2; g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x, y, .9, 0, TAU); g.fill() }
    // bandes de pavé : bord de papier blanc déchiré avec ombre, puis le motif de l'image (raccord vérifié dans fabriquer_papier.py)
    const J = rng(5), pt = (a, b) => g.lineTo(a + (J() - .5) * 2.2, b + (J() - .5) * 2.2);
    const dechire = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); for (let x = x0; x < x1; x += 7) pt(x, y0); for (let y = y0; y < y1; y += 7) pt(x1, y); for (let x = x1; x > x0; x -= 7) pt(x, y1); for (let y = y1; y > y0; y -= 7) pt(x0, y); g.closePath() };
    g.save(); g.shadowColor = 'rgba(30,20,10,.5)'; g.shadowBlur = 7 * G; g.shadowOffsetY = 3 * G; g.fillStyle = '#fffaf0';
    for (const [x0, y0, x1, y1] of CHAUSSEE) { dechire(x0 - 5, y0 - 5, x1 + 5, y1 + 5); g.fill() } g.restore();
    const pat = g.createPattern(cache.sol, 'repeat'), e = 96 / cache.sol.width; pat.setTransform(new DOMMatrix([e, 0, 0, e, 0, 0])); g.fillStyle = pat;
    for (const [x0, y0, x1, y1] of CHAUSSEE) g.fillRect(x0, y0, x1 - x0, y1 - y0);
    return c;
  }

  // ------------------------------------------------------------ ciel et collines (en papier, avec profondeur)
  const collines = [[.05, '#9fdc8c', 150, 40, 1.1, 3], [.1, '#76cb74', 205, 34, 1.7, 8]].map(([par, col, base, amp, fr, seed]) => ({ par, col, base, amp, fr, seed }));
  const nuages = Array.from({ length: 6 }, (_, i) => ({ x: i * 150 + 30, y: 40 + (i * 37 % 70), s: .8 + (i % 3) * .35 }));
  function ciel() {
    const g = ctx.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#79c9ff'); g.addColorStop(1, '#fff2cf'); ctx.fillStyle = g; ctx.fillRect(-60, -80, W + 120, 400);
    const dx = cam.x + vwu() / 2 - W / 2;
    for (const n of nuages) { const x = ((n.x + T * 3 * n.s - dx * .02) % (W + 200)) - 100; ctx.fillStyle = 'rgba(0,0,0,.08)'; nuage(x + 2, n.y + 3, n.s); ctx.fillStyle = '#fffdf6'; nuage(x, n.y, n.s) }
    for (const c of collines) {
      const off = -dx * c.par; ctx.beginPath(); ctx.moveTo(-80, 330);
      for (let x = -80; x <= W + 80; x += 12) ctx.lineTo(x, c.base - c.amp * (.5 + .5 * Math.sin((x - off) / 90 * c.fr + c.seed)) - 12 * Math.sin((x - off) / 31 + c.seed));
      ctx.lineTo(W + 80, 330); ctx.closePath(); ctx.save(); ctx.shadowColor = 'rgba(40,30,20,.35)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3; ctx.lineWidth = 4; ctx.strokeStyle = '#fffaf0'; ctx.stroke(); ctx.restore(); ctx.fillStyle = c.col; ctx.fill();
    }
  }
  function nuage(x, y, s) { ctx.beginPath(); for (const [a, b, r] of [[0, 0, 16], [16, -6, 20], [38, 0, 16], [20, 6, 18]]) { ctx.moveTo(x + a * s + r * s, y + b * s); ctx.arc(x + a * s, y + b * s, r * s, 0, TAU) } ctx.fill() }

  // ------------------------------------------------------------ mise en page
  const vwu = () => vw / S, vhu = () => vh / S;
  function taille() {
    vw = innerWidth; vh = innerHeight; dpr = Math.min(3, devicePixelRatio || 1);
    S = scene === 'rue' ? Math.max(vw / W, 1, Math.min(vw / 270, vh / 340)) : Math.max(vw / SW, vh / SH); // intérieur : on remplit l'écran, la caméra suit le héros
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); cv.style.width = vw + 'px'; cv.style.height = vh + 'px';
  }
  addEventListener('resize', taille);

  // ------------------------------------------------------------ dessin
  function ombreDouce(x, y, rx, ry, a = .38) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(30,18,50,${a})`); g.addColorStop(.6, `rgba(30,18,50,${a * .55})`); g.addColorStop(1, 'rgba(30,18,50,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
  }
  function lueur(x, y, r, a, teinte = '255,196,100') {
    ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${teinte},${a})`); g.addColorStop(.45, `rgba(${teinte},${a * .35})`); g.addColorStop(1, `rgba(${teinte},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over';
  }
  const vacille = (i, ph = 0) => .62 + .22 * Math.sin(T * 3.1 + i * 1.7 + ph) + .12 * Math.sin(T * 8.3 + i * 2.9 + ph) + .05 * Math.sin(T * 17 + i);
  function sprite(p) {
    const d = dimsDe(p.id), cx = cam.x + vwu() / 2, sk = clamp(-(cx - p.cx) * .0005, -.04, .04); // relief de livre animé : les décors se penchent un peu selon la caméra
    ctx.save(); ctx.translate(p.cx, p.bottom + d.b * .4);
    if (p.t !== 'rempart' && p.id !== 'banc') ctx.transform(1, 0, sk, 1, 0, 0);
    if (p.a) ctx.rotate(Math.sin(T * (p.id === 'lampadaire' ? 1 : 1.3) + p.ph) * (p.t === 'arbre' ? .018 : p.t === 'rempart' ? .006 : .01));
    if (p.f) ctx.scale(-1, 1);
    ctx.drawImage(cache[p.id], -d.w / 2, -(d.h - d.b), d.w, d.h); ctx.restore();
  }
  function lueursDe(p) {
    const m = meta.pieces[p.id]; if (!m.lueurs.length) return;
    m.lueurs.forEach(([fx, fy, r], i) => { const x = p.cx + ((p.f ? 1 - fx : fx) - .5) * p.w, y = p.bottom - (1 - fy) * p.h; if (Math.abs(x - cam.x - vwu() / 2) > vwu() / 2 + 40 || Math.abs(y - cam.y - vhu() / 2) > vhu() / 2 + 40) return; lueur(x, y, r * 3.4, .34 * vacille(i, p.ph)) });
  }
  function ombreProp(p) {
    if (p.t === 'rempart') return ombreDouce(p.cx + 4, p.bottom + 1, p.w * .58, 7, .3);
    ombreDouce(p.cx + (p.f ? -5 : 5), p.bottom + 2, p.w * .56, p.w > 90 ? 9 : p.id === 'lampadaire' ? 3.5 : 5.5, .36);
  }
  function heros() {
    const m = meta.persos.eberien, n = m.n, fr = hero.marche ? Math.floor(hero.t * 8) % n : 1, E = scene === 'rue' ? 1.25 : .9, w = m.bw / K * E, h = m.bh / K * E, b = m.bord / K * E;
    ombreDouce(hero.x + 2, hero.y + 1, scene === 'rue' ? 16 : 12, 5, .42);
    ctx.save(); ctx.translate(hero.x, hero.y + b * .4); const pas = hero.marche ? Math.sin(hero.t * 16) : 0;
    ctx.rotate(pas * .045); ctx.scale(1 + Math.abs(pas) * .015, 1 - Math.abs(pas) * .02);
    ctx.drawImage(cache.hero, fr * m.bw, hero.dir * m.bh, m.bw, m.bh, -w / 2, -(h - b), w, h); ctx.restore();
  }
  function bumper(x, y, t, et) {
    const col = et === 'locked' ? ['#9a9aa8', '#6b6b78'] : et === 'done' ? ['#ffd23f', '#e6a800'] : null;
    ctx.save(); ctx.translate(x, y);
    if (et === 'next') {
      ctx.save(); ctx.scale(1, .38); const g = ctx.createConicGradient(t * .8, 0, 0);
      ['#ff4d6d', '#ffb02e', '#ffe94d', '#4be36a', '#35c8ff', '#7b6bff', '#ff5ad1', '#ff4d6d'].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
      ctx.strokeStyle = g; ctx.lineWidth = 13; ctx.shadowColor = 'rgba(255,255,255,.9)'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.stroke(); ctx.restore();
      const bm = ctx.createLinearGradient(0, -70, 0, 0); bm.addColorStop(0, 'rgba(255,255,255,0)'); bm.addColorStop(1, `hsla(${(t * 90) % 360},100%,75%,.55)`); ctx.fillStyle = bm; ctx.fillRect(-9, -70, 18, 70);
    }
    ctx.fillStyle = 'rgba(20,12,40,.3)'; ctx.beginPath(); ctx.ellipse(3, 5, 25, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.ellipse(0, 0, 25, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = col ? col[1] : '#d8c8ae'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 8.3, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = col ? col[0] : '#ffc12e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 17, 6.2, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = col ? col[0] : '#fffaf0'; ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, -2, 10, 4.4, 0, Math.PI, TAU); ctx.lineTo(10, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    if (et === 'next') for (let i = 0; i < 7; i++) {
      const ph = (t * .5 + i / 7) % 1, a = i * 2.4 + t * .3, px = x + Math.cos(a) * 22 * (1 - ph * .4), py = y - ph * 54 + Math.sin(a) * 4;
      ctx.fillStyle = `hsla(${(i * 55 + t * 90) % 360},100%,75%,${1 - ph})`; ctx.beginPath(); ctx.arc(px, py, 2.1, 0, TAU); ctx.fill();
    }
  }

  function dessinerRue() {
    ciel(); ctx.drawImage(sol, 0, 0, W, H);
    bumper(BUMPER.x, BUMPER.y, T, etat());
    for (const p of props) ombreProp(p);
    let h = false;
    for (const p of props) { if (!h && p.bottom > hero.y) { heros(); h = true } sprite(p) } if (!h) heros();
    for (const p of props) lueursDe(p);
    for (let i = 0; i < 18; i++) { // pétales qui tombent
      const ph = (T * .06 + i * .137) % 1, x = (i * 97 + Math.sin(T + i) * 14 + ph * 40) % W, y = ph * H; if (Math.abs(x - hero.x) > vwu() || Math.abs(y - hero.y) > vhu()) continue;
      ctx.fillStyle = i % 3 ? 'rgba(255,200,220,.8)' : 'rgba(255,240,170,.8)'; ctx.beginPath(); ctx.ellipse(x, y, 2.4, 1.3, T + i, 0, TAU); ctx.fill();
    }
  }
  function dessinerSalle() {
    ctx.drawImage(cache.salle, 0, 0, SW, SH);
    // le feu : la flamme de l'image est redessinée en additif, qui ondule, et éclaire la salle
    const [fx, fy, sx, sy, sw, sh] = FEU, k = 1 / meta.salle.k, f = vacille(0);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .22 + .18 * f; ctx.translate(fx * k, (sy + sh) * k - 18);
    ctx.transform(1, 0, Math.sin(T * 5) * .05, 1 + .06 * Math.sin(T * 7.3) + .04 * Math.sin(T * 13), 0, 0);
    ctx.drawImage(cache.salle, sx, sy, sw, sh, (sx - fx) * k, (sh - sh - 0) * k - sh * k + 18, sw * k, sh * k); ctx.restore();
    lueur(fx * k, fy * k, 90, .55 * f, '255,150,50'); lueur(fx * k, 165, 70, .22 * f, '255,140,40');
    LANTERNES.forEach(([x, y], i) => lueur(x * k, y * k, 26, .5 * vacille(i + 1, i), '255,200,110'));
    if (!parlant) heros(); // en dialogue, le portrait remplace le héros (pas de double personnage)
    // sortie : flèche de papier qui bat doucement
    const a = .55 + .25 * Math.sin(T * 4); ctx.fillStyle = `rgba(255,250,235,${a})`; ctx.strokeStyle = 'rgba(58,42,28,.6)'; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.moveTo(180, 207 + Math.sin(T * 4)); ctx.lineTo(204, 207 + Math.sin(T * 4)); ctx.lineTo(192, 216 + Math.sin(T * 4)); ctx.closePath(); ctx.fill(); ctx.stroke();
    const g = ctx.createRadialGradient(SW / 2, SH * .55, SH * .35, SW / 2, SH * .55, SH * 1.05); g.addColorStop(0, 'rgba(40,10,0,0)'); g.addColorStop(1, 'rgba(40,10,0,.42)'); ctx.fillStyle = g; ctx.fillRect(0, 0, SW, SH);
  }
  function dessiner() {
    const Wm = scene === 'rue' ? W : SW, Hm = scene === 'rue' ? H : SH, a = vwu(), b = vhu();
    decal += ((parlant ? .2 : 0) - decal) * .08;
    cam.x = Wm <= a ? (Wm - a) / 2 : clamp(hero.x - a * (.5 + decal), 0, Wm - a);
    cam.y = Hm <= b ? (Hm - b) / 2 : clamp(hero.y - 14 - b * (scene === 'rue' ? .62 : .5), 0, Hm - b);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#10131f'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(S * dpr, 0, 0, S * dpr, -cam.x * S * dpr, -cam.y * S * dpr); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    scene === 'rue' ? dessinerRue() : dessinerSalle();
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
    const liste = scene === 'rue' ? solides : SALLE_SOLIDES, lim = scene === 'rue' ? LIM : SALLE_LIM;
    const nx = clamp(hero.x + ax * v * dt, lim.x0, lim.x1), ny = clamp(hero.y + ay * v * dt, lim.y0, lim.y1);
    if (!touche(liste, nx, hero.y)) hero.x = nx; if (!touche(liste, hero.x, ny)) hero.y = ny;
    if (scene === 'rue' && hero.y <= 299 && Math.abs(hero.x - PORTE.x) < 15 && hero.y > 262) passer('salle');
    if (scene === 'salle' && hero.y >= SALLE_LIM.y1 - 2 && Math.abs(hero.x - 192) < 26) passer('rue');
  }
  let enPassage = false;
  function passer(vers) {
    if (enPassage) return; enPassage = true; const v = $('.voile'); v.style.opacity = 1;
    setTimeout(() => {
      scene = vers; taille();
      if (vers === 'salle') { hero.x = SALLE_SPAWN[0]; hero.y = SALLE_SPAWN[1]; hero.dir = 2; annonce('La taverne du Griffon Doré') } else { hero.x = PORTE.x; hero.y = 324; hero.dir = 0; annonce('Quartier des primes') }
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
    if (l.e) return l.e;
    const c = (l.cast || []).find(c => c.n && (c.n === l.s || l.s.startsWith(c.n)));
    return EMO[(c?.mm || c?.e || 'neutral')] || 'neutre';
  };
  function ligne() {
    const l = lignes[li]; if (!l) return finDialogue();
    $('.nom').textContent = tr(l.s); $('.txt').textContent = tr(l.t);
    const p = $('.por'), nom = /b[ée]rien/i.test(l.s) ? 'eberien' : null; // autres personnages : à brancher ici
    if (nom) { const e = emotions.includes(emotionDe(l)) ? emotionDe(l) : 'neutre', im = portrait(e), k = Math.min(innerHeight * .5, 300) / 420; // même échelle pour toutes les poses
      const poser = () => p.style.height = Math.round(im.naturalHeight * k) + 'px'; p.src = im.src; p.style.display = ''; p.dataset.e = e; im.naturalHeight ? poser() : (p.onload = poser) } else p.style.display = 'none';
  }
  function dialogue() { parlant = true; lignes = partie.intro || []; li = 0; $('.dlg').style.display = 'block'; ligne() }
  function finDialogue() {
    $('.dlg').style.display = 'none'; parlant = false;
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
  function quitter() { fin = true; removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('resize', taille); el.remove(); opt.onQuit?.() }
  $('.quit') && ($('.quit').onclick = quitter);

  await charger(); sol = fabriquerSol(); taille();
  $('.quete b').textContent = tr(partie.title || 'Partie 6'); $('.quete span').textContent = tr('Avance jusqu’au bumper arc-en-ciel devant la taverne.');
  annonce('Dassom — le quartier des primes'); requestAnimationFrame(boucle);
  return { quitter, choisir() {}, get hero() { return hero }, get scene() { return scene }, entrerTaverne: () => passer('salle'), parler: dialogue, etat: () => ({ scene, parlant, x: hero.x, y: hero.y }), mettre: (x, y) => { hero.x = x; hero.y = y } };
}
window.HackeniaMonde2D = { enter: opt => import('./monde2d.js').then(m => m.start({ quit: true, ...opt })) };
