// Monde 2D de Hackénia — essai « papier découpé » : une rue de Dassom (quartier des primes), ses remparts, la taverne du Griffon Doré.
// Tout le décor vient d'images (papier/*.webp, listées dans sprites.json) : pour remplacer un décor, on remplace l'image.
// Le code n'ajoute que de la vie : ombres douces, lueurs vacillantes, balancement, relief de livre animé.
const BASE = new URL('./', import.meta.url);
const tr = x => { try { return window.HackeniaI18n?.t?.(x) ?? x } catch { return x } };
const img = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = new URL(src, BASE).href });
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function rng(seed) { let s = seed >>> 0; return () => ((s = Math.imul(s ^ s >>> 15, 2246822507) + 374761393 >>> 0), (s ^ s >>> 13) / 4294967296 + .5) % 1 }

// ---------------------------------------------------------------- la carte de la rue vient de cartes/dassom.json (grille + objets, voir scripts/monde2d/carte_dassom.cjs)
let SPAWN_HIS = null;
let W = 720, H = 1160, SPAWN = [360, 1148], PORTE = { x: 360, y: 270 }, BUMPER = { x: 360, y: 314, r: 30 }, LIM = { x0: 44, x1: 676, y0: 96, y1: 1158 }, REMPART_SOLIDES = [], CHAUSSEE = [], DECOR = [];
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
  { s: 'Kala', t: 'Un mage qui parle à une porte… Évidemment.', e: 'neutre' },
  { s: 'Kala', t: 'Bon, je monte la garde. Mais si ça sent le piège, je tire la première.', e: 'tire' },
  { s: 'Ébérien', t: 'Maebril ? C’est nous !', e: 'neutre' },
  { s: 'Kala', t: 'Ouf… elle est bien là. J’avais peur qu’on arrive trop tard.', e: 'peur' },
  { s: 'Jhimm', t: 'Le soleil nous garde. Et mon marteau garde la porte.', e: 'neutre' },
  { s: 'Jhimm', t: 'Si quoi que ce soit bouge là-dedans, je frappe d’abord.', e: 'tire' },
  { s: 'Grimgors', t: 'Un orc, un mage, un elfe, un paladin… on dirait le début d’une bonne blague.', e: 'joyeux' },
  { s: 'Grimgors', t: 'Mais je prends la porte de gauche. Sérieusement.', e: 'neutre' },
  { s: 'Kala', t: 'Allez, entrons. Je te suis !', e: 'joyeux' },
];
// à défaut de la pose demandée, chaque personnage prend la plus proche qu'il possède
const PROCHE = { grimgors: { colere: 'furieux', degout: 'surpris', etourdi: 'surpris', endormi: 'triste', fier: 'neutre', colere2: 'furieux' }, jhimm: { colere: 'furieux', degout: 'surpris', etourdi: 'surpris', endormi: 'triste', fier: 'neutre', colere2: 'furieux' }, kala: { colere: 'furieux', degout: 'surpris', etourdi: 'surpris', endormi: 'triste', fier: 'joyeux', colere2: 'furieux' }, kayla: { colere: 'surpris', degout: 'surpris', etourdi: 'surpris', endormi: 'epuisee', fier: 'joyeux', colere2: 'surpris' }, bolduc: { colere: 'furieux', degout: 'peur', etourdi: 'peur', endormi: 'triste', fier: 'joyeux', colere2: 'furieux' }, hilam: { colere: 'furieux', degout: 'surpris', etourdi: 'surpris', endormi: 'triste', fier: 'joyeux', colere2: 'furieux' } };
const DIALOGUE = [{ id: 'canourson', re: /canourson/i }, { id: 'canours', re: /canours/i }, { id: 'canarduc', re: /canarduc/i }, { id: 'sanschiffres', re: /sans-chiffres/i }, { id: 'pelerin', re: /p[èe]lerin/i }, { id: 'bulbalina', re: /bulbalina/i }, { id: 'maestro', re: /maestro/i }, { id: 'harpe', re: /harpe/i }, { id: 'gardienne', re: /gardienne/i }, { id: 'araignee', re: /araign[ée]e/i }, { id: 'loup', re: /^loups?$|horde de loups/i }, { id: 'fantome', re: /fant[ôo]m/i }, { id: 'fermier', re: /fermier/i }, { id: 'frolgor', re: /frolgor/i }, { id: 'dede', re: /d[ée]d[ée]/i }, { id: 'bolduc-cheval', re: /bolduc.cheval/i }, { id: 'pennedra', re: /pennedra/i }, { id: 'ven', re: /^ven$/i }, { id: 'maebril', re: /maebril/i }, { id: 'myconide-rouge', re: /myconide/i }, { id: 'georges', re: /georges/i }, { id: 'soryan', re: /soryan/i }, { id: 'zackarie', re: /zackarie/i }, { id: 'sameron', re: /sameron/i }, { id: 'velmarys', re: /velmarys/i }, { id: 'caleizis', re: /cale[ïi]zis/i }, { id: 'balai', re: /balai/i }, { id: 'jordan', re: /^jordan/i }, { id: 'eberien', re: /b[ée]rien/i }, { id: 'kala', re: /kala/i }, { id: 'jhimm', re: /jhimm/i }, { id: 'grimgors', re: /grimgors/i }, { id: 'kayla', re: /kayla/i }, { id: 'hilam', re: /hilam/i }, { id: 'bolduc', re: /bolduc/i }];
// chapitres 8 et 9 : personnages qui n'ont qu'un portrait (emotions/<id>-liste.json) ; les plus précis passent avant les noms de héros
DIALOGUE.unshift({ id: 'matrick', re: /matrick/i }, { id: 'bosco', re: /bosco/i }, { id: 'vanessa', re: /vanessa/i }, { id: 'griselda', re: /griselda/i }, { id: 'orcus', re: /orcus/i }, { id: 'soldat', re: /(garde|soldats?) de lunargent/i }, { id: 'vent', re: /^la cr[ée]ature$|[ée]l[ée]mentaire de vent/i });
const PORTRAITS_CH89 = ['matrick', 'bosco', 'vanessa', 'griselda', 'orcus', 'soldat', 'vent', 'velmarys', 'jhimm-brun'];
// chapitres 10 à 12 : Forfalla, les égouts, Dassom (portraits de emotions/<id>-liste.json)
DIALOGUE.unshift({ id: 'krak', re: /^krak$/i }, { id: 'krek', re: /^krek$/i }, { id: 'lala', re: /^lala$|^les lamies$/i }, { id: 'mimie', re: /^mimie$/i }, { id: 'yoris', re: /^yoris$/i }, { id: 'necromancienne', re: /n[ée]cromanci/i }, { id: 'max', re: /^max$/i }, { id: 'rat', re: /^le rat$/i }, { id: 'soldat', re: /faux garde/i }, { id: 'soryan', re: /^soryan$/i }, { id: 'zackarie', re: /^zackarie$/i }, { id: 'sameron', re: /^sameron$/i });
DIALOGUE.unshift({ id: 'fermiere', re: /fermi[èe]re/i });   // la fermière des collines noires (chapitre 4), 6 poses
const PORTRAITS_CH4 = ['fermiere'];
const PORTRAITS_CH1012 = ['krak', 'krek', 'lala', 'mimie', 'yoris', 'necromancienne', 'max', 'rat', 'soryan', 'zackarie', 'sameron'];
DIALOGUE.unshift({ id: 'transporteur', re: /transporteur/i }, { id: 'nekram', re: /nekram/i }, { id: 'makala', re: /makala/i }, { id: 'max', re: /^max$/i }, { id: 'naia', re: /na[ïi]a/i }, { id: 'garor', re: /garor/i }, { id: 'rhydra', re: /rhydra/i }, { id: 'egide', re: /^[ÉE]gide/i }, { id: 'orcus', re: /orcus/i });   // chapitres 13 à 15
const REPLI = { joyeux: ['parle'], rit: ['joyeux', 'parle'], neutre: ['parle', 'joyeux'], fier: ['joyeux', 'parle'], peur: ['surpris'], surpris: ['peur'], tire: ['furieux', 'parle'], reflechit: ['parle'], colere: ['furieux'], furieux: ['colere'], triste: ['peur'] };
const EMO = { neutral: 'neutre', happy: 'joyeux', joy: 'joyeux', proud: 'fier', angry: 'colere', mad: 'colere', disgust: 'degout', disgusted: 'degout', sad: 'triste', scared: 'peur', afraid: 'peur', dizzy: 'etourdi', thinking: 'reflechit', friendly: 'joyeux', surprised: 'surpris', fight: 'tire', embarrassed: 'surpris', shy: 'triste', haughty: 'fier', 'blasé': 'neutre', ko: 'triste', stunned: 'etourdi', sleep: 'endormi', asleep: 'endormi' };
// chapitres VI et VII : le dieu Erevan et son domaine (portraits tirés de assets/story/emo, voir portraits_ch6_7.py)
DIALOGUE.unshift({ id: 'orven', re: /^orven/i }, { id: 'necromancienne', re: /n[ée]cromanc/i }, { id: 'licorne-enrage', re: /licorne corrompue/i }, { id: 'licorne', re: /licorne/i }, { id: 'ogre', re: /^(les )?ogres?$/i });   // chapitre 5
DIALOGUE.unshift({ id: 'erevan', re: /erevan/i }, { id: 'bosco', re: /bosco/i }, { id: 'perroquet', re: /perroquet/i }, { id: 'licorne', re: /licorne/i }, { id: 'orven', re: /orven/i }, { id: 'maitre-armes', re: /ma[îi]tre d.armes/i });

