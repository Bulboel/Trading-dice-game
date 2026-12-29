// v600 — le monde 2D (papier découpé) devient le monde de l'histoire : chapitre I jouable de bout en bout, 3D gardée sur demande
const fs=require('fs'),assert=require('assert');
const st=fs.readFileSync('assets/story-v193.js','utf8'),mp=fs.readFileSync('assets/story-map-v337.js','utf8'),h=fs.readFileSync('assets/monde2d/histoire.js','utf8'),m=fs.readFileSync('assets/monde2d/monde2d.js','utf8');
global.window={};require('../assets/story-data-v193.js');const story=window.HACKENIA_STORY;
const H=JSON.parse(fs.readFileSync('assets/monde2d/histoire.json','utf8')),meta=JSON.parse(fs.readFileSync('assets/monde2d/sprites.json','utf8'));
// boutons : monde (2D là où il existe) et monde 3D (retour à l'ancien affichage), dans la liste et sur la carte
for(const s of [st,mp])assert(s.includes('data-view="monde"')&&s.includes('data-view="monde3d"'),'boutons 2D / 3D');
assert(st.includes("monde2d/histoire.js")&&st.includes("'monde3d'")&&st.includes('peutJouer'),'openMonde choisit 2D ou 3D');
// après un duel lancé depuis la 2D, on revient dans la 2D
assert(st.includes("window.__m2Post={id:part.id,kind:'victory'}")&&st.includes("window.__m2Post={id:part.id,kind:'lose'}")&&h.includes('window.__m2Post'),'retour après duel');
assert(h.includes('GS.duel(id)')&&h.includes('GS.complete(id)')&&h.includes('window.__m2Duel'),'duel et fin de partie comme dans la 3D');
// chaque partie placée existe dans l'histoire, sur une vraie carte, dans la zone de marche
const cartes={};
for(const [id,p] of Object.entries(H.parties)){
  const part=story.find(q=>q.id===id);assert(part,'partie inconnue '+id);assert(part.chapter<=2,'chapitres I et II seulement : '+id);
  for(const g of p.groupe||[])assert(meta.persos[g],'héros sans planche : '+g);
  for(const q of p.presents||[])assert(meta.persos[q.id],'personnage présent sans planche : '+q.id);
  if(p.a_venir){assert(!fs.existsSync(`assets/monde2d/cartes/${p.lieu}.json`),p.lieu+' existe : retirer a_venir');continue}
  const f=`assets/monde2d/cartes/${p.lieu}.json`;assert(fs.existsSync(f),'carte absente : '+p.lieu);const c=cartes[p.lieu]??=JSON.parse(fs.readFileSync(f,'utf8'));
  assert(p.x>c.lim[0]&&p.x<c.lim[2]&&p.y>c.lim[1]&&p.y<c.lim[3],'bumper hors de la zone de marche : '+id);
}
// toutes les parties du chapitre I sont placées, y compris au lac rose
for(const p of story.filter(q=>q.chapter===1))assert(H.parties[p.id],'partie du chapitre I non placée : '+p.id);
// chaque lieu a une sortie de retour ou d'accès (graphe connexe depuis Dassom)
const seen=new Set(['dassom']),file=['dassom'];while(file.length){const l=file.shift();const c=cartes[l]??=JSON.parse(fs.readFileSync(`assets/monde2d/cartes/${l}.json`,'utf8'));for(const q of [...(c.sorties||[]),...(H.liens||[]).filter(k=>k.de===l)])if(!seen.has(q.vers)&&fs.existsSync(`assets/monde2d/cartes/${q.vers}.json`)){seen.add(q.vers);file.push(q.vers)}}
const ATTENTE_QUARTIER_NOBLE=['myconides','escalier','cavernes','facade-palais','conseil','salon','chambre-invites','salle-a-manger','trone-fees'];
/* chapitre II : les myconides s'atteignent par l'escalier du quartier noble, pas encore en 2D (le chapitre reste en 3D jusque-là) */
for(const [id,p] of Object.entries(H.parties))if(!p.a_venir&&!ATTENTE_QUARTIER_NOBLE.includes(p.lieu))assert(seen.has(p.lieu),'lieu inaccessible depuis Dassom : '+p.lieu);
assert(m.includes('opt.histoire')&&h.includes('humeurs')&&m.includes('etapes'),'moteur branché sur histoire.js');
console.log('v600 ok');
// humeurs choisies : chaque clé vise une vraie réplique, chaque pose existe
{const hu=JSON.parse(fs.readFileSync('assets/monde2d/humeurs.json','utf8'));
 const DIAL=[['bolduc-cheval',/bolduc.cheval/i],['pennedra',/pennedra/i],['eberien',/b[ée]rien/i],['kala',/kala/i],['jhimm',/jhimm/i],['grimgors',/grimgors/i],['kayla',/kayla/i],['hilam',/hilam/i],['bolduc',/bolduc/i],['balai',/balai/i]];
 for(const [k,v] of Object.entries(hu)){if(k==='_')continue;const m=/^(c1\w+)\.([ivl])(\d+)$/.exec(k);assert(m,'clé : '+k);const p=story.find(q=>q.id===m[1]),l=({i:p.intro,v:p.victory,l:p.lose})[m[2]][+m[3]];assert(l,'réplique absente : '+k);
  const pers=(DIAL.find(d=>d[1].test(l.s))||[])[0];assert(pers,'personnage sans portrait : '+k+' '+l.s);
  const liste=JSON.parse(fs.readFileSync(`assets/monde2d/emotions/${pers==='eberien'?'':pers+'-'}liste.json`,'utf8'));assert(liste.includes(v),`pose ${v} absente pour ${pers} (${k})`)}}
console.log('v600 humeurs ok');
