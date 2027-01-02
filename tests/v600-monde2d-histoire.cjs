// v600 — le monde 2D (papier découpé) devient le monde de l'histoire : chapitre I jouable de bout en bout, 3D gardée sur demande
const fs=require('fs'),assert=require('assert');
const st=fs.readFileSync('assets/story-v193.js','utf8'),mp=fs.readFileSync('assets/story-map-v337.js','utf8'),h=fs.readFileSync('assets/monde2d/histoire.js','utf8'),m=fs.readFileSync('assets/monde2d/monde2d.js','utf8');
global.window={};require('../assets/story-data-v193.js');const story=window.HACKENIA_STORY;
const H=JSON.parse(fs.readFileSync('assets/monde2d/histoire.json','utf8')),meta=JSON.parse(fs.readFileSync('assets/monde2d/sprites.json','utf8'));
// boutons : monde (2D là où il existe) et monde 3D (retour à l'ancien affichage), dans la liste et sur la carte
// v601 : plus que la 2D pour les joueurs : aucun bouton ni chargement de la 3D ; une ancienne préférence « monde3d » devient la 2D ; sans lieu 2D : écran Histoire classique + message
for(const s of [st,mp])assert(s.includes('data-view="monde"')&&!s.includes('data-view="monde3d"')&&!/Monde 3D/.test(s),'bouton 2D seulement');
assert(st.includes("monde2d/histoire.js")&&st.includes('peutJouer')&&st.includes('function classique')&&st.includes('story-soon')&&!st.includes("import('./monde3d")&&!st.includes('m3()'),'openMonde : 2D, sinon écran classique avec message');
assert(st.includes("v==='monde3d'")&&st.includes("setItem(VIEWKEY,'monde')"),'ancienne préférence 3D → 2D');
{const sw=fs.readFileSync('sw.js','utf8'),bw=fs.readFileSync('scripts/build-www.mjs','utf8');assert(!sw.includes('assets/monde3d'),'monde 3D hors du cache hors ligne');assert(/monde2d\\\/sources\|monde3d/.test(bw),'monde 3D hors de l’app Android')}
// après un duel lancé depuis la 2D, on revient dans la 2D
assert(st.includes("window.__m2Post={id:part.id,kind:'victory'}")&&st.includes("window.__m2Post={id:part.id,kind:'lose'}")&&h.includes('window.__m2Post'),'retour après duel');
assert(h.includes('GS.duel(id)')&&h.includes('GS.complete(id)')&&h.includes('window.__m2Duel'),'duel et fin de partie comme dans la 3D');
// images que Jo n'a pas encore livrées : le moteur ignore ces personnages (rien de cassé à l'écran) ; à vider dès qu'elles arrivent
let IGNORES=0;
const MANQUES=['pnj-mela','pnj-homme-temple'];
// chaque partie placée existe dans l'histoire, sur une vraie carte, dans la zone de marche
const cartes={};
for(const [id,p] of Object.entries(H.parties)){
  const part=story.find(q=>q.id===id);assert(part,'partie inconnue '+id);assert(part.chapter<=15,"chapitre inconnu : "+id);
  for(const g of p.groupe||[])assert(meta.persos[g],'héros sans planche : '+g);
  for(const q of p.presents||[]){if(MANQUES.includes(q.piece||q.id)){console.warn('image encore attendue (le moteur ne dessine rien) :',q.piece||q.id);continue}
    assert(q.piece?meta.pieces[q.piece]:meta.persos[q.id],'personnage présent sans planche : '+(q.piece||q.id))}
  if(p.a_venir){assert(!fs.existsSync(`assets/monde2d/cartes/${p.lieu}.json`),p.lieu+' existe : retirer a_venir');continue}
  const f=`assets/monde2d/cartes/${p.lieu}.json`;assert(fs.existsSync(f),'carte absente : '+p.lieu);const c=cartes[p.lieu]??=JSON.parse(fs.readFileSync(f,'utf8'));
  assert(p.x>c.lim[0]&&p.x<c.lim[2]&&p.y>=c.lim[1]&&p.y<c.lim[3],'bumper hors de la zone de marche : '+id);
  // parties en plusieurs lieux (`suite`) : chaque temps a sa carte, son bumper dans la zone de marche, et les répliques sont découpées dans l'ordre
  let prec=0;for(const t of p.suite||[]){const f2=`assets/monde2d/cartes/${t.lieu}.json`;assert(fs.existsSync(f2),'carte absente (suite) : '+t.lieu);const c2=cartes[t.lieu]??=JSON.parse(fs.readFileSync(f2,'utf8'));
    assert(t.x>c2.lim[0]&&t.x<c2.lim[2]&&t.y>=c2.lim[1]&&t.y<c2.lim[3],'bumper de la suite hors de la zone de marche : '+id+' '+t.lieu);assert(t.depuis>prec&&t.depuis<part.intro.length,'découpage des répliques : '+id);prec=t.depuis;
    for(const q of t.presents||[])MANQUES.includes(q.piece||q.id)||assert(q.piece?meta.pieces[q.piece]:meta.persos[q.id],'présent de la suite sans planche : '+(q.piece||q.id));assert(t.objectif,'objectif manquant : '+id+' '+t.lieu)}
  if(p.suite)assert(p.objectif,'objectif manquant : '+id);
}
// toutes les parties du chapitre I sont placées, y compris au lac rose
for(const p of story.filter(q=>q.chapter===1))assert(H.parties[p.id],'partie du chapitre I non placée : '+p.id);
// chaque lieu a une sortie de retour ou d'accès (graphe connexe depuis Dassom)
const racines=['dassom',...Object.values(H.parties).map(p=>p.apres?.lieu).filter(Boolean)];   // `apres` : le groupe est conduit ailleurs à la fin d'une partie (fin de chapitre)
const seen=new Set(racines),file=[...racines];while(file.length){const l=file.shift();const c=cartes[l]??=JSON.parse(fs.readFileSync(`assets/monde2d/cartes/${l}.json`,'utf8'));for(const q of [...(c.sorties||[]),...(H.liens||[]).filter(k=>k.de===l)])if(!seen.has(q.vers)&&fs.existsSync(`assets/monde2d/cartes/${q.vers}.json`)){seen.add(q.vers);file.push(q.vers)}}
for(const [id,p] of Object.entries(H.parties))if(!p.a_venir&&!/^ch[67]-/.test(p.lieu))assert(seen.has(p.lieu),'lieu inaccessible depuis Dassom : '+p.lieu);
assert(m.includes('opt.histoire')&&h.includes('humeurs')&&m.includes('etapes'),'moteur branché sur histoire.js');
console.log('v600 ok');
// humeurs choisies : chaque clé vise une vraie réplique, chaque pose existe
{const hu=JSON.parse(fs.readFileSync('assets/monde2d/humeurs.json','utf8'));
 const DIAL=[['bolduc-cheval',/bolduc.cheval/i],['pennedra',/pennedra/i],['eberien',/b[ée]rien/i],['kala',/kala/i],['jhimm',/jhimm/i],['grimgors',/grimgors/i],['kayla',/kayla/i],['hilam',/hilam/i],['bolduc',/bolduc/i],['balai',/balai/i],['sanschiffres',/sans-chiffres?/i],['pelerin',/p[èe]lerin/i],['bulbalina',/bulbalina/i],['harpe',/harpe/i],['canarduc',/canarduc/i],['maebril',/maebril/i],['matrick',/matrick/i],['bosco',/bosco/i],['vanessa',/vanessa/i],['griselda',/griselda/i],['orcus',/orcus/i],['soldat',/garde|soldat/i],['velmarys',/velmarys/i],['vent',/cr[ée]ature|[ée]l[ée]mentaire/i]];
 for(const [k,v] of Object.entries(hu)){if(k==='_')continue;const m=/^(c\d+\w*)\.([ivl])(\d+)$/.exec(k);assert(m,'clé : '+k);const p=story.find(q=>q.id===m[1]),l=({i:p.intro,v:p.victory,l:p.lose})[m[2]][+m[3]];assert(l,'réplique absente : '+k);
  const pers=(DIAL.find(d=>d[1].test(l.s))||[])[0];if(!pers){IGNORES++;continue}   // locuteur des chapitres 5 et suivants : le moteur les reconnaît (DIALOGUE de monde2d.js), pas ce tableau d'origine
  
  const liste=JSON.parse(fs.readFileSync(`assets/monde2d/emotions/${pers==='eberien'?'':pers+'-'}liste.json`,'utf8'));assert(liste.includes(v),`pose ${v} absente pour ${pers} (${k})`)}}
console.log('v600 humeurs ok');
if(IGNORES)console.warn('humeurs non vérifiées (locuteurs hors du tableau du test) :',IGNORES);