const CSS = `
.m2{position:fixed;inset:0;background:#10131f;z-index:99990;touch-action:none;user-select:none;-webkit-user-select:none;font-family:Georgia,'Trebuchet MS',serif;overflow:hidden}
.m2 canvas{position:absolute;left:0;top:0;display:block}
.m2 .bar{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:flex-start;padding:max(8px,env(safe-area-inset-top)) 10px 0;pointer-events:none}
.m2 .quete{flex:1;padding:7px 11px;font-size:13px;line-height:1.25;border-radius:6px;max-width:70%;background:#fff6e0;color:#3a2a1c;box-shadow:0 3px 0 rgba(0,0,0,.25);transform:rotate(-.6deg);border:2px solid #fffdf5;outline:1px solid #cdb98f}
.m2 .quete b{display:block;font-size:14px;color:#c2410c}
.m2 .quete small{display:block;font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;color:#7a6a4a;margin-bottom:1px}
.m2 button{font:inherit;cursor:pointer;pointer-events:auto}
.m2 .eq{position:absolute;right:10px;top:calc(max(8px,env(safe-area-inset-top)) + 50px);z-index:5}
.m2 .eqp{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9;width:min(88vw,340px);padding:14px;border-radius:16px;background:#fff6e0;color:#1b1230;box-shadow:0 6px 0 rgba(0,0,0,.25),0 0 0 3px #3a2a1c;display:none}
.m2 .eqp h3{margin:0 0 8px;font:700 15px Georgia,serif}.m2 .eqp .ch{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.m2 .eqp button{min-height:40px;padding:6px 10px;border-radius:10px;border:2px solid #7a5a2c;background:#fff;font:600 13px system-ui,sans-serif;color:#1b1230}.m2 .eqp button.on{background:#ffd23f;border-color:#a56a00}
.m2 .eqp .ok{display:block;width:100%;margin-top:6px;background:#3a2a1c;color:#fff6e0}
.m2 .btn{padding:8px 12px;border-radius:10px;border:0;font-size:13px;color:#1b1230;background:#fff6e0;box-shadow:0 3px 0 rgba(0,0,0,.25)}
.m2 .sec{position:absolute;left:50%;bottom:max(96px,calc(env(safe-area-inset-bottom) + 84px));transform:translateX(-50%);padding:11px 18px;font-size:15px;font-weight:700;border-radius:14px;border:0;white-space:nowrap;color:#1b1230;background:linear-gradient(#ffe678,#ffc12e);box-shadow:0 3px 0 #a56a00,0 0 18px #ffd23f;z-index:6}
.m2 .go{position:absolute;transform:translate(-50%,0);padding:10px 16px;font-size:15px;font-weight:700;border-radius:14px;border:0;white-space:nowrap;color:#1b1230;background:linear-gradient(#ffe678,#ffc12e);box-shadow:0 3px 0 #a56a00,0 0 18px #ffd23f;animation:m2p 1s ease-in-out infinite}
@keyframes m2p{50%{transform:translate(-50%,6%)}}
.m2 .stick{position:absolute;width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;border:3px solid rgba(255,255,255,.55);background:rgba(255,255,255,.12);display:none;pointer-events:none}
.m2 .stick i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(255,255,255,.7)}
.m2.chg .bar,.m2.chg .eq,.m2.chg .nom-lieu{visibility:hidden}
.m2 .chargement{position:absolute;inset:0;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;background:radial-gradient(circle at 50% 40%,#2b2347,#10131f 70%);color:#fff6e0;font:700 17px Georgia,serif;transition:opacity .35s;pointer-events:none;--p:.04}
.m2 .cg-anneau{position:relative;width:92px;height:92px;display:flex;align-items:center;justify-content:center}
.m2 .cg-r{position:absolute;inset:0;border-radius:50%;background:conic-gradient(#ff4d6d,#ffb02e,#ffe94d,#4be36a,#35c8ff,#7b6bff,#ff5ad1,#ff4d6d);-webkit-mask:radial-gradient(circle,transparent 33px,#000 34px);mask:radial-gradient(circle,transparent 33px,#000 34px);will-change:transform;animation:m2r 1.2s linear infinite;filter:drop-shadow(0 0 8px rgba(255,255,255,.35))}
.m2 .cg-de{width:34px;height:34px;border-radius:9px;background:#fff6e0;box-shadow:0 3px 0 #a89868,inset 0 0 0 2px #3a2a1c;will-change:transform;animation:m2d 1.2s ease-in-out infinite;
 background-image:radial-gradient(circle,#3a2a1c 2.6px,transparent 3px),radial-gradient(circle,#3a2a1c 2.6px,transparent 3px),radial-gradient(circle,#3a2a1c 2.6px,transparent 3px),radial-gradient(circle,#3a2a1c 2.6px,transparent 3px),radial-gradient(circle,#c2410c 2.9px,transparent 3.3px);background-size:100% 100%;background-repeat:no-repeat;
 background-position:-9px -9px,9px -9px,-9px 9px,9px 9px,0 0;background-origin:content-box}
.m2 .cg-txt{display:flex;gap:1px;align-items:baseline}
.m2 .cg-txt em{font-style:normal;will-change:opacity;animation:m2o 1.2s ease-in-out infinite}.m2 .cg-txt em:nth-of-type(2){animation-delay:.2s}.m2 .cg-txt em:nth-of-type(3){animation-delay:.4s}
.m2 .cg-barre{width:min(64vw,260px);height:9px;border-radius:6px;background:rgba(255,246,224,.16);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,246,224,.25)}
.m2 .cg-barre u{display:block;height:100%;width:100%;border-radius:6px;background:linear-gradient(90deg,#ff4d6d,#ffb02e,#ffe94d,#4be36a,#35c8ff,#7b6bff);transform-origin:0 50%;transform:scaleX(var(--p));transition:transform .45s ease-out;position:relative;overflow:hidden}
.m2 .cg-barre u::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.7),transparent);will-change:transform;animation:m2b 1.1s linear infinite}
@keyframes m2r{to{transform:rotate(1turn)}}
@keyframes m2d{0%,100%{transform:translateY(3px) rotate(-14deg)}50%{transform:translateY(-6px) rotate(14deg)}}
@keyframes m2o{0%,100%{opacity:.2}50%{opacity:1}}
@keyframes m2b{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
.m2 .voile{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .28s}
.m2 .dlg{position:absolute;left:0;right:0;bottom:0;display:none;padding:0 8px max(8px,env(safe-area-inset-bottom))}
.m2 .dlg .por{position:absolute;bottom:100%;left:10px;height:min(50vh,300px);margin-bottom:-14px;filter:drop-shadow(0 4px 0 rgba(0,0,0,.35));pointer-events:none;max-width:64vw;object-fit:contain;object-position:bottom}
.m2 .dlg .box{position:relative;padding:12px 14px 22px;min-height:92px;font-size:16px;line-height:1.35;cursor:pointer;background:#fffaf0;color:#3a2a1c;border-radius:10px 14px 9px 13px;border:3px solid #fff;outline:2px solid #3a2a1c;box-shadow:0 6px 0 rgba(0,0,0,.28);transform:rotate(-.4deg)}
.m2 .dlg .nom{font-weight:700;font-size:15px;margin-bottom:4px;color:#c2410c}
.m2 .dlg .suite{position:absolute;right:12px;bottom:6px;animation:m2p2 .8s steps(2) infinite}
@keyframes m2p2{50%{transform:translateY(3px)}}
.m2 .dlg .passer{z-index:2;position:absolute;right:10px;top:-40px;padding:7px 13px;border-radius:9px;border:2px solid #3a2a1c;font-size:13px;font-weight:700;color:#3a2a1c;background:#fff6e0;box-shadow:0 3px 0 rgba(0,0,0,.3)}
.m2 .nom-lieu{position:absolute;left:50%;bottom:22%;transform:translateX(-50%) rotate(-.6deg);padding:6px 16px;border-radius:6px;font-size:15px;background:#fff6e0;color:#3a2a1c;box-shadow:0 3px 0 rgba(0,0,0,.25);border:2px solid #fffdf5;outline:1px solid #cdb98f;opacity:0;transition:opacity .5s;pointer-events:none;white-space:nowrap}
`;

export async function start(opt = {}) {
  const root = opt.root || document.body;
  // l'écran existe dès le premier instant : un écran de chargement propre, jamais un cadre vide sur fond noir
  const el = document.createElement('div');
  el.innerHTML = `<style>${CSS}</style><canvas></canvas>
  <div class="bar"><div class="quete"><small></small><b></b><span></span></div>${opt.quit ? '<button class="btn quit" type="button">✕ Quitter</button>' : ''}</div>
  <button class="btn eq" type="button" aria-label="${tr('Équipe')}">👥 ${tr('Équipe')}</button><div class="eqp" role="dialog"></div>
  <div class="nom-lieu"></div><div class="stick"><i></i></div><button class="go" type="button" hidden></button><button class="sec" type="button" hidden></button>
  <div class="dlg"><button class="passer" type="button">Passer</button><img class="por" alt=""><div class="box"><div class="nom"></div><div class="txt"></div><span class="suite">▼</span></div></div>
  <div class="voile"></div><div class="chargement"><div class="cg-anneau"><i class="cg-r"></i><b class="cg-de"></b></div><span class="cg-txt">${tr('Chargement du monde')}<em>.</em><em>.</em><em>.</em></span><div class="cg-barre"><u></u></div></div>`;
  el.className = 'm2 chg'; root.append(el);   document.querySelectorAll('.m2pre-box').forEach(x => x.remove());   // l'écran d'attente de story-v193 laisse la place à celui du monde (ses animations ne tournent pas derrière)
  const $ = s => el.querySelector(s), cv = $('canvas'), ctx = cv.getContext('2d');
  const cg = v => $('.chargement')?.style.setProperty('--p', v);   // avancement de la barre d'attente
  const meta = await (await fetch(new URL('sprites.json', BASE))).json(); cg(.15);
  const lieu = opt.lieu || 'dassom', carte = await (await fetch(new URL(`cartes/${lieu}.json`, BASE))).json(); cg(.3);
  const HIS = opt.histoire || null;   // branchement sur la vraie histoire (histoire.js) : étapes, groupe et dialogues viennent de là ; sans lui, démo d'une seule partie
  if (HIS) { carte.groupe = HIS.groupe(lieu) ?? carte.groupe; carte.quete = HIS.quete(lieu) ?? carte.quete; if (!opt.depart && HIS.depart) SPAWN_HIS = HIS.depart(lieu) }
  ({ largeur: W, hauteur: H } = carte); SPAWN = opt.depart || SPAWN_HIS || carte.spawn; SPAWN_HIS = null; PORTE = carte.porte ? { x: carte.porte[0], y: carte.porte[1] } : null; BUMPER = carte.bumper ? { x: carte.bumper[0], y: carte.bumper[1], r: 30 } : null;
  LIM = { x0: carte.lim[0], y0: carte.lim[1], x1: carte.lim[2], y1: carte.lim[3] }; REMPART_SOLIDES = carte.solidesSup; DECOR = carte.objets.filter(o => o[0] !== 'panneau');   // les anciens panneaux de bois sans texte sont remplacés par les panneaux de sortie
  const T0 = carte.T, listeEmo = async f => (await (await fetch(new URL(f, BASE))).json().catch(() => []));
  const emotions = { eberien: await listeEmo('emotions/liste.json'), kala: await listeEmo('emotions/kala-liste.json'), jhimm: await listeEmo('emotions/jhimm-liste.json'), grimgors: await listeEmo('emotions/grimgors-liste.json'), kayla: await listeEmo('emotions/kayla-liste.json'), hilam: await listeEmo('emotions/hilam-liste.json'), bolduc: await listeEmo('emotions/bolduc-liste.json'), pennedra: await listeEmo('emotions/pennedra-liste.json'), ...Object.fromEntries(await Promise.all(['caleizis', 'balai', 'fermier', 'gardienne', 'ven', 'jordan', 'frolgor', 'maebril', 'georges', 'myconide-rouge', 'myconide-orange', 'dede', 'araignee', 'loup', 'fantome', 'sanschiffres', 'pelerin', 'bulbalina', 'canours', 'canourson', 'maestro', 'harpe', 'canarduc'].map(async id => [id, await listeEmo(`emotions/${id}-liste.json`)]))), 'bolduc-cheval': await listeEmo('emotions/bolduc-cheval-liste.json') };
  for (const id of ['velmarys', 'orven', 'necromancienne', 'ogre', 'licorne', 'licorne-enrage']) emotions[id] ??= await listeEmo(`emotions/${id}-liste.json`);   // chapitre 5
  for (const id of [...PORTRAITS_CH4, ...PORTRAITS_CH89, ...PORTRAITS_CH1012]) emotions[id] ??= await listeEmo(`emotions/${id}-liste.json`);
  for (const id of ['transporteur', 'nekram', 'makala', 'max', 'naia', 'garor', 'rhydra', 'egide', 'orcus']) emotions[id] ??= await listeEmo(`emotions/${id}-liste.json`);   // chapitres 13 à 15
  cg(.5);
  const GS = opt.gs ?? window.HackeniaStory ?? null;
  const K = meta.k, SW = meta.salle.w / meta.salle.k, SH = meta.salle.h / meta.salle.k;


  // ------------------------------------------------------------ état
  const PERSO_CLE = 'hackenia-monde2d-perso', SUITE_CLE = 'hackenia-monde2d-suite';   // choix du joueur : qui marche sur la carte, et si les compagnons suivent ou non
  const lire = k => { try { return localStorage.getItem(k) || '' } catch { return '' } }, ecrire = (k, v) => { try { localStorage.setItem(k, v) } catch { } };
  const heroDefaut = HIS?.heros?.(lieu) || 'eberien', groupeDe = () => (HIS?.groupe?.(lieu) ?? carte.groupe) || ['kala', 'bolduc', 'jhimm'];
  const POOL = ['eberien', 'kala', 'bolduc', 'grimgors', 'jhimm'], brun = id => id === 'jhimm' && groupeDe().includes('jhimm-brun') ? 'jhimm-brun' : id;   // les cinq héros du groupe : on peut mener la marche avec n'importe lequel
  const choixHeros = () => [...new Set([heroDefaut, ...POOL.map(brun), ...groupeDe()])].filter(id => meta.persos[id]);
  const heroVoulu = () => { const v = lire(PERSO_CLE); return v && choixHeros().includes(v) ? v : heroDefaut };
  const hero = { id: heroVoulu(), x: SPAWN[0], y: SPAWN[1], dir: 2, marche: 0, t: 0 }; // dir : 0 bas, 1 gauche, 2 haut, 3 droite
  let Sfixe = 0, cote = 1, decal = 0, scene = 'rue', cam = { x: 0, y: 0 }, S = 2, vw = 0, vh = 0, dpr = 1, T = 0, last = performance.now(), parlant = false, fin = false;
  const keys = new Set(); let stick = null;
  const partie = (() => {
    const p = GS?.parts?.find(q => q.id === (opt.etape || 'c2p5'));
    return p || { id: 'demo', title: 'Partie 6 : Maebril et le quartier des brumes féeriques', demo: true, intro: DEMO };
  })();
  if (HIS) HIS.piecesLieu(lieu).filter(q => meta.pieces[q.piece]).forEach(q => DECOR.push([q.piece, q.x, q.y, { n: 1, f: q.f ? 1 : 0, al: q.al, pour: q.pour }]));   // personnages posés comme des pièces (Orven, la licorne…), présents pendant leur partie
  let actifs = new Set();   // parties dont les personnages posés se montrent (recalculé à chaque changement de partie : pas à chaque image)
  const majActifs = () => { actifs = new Set(HIS ? DECOR.map(d => d[3]?.pour).filter(id => id && HIS.actif(id)) : []) }; majActifs();
  let etapes = HIS ? HIS.etapes(lieu) : (BUMPER ? [{ id: partie.id, x: BUMPER.x, y: BUMPER.y }] : []);
  const etatDe = id => HIS ? HIS.etat(id) : etat();
  const lirePresents = () => HIS ? HIS.presents(lieu).filter(q => meta.persos[q.id] && q.id !== hero.id).map(q => ({ marche: 0, t: 0, dir: 0, ...q })) : [];
  const presents = lirePresents();   // relu à chaque changement de partie (rafraichir) : les personnages de la partie suivante apparaissent, ceux de la précédente partent
  const etat = () => partie.demo ? 'next' : (GS?.done?.(partie.id) || window.HackeniaPortal?.profile?.()?.story?.done?.[partie.id]) ? 'done' : (GS?.unlocked?.(partie.id) === false ? 'locked' : 'next');

  // ------------------------------------------------------------ images
  const cache = {};
  async function charger() {
    const ids = [...new Set(DECOR.map(d => d[0]))];
    await Promise.all([
      ...ids.map(id => img(`papier/${id}.webp`).then(i => cache[id] = i)),
      ...Object.entries(meta.persos).filter(([id]) => HIS || id === hero.id || (carte.groupe || ['kala', 'bolduc', 'jhimm']).includes(id) || presents.some(q => q.id === id)).flatMap(([id, p]) => [img(`papier/perso-${id}.webp`).then(i => (cache.persos ??= {})[id] = { marche: i }), p.course?.img && img(p.course.img).then(i => (cache.persos ??= {})[id + '/course'] = i).catch(() => 0)].filter(Boolean)),
      img(meta.sol.tuile).then(i => cache.sol = i), img(meta.sol[carte.herbe] || meta.sol.herbe).then(i => cache.herbe = i), img(meta.sol[carte.eauSol] || meta.sol['eau_' + carte.eauSol] || meta.sol.eau).then(i => cache.eau = i), meta.sol.foret && img(meta.sol.foret).then(i => cache.foret = i), meta.sol.terre && img(meta.sol[carte.terre] || meta.sol.terre).then(i => cache.terre = i), meta.sol.sable && img(meta.sol.sable).then(i => cache.sable = i), meta.sol.eau_rose && img(meta.sol.eau_rose).then(i => cache.eaurose = i),
      img(meta.salle.image).then(i => cache.salle = i),
      carte.fond && img(meta.fonds[carte.fond].image).then(i => cache.fond = i), meta.sol.mine && img(meta.sol.mine).then(i => cache.mine = i),
      carte.roche && img(meta.sol['dessus_' + carte.roche]).then(i => cache.dessus = i), carte.roche && img(meta.sol['face_' + carte.roche]).then(i => cache.face = i), carte.roche && img(meta.sol['plancher_' + carte.roche]).then(i => cache.plancher = i),
    ]);
  }
  for (const id of ['erevan', 'bosco', 'perroquet', 'licorne', 'orven', 'maitre-armes']) emotions[id] = await listeEmo(`emotions/${id}-liste.json`);
  const portraits = {};
  const portrait = (id, n) => portraits[id + n] ??= (() => { const i = new Image(); i.src = new URL(`emotions/${id}-${n}.webp`, BASE).href; return i })();
  Object.entries(emotions).forEach(([id, l]) => l.forEach(n => portrait(id, n)));

  // ------------------------------------------------------------ décors et obstacles
  const dimsDe = id => { const m = meta.pieces[id], k = m.k || K; return { w: m.bw / k, h: m.bh / k, b: m.bord / k } };   // m.k : personnages et animaux, à 6 pixels par unité comme les héros
  const props = [], solides = [...REMPART_SOLIDES];
  DECOR.forEach(([id, cx, bottom, o = {}], n) => {
    const ns = solides.length;
    const d = dimsDe(id), cw = d.w - 2 * d.b, ch = d.h - 2 * d.b, p = { id, cx, bottom, f: o.f, a: o.a, t: o.t, al: o.al, fl: o.fl, pour: o.pour, w: cw, h: ch, ph: n * 1.7 };
    props.push(p);
    if (o.t === 'rempart' || o.t === 'sol' || o.n) return;
    if (o.t === 'taverne') solides.push([cx - cw / 2 + 8, bottom - ch * .8, cx - 16, bottom], [cx + 16, bottom - ch * .8, cx + cw / 2 - 8, bottom], [cx - 16, bottom - ch * .8, cx + 16, bottom - 40]);
    else if (id === 'entree-mine') solides.push([cx - cw / 2 + 6, bottom - ch * .75, cx - 15, bottom - 3], [cx + 15, bottom - ch * .75, cx + cw / 2 - 6, bottom - 3], [cx - 15, bottom - ch * .75, cx + 15, bottom - ch * .5]);
    else if (id === 'cabane' || id === 'cabane-simple') solides.push([cx - cw / 2 + 6, bottom - ch * .55, cx + cw / 2 - 6, bottom]);
    else if (id === 'maison-pachie') solides.push([cx - cw / 2 + 14, bottom - ch * .5, cx - 22, bottom - 3], [cx + 22, bottom - ch * .5, cx + cw / 2 - 14, bottom - 3], [cx - 22, bottom - ch * .5, cx + 22, bottom - ch * .3]);
    else if (id === 'tour-guilde') solides.push([cx - cw / 2 + 10, bottom - ch * .22, cx - 14, bottom - 3], [cx + 14, bottom - ch * .22, cx + cw / 2 - 10, bottom - 3], [cx - 14, bottom - ch * .22, cx + 14, bottom - ch * .12]);
    else if (/^hobbit/.test(id)) solides.push([cx - cw / 2 + 8, bottom - ch * .55, cx - 12, bottom - 4], [cx + 12, bottom - ch * .55, cx + cw / 2 - 8, bottom - 4], [cx - 12, bottom - ch * .55, cx + 12, bottom - ch * .3]);
    else if (/^(arbre-lumieres|arbre-cristal)/.test(id)) solides.push([cx - 14, bottom - 16, cx + 14, bottom - 2]);
    else if (id === 'fontaine-feerique') solides.push([cx - cw / 2 + 12, bottom - ch * .45, cx + cw / 2 - 12, bottom - 3]);
    else if (/^(champi-bleus-feerie|champi-violet|bouquet-feerique|lanterne-liane)/.test(id)) solides.push([cx - cw / 4, bottom - 7, cx + cw / 4, bottom - 1]);
    else if (id.startsWith('maison')) solides.push([cx - cw / 2 + 8, bottom - ch * .8, cx + cw / 2 - 8, bottom]);
    else if (o.t === 'arbre') { if (!o.b) solides.push([cx - 7, bottom - 8, cx + 7, bottom]) }
    else if (id.startsWith('haie')) solides.push([cx - cw / 2 + 4, bottom - 12, cx + cw / 2 - 4, bottom]);
    else if (id === 'fleurs-rouges' || id === 'fleurs-jaunes' || id === 'buisson') solides.push([cx - cw / 2 + 7, bottom - 8, cx + cw / 2 - 7, bottom]);
    else if (id === 'panneau') solides.push([cx - 3, bottom - 4, cx + 3, bottom]);
    else if (id === 'lampadaire') solides.push([cx - 3, bottom - 5, cx + 3, bottom]);
    else if (id.startsWith('champi-')) solides.push([cx - cw / 2 + 8, bottom - ch * .42, cx + cw / 2 - 8, bottom - 2]);
    else if (/^(mare-verte|potager-myco|campement)/.test(id)) solides.push([cx - cw / 2 + 8, bottom - ch * .6, cx + cw / 2 - 8, bottom - 3]);
    else solides.push([cx - cw / 2 + 5, bottom - (id === 'puits' ? 16 : id === 'etal-fruits' ? 16 : 9), cx + cw / 2 - 5, bottom]);
    if (o.pour) solides.length = ns;   // les personnages posés pour une partie ne bloquent jamais la marche (ils se tiennent autour du bumper)
  });
  carte.grille.forEach((ligne, r) => { for (let c = 0; c < ligne.length; c++) if (ligne[c] === 'e' || ligne[c] === 'r') solides.push([c * T0 + 2, r * T0 + 2 - 4, (c + 1) * T0 - 2, (r + 1) * T0 - 2 + 4]) });
  if (carte.sol === 'foret') { // la forêt dense est infranchissable : les cases 'f' deviennent des obstacles (rangées fusionnées)
    carte.grille.forEach((ligne, r) => { for (let c = 0; c < ligne.length; c++) if (ligne[c] === 'f') { let c1 = c; while (c1 + 1 < ligne.length && ligne[c1 + 1] === 'f') c1++; solides.push([c * T0 + 3, r * T0 + 2 - 4, (c1 + 1) * T0 - 3, (r + 1) * T0 - 2 + 4]); c = c1 } });
  }
  props.sort((a, b) => a.bottom - b.bottom);
  const touche = (list, x, y) => list.some(r => x + 5 > r[0] && x - 5 < r[2] && y > r[1] && y - 4 < r[3]);

  // ------------------------------------------------------------ sol : herbe en papier + pavé (image) découpés à bord blanc
  const G = 2; let sol = null, eau = [], eauMasque = null;
  // contour courbe et irrégulier du plan d'eau : cases floutées (flou maison, compatible iPhone) puis seuil bruité
  function fabriquerEau(EAU, couleur = [42, 155, 196], couleurBerge = [255, 250, 240], rayon = 9, traces = null) {
    const N = W * H; let a = new Float32Array(N), t = new Float32Array(N);
    for (const [x0, y0, x1, y1] of EAU) for (let y = y0; y < y1; y++) a.fill(1, y * W + x0, y * W + x1);
    if (traces) { // chemins tracés en courbes (largeur régulière, bouts arrondis) plutôt qu'en cases
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d'); cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = '#fff';
      for (const tr of traces) { cx.lineWidth = tr.l; cx.beginPath(); tr.pts.forEach(([px, py], i) => i ? cx.lineTo(px, py) : cx.moveTo(px, py)); cx.stroke() }
      const d = cx.getImageData(0, 0, W, H).data; for (let i = 0; i < N; i++) if (d[i * 4 + 3] > 127) a[i] = 1 }
    const flou = r => { for (let p = 0; p < 2; p++) {
      for (let y = 0; y < H; y++) { let acc = 0; const o = y * W; for (let x = -r; x <= r; x++) acc += a[o + Math.min(W - 1, Math.max(0, x))]; for (let x = 0; x < W; x++) { t[o + x] = acc / (2 * r + 1); acc += a[o + Math.min(W - 1, x + r + 1)] - a[o + Math.max(0, x - r)] } }
      for (let x = 0; x < W; x++) { let acc = 0; for (let y = -r; y <= r; y++) acc += t[Math.min(H - 1, Math.max(0, y)) * W + x]; for (let y = 0; y < H; y++) { a[y * W + x] = acc / (2 * r + 1); acc += t[Math.min(H - 1, y + r + 1) * W + x] - t[Math.max(0, y - r) * W + x] } } } };
    flou(rayon);
    const bruit = (x, y) => Math.sin(x * .09 + y * .05) * .5 + Math.sin(x * .17 - y * .13 + 2) * .35 + Math.sin(x * .043 - y * .071) * .5;
    const fab = (niveau, ampl, rgb, bornes) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H);
      for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) if (a[y * W + xx] > niveau + bruit(xx, y) * ampl) { const k = (y * W + xx) * 4; im.data[k] = rgb[0]; im.data[k + 1] = rgb[1]; im.data[k + 2] = rgb[2]; im.data[k + 3] = 255; if (bornes) { bornes[0] = Math.min(bornes[0], xx); bornes[1] = Math.min(bornes[1], y); bornes[2] = Math.max(bornes[2], xx); bornes[3] = Math.max(bornes[3], y) } }
      x.putImageData(im, 0, 0); return c };
    const b = [W, H, 0, 0], base = fab(.5, .1, couleur, b), berge = fab(.2, .06, couleurBerge), interieur = fab(.78, .08, [0, 0, 0]);
    const bx = Math.max(0, b[0] - 2), by = Math.max(0, b[1] - 2), bw = Math.min(W, b[2] + 3) - bx, bh = Math.min(H, b[3] + 3) - by;
    const rogner = (src, f) => { const c = document.createElement('canvas'); c.width = bw; c.height = bh; const x = c.getContext('2d'); x.drawImage(src, bx, by, bw, bh, 0, 0, bw, bh); if (f) f(x); return c };
    const rim = rogner(base, x => { x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgba(0,40,90,.32)'; x.fillRect(0, 0, bw, bh); x.globalCompositeOperation = 'destination-out'; x.drawImage(interieur, bx, by, bw, bh, 0, 0, bw, bh) });
    const ec = document.createElement('canvas'); ec.width = bw; ec.height = bh;
    return { base, berge, masque: rogner(base), rim, ec, bx, by, bw, bh };
  }
  function fabriquerSolForet() {
    const c = document.createElement('canvas'); c.width = W * G; c.height = H * G; const g = c.getContext('2d'); g.scale(G, G); const R = rng(17);
    const bandes = test => { const rects = []; carte.grille.forEach((ligne, r) => { for (let cc = 0; cc < ligne.length; cc++) if (test(ligne[cc])) { let c1 = cc; while (c1 + 1 < ligne.length && test(ligne[c1 + 1])) c1++; rects.push([cc * T0, r * T0, (c1 + 1) * T0, (r + 1) * T0]); cc = c1 } });
      const fus = []; for (const q of rects) { const p = fus.find(f => f[0] === q[0] && f[2] === q[2] && f[3] === q[1]); p ? p[3] = q[3] : fus.push(q.slice()) } return fus };
    { const base = carte.roche ? cache.dessus : cache.herbe, p = g.createPattern(base, 'repeat'), e = (carte.roche ? 110 : carte.herbe ? 170 : 118) / base.width; p.setTransform(new DOMMatrix([e, 0, 0, e, 0, 0])); g.fillStyle = p; g.fillRect(0, 0, W, H); if (!carte.roche && !carte.herbe) { g.fillStyle = 'rgba(14,70,28,.28)'; g.fillRect(0, 0, W, H) } }   // forêt : herbe plus sombre sous les arbres (plus de terreau brun ni de bord crème en double) ; roche : dessus de grotte
    const remplir = (m, image, taille, teinte) => { // motif découpé par le contour, bord de papier avec ombre
      const t = document.createElement('canvas'); t.width = W; t.height = H; const x = t.getContext('2d'), p = x.createPattern(image, 'repeat'), e = taille / image.width;
      p.setTransform(new DOMMatrix([e, 0, 0, e, 0, 0])); x.fillStyle = p; x.fillRect(0, 0, W, H); if (teinte) { x.fillStyle = teinte; x.fillRect(0, 0, W, H) } x.globalCompositeOperation = 'destination-in'; x.drawImage(m.base, 0, 0);
      g.save(); g.shadowColor = 'rgba(30,20,10,.5)'; g.shadowBlur = 5 * G; g.shadowOffsetY = 2 * G; g.drawImage(m.berge, 0, 0, W, H); g.restore(); g.drawImage(t, 0, 0, W, H) };
    const herbe = bandes(ch => ch === '.' || (carte.chemins && ch === 't')), terre = carte.chemins ? [] : bandes(ch => ch === 't');
    if (herbe.length) { const t = document.createElement('canvas'); t.width = W; t.height = H; const x = t.getContext('2d'), p = x.createPattern(cache.herbe, 'repeat'), e = (carte.herbe ? 170 : 118) / cache.herbe.width; p.setTransform(new DOMMatrix([e, 0, 0, e, 0, 0])); x.fillStyle = p; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'destination-in'; x.drawImage(fabriquerEau(herbe, [0, 0, 0], [244, 232, 200], 8).base, 0, 0); g.drawImage(t, 0, 0, W, H) }   // clairières : herbe claire sans bord, un seul bord propre au chemin
    const roche = bandes(ch => ch === 'm'), lac = bandes(ch => ch === 'e');
    if (roche.length) remplir(fabriquerEau(roche, [0, 0, 0], carte.bord ? carte.bord : carte.roche === 'grotte' ? [70, 84, 104] : carte.roche === 'labyrinthe' ? [96, 90, 160] : carte.roche === 'colisee' ? [150, 112, 66] : carte.roche === 'toit' ? [190, 170, 120] : carte.roche === 'myco' ? [40, 70, 44] : carte.roche === 'caverne' ? [66, 82, 60] : meta.sol['berge_' + carte.roche] || [120, 100, 85], carte.roche ? 5 : 8), cache.plancher || cache.mine, 90);
    if (carte.roche) { // face des parois : une bande de roche verticale sous chaque bord haut de couloir ou de salle
      const fp = g.createPattern(cache.face, 'repeat'), e = (carte.faceW || 78) / cache.face.width, hf = cache.face.height * e;
      carte.grille.forEach((ligne, r) => { for (let cc = 0; cc < ligne.length; cc++) { if (ligne[cc] !== 'f' || !carte.grille[r + 1] || carte.grille[r + 1][cc] === 'f' || carte.grille[r + 1][cc] === undefined) continue; let c1 = cc; while (c1 + 1 < ligne.length && ligne[c1 + 1] === 'f' && carte.grille[r + 1][c1 + 1] !== 'f') c1++;
        const x0 = cc * T0, x1 = (c1 + 1) * T0, yb = (r + 1) * T0, y0 = yb - hf + 12; fp.setTransform(new DOMMatrix([e, 0, 0, e, 0, y0]));
        g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 5; g.shadowOffsetY = 2; g.fillStyle = fp; g.fillRect(x0, y0, x1 - x0, hf); g.restore();
        const gr = g.createLinearGradient(0, yb + 12, 0, yb + 26); gr.addColorStop(0, 'rgba(0,0,0,.38)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x0, yb + 12, x1 - x0, 14); cc = c1 } });
    }
    if (lac.length) remplir(fabriquerEau(lac, [0, 0, 0], carte.bergeEau || [244, 232, 200], carte.bergeEau ? 3 : 7), cache.eau, 96);
    const sable = bandes(ch => ch === 's'), rose = bandes(ch => ch === 'r');   // rive de sable presque beige et lac rose
    if (sable.length) remplir(fabriquerEau(sable, [0, 0, 0], [240, 228, 205], 8), cache.sable, 80, 'rgba(226,210,176,.5)');   // sable : on garde un beige doux
    if (rose.length) remplir(fabriquerEau(rose, [0, 0, 0], [244, 232, 200], 7), cache.eaurose, 96);
    if (terre.length || carte.chemins) remplir(fabriquerEau(terre, [0, 0, 0], carte.bord || [236, 214, 170], carte.chemins ? 3 : 7, carte.chemins), cache.terre, 70);
    for (let i = 0; i < 160; i++) { const x = R() * W, y = R() * H, ch = carte.grille[y / T0 | 0]?.[x / T0 | 0]; if (ch !== '.' || carte.herbe) continue; g.fillStyle = R() < .5 ? '#2f9a3a' : '#8be35a'; const s = 3 + R() * 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * .5, y - s * 1.6); g.lineTo(x + s, y); g.closePath(); g.fill() }
    return c;
  }
  function fabriquerSol() {
    if (carte.fond) { const c = document.createElement('canvas'); c.width = W * G; c.height = H * G; c.getContext('2d').drawImage(cache.fond, 0, 0, W * G, H * G); return c }   // intérieur d'une seule image (mine, grotte, temple…)
    if (carte.sol === 'foret') return fabriquerSolForet();
    const c = document.createElement('canvas'); c.width = W * G; c.height = H * G; const g = c.getContext('2d'); g.scale(G, G); const R = rng(11);
    { const ph = g.createPattern(cache.herbe, 'repeat'), e = 118 / cache.herbe.width; ph.setTransform(new DOMMatrix([e, 0, 0, e, 0, 0])); g.fillStyle = ph; g.fillRect(0, 0, W, H) }
    for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * H, r = 30 + R() * 80; g.fillStyle = R() < .5 ? 'rgba(190,255,120,.12)' : 'rgba(20,120,50,.10)'; g.beginPath(); g.ellipse(x, y, r, r * .55, R() * 3, 0, TAU); g.fill() }
    for (let i = 0; i < 520; i++) { const x = R() * W, y = R() * H, s = 3 + R() * 4; g.fillStyle = R() < .5 ? '#2f9a3a' : '#8be35a'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * .5, y - s * 1.6); g.lineTo(x + s, y); g.closePath(); g.fill() }
        for (let i = 0; i < 260; i++) { const x = R() * W, y = 80 + R() * (H - 100), c2 = ['#ff5d8f', '#ffd23f', '#8f6bff', '#fff6e0'][R() * 4 | 0]; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); g.fillStyle = c2; g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x, y, .9, 0, TAU); g.fill() }
    // bandes de pavé : bord de papier blanc déchiré avec ombre, puis le motif de l'image (raccord vérifié dans fabriquer_papier.py)
    const J = rng(5), pt = (a, b) => g.lineTo(a + (J() - .5) * 2.2, b + (J() - .5) * 2.2);
    const dechire = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); for (let x = x0; x < x1; x += 7) pt(x, y0); for (let y = y0; y < y1; y += 7) pt(x1, y); for (let x = x1; x > x0; x -= 7) pt(x, y1); for (let y = y1; y > y0; y -= 7) pt(x0, y); g.closePath() };
    g.save(); g.shadowColor = 'rgba(30,20,10,.5)'; g.shadowBlur = 7 * G; g.shadowOffsetY = 3 * G; g.fillStyle = '#fffaf0';
    const bandes = test => { const rects = []; carte.grille.forEach((ligne, r) => { for (let c = 0; c < ligne.length; c++) if (test(ligne[c])) { let c1 = c; while (c1 + 1 < ligne.length && test(ligne[c1 + 1])) c1++; rects.push([c * T0, r * T0, (c1 + 1) * T0, (r + 1) * T0]); c = c1 } });
      const fus = []; for (const q of rects) { const p = fus.find(f => f[0] === q[0] && f[2] === q[2] && f[3] === q[1]); p ? p[3] = q[3] : fus.push(q.slice()) } return fus };
    CHAUSSEE = bandes(ch => ch === 'p' || ch === 'P'); const EAU = bandes(ch => ch === 'e' || ch === 'q'); eau = EAU;
    // berge en papier découpé autour du plan d'eau
    eauMasque = EAU.length ? fabriquerEau(EAU) : null;
    if (eauMasque) { // berge en papier découpé (blanc, ombre portée) puis eau de base
      g.save(); g.shadowColor = 'rgba(30,20,10,.5)'; g.shadowBlur = 6 * G; g.shadowOffsetY = 3 * G; g.drawImage(eauMasque.berge, 0, 0, W, H); g.restore();
      g.drawImage(eauMasque.base, 0, 0, W, H);
    }
    g.fillStyle = '#fffaf0';
    for (const [x0, y0, x1, y1] of CHAUSSEE) { dechire(x0 - 5, y0 - 5, x1 + 5, y1 + 5); g.fill() } g.restore();
    const pat = g.createPattern(cache.sol, 'repeat'), e = 96 / cache.sol.width; pat.setTransform(new DOMMatrix([e, 0, 0, e, 0, 0])); g.fillStyle = pat;
    for (const [x0, y0, x1, y1] of CHAUSSEE) g.fillRect(x0, y0, x1 - x0, y1 - y0);
    return c;
  }

  // ------------------------------------------------------------ mise en page
  const vwu = () => vw / S, vhu = () => vh / S;
  function taille() {
    vw = innerWidth; vh = innerHeight; dpr = Math.min(3, devicePixelRatio || 1, Math.max(1, Math.sqrt(3.2e6 / (vw * vh))));   // pas plus de ~3,2 millions de pixels par image : grands écrans (PC, 4K) restent fluides
    S = Sfixe ? Sfixe : scene === 'rue' ? (carte.fond ? Math.max(vw / W, vh / H) : Math.max(vw / W, vh / H, .8, Math.min(vw / 330, vh / 420))) : Math.max(vw / SW, vh / SH); // intérieur : on remplit l'écran, la caméra suit le héros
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
  const vu = p => p.cx + 70 > cam.x && p.cx - 70 < cam.x + vwu() && p.bottom > cam.y - 10 && p.bottom - 160 < cam.y + vhu();
  // panneaux d'entrée et de sortie : le nom de la destination est écrit sur une plaque au-dessus du panneau (carte.panneaux : x, y, t)
  function panneauxEcrits() {
    if (!carte.panneaux?.length) return; ctx.save(); const fs = Math.max(2.6, 11.5 / S), ec = fs / 7.4; ctx.font = `700 ${fs}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const q of carte.panneaux) {
      if (q.x < cam.x - 70 || q.x > cam.x + vwu() + 70 || q.y < cam.y - 10 || q.y - 70 > cam.y + vhu()) continue;
      const mots = tr(q.t).split(' '), lignes = []; let cur = ''; for (const m of mots) { if (cur && ctx.measureText(cur + ' ' + m).width > 58 * ec) { lignes.push(cur); cur = m } else cur = cur ? cur + ' ' + m : m } lignes.push(cur);
      const w = Math.max(...lignes.map(l => ctx.measureText(l).width)) + 10 * ec, h = lignes.length * (fs + 1.6) + 6 * ec, x = clamp(q.x, cam.x + w / 2 + 3, cam.x + vwu() - w / 2 - 3), y = Math.max(q.y - 40 * ec - h / 2, cam.y + 86 / S + h / 2);   // jamais sous la barre du haut (consigne, « Quitter »)
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x - w / 2 + 1.2, y - h / 2 + 1.6, w, h); ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = '#7a5a2c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3a2a1c'; lignes.forEach((l, i) => ctx.fillText(l, x, y - h / 2 + 3 + (fs + 1.6) * (i + .5) + .5));
    }
    ctx.restore();
  }
  function sprite(p) {
    if (!vu(p) || (p.pour && HIS && !actifs.has(p.pour))) return;   // un personnage posé pour une partie disparaît quand elle est jouée (Orven, la licorne, Ébérien au chapitre VI)
    const d = dimsDe(p.id), cx = cam.x + vwu() / 2, sk = clamp(-(cx - p.cx) * .0005, -.04, .04); // relief de livre animé : les décors se penchent un peu selon la caméra
    ctx.save(); ctx.translate(p.cx, p.bottom + d.b * .4 - (p.fl ? 3 + Math.sin(T * 1.6 + p.ph) * 2.2 : 0)); if (p.al) ctx.globalAlpha = p.al * (p.fl ? .86 + .14 * Math.sin(T * 2.1 + p.ph) : 1);   // spectres : translucides, ils flottent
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
    if (p.pour && HIS && !actifs.has(p.pour)) return;
    if (p.fl) return;
    if (p.t === 'rempart') return ombreDouce(p.cx + 4, p.bottom + 1, p.w * .58, 7, .3);
    if (meta.pieces[p.id]?.perso) return ombreDouce(p.cx + 2, p.bottom - 1, Math.min(16, p.w * .4), 5, .42);   // même ombre au sol que les héros
    ombreDouce(p.cx + (p.f ? -5 : 5), p.bottom + 2, p.w * .56, p.w > 90 ? 9 : p.id === 'lampadaire' ? 3.5 : 5.5, .36);
  }
  function acteur(a) {
    const P = meta.persos[a.id], cs = P.course && a.marche === 2 && cache.persos[a.id + '/course'], C = cs ? P.course : P, im = cs || cache.persos[a.id].marche;
    const KP = P.k || K, fr = a.marche ? Math.floor(a.t * (cs ? 11 : a.marche === 2 ? 12 : 8)) % C.n : 1, E = (carte.fond ? 1.0 : scene === 'rue' ? 1.08 : .95) * (a.ech || 1), w = C.bw / KP * E, h = C.bh / KP * E, b = C.bord / KP * E;
    ombreDouce(a.x + 2, a.y + 1, scene === 'rue' ? 16 : 12, 5, .42);
    ctx.save(); if (a.argile) ctx.filter = 'grayscale(.8) sepia(.55) brightness(.93)'; if (a.al) ctx.globalAlpha = a.al;   // doubles d'argile : même personnage, teinte de terre
 ctx.translate(a.x, a.y + b * .4); const pas = a.marche ? Math.sin(a.t * (cs ? 22 : a.marche === 2 ? 22 : 16)) : 0;
    ctx.rotate(pas * (cs ? .06 : .045)); ctx.scale(1 + Math.abs(pas) * .015, 1 - Math.abs(pas) * .02);
    ctx.drawImage(im, fr * C.bw, a.dir * C.bh, C.bw, C.bh, -w / 2, -(h - b), w, h); ctx.restore();
  }
  const acteurs = () => [hero, ...equipe, ...(scene === 'rue' ? presents.filter(q => !q.pour || etatDe(q.pour) !== 'done') : [])].sort((a, b) => a.y - b.y);
  // les compagnons (Kala, Jhimm…) suivent Éberien à la queue leu leu : chacun reprend sa piste avec un peu de retard,
  // l'un à gauche, l'autre à droite, pour ne jamais le cacher ; à l'arrêt ils se rangent de part et d'autre de lui.
  const COMPAGNONS = [{ id: 'eberien', dist: 46, lat: -22, repos: [-28, 8] }, { id: 'kala', dist: 46, lat: -22, repos: [-28, 8] }, { id: 'jhimm', dist: 84, lat: 22, repos: [28, 8] }, { id: 'grimgors', dist: 122, lat: -22, repos: [-50, 14] },
    { id: 'kayla', dist: 46, lat: -22, repos: [-28, 8] }, { id: 'hilam', dist: 84, lat: 22, repos: [28, 8] }, { id: 'bolduc', dist: 122, lat: -22, repos: [-50, 14] },
    { id: 'jordan', dist: 64, lat: 20, repos: [34, 10] }, { id: 'jhimm-brun', dist: 84, lat: 22, repos: [28, 8] }];   // le groupe affiché dépend du lieu (carte.groupe) : trois compagnons au plus
  const EMPLACEMENTS = [{ dist: 46, lat: -22, repos: [-28, 8] }, { dist: 84, lat: 22, repos: [28, 8] }, { dist: 122, lat: -22, repos: [-50, 14] }, { dist: 150, lat: 22, repos: [52, 14] }];
  const bateEquipe = () => opt.compagnon === false || lire(SUITE_CLE) === 'seul' ? [] : [...new Set([...groupeDe(), heroDefaut])].filter(id => id !== hero.id).map(id => COMPAGNONS.find(c => c.id === id)).filter(c => c && meta.persos[c.id]).slice(0, 4)
    .map((c, i) => ({ ...c, ...EMPLACEMENTS[i], x: 0, y: 0, dir: 0, marche: 0, t: 0, rep: 0 }));
  const equipe = bateEquipe();   // chacun prend la place suivante : deux compagnons ne se superposent jamais
  const ecartSalle = () => clamp(vwu() / 200, .62, 1.7);   // salle zoomée sur téléphone : le groupe reste dans l'écran
  let piste = [];
  function amorcer() { piste = [{ x: hero.x - 20, y: hero.y + 12 }, { x: hero.x - 8, y: hero.y + 5 }, { x: hero.x, y: hero.y }]; equipe.forEach((c, i) => { c.x = hero.x + c.lat * (1 + i); c.y = hero.y + 8 + 6 * i; c.rep = 0; c.dir = hero.dir; c.marche = 0;
      if (!carte.fond && scene === 'rue' && touche(solides, c.x, c.y)) { // départ dans un chemin étroit : jamais caché sous les arbres, on se range sur le chemin, derrière le héros
        const essais = [[0, 1], [-.4, 1], [.4, 1], [0, 2], [-.6, 1.6], [.6, 1.6], [0, 0], [-.5, 0], [.5, 0]]; let ok = false;
        for (const [dx, dy] of essais) { const x = hero.x + dx * 22, y = Math.min(LIM.y1, hero.y + dy * 14 * (i + 1) * .8); if (!touche(solides, x, y) && !equipe.slice(0, i).some(o => Math.hypot(o.x - x, o.y - y) < 12)) { c.x = x; c.y = y; ok = true; break } }
        if (!ok) { c.x = hero.x; c.y = hero.y }
      }
      if (carte.fond) { c.x = hero.x + (c.repos[0] + 12) * ecartSalle(); c.y = hero.y; c.dir = 2; c.rep = 1 } if (scene === 'salle') { c.x = hero.x + [-40, 40, -80, 80][i % 4]; c.y = hero.y - 1 - (i > 1 ? 4 : 0) } }) }
  function suivre(dt) {
    const d = piste.length ? Math.hypot(piste.at(-1).x - hero.x, piste.at(-1).y - hero.y) : 9; if (d > 1.5) { piste.push({ x: hero.x, y: hero.y }); if (piste.length > 900) piste.shift() }
    const pts = [...piste, { x: hero.x, y: hero.y }];
    for (const c of equipe) {
      let acc = 0, tx = pts[0].x, ty = pts[0].y;
      for (let i = pts.length - 1; i > 0; i--) { const a = pts[i], b = pts[i - 1], l = Math.hypot(a.x - b.x, a.y - b.y); if (acc + l >= c.dist) { const u = (c.dist - acc) / (l || 1); tx = a.x + (b.x - a.x) * u; ty = a.y + (b.y - a.y) * u; break } acc += l }
      // au repos : de part et d'autre du héros, mais jamais dans un obstacle (haie, mur, eau)
      const sl = scene === 'salle', lg = sl || carte.fond, rx = hero.x + (c.repos[0] + (carte.fond ? 12 : 0)) * (carte.fond ? ecartSalle() : lg ? 1.7 : 1), ry = hero.y + (lg ? 0 : c.repos[1]), ok = !touche(sl ? SALLE_SOLIDES : solides, rx, ry);
      c.rep = clamp(c.rep + (hero.marche || !ok ? -4 : 1.6) * dt, 0, 1);
      let lat = c.lat * (1 - c.rep);   // en marche, chacun se décale de côté, mais seulement si le sol est libre : sur un passage étroit (pont, couloir, chemin entre deux murs) ils suivent le héros en file
      if (scene === 'rue' && !carte.fond) for (const k of [1, .6, .3, 0]) { if (k === 0 || (!touche(solides, tx + lat * k, ty) && tx + lat * k > LIM.x0 && tx + lat * k < LIM.x1)) { lat *= k; break } }
      tx += lat; tx += (rx - tx) * c.rep; ty += (ry - ty) * c.rep;
      const dx = tx - c.x, dy = ty - c.y, v = Math.hypot(dx, dy) / Math.max(dt, .001);
      c.marche = v > 12 ? (hero.marche === 2 ? 2 : 1) : 0; if (c.marche) { c.t += dt; c.dir = Math.abs(dx) > Math.abs(dy) * .8 ? (dx < 0 ? 1 : 3) : (dy < 0 ? 2 : 0) }
      if (scene === 'salle') { tx = clamp(tx, SALLE_LIM.x0, SALLE_LIM.x1); ty = Math.min(ty, SALLE_LIM.y1 - 4) } else if (carte.fond) { tx = clamp(tx, LIM.x0, LIM.x1); ty = clamp(ty, LIM.y0, LIM.y1) }
      c.x = tx; c.y = ty;
    }
  }
  // les bumpers jaunes (parties déjà jouées) ne s'affichent que dans le chapitre en cours ; ceux des autres chapitres restent cachés
  const chap = id => String(id).split('p')[0];
  const visible = e => !HIS || etatDe(e.id) === 'next' || chap(e.id) === chap(HIS.suivante?.()?.id ?? '');
  function bumper(x, y, t, et) {
    const col = et === 'locked' ? ['#9a9aa8', '#6b6b78'] : et === 'done' ? ['#ffd23f', '#e6a800'] : null;
    ctx.save(); ctx.translate(x, y);
    if (et === 'next') {
      ctx.save(); ctx.scale(1, .38); const g = ctx.createConicGradient(t * .8, 0, 0);
      ['#ff4d6d', '#ffb02e', '#ffe94d', '#4be36a', '#35c8ff', '#7b6bff', '#ff5ad1', '#ff4d6d'].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
      ctx.strokeStyle = g; ctx.lineWidth = 13; ctx.shadowColor = 'rgba(255,255,255,.9)'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.stroke(); ctx.restore();
      const hh = (t * 90) % 360, bm = ctx.createLinearGradient(0, -78, 0, 0); bm.addColorStop(0, 'rgba(255,255,255,0)'); bm.addColorStop(.55, `hsla(${hh},100%,80%,.16)`); bm.addColorStop(1, `hsla(${hh},100%,78%,.5)`);
      ctx.save(); ctx.shadowColor = `hsla(${hh},100%,80%,.6)`; ctx.shadowBlur = 9; ctx.fillStyle = bm; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.bezierCurveTo(-13, -30, -6, -56, -2, -76); ctx.bezierCurveTo(1, -80, 3, -80, 4, -76); ctx.bezierCurveTo(6, -56, 13, -30, 14, 0); ctx.closePath(); ctx.fill(); ctx.restore();   // rayon de lumière : un faisceau qui s'effile et se fond, sans bord droit
    }
    if (et === 'done') {   // partie déjà jouée : un discret sceau posé au sol (anneau crème, petite coche verte), plus de plateau jaune
      ctx.fillStyle = 'rgba(255,246,224,.16)'; ctx.beginPath(); ctx.ellipse(0, 0, 24, 9.4, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,246,224,.9)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(0, 0, 22, 8.4, 0, 0, TAU); ctx.stroke();
      ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(58,42,28,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, 0, 17, 6.3, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.lineJoin = ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-6, -3); ctx.lineTo(-2, 1); ctx.lineTo(7, -9);
      ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#4be36a'; ctx.lineWidth = 3.6; ctx.stroke();
      ctx.restore(); return
    }
    ctx.fillStyle = 'rgba(20,12,40,.3)'; ctx.beginPath(); ctx.ellipse(3, 5, 25, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.ellipse(0, 0, 25, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = col ? col[1] : '#d8c8ae'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 8.3, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = col ? col[0] : '#ffc12e'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(0, 0, 16, 6.3, 0, 0, TAU); ctx.stroke();
    if (et === 'locked') { ctx.fillStyle = 'rgba(40,40,52,.55)'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 3.6, 0, 0, TAU); ctx.fill() }
    else { ctx.save(); ctx.scale(1, .39); const gl = ctx.createRadialGradient(0, 0, 1, 0, 0, 13); gl.addColorStop(0, 'rgba(255,255,255,.95)'); gl.addColorStop(.7, 'rgba(255,248,225,.5)'); gl.addColorStop(1, 'rgba(255,248,225,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fill(); ctx.restore() }   // plus de demi-disque : un cœur lumineux, sans contour
    ctx.restore();
    if (et === 'next') for (let i = 0; i < 7; i++) {
      const ph = (t * .5 + i / 7) % 1, a = i * 2.4 + t * .3, px = x + Math.cos(a) * 22 * (1 - ph * .4), py = y - ph * 54 + Math.sin(a) * 4;
      ctx.fillStyle = `hsla(${(i * 55 + t * 90) % 360},100%,75%,${1 - ph})`; ctx.beginPath(); ctx.arc(px, py, 2.1, 0, TAU); ctx.fill();
    }
  }

  function dessinerRue() {
    ctx.drawImage(sol, 0, 0, W, H);
    if (eauMasque) { // vagues petites qui glissent doucement, découpées par le contour du bassin
      const m = eauMasque, x = m.ec.getContext('2d'), pe = x.createPattern(cache.eau, 'repeat'), e = 70 / cache.eau.width;
      pe.setTransform(new DOMMatrix([e, 0, 0, e, (T * 5) % 70, 0])); x.globalCompositeOperation = 'source-over'; x.setTransform(1, 0, 0, 1, -m.bx, -m.by); x.fillStyle = pe; x.fillRect(m.bx, m.by, m.bw, m.bh);
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(m.masque, 0, 0); x.globalCompositeOperation = 'source-over';
      ctx.drawImage(m.ec, m.bx, m.by); ctx.drawImage(m.rim, m.bx, m.by);
    }
    for (const p of props) if (p.t === 'sol') sprite(p);
    for (const e of etapes) if (etatDe(e.id) !== 'locked' && visible(e)) bumper(e.x, e.y, T, etatDe(e.id));
    for (const p of props) if (p.t !== 'sol' && vu(p)) ombreProp(p);
    const ac = acteurs(); let k = 0;
    for (const p of props) { if (p.t === 'sol') continue; if (!vu(p) && p.bottom < hero.y - 400) continue; while (k < ac.length && p.bottom > ac[k].y) acteur(ac[k++]); sprite(p) } while (k < ac.length) acteur(ac[k++]);
    /* panneaux écrits remplacés par les panneaux de sortie communs (histoire.json noms) */
    if (sortieCap) fleche(sortieCap);
    if (carte.voile) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = carte.voile.mode || 'source-over'; ctx.fillStyle = carte.voile.c; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore() }   // ambiance du lieu : nuit (multiply), brume (source-over)
    for (const p of props) if (p.t !== 'sol' && vu(p)) lueursDe(p);
    for (let i = 0; i < 18; i++) { // pétales qui tombent
      const ph = (T * .06 + i * .137) % 1, x = (i * 97 + Math.sin(T + i) * 14 + ph * 40) % W, y = ph * H; if (Math.abs(x - hero.x) > vwu() || Math.abs(y - hero.y) > vhu()) continue;
      if (carte.fond) { ctx.fillStyle = i % 2 ? 'rgba(255,235,190,.55)' : 'rgba(255,190,110,.6)'; ctx.beginPath(); ctx.arc(x, H - y * .5 % H, .9 + (i % 3) * .3, 0, TAU); ctx.fill(); continue }
      if (carte.particules) { ctx.fillStyle = carte.particules === 'poussiere' ? 'rgba(205,185,255,.65)' : 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(x, y, 1 + (i % 3) * .55, 0, TAU); ctx.fill(); continue }   // chapitres 8 et 9 : flocons
      ctx.fillStyle = carte.sol === 'foret' ? (i % 3 ? 'rgba(235,125,45,.85)' : 'rgba(245,195,70,.85)') : i % 3 ? 'rgba(255,200,220,.8)' : 'rgba(255,240,170,.8)'; ctx.beginPath(); ctx.ellipse(x, y, 2.4, 1.3, T + i, 0, TAU); ctx.fill();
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
    if (!parlant) acteurs().forEach(acteur); // en dialogue, le portrait remplace le héros (pas de double personnage)
    // sortie : flèche de papier qui bat doucement
    const a = .55 + .25 * Math.sin(T * 4); ctx.fillStyle = `rgba(255,250,235,${a})`; ctx.strokeStyle = 'rgba(58,42,28,.6)'; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.moveTo(180, 207 + Math.sin(T * 4)); ctx.lineTo(204, 207 + Math.sin(T * 4)); ctx.lineTo(192, 216 + Math.sin(T * 4)); ctx.closePath(); ctx.fill(); ctx.stroke();
    const g = ctx.createRadialGradient(SW / 2, SH * .55, SH * .35, SW / 2, SH * .55, SH * 1.05); g.addColorStop(0, 'rgba(40,10,0,0)'); g.addColorStop(1, 'rgba(40,10,0,.42)'); ctx.fillStyle = g; ctx.fillRect(0, 0, SW, SH);
  }
  function dessiner() {
    const Wm = scene === 'rue' ? W : SW, Hm = scene === 'rue' ? H : SH, a = vwu(), b = vhu();
    decal += ((parlant ? .2 * cote : 0) - decal) * .08;
    cam.x = Wm <= a ? (Wm - a) / 2 : clamp(hero.x - a * (.5 + decal), 0, Wm - a);
    cam.y = Hm <= b ? (Hm - b) / 2 : clamp(hero.y - 14 - b * (scene === 'rue' ? .62 : .5), 0, Hm - b);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#10131f'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(S * dpr, 0, 0, S * dpr, -cam.x * S * dpr, -cam.y * S * dpr); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    scene === 'rue' ? dessinerRue() : dessinerSalle();
    if (scene === 'rue') for (const q of panneaux) panneau(q);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); repere(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  const ecran = (x, y) => [(x - cam.x) * S, (y - cam.y) * S];

  // ------------------------------------------------------------ boucle
  function pas(dt) {
    let ax = 0, ay = 0;
    if (keys.has('arrowleft') || keys.has('q') || keys.has('a')) ax -= 1; if (keys.has('arrowright') || keys.has('d')) ax += 1;
    if (keys.has('arrowup') || keys.has('z') || keys.has('w')) ay -= 1; if (keys.has('arrowdown') || keys.has('s')) ay += 1;
    if (stick) { ax += stick.x; ay += stick.y }
    const n = Math.hypot(ax, ay); if (n > 1) { ax /= n; ay /= n }
    const cours = (keys.has('shift') || (stick && Math.hypot(stick.x, stick.y) > .92)) && n > .15;
    hero.marche = parlant ? 0 : n > .15 ? (cours ? 2 : 1) : 0;
    if (!hero.marche) return;
    const v = (hero.marche === 2 ? 240 : 150) * (window.__m2Vitesse || 1); hero.t += dt;
    if (Math.abs(ax) > Math.abs(ay) * .8) hero.dir = ax < 0 ? 1 : 3; else hero.dir = ay < 0 ? 2 : 0;
    const liste = scene === 'rue' ? solides : SALLE_SOLIDES, lim = scene === 'rue' ? LIM : SALLE_LIM;
    const NP = Math.max(1, Math.ceil(v * dt / 3)); for (let k = 0; k < NP; k++) {   // pas de 3 px au plus : à vitesse élevée (ou image lente) on ne saute pas un passage étroit
    const nx = clamp(hero.x + ax * v * dt / NP, lim.x0, lim.x1), ny = clamp(hero.y + ay * v * dt / NP, lim.y0, lim.y1);
    const ici = bloque(hero.x, hero.y), nonBloque = (x, y) => ici || !bloque(x, y);   // un passage fermé arrête le héros ; s'il y est déjà (ancienne sauvegarde), il peut en sortir
    if (!touche(liste, nx, hero.y) && nonBloque(nx, hero.y)) hero.x = nx; else if (!ici && bloque(nx, hero.y)) refus(); if (!touche(liste, hero.x, ny) && nonBloque(hero.x, ny)) hero.y = ny; else if (!ici && bloque(hero.x, ny)) refus(); }
    if (scene === 'rue') for (const q of [...(carte.sorties || []), ...(HIS?.sorties?.(lieu) || [])]) if (hero.x >= q.r[0] - tolSortie(q).x && hero.x <= q.r[2] + tolSortie(q).x && hero.y >= q.r[1] - tolSortie(q).y && hero.y <= q.r[3] + tolSortie(q).y && (!HIS?.ouvert || HIS.ouvert(q.vers))) aller(q.vers, q.depart);
    if (scene === 'rue' && carte.porteFermee) { const [px, py] = carte.porteFermee; if (hero.y <= py + 14 && Math.abs(hero.x - px) < 16 && hero.y > py - 6 && T - (annonce.dernier || -9) > 3) { annonce.dernier = T; annonce('La porte est fermée.') } }
    if (scene === 'rue' && PORTE && hero.y <= PORTE.y - 2 && Math.abs(hero.x - PORTE.x) < 15 && hero.y > PORTE.y - 40) passer('salle');
    if (scene === 'salle' && hero.y >= SALLE_LIM.y1 - 2 && Math.abs(hero.x - 192) < 26) passer('rue');
  }
  const refus = () => { if (T - (annonce.dernier || -9) > 3) { annonce.dernier = T; annonce('Ce chemin ne mène pas à ton objectif, pour l’instant.') } };
  let enPassage = false;
  function passer(vers) {
    if (enPassage) return; enPassage = true; const v = $('.voile'); v.style.opacity = 1;
    setTimeout(() => {
      scene = vers; taille();
      if (vers === 'salle') { hero.x = SALLE_SPAWN[0]; hero.y = SALLE_SPAWN[1]; hero.dir = 2; annonce('La taverne du Griffon Doré') } else { hero.x = PORTE.x; hero.y = PORTE.y + 54; hero.dir = 0 }
      amorcer(); v.style.opacity = 0; setTimeout(() => enPassage = false, 300);
    }, 300);
  }
  function annonce(t) { const n = $('.nom-lieu'); n.textContent = tr(t); n.style.opacity = 1; clearTimeout(n._t); n._t = setTimeout(() => n.style.opacity = 0, 2200) }
  let etapeProche = null, tSauve = 0;
  // flèche de papier sur la sortie qui mène à la prochaine étape
  const calculerCap = () => { const cap = HIS && HIS.cap(lieu); return cap ? (() => { const [x0, y0, x1, y1] = cap.r, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, ax = cx < 30 ? [1, 0] : cx > W - 30 ? [-1, 0] : cy < 80 ? [0, 1] : [0, -1]; return { x: cx + ax[0] * 26, y: cy + ax[1] * 26, ax: [-ax[0], -ax[1]], q: cap.nom } })() : null };
  let sortieCap = calculerCap();
  let fermees = HIS?.fermees?.(lieu) || [], panneaux = HIS?.panneaux?.(lieu) || [], secoursV = HIS?.secours?.(lieu) || null;
  const dansR = (r, x, y, m = 2) => x > r[0] - m && x < r[2] + m && y > r[1] - m && y < r[3] + m;
  const bloque = (x, y) => scene === 'rue' && fermees.some(f => dansR(f.r, x, y));
  function rafraichir() { if (!HIS) return; majActifs(); sortieCap = calculerCap(); carte.groupe = HIS.groupe(lieu) ?? carte.groupe; hero.id = heroVoulu(); presents.splice(0, presents.length, ...lirePresents()); equipe.splice(0, equipe.length, ...bateEquipe()); amorcer(); fermees = HIS.fermees(lieu); panneaux = HIS.panneaux(lieu); secoursV = HIS.secours?.(lieu) || null; $('.quete small').textContent = tr(HIS.nom(lieu)); $('.quete b').textContent = tr(HIS.titre()); $('.quete span').textContent = tr(HIS.quete(lieu)); const q = $('.quete'); q.style.opacity = 1 }
  function fleche(f) {
    const b = Math.sin(T * 4) * 3, a = Math.atan2(f.ax[1], f.ax[0]); ctx.save(); ctx.translate(f.x + f.ax[0] * b, f.y + f.ax[1] * b); ctx.rotate(a);
    ctx.fillStyle = 'rgba(255,250,235,.92)'; ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-2, -11); ctx.lineTo(-2, -4); ctx.lineTo(-14, -4); ctx.lineTo(-14, 4); ctx.lineTo(-2, 4); ctx.lineTo(-2, 11); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  // panneau de bois PLANTÉ dans le décor, devant chaque passage ouvert : le nom du lieu est écrit sur la planche, dont la pointe montre le chemin.
  // Il est posé une fois pour toutes dans la carte (il ne bouge plus quand on avance) ; sa taille suit celle de l'écran pour rester lisible sur téléphone.
  function panneau(q) {
    const [x0, y0, x1, y1] = q.r, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, t = tr(q.nom);
    const fs = clamp(15 / S, 5, 9.5), ph = fs * 1.95, ht = fs * 1.15;   // corps de la lettre, hauteur de la planche, hauteur du poteau (unités de carte)
    ctx.font = `700 ${fs}px "Trebuchet MS",system-ui,sans-serif`; const pw = Math.ceil(ctx.measureText(t).width) + fs * 1.6, tip = ph * .42;
    if (q.cle !== S.toFixed(2) + t) {   // (re)pose : à la première image, ou si le zoom change
      q.cle = S.toFixed(2) + t; const bas = y1 >= H - 6, haut = y0 <= 6, gauche = x0 <= 6, droite = x1 >= W - 6, cs = cx > W / 2 ? -1 : 1, lat = (x1 - x0) / 2 + pw / 2 + tip + 5;
      const base = bas ? y0 - 6 : haut ? y1 + ht + ph + 4 : y1 + ht + 4, pas = ph * .9;
      const cand = gauche ? [0, 1, -1, 2, -2].map(k => [x1 + pw / 2 + tip + 6, cy + ht + ph / 2 + k * pas]) : droite ? [0, 1, -1, 2, -2].map(k => [x0 - pw / 2 - tip - 6, cy + ht + ph / 2 + k * pas])
        : [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5].flatMap(k => [[cx + cs * lat, base + k * pas], [cx - cs * lat, base + k * pas]]);
      const rectDe = (fx, fy) => [fx - pw / 2 - tip, fy - ht - ph, fx + pw / 2 + tip, fy + 3];
      const inter = (a, b2, m = 0) => a[0] < b2[2] + m && a[2] > b2[0] - m && a[1] < b2[3] + m && a[3] > b2[1] - m;
      const sorties = [...(carte.sorties || []), ...(HIS?.sorties?.(lieu) || [])].map(o => o.r);
      const ok = (fx, fy, strict = true, sansSol = false) => { const r = rectDe(fx, fy); return fx - pw / 2 - tip > 2 && fx + pw / 2 + tip < W - 2 && fy > LIM.y0 - 2 && fy < LIM.y1 + 6 && (sansSol || !touche(solides, fx, fy)) && (!strict || (!touche(solides, fx - 3, fy) && !touche(solides, fx + 3, fy)))
        && !sorties.some(e => inter(r, e)) && !etapes.some(e => inter(r, [e.x - 30, e.y - 34, e.x + 30, e.y + 14])) && !(sortieCap && inter(r, [sortieCap.x - 20, sortieCap.y - 20, sortieCap.x + 20, sortieCap.y + 20]))
        && !panneaux.some(o => o !== q && o.rect && inter(r, o.rect, 3)) };
      const pres = [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5].flatMap(k => [[cx + cs * ((x1 - x0) / 2 + 6), base + k * pas], [cx - cs * ((x1 - x0) / 2 + 6), base + k * pas]]);   // plus près du chemin, la planche déborde un peu sur lui
      const c = cand.find(c => ok(...c)) || cand.find(c => ok(c[0], c[1], false)) || pres.find(c => ok(c[0], c[1], false)) || [...cand, ...pres].find(c => ok(c[0], c[1], false, true)) || [...cand, ...pres].find(c => !panneaux.some(o => o !== q && o.rect && inter(rectDe(...c), o.rect, 3)) && !etapes.some(e => inter(rectDe(...c), [e.x - 24, e.y - 30, e.x + 24, e.y + 10]))); q.chev = c ? 0 : 1; const f = c || cand[0]; q.pos = f; q.rect = rectDe(f[0], f[1]); q.dir = Math.abs(cx - f[0]) > 4 ? Math.sign(cx - f[0]) : (gauche ? -1 : droite ? 1 : 0);
    }
    const [fx, fy] = q.pos, L = fx - pw / 2, R = fx + pw / 2, top = fy - ht - ph, mid = top + ph / 2, bot = fy - ht;
    const sx = ecran(fx, fy); if (sx[0] < -80 || sx[0] > vw + 80) return;
    const gene = [hero, ...equipe, ...presents].some(a => a.x > q.rect[0] - 6 && a.x < q.rect[2] + 6 && a.y > q.rect[1] + ph && a.y < q.rect[3] + 10);   // un personnage passe devant : la planche s'éclaircit
    ctx.save(); ctx.globalAlpha = gene ? .5 : 1; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(.7, .9);
    ctx.fillStyle = 'rgba(30,20,8,.3)'; ctx.beginPath(); ctx.ellipse(fx + 1.5, fy + .5, fs * .9, fs * .3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8a5a2b'; ctx.strokeStyle = '#3a2a1c'; const pl = fs * .42; ctx.fillRect(fx - pl / 2, bot - 1, pl, ht + 1); ctx.strokeRect(fx - pl / 2, bot - 1, pl, ht + 1);
    ctx.beginPath(); const d = q.dir;   // planche : rectangle à bout pointu du côté du chemin
    if (d > 0) { ctx.moveTo(L, top); ctx.lineTo(R, top); ctx.lineTo(R + tip, mid); ctx.lineTo(R, bot); ctx.lineTo(L, bot) } else if (d < 0) { ctx.moveTo(R, top); ctx.lineTo(L, top); ctx.lineTo(L - tip, mid); ctx.lineTo(L, bot); ctx.lineTo(R, bot) } else ctx.rect(L, top, pw, ph);
    ctx.closePath(); const g = ctx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, '#e2b476'); g.addColorStop(1, '#bb8447'); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,55,20,.35)'; ctx.lineWidth = .5; for (const k of [.3, .72]) { ctx.beginPath(); ctx.moveTo(L + 1.5, top + ph * k); ctx.lineTo(R - 1.5, top + ph * k); ctx.stroke() }
    ctx.fillStyle = '#4a2f14'; for (const nx of [L + fs * .45, R - fs * .45]) { ctx.beginPath(); ctx.arc(nx, top + fs * .45, fs * .13, 0, TAU); ctx.fill() }
    ctx.fillStyle = '#2b1706'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, fx, mid + fs * .06);
    ctx.restore();
  }
  // repère d'objectif : quand la cible est hors de l'écran, une flèche sur le bord de l'écran montre la direction
  function repere() {
    if (!HIS || scene !== 'rue' || parlant) return; const c = HIS.cible?.(lieu); if (!c) return;
    const [sx, sy] = ecran(c.x, c.y), mx = 34, top = 96, bot = vh - 118;
    if (sx > mx && sx < vw - mx && sy > top && sy < bot) return;
    const cx = vw / 2, cy = (top + bot) / 2, dx = sx - cx, dy = sy - cy, k = Math.min((vw / 2 - mx) / (Math.abs(dx) || 1e-6), ((bot - top) / 2) / (Math.abs(dy) || 1e-6)), ex = cx + dx * k, ey = cy + dy * k;
    const a = Math.atan2(dy, dx), b = Math.sin(T * 5) * 3; ctx.save(); ctx.translate(ex + Math.cos(a) * b, ey + Math.sin(a) * b); ctx.rotate(a);
    ctx.fillStyle = 'rgba(255,250,235,.95)'; ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-4, -14); ctx.lineTo(-4, -5); ctx.lineTo(-16, -5); ctx.lineTo(-16, 5); ctx.lineTo(-4, 5); ctx.lineTo(-4, 14); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function interface_() {
    const b = $('.go'); etapeProche = scene === 'rue' && !parlant ? etapes.filter(e => Math.abs(hero.x - e.x) < 30 && Math.abs(hero.y - e.y) < 24 && etatDe(e.id) !== 'locked').sort((a, b) => (etatDe(a.id) === 'next' ? 0 : 1) - (etatDe(b.id) === 'next' ? 0 : 1))[0] || null : null;   // si deux parties se partagent un bumper (partie 1 et partie 8 du chapitre II), c'est la prochaine qui part, pas celle déjà faite
    if (etapeProche) {
      const et = etatDe(etapeProche.id);
      b.hidden = false; const lib = tr(et === 'done' ? 'Revoir la partie' : 'Lancer la partie'); if (b.textContent !== lib) b.textContent = lib;
      const [sx, sy] = ecran(etapeProche.x, etapeProche.y + 40); b.style.left = clamp(sx, 90, vw - 90) + 'px'; b.style.top = carte.fond ? clamp(sy + 46 * S, 90, vh - 70) + 'px' : clamp(sy, 90, vh - 150) + 'px';   // sous le bumper : le bouton ne cache plus les visages
    } else b.hidden = true;
    const sc = HIS && scene === 'rue' && !parlant && !etapeProche ? secoursV : null, sb = $('.sec'); sb.hidden = !sc;
    if (sc) { const lib = tr(sc.lib || 'Continuer l’histoire'); if (sb.textContent !== lib) sb.textContent = lib }
  }
  let tDeg = 0;
  function boucle(now) {
    if (fin) return; const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; if ((tDeg += dt) > .4) { tDeg = 0; degager() }
    if (!enPassage) pas(dt); suivre(dt);
    if (HIS && scene === 'rue' && T - tSauve > 1.5) { tSauve = T; HIS.pos(lieu, hero.x, hero.y) } dessiner(); interface_(); requestAnimationFrame(boucle);
  }

  // ------------------------------------------------------------ dialogue : chaque réplique peut porter une émotion
  let lignes = [], li = 0;
  const emotionDe = l => {
    if (l.e) return l.e;
    const s0 = String(l.s || '').replace(/^Journal de /, ''), c = (l.cast || []).find(c => c.n && (c.n === s0 || s0.startsWith(c.n)));
    return EMO[(c?.m || c?.mm || c?.e || 'neutral')] || 'neutre';
  };
  function ligne() {
    const l = lignes[li]; if (!l) return finDialogue();
    $('.nom').textContent = tr(l.s); $('.txt').textContent = tr(l.t);
    const p = $('.por'); let pers = DIALOGUE.find(d => d.re.test(l.s))?.id;
    if (pers === 'jhimm' && emotions['jhimm-brun']?.length && (l.cast || []).some(c => c.v === 'jhimm-brun')) pers = 'jhimm-brun';   // aux cheveux bruns (Forfalla)
    if (pers && emotions[pers]?.length) {
      let e = emotionDe(l); if (!emotions[pers].includes(e)) e = PROCHE[pers]?.[e] || (REPLI[e] || []).find(x => emotions[pers].includes(x)) || 'neutre'; if (!emotions[pers].includes(e)) e = emotions[pers][0];
      const im = portrait(pers, e), k = Math.min(innerHeight * .5, 300) / 420; // même échelle pour toutes les poses
      const poser = () => p.style.height = Math.round(im.naturalHeight * k) + 'px'; p.src = im.src; p.style.display = ''; p.dataset.e = e; p.dataset.p = pers;
      const droite = pers !== hero.id; p.style.left = droite ? 'auto' : '10px'; p.style.right = droite ? '10px' : 'auto'; cote = droite ? -1 : 1; im.naturalHeight ? poser() : (p.onload = poser)
    } else p.style.display = 'none';
  }
  let apres = null;
  function dialogue(texte, suite) { parlant = true; lignes = texte || partie.intro || []; apres = suite || null; li = 0; $('.dlg').style.display = 'block'; ligne() }
  function finDialogue() {
    $('.dlg').style.display = 'none'; parlant = false;
    if (apres) { const f = apres; apres = null; f(); return }
    if (partie.demo) { annonce('Démo : la partie se lancerait ici'); return }
    try { if (partie.duel) { window.__m2Duel = partie.id; quitter(); GS.duel(partie.id) } else GS.complete(partie.id) } catch (e) { console.error(e) }
  }
  $('.box').onclick = () => { li++; ligne() };
  $('.dlg .passer').onclick = e => { e.stopPropagation(); finDialogue() };
  $('.sec').onclick = () => { if (secoursV) { const q = secoursV; $('.sec').hidden = true; aller(q.lieu, [q.x, q.y]) } };
  $('.go').onclick = () => { $('.go').hidden = true; if (HIS && etapeProche) { const e = etapeProche; dialogue(HIS.lignes(e.id, 'intro'), () => { const r = HIS.finIntro(e.id, detruire); if (r === 'suite') { const a = HIS.auto?.(e.id); if (a && a.lieu !== lieu) aller(a.lieu, [a.x, a.y + 10]); else aller(lieu, [hero.x, hero.y]) } else rafraichir() }) } else dialogue() };

  // ------------------------------------------------------------ commandes
  const kd = e => { const k = e.key.toLowerCase(); if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(k)) e.preventDefault(); if (parlant && (k === ' ' || k === 'enter')) { li++; ligne(); return } if (!parlant && (k === ' ' || k === 'enter') && !$('.go').hidden) $('.go').click(); keys.add(k) };
  const ku = e => keys.delete(e.key.toLowerCase());
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  el.addEventListener('pointerdown', e => { if (e.target.closest('button,.dlg')) return; stick = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 }; const s = $('.stick'); s.style.display = 'block'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.firstChild.style.transform = '' });
  el.addEventListener('pointermove', e => { if (!stick || e.pointerId !== stick.id) return; let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const d = Math.hypot(dx, dy), r = 46; if (d > r) { dx *= r / d; dy *= r / d } stick.x = Math.abs(dx) < 8 ? 0 : dx / r; stick.y = Math.abs(dy) < 8 ? 0 : dy / r; if (d < 8) { stick.x = stick.y = 0 } $('.stick i').style.transform = `translate(${dx}px,${dy}px)` });
  const fini = e => { if (stick && e.pointerId === stick.id) { stick = null; $('.stick').style.display = 'none' } };
  el.addEventListener('pointerup', fini); el.addEventListener('pointercancel', fini);
  function detruire() { fin = true; removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('resize', taille); el.remove() }
  function quitter() { detruire(); opt.onQuit?.() }
  // tolérance de 2 px : seulement pour un passage posé juste HORS de la zone de marche (le héros, bloqué à la limite, ne peut pas y entrer tout à fait) ; un passage qui empiète sur la zone se franchit à la lettre
  const dehors = (q, a, b, lo, hi) => (b < lo && lo - b <= 2) || (a > hi && a - hi <= 2);
  const tolSortie = q => ({ x: dehors(q, q.r[0], q.r[2], LIM.x0, LIM.x1) ? 2 : 0, y: dehors(q, q.r[1], q.r[3], LIM.y0, LIM.y1) ? 2 : 0 });
  function aller(vers, depart, post) {
    if (enPassage) return; enPassage = true; $('.voile').style.opacity = 1;
    setTimeout(async () => { detruire(); const neuf = await start({ ...opt, post: post || null, lieu: vers, depart, fondu: true }); if (window.m2 === api) window.m2 = neuf }, 320);
  }
  $('.quit') && ($('.quit').onclick = quitter);
  // choix du joueur : quel personnage marche sur la carte, et si les autres le suivent ou s'il avance seul
  const NOMS_PERSOS = { eberien: 'Ébérien', kala: 'Kala', jhimm: 'Jhimm', 'jhimm-brun': 'Jhimm', grimgors: 'Grimgors', bolduc: 'Bolduc', kayla: 'Kayla', hilam: 'Hilam', jordan: 'Jordan' };
  function panneauEquipe() {
    const p = $('.eqp'), ch = choixHeros(), seul = lire(SUITE_CLE) === 'seul';
    p.innerHTML = `<h3>${tr('Qui marche sur la carte ?')}</h3><div class="ch">${ch.map(id => `<button type="button" data-p="${id}" class="${id === hero.id ? 'on' : ''}">${tr(NOMS_PERSOS[id] || id)}</button>`).join('')}</div>`
      + `<h3>${tr('Les autres')}</h3><div class="ch"><button type="button" data-s="groupe" class="${seul ? '' : 'on'}">${tr('Tous derrière moi')}</button><button type="button" data-s="seul" class="${seul ? 'on' : ''}">${tr('Seul')}</button></div><button type="button" class="ok">${tr('Fermer')}</button>`;
    p.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { ecrire(PERSO_CLE, b.dataset.p); appliquerEquipe() });
    p.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { ecrire(SUITE_CLE, b.dataset.s); appliquerEquipe() });
    p.querySelector('.ok').onclick = () => { p.style.display = 'none' };
  }
  function appliquerEquipe() { hero.id = heroVoulu(); presents.splice(0, presents.length, ...lirePresents()); equipe.splice(0, equipe.length, ...bateEquipe()); amorcer(); panneauEquipe() }
  $('.eq').onclick = () => { if (parlant) return; const p = $('.eqp'); if (p.style.display === 'block') { p.style.display = 'none'; return } panneauEquipe(); p.style.display = 'block' };

  await charger(); cg(.82); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30))); sol = fabriquerSol(); cg(1); taille(); el.classList.remove('chg'); { const c = $('.chargement'); c.style.opacity = 0; setTimeout(() => c.remove(), 400) }
  if (carte.fond) { const q = $('.quete'); setTimeout(() => q.style.opacity = 0, 4500) }
  if (carte.sol === 'foret') el.firstElementChild && (document.querySelector('.m2').style.background = '#1d3a22');
  $('.quete small').textContent = tr(HIS ? HIS.nom(lieu) : carte.nom); $('.quete b').textContent = tr((HIS && HIS.titre()) || carte.titre || partie.title || 'Partie 6'); $('.quete span').textContent = tr(carte.quete || 'Avance jusqu’au bumper arc-en-ciel devant la taverne.');
  if (opt.fondu) { $('.voile').style.transition = 'none'; $('.voile').style.opacity = 1; requestAnimationFrame(() => requestAnimationFrame(() => { $('.voile').style.transition = ''; $('.voile').style.opacity = 0 })) }
  hero.x = clamp(hero.x, LIM.x0, LIM.x1); hero.y = clamp(hero.y, LIM.y0, LIM.y1);   // arrivée hors de la zone de marche (bumper près du bord) : on se range dedans
  // arrivée dans un obstacle (carte retouchée) : on se range sur la case libre la plus proche plutôt que de rester coincé
  // (un poteau de panneau posé après coup, par exemple quand le zoom change, peut aussi tomber sur le héros : on le dégage de la même façon, voir la boucle)
  function degager() { if (scene !== 'rue' || !touche(solides, hero.x, hero.y)) return; let ok = false; for (let r = 6; r <= 120 && !ok; r += 6) for (let a = 0; a < 16 && !ok; a++) { const x = clamp(hero.x + Math.cos(a * TAU / 16) * r, LIM.x0, LIM.x1), y = clamp(hero.y + Math.sin(a * TAU / 16) * r, LIM.y0, LIM.y1); if (!touche(solides, x, y)) { hero.x = x; hero.y = y; ok = true } } }
  degager();
  amorcer(); if (!carte.fond && !HIS) annonce(carte.nom); requestAnimationFrame(boucle);
  if (HIS && opt.post) { const q = opt.post, kp = q.suite || 0, t = HIS.lignes(q.id, q.kind, kp), fp = () => { if (HIS.finPost(q.id, kp, q.kind) === 'epilogue') { const a = HIS.epilogue(q.id); aller(a.lieu, [a.x, a.y + 34], { ...q, suite: 1 }) } }; t.length ? dialogue(t, fp) : fp() }
  const api = { quitter, rafraichir, chevauchements: () => panneaux.filter(q => q.chev > 0).map(q => q.nom), choisir() {}, get hero() { return hero }, get scene() { return scene }, entrerTaverne: () => passer('salle'), parler: dialogue, etat: () => ({ scene, parlant, x: hero.x, y: hero.y }), mettre: (x, y) => { hero.x = x; hero.y = y; amorcer() }, libre: (x, y) => !touche(scene === 'rue' ? solides : SALLE_SOLIDES, x, y) && x >= LIM.x0 && x <= LIM.x1 && y >= LIM.y0 && y <= LIM.y1, etapes: () => etapes, get lieu() { return lieu }, cible: () => HIS?.cible?.(lieu) || null, panneaux: () => panneaux.map(q => q.nom), fermees: () => fermees.length, sorties: () => [...(carte.sorties || []), ...(HIS?.sorties?.(lieu) || [])].map(q => q.r), zoom: z => { Sfixe = z; taille() }, aller: (v, d) => aller(v, d) };
  return api;
}
window.HackeniaMonde2D = { enter: opt => import('./monde2d.js').then(m => m.start({ quit: true, ...opt })) };
