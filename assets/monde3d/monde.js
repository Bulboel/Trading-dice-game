import * as T from 'three';
import {GLTFLoader} from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {initDassom,entreeCompose,primesCompose,nobleCompose,placeCompose,marcheCompose,escalierCompose,brumesCompose,labyCompose,balanceCompose} from './dassom.js';
import {MeshoptDecoder} from '../vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
import {clone} from '../vendor/three/examples/jsm/utils/SkeletonUtils.js';
import {build,ground,zone,toX,toZ,toU,toV,WATER,clamp,smooth,roadDist,ROAD_LINES} from './terrain.js';
import {makeBumper} from './bumper.js';
import {lieux,FICHIERS as LIEUX_F,LIEUX_DISQUES} from './lieux.js';

const BASE_URL=new URL('./',import.meta.url),V=new URL(import.meta.url).search,URLX=f=>new URL(f,BASE_URL).href+V;
const tr=x=>{try{return window.HackeniaI18n?.t?.(x)??x}catch{return x}};
const ROOT=document.createElement('div');ROOT.id='m3';ROOT.hidden=true;{const l=document.createElement('link');l.rel='stylesheet';l.href=URLX('monde.css');document.head.append(l)}
ROOT.innerHTML=`<canvas id="m3c" aria-label="Le monde de Hackénia en 3D"></canvas>
<div id="hud" hidden>
 <div id="quest"><svg id="arrow" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 3 28 29 17 23 6 29Z" fill="#e0559a" stroke="#2b1c10" stroke-width="2.5" stroke-linejoin="round"/></svg><div><b class="t" id="qt"></b><span id="qd"></span></div></div>
 <button id="quit" type="button">✕ Quitter</button>
 <div id="loot" hidden></div>
 <div id="cave"></div>
 <div id="fade"></div>
 <button id="mini" type="button" aria-label="Ouvrir la carte"><i id="mdot"></i></button>
 <button id="lead" type="button" aria-label="Changer de personnage"></button>
 <button id="chap" type="button" aria-label="Changer de chapitre"></button>
 <div id="pop" hidden></div>
 <div id="place" class="t" role="status"></div>
 <div id="stick"><i></i></div>
 <button id="act" type="button" hidden></button>
</div>
<div id="talk" hidden><div id="tools"><button id="skip" type="button">Passer la scène</button><span id="count"></span></div><button id="box" type="button"><b class="t" id="who"></b><p id="line"></p></button></div>
<div id="bigmap" class="full" hidden><div id="sheet"><div id="pan"><div id="img"><img src="CARTE" alt="Carte du royaume"><i id="me"></i></div></div><p>Touche une étape terminée pour y retourner.</p><button class="go" id="closemap" type="button">Fermer la carte</button></div></div>
<div id="start" class="full"><div class="card"><h1 class="t">Hackénia</h1><p><b>Chapitres I et II, à pied.</b> Pars de Dassom avec la troupe et explore le royaume. Chaque partie de l’histoire t’attend à sa vraie place.</p><p>Joystick en bas à droite pour marcher, glisse ailleurs sur l’écran pour tourner la vue. Au clavier : flèches ou ZQSD, et Entrée pour agir.</p><button class="go" id="go" type="button" disabled>Chargement du monde…</button></div></div>`.replace('CARTE',URLX('carte.webp'));document.body.append(ROOT);
{const w=document.createTreeWalker(ROOT,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();){const t=n.nodeValue.trim();if(t)n.nodeValue=n.nodeValue.replace(t,tr(t))}ROOT.querySelectorAll('[aria-label],[alt]').forEach(e=>{for(const k of ['aria-label','alt'])if(e.hasAttribute(k))e.setAttribute(k,tr(e.getAttribute(k)))})}
const $=s=>ROOT.querySelector(s),R=Math.random,TAU=Math.PI*2;
// ---------- Contenu : à modifier pour les autres chapitres ----------
const TEAM=[['bolduc','Bolduc',1.2],['grimgors','Grimgors',1.6],['jhimm','Jhimm',1.9],['kala','Kala',1.85],['eberien','Ébérien',1.85]];
const dm=(x,z)=>[Math.round(725+x/.124),Math.round(870+z/.166)]; // (x, z) en mètres depuis la fontaine de Dassom → pixels de la carte peinte
const SPOTS={ // place de chaque partie sur la carte peinte, et personnages qui y attendent
  c1p1:{at:[722,770],who:[['kayla','Kayla',1.8,-2,-1],['hilam','Hilam',1.85,2,-1]]}, c1p2:{at:[690,640]},
  c1p3:{at:[795,470]}, c1p4:{at:[1354,408],in:'mine',px:[190,1120]}, c1p5:{at:[1354,408],in:'mine',px:[870,395],who:[['araignee','L’araignée géante',2.6,0,3.6]]},
  c1p6:{at:[634,546],who:[['loup','Loup',1.2,-2.5,-2],['loup','Loup',1.2,2.5,-2],['loup','Loup',1.2,0,-3.5]]},
  c1p6bis:{at:[596,506],who:[['ven','Ven',1.85,0,-2.5]]}, c1p6bonus:{at:[752,446],who:[['jordan','Jordan',1.3,0,-2]]},
  c1p7:{at:[612,399],in:'cave',px:[380,770],who:[['fantome','Soldats fantomatiques',1.9,-2.2,-3],['fantome','Soldats fantomatiques',1.9,1.8,-3]]},
  c1p8:{at:[612,399],in:'cave',px:[1430,790],who:[['caleizis','Caleïzis',2.1,0,3.4]]}, c1p8bis:{at:[612,399],in:'cave',px:[1455,150],who:[['balai','Messire Balai',1.5,1.8,-1.5]]},
  c1p9:{at:[985,218],who:[['gardienne','Gardienne du lac',2.1,-2,-2],['gardienne','Gardienne du lac',2.1,2,-2]]}, c1p10:{at:[905,226]},
  // Chapitre II — premier jet : les lieux de Dassom sont placés autour des bâtiments de la ville, les autres sur la carte.
  c2p1:{at:dm(3.4,-1.8),in:'dpalais',px:[-0.3,28.2],who:[['kayla','Kayla',1.8,-1.6,-1.2],['hilam','Hilam',1.85,1.6,-1.2]]}, c2p2:{at:dm(4.9,.9),in:'dpalais',px:[2.7,31.2]},
  c2p3:{at:dm(-4.6,3.3),in:'dpalais',px:[-3.3,31.2],who:[['balai','Messire Balai',1.5,1.8,-1.2]]}, c2p4:{at:dm(0,3.4),in:'dnoble',px:[0,6.5],who:[['jordan','Jordan',1.3,-2,-1.6],['ven','Ven',1.85,2,-1.6]]},
  c2p4bis:{at:dm(4.8,3.1),in:'dnoble',px:[7,7]}, c2p5:{at:[590,872],in:'dprimes',px:[-2.7,-16.5]}, c2p6:{at:[862,915]}, c2p7:{at:[612,424]},
  c2p8:{at:dm(-3,6.2),in:'dprimes',px:[-2.7,-16.5],who:[['jordan','Jordan',1.3,2,-1.5]]}, c2p9:{at:dm(-1.6,-8),in:'dpalais',px:[0.2,25.7]}, c2p10:{at:dm(5.4,-8),in:'dpalais',px:[-4.3,30.2]}, c2p11:{at:[590,832],in:'dbrumes',px:[0,-18.6]},
  // Chapitre III — premier jet : parties qui se jouent déjà dans des lieux de Dassom (les autres attendent leurs modèles : bureau, labyrinthe des miroirs, Colisée, toit du palais)
  c3p1:{at:[590,872],in:'dprimes',px:[2.6,-16.5]}, c3p4:{at:[862,915],in:'dmarchand',px:[0,12]}, c3p5:{at:[612,424],in:'dreve',px:[0,6]}, c3p6:{at:[612,424],in:'dlaby',px:[12,-12]}, c3p7:{at:[612,424],in:'dbalance',px:[0,-6]}, c3p9:{at:[612,424],in:'dpalais',px:[0,34]}
};
const SPEED=8.5,NEAR=4.2;
// ---------- Qualité : quatre paliers, le jeu descend tout seul si l’appareil peine ----------
const QKEY='hackenia-monde3d-q',QS=[{r:1.75,sh:1536,tree:125,grass:1,birds:24,bf:30,pollen:140,fog:165},{r:1.35,sh:1024,tree:95,grass:.55,birds:12,bf:14,pollen:70,fog:150},{r:1,sh:0,tree:70,grass:.25,birds:6,bf:0,pollen:0,fog:115},{r:.8,sh:0,tree:48,grass:0,birds:0,bf:0,pollen:0,fog:85}];
let Q=(()=>{let g=0;try{const ua=navigator.userAgent||'',mobile=/Android|iPhone|iPad|Mobile/i.test(ua),mem=navigator.deviceMemory||4,cpu=navigator.hardwareConcurrency||4;g=mobile?2:0;if(mem<=3||cpu<=4)g=Math.max(g,2);if(mem<=2||cpu<=2)g=3}catch{}let sv=0;try{sv=Math.min(3,Math.max(0,+localStorage.getItem(QKEY)||0))}catch{}return Math.max(g,sv)})(),TREE_D=QS[Q].tree,grassIm=null,grassN=0;

// ---------- Rendu ----------
const ren=new T.WebGLRenderer({canvas:$('#m3c'),antialias:true,powerPreference:'high-performance'});
let ratio=Math.min(devicePixelRatio,1.75);ren.setPixelRatio(ratio);ren.shadowMap.enabled=true;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=.94;
const scene=new T.Scene(),HAZE=0xcfe2ea;scene.fog=new T.Fog(HAZE,55,165);
const lookAt=new T.Vector3();
const cam=new T.PerspectiveCamera(55,1,.2,400);
const hemi=new T.HemisphereLight(0xe4f1ff,0x7d6a3c,1.7);scene.add(hemi);
const sun=new T.DirectionalLight(0xffe3b0,3.1);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:5,far:110});sun.shadow.bias=-.0008;sun.shadow.normalBias=.08;scene.add(sun,sun.target);
const sky=new T.Mesh(new T.SphereGeometry(300,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{k:{value:0}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float k;varying vec3 p;void main(){vec3 h=mix(vec3(.62,.75,.82),vec3(.98,.86,.62),k),z=mix(vec3(.16,.42,.74),vec3(.1,.5,.98),k),s=normalize(vec3(.5,.55,.35));vec3 c=mix(h,z,smoothstep(mix(0.,-.12,k),mix(.55,.07,k),p.y));c+=vec3(1.,.75,.4)*pow(max(dot(normalize(p),s),0.),24.)*.35;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));scene.add(sky);
function size(){if(ROOT.hidden)return;ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?64:50;cam.updateProjectionMatrix()}addEventListener('resize',size);size();

// ---------- Modèles ----------
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),lib={};let done=0,total=1;
const SHARED={village:'../models-web/decor-village.glb',divers:'../models-web/decor-divers.glb',sousbois:'../models-web/decor-sous-bois.glb',torche:'../models-web/decor-torche-murale.glb','champignon-lumineux':'../models-web/decor-champignon-lumineux.glb','champignon-geant':'../models-web/decor-champignon-geant.glb','champignon-corail':'../models-web/decor-champignon-corail.glb'}; // modèles déjà dans le jeu : pas de copie
let slots=0;const waiting=[];let lastProg=Date.now();
const grab=()=>slots<6?(slots++,Promise.resolve()):new Promise(r=>waiting.push(r)),drop=()=>{slots--;const r=waiting.shift();if(r){slots++;r()}}; // 6 modèles à la fois : évite de saturer la mémoire et le réseau d'un téléphone
const load=n=>lib[n]??=grab().then(()=>loader.loadAsync(URLX(SHARED[n]||'m/'+n+'.glb'))).then(g=>{lib[n]=g;drop();lastProg=Date.now();const b=$('#go');b.style.setProperty('--p',++done/total*100+'%');if(b.disabled&&total>1){$('#slow')?.remove();delete b.dataset.slow}if(b.disabled&&total>1)b.textContent=tr('Chargement du monde…')+' '+Math.round(done/total*100)+' %';return g},e=>{drop();delete lib[n];console.error('modèle',n,e);throw e});
setInterval(()=>{const b=$('#go');if(b&&b.disabled&&total>1&&Date.now()-lastProg>40000&&!b.dataset.slow){b.dataset.slow=1;$('#start p:last-of-type')?.insertAdjacentHTML('afterend','<p id="slow"><b>'+tr('Le chargement est lent : patiente un peu, ou recharge la page.')+'</b></p>')}},5000);
function fit(obj,h,shadow=true){
  obj.updateMatrixWorld(true);const b=new T.Box3().setFromObject(obj),s=h/(b.max.y-b.min.y),c=b.getCenter(new T.Vector3()),w=new T.Group(),g=new T.Group();
  obj.position.x-=c.x;obj.position.y-=b.min.y;obj.position.z-=c.z;w.scale.setScalar(s);w.add(obj);g.add(w);
  g.traverse(o=>{if(o.isMesh){o.castShadow=shadow;o.receiveShadow=true;if(o.isSkinnedMesh)o.frustumCulled=false}});return g;
}
const node=(file,name)=>{const s=lib[file].scene;if(!name)return s.clone();const o=s.getObjectByName(name).clone();o.position.set(0,0,0);return o};
// Porte de Berdésa : le modèle a ses battants fermés ; on retire les triangles du passage pour la laisser libre
function openGate(scene,half=.19,top=.62){scene.traverse(m=>{if(!m.isMesh||m.userData.open)return;m.userData.open=1;const g=m.geometry;g.computeBoundingBox();const b=g.boundingBox,W=b.max.x-b.min.x,H=b.max.y-b.min.y,P=g.attributes.position,I=g.index.array,o=[];
  for(let i=0;i<I.length;i+=3){let cx=0,cy=0;for(let k=0;k<3;k++){cx+=P.getX(I[i+k]);cy+=P.getY(I[i+k])}cx/=3;cy/=3;if(Math.abs((cx-b.min.x)/W-.5)<half&&(cy-b.min.y)/H<top)continue;o.push(I[i],I[i+1],I[i+2])}
  g.setIndex(o)})}
const solids=[],ARCHES=[]; // ARCHES : arches des falaises (x, z, demi-largeur en x, demi-largeur en z) : la caméra ne passe jamais derrière
const cityGroup=new T.Group();scene.add(cityGroup);let putTo=scene,putCity=false,cityOn=false;
// ouverture d'une porte : un fond noir plat se lisait comme un trou ; un dégradé profond avec une lueur lointaine donne de la profondeur
const doorGlowC=new Map;function doorGlow(c){const k=c.join();if(doorGlowC.has(k))return doorGlowC.get(k);const cv=document.createElement('canvas');cv.width=64;cv.height=128;const g=cv.getContext('2d');g.fillStyle='#03040a';g.fillRect(0,0,64,128);
  const r=g.createRadialGradient(32,92,2,32,92,54);r.addColorStop(0,`rgba(${c},.55)`);r.addColorStop(.5,`rgba(${c},.16)`);r.addColorStop(1,`rgba(${c},0)`);g.fillStyle=r;g.fillRect(0,0,64,128);
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;doorGlowC.set(k,t);return t}
function door(u,v,h,ox,oz,file='village'){ // arche posée dans la falaise, avec une ouverture sombre
  const rot=Math.atan2(ox,oz),X=toX(u)+ox*.5,Z=toZ(v)+oz*.5;
  const a=put(file,h,u,v,{name:file==='village'?'arche':undefined,rot,sink:.3,x:ox*.5,z:oz*.5});ARCHES.push(Math.abs(ox)>Math.abs(oz)?[X,Z,2.6,h*.7]:[X,Z,h*.7,2.6]);
  const w=h*.52,r=w/2,sh=new T.Shape();sh.moveTo(-r,0);sh.lineTo(r,0);sh.lineTo(r,h*.42);sh.absarc(0,h*.42,r,0,Math.PI,false);sh.lineTo(-r,0);
  const m=new T.Mesh(new T.ShapeGeometry(sh,16),new T.MeshBasicMaterial({map:doorGlow(file==='village'?[60,120,230]:[150,220,255]),fog:false}));
  const g=m.geometry,pp=g.attributes.position,uv=new Float32Array(pp.count*2);for(let i=0;i<pp.count;i++){uv[i*2]=pp.getX(i)/w+.5;uv[i*2+1]=pp.getY(i)/(h*.42+r)}g.setAttribute('uv',new T.BufferAttribute(uv,2));
  m.position.set(toX(u)-ox*.15,ground(toX(u),toZ(v))-.1,toZ(v)-oz*.15);m.rotation.y=rot;putTo.add(m);return a}
// niveaux de détail du décor du monde : le modèle refait (100 000 triangles et plus) près du héros, la version légère au-delà
const WLOD=[];function wlod(h){const k=[1.2,1,.75,.55][Q];for(const q of WLOD){const d=Math.hypot(q.x-h.x,q.z-h.z),R=q.R*k,on=q.on?d<R+2:d<R-2;if(on!==q.on){q.on=on;q.hi.visible=on;q.lo.visible=!on}}}
function putLod(file,lodFile,R,h,u,v,opt={}){const hi=put(file,h,u,v,opt),lo=put(lodFile,h,u,v,{...opt,r:0});lo.visible=false;WLOD.push({hi,lo,x:hi.position.x,z:hi.position.z,R,on:true});return hi}
function put(file,h,u,v,{rot=0,r=0,name,sink=.1,x=0,z=0}={}){const o=fit(node(file,name),h),X=toX(u)+x,Z=toZ(v)+z;o.position.set(X,ground(X,Z)-sink,Z);o.rotation.y=rot;putTo.add(o);if(r){const q=[X,Z,r];q.city=putCity;solids.push(q)}o.updateMatrixWorld(true);o.traverse(q=>q.matrixAutoUpdate=false);return o}

class Actor{
  constructor(id,name,h,walk){const s=lib[id];this.name=name;this.h=h;this.g=fit(clone(s.scene),h);this.mix=new T.AnimationMixer(this.g);this.a={idle:s.animations[0]&&this.mix.clipAction(s.animations[0])};if(walk)this.a.walk=this.mix.clipAction(lib[id+'-walk'].animations[0]);this.x=this.z=0;this.dir=0;this.play('idle');scene.add(this.g)}
  play(k){if(this.cur===k||!this.a[k])return;const o=this.a[this.cur];this.cur=k;this.a[k].reset().play();if(o)o.crossFadeTo(this.a[k],.2,false)}
  face(x,z,dt){let d=Math.atan2(x-this.x,z-this.z)-this.dir;d=Math.atan2(Math.sin(d),Math.cos(d));this.dir+=d*Math.min(1,dt*9)}
  sync(dt){this.g.position.set(this.x,IN?(IN.gy?IN.gy(this.x,this.z):IN.y):Math.max(ground(this.x,this.z),WATER-.5,bridgeY(this.x,this.z)),this.z);this.g.rotation.y=this.dir;this.mix.update(dt)}
}

// ---------- Forêt : arbres détaillés tout près, légers au loin ----------
// Arbres du set de Jo (set-arbres.glb, voir README, lot 15 ; le niveau proche est set-arbres-couleurs.glb : couleurs de sommets, sans les rayures de texture de la version décimée) : [nœud, poids, hauteur moyenne (m), décalage du tronc dx puis dz (en hauteurs), rayon du tronc (en hauteurs)]
const TK=[['chene',.27,6.9,.02,.05,.12],['feuillu',.21,6.2,.02,.09,.12],['sapin',.19,7.8,-.02,-.06,.12],['bouleau',.11,6.3,-.05,.11,.10],['erable-orange',.09,5.9,-.05,.10,.12],['cerisier',.07,4.8,0,.06,.10],['petit-arbre',.06,3.5,.03,.09,.12]];
const KINDS=TK.map(t=>t[0]),BK=['buisson','buisson-fleuri','buisson-rochers'];let trees=[],lod=[],lodT=0,lodB=[],BUSH=[];
// trois niveaux : le modèle refait (32 000 triangles) seulement tout près et pour les plus proches, puis la version lointaine du set (2 800), puis une version légère (1 200)
const T_RH=[17,13,10,7],T_NH=[10,6,5,3],T_RM=[40,34,28,22],T_NM=[24,14,10,6],T_RF=[65,55,45,38],T_NF=[40,24,16,10]; // rayon et nombre au plus par niveau (proche 32 000 triangles, moyen 7 000, lointain 3 600, très loin 1 200), par palier de qualité
// ---------- Zones : chaque chapitre a son territoire ----------
let worldCh=1,autoCh=true,ALLT=[];
const DISCS=[[722,785,16],[792,440,12],[1230,450,24],[1354,415,10],[612,410,10],[778,230,12]],ZW=6; // clairières (u, v en pixels de la carte, rayon en mètres) et largeur du chemin
const ROADS2=[], // chapitre II : plus de chemin vers des clairières (les brumes et les myconides sont des lieux de Dassom)
  DISCS2=[...LIEUX_DISQUES,[612,424,9],[725,870,16]] // + la plate-forme devant l’entrée sud de la caverne (terrain plat de ENT), qu’on ne rejoint que par son passage;
const R2=ROADS2.map(L=>L.map(([u,v])=>[toX(u),toZ(v)])),road2Dist=(x,z)=>{let m=1e9;for(const L of R2)for(let i=0;i<L.length-1;i++){const [a,b]=L[i],[e,f]=[L[i+1][0]-a,L[i+1][1]-b],t=clamp(((x-a)*e+(z-b)*f)/(e*e+f*f||1),0,1);m=Math.min(m,Math.hypot(x-a-e*t,z-b-f*t))}return m};
const inBasin=(u,v)=>Math.hypot((u-835)/300,(v-140)/(v>140?130:100))<1;
function zoneTest(x,z,m){const u=toU(x),v=toV(z);if(inBasin(u,v))return true;if(roadDist(x,z)<ZW+m)return true;for(const d of DISCS)if(Math.hypot(x-toX(d[0]),z-toZ(d[1]))<d[2]+m)return true;if(worldCh>=2){if(road2Dist(x,z)<ZW+m)return true;for(const d of DISCS2)if(Math.hypot(x-toX(d[0]),z-toZ(d[1]))<d[2]+m)return true}return false}
const inZone=(x,z)=>!!IN||zoneTest(x,z,0); // dans tous les états de partie : on ne marche que sur les chemins et dans les clairières
const inCity2=t=>Math.hypot(t.x-toX(725),t.z-toZ(870))<18;
function setTrees(){trees=ALLT.filter(t=>{if(Math.hypot(t.x-toX(1274),t.z-toZ(510))<=10)return false;
  if(worldCh<2)return !t.b2&&(t.b||zoneTest(t.x,t.z,16));
  if(LIEUX_DISQUES.some(d=>Math.hypot(t.x-toX(d[0]),t.z-toZ(d[1]))<d[2])||inCity2(t))return false;
  if(t.b&&(road2Dist(t.x,t.z)<ZW+1||DISCS2.some(d=>Math.hypot(t.x-toX(d[0]),t.z-toZ(d[1]))<d[2]+1)))return false; // la haie du chapitre I s’ouvre sur les nouveaux chemins
  if(!t.b&&!t.b2&&(road2Dist(t.x,t.z)<ZW+1.5||DISCS2.some(d=>Math.hypot(t.x-toX(d[0]),t.z-toZ(d[1]))<d[2]+.5)))return false; // pas d’arbre au milieu d’un chemin
  return t.b||t.b2||zoneTest(t.x,t.z,16)})}
function borderTrees(){ // une haie d’arbres le long des chemins du chapitre I : on voit où l’on peut aller
  const out=[];let s=31;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  for(const L of ROAD_LINES)for(let i=0;i<L.length-1;i++){const a=[toX(L[i][0]),toZ(L[i][1])],b=[toX(L[i+1][0]),toZ(L[i+1][1])],len=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/len,nz=(b[0]-a[0])/len;
    for(let t=0;t<len;t+=3.1){for(const sd of [-1,1])for(const row of [0,1]){if(row&&rnd()<.45)continue;const o=ZW+1.1+rnd()*1+row*2.8,x=a[0]+(b[0]-a[0])*t/len+nx*o*sd+(rnd()-.5)*.8,z=a[1]+(b[1]-a[1])*t/len+nz*o*sd+(rnd()-.5)*.8,u=toU(x),v=toV(z);
      if(inBasin(u,v)||roadDist(x,z)<ZW-.4||DISCS.some(d=>Math.hypot(x-toX(d[0]),z-toZ(d[1]))<d[2]+1.5)||ground(x,z)<.4)continue;out.push([u,v])}}}
  for(const d of DISCS){const R=d[2]+1,n=Math.ceil(TAU*R/3.2); // une couronne d’arbres autour de chaque clairière, interrompue là où un chemin arrive
    for(let i=0;i<n;i++){const a=i/n*TAU+(rnd()-.5)*.1,x=toX(d[0])+Math.cos(a)*R,z=toZ(d[1])+Math.sin(a)*R,u=toU(x),v=toV(z);
      if(inBasin(u,v)||roadDist(x,z)<ZW+.6||DISCS.some(e=>e!==d&&Math.hypot(x-toX(e[0]),z-toZ(e[1]))<e[2]+1)||ground(x,z)<.4)continue;out.push([u,v])}}
  return out}
function borderTrees2(){ // chapitre II : même haie le long des chemins vers les lieux, et couronne autour de leurs clairières
  const out=[];let s=77;const rnd=()=>(s=s*16807%2147483647)/2147483647,near=(x,z)=>roadDist(x,z)<ZW-.4||road2Dist(x,z)<ZW-.4||DISCS.concat(DISCS2).some(d=>Math.hypot(x-toX(d[0]),z-toZ(d[1]))<d[2]+1.5);
  for(const L of R2)for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/len,nz=(b[0]-a[0])/len;
    for(let t=0;t<len;t+=3.1)for(const sd of [-1,1])for(const row of [0,1]){if(row&&rnd()<.45)continue;const o=ZW+1.1+rnd()*1+row*2.8,x=a[0]+(b[0]-a[0])*t/len+nx*o*sd+(rnd()-.5)*.8,z=a[1]+(b[1]-a[1])*t/len+nz*o*sd+(rnd()-.5)*.8;
      if(inBasin(toU(x),toV(z))||near(x,z)||ground(x,z)<.4)continue;out.push([toU(x),toV(z)])}}
  for(const d of DISCS2){const R=d[2]+1,n=Math.ceil(TAU*R/3.2);
    for(let i=0;i<n;i++){const a=i/n*TAU+(rnd()-.5)*.1,x=toX(d[0])+Math.cos(a)*R,z=toZ(d[1])+Math.sin(a)*R;
      if(inBasin(toU(x),toV(z))||roadDist(x,z)<ZW+.6||road2Dist(x,z)<ZW+.6||DISCS.concat(DISCS2).some(e=>e!==d&&Math.hypot(x-toX(e[0]),z-toZ(e[1]))<e[2]+1)||ground(x,z)<.4)continue;out.push([toU(x),toV(z)])}}
  return out}
function forest(list){
  let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647,nb=list.length,keep=()=>(s=s*16807%2147483647)/2147483647;
  const B1=borderTrees(),B2=borderTrees2(),W=TK.reduce((a,t)=>a+t[1],0);
  ALLT=list.concat(B1,B2).map(([u,v],i)=>{const q=rnd()*W,h0=rnd(),yw=rnd()*TAU,b=i>=nb&&i<nb+B1.length,b2=i>=nb+B1.length;let k=0,a=TK[0][1];while(q>a&&k<TK.length-1)a+=TK[++k][1];
    const K=TK[k],h=K[2]*(.82+h0*.4),x=toX(u),z=toZ(v),c=Math.cos(yw),sn=Math.sin(yw),ox=K[3]*h,oz=K[4]*h,thin=i<nb&&keep()>.55; // la forêt libre est éclaircie : moins d'arbres, mais beaux ; les haies des chemins restent entières
    return{x,z,k,h,gy:ground(x,z),cx:x+ox*c+oz*sn,cz:z-ox*sn+oz*c,r:K[5]*h+.3,thin,b,b2,m:new T.Matrix4().compose(new T.Vector3(x,ground(x,z)-.1,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yw),new T.Vector3(h,h,h))}}).filter(t=>!t.thin&&ground(t.x,t.z)>.4);
  setTrees();
  // buissons du set aux bords des chemins : posés juste hors de la zone de marche, devant les troncs de la haie (décor sans obstacle)
  BUSH=[];{let bs=99;const br=()=>(bs=bs*16807%2147483647)/2147483647,e=.6;
    for(const t of ALLT){if(!(t.b||t.b2)||br()<.45)continue;const rd=(x,z)=>Math.min(roadDist(x,z),t.b2?road2Dist(x,z):1e9),d0=rd(t.x,t.z);if(d0<ZW+1.2||d0>ZW+3.2)continue;
      const gx=rd(t.x+e,t.z)-rd(t.x-e,t.z),gz=rd(t.x,t.z+e)-rd(t.x,t.z-e),gl=Math.hypot(gx,gz)||1,m=d0-(ZW+.55),x=t.x-gx/gl*m+(br()-.5)*1.2,z=t.z-gz/gl*m+(br()-.5)*1.2;
      if(ground(x,z)<.4||rd(x,z)<ZW+.25)continue;const k=Math.floor(br()*BK.length),h=(1.5+br()*.6),yw=br()*TAU;
      BUSH.push({x,z,k,h,c2:t.b2,m:new T.Matrix4().compose(new T.Vector3(x,ground(x,z)-.05,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yw),new T.Vector3(h,h,h))})}}
  const bake=(f,n)=>{const o=node(f,n);let mesh;o.updateMatrixWorld(true);o.traverse(q=>{if(q.isMesh)mesh=q});const g=mesh.geometry.clone(),src=mesh.geometry.attributes.position,p=new Float32Array(src.count*3),v=new T.Vector3();for(let j=0;j<src.count;j++)v.fromBufferAttribute(src,j).applyMatrix4(mesh.matrixWorld).toArray(p,j*3);g.setAttribute('position',new T.BufferAttribute(p,3));g.computeBoundingBox();const b=g.boundingBox,h=b.max.y-b.min.y;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.scale(1/h,1/h,1/h);const mat=mesh.material.clone();mat.color.multiplyScalar(1.2);return {g,mat}};
  lod=[['set-arbres-couleurs',20],['set-arbres-mid',60],['set-arbres-far',140],['set-arbres-doux',ALLT.length]].map(([f,cap],i)=>KINDS.map(n=>{const {g,mat}=bake(f,n);
    const im=new T.InstancedMesh(g,mat,cap);im.count=0;im.castShadow=false;im.receiveShadow=i===0;im.frustumCulled=false;scene.add(im);return im}));
  lodB=[['set-arbres-couleurs',8],['set-arbres-mid',90],['set-arbres-loin',BUSH.length+1]].map(([f,cap])=>BK.map(n=>{const {g,mat}=bake(f,n),im=new T.InstancedMesh(g,mat,cap);im.count=0;im.frustumCulled=false;scene.add(im);return im}));
  // les arbres détaillés ne projettent pas eux-mêmes d'ombre (trop lourds) : leur version lointaine invisible la projette à leur place
  const inv=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});
  for(const [f,cap] of [['set-arbres-far',16],['set-arbres-doux',70]])lod.push(KINDS.map(n=>{const {g}=bake(f,n),im=new T.InstancedMesh(g,inv,cap);im.count=0;im.castShadow=true;im.frustumCulled=false;scene.add(im);return im})); // 4 : ombre des plus proches (3 600 triangles), 5 : ombre des autres (arbres moyens, ou hors champ mais proches)
}
let lastN=[];const dirV=new T.Vector3(),fm=new T.Matrix4(),fv=new T.Vector3(),FR=new T.Frustum(),PM=new T.Matrix4(),SPH=new T.Sphere();
function updateForest(){
  cam.getWorldDirection(dirV);cam.updateMatrixWorld();FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const n=[0,1,2,3,4,5].map(()=>KINDS.map(()=>0)),near=[],side=[],hx=lookAt.x-cam.position.x,hz=lookAt.z-cam.position.z,hh=hx*hx+hz*hz||1;
  for(const t of trees){const a=t.x-cam.position.x,b=t.z-cam.position.z,d=Math.hypot(a,b);if(d>TREE_D)continue;
    // hors du champ de la caméra (avec une marge, la liste ne se met à jour que dix fois par seconde) : aucun budget de détail n'est dépensé là ; seuls les arbres proches gardent leur ombre
    if(d>3&&!FR.intersectsSphere(SPH.set(fv.set(t.x,t.gy+t.h*.5,t.z),t.h*.7+d*.3))){if(d<20&&QS[Q].sh){t.d=d;side.push(t)}continue}
    // un arbre trop près de la caméra ou de la ligne caméra-héros rapetisse jusqu'à disparaître (le feuillage ne couvre jamais l'écran ni l'étape)
    let f=1;if(d<24){const q=clamp((a*hx+b*hz)/hh,0,.93),dl=Math.hypot(a-hx*q,b-hz*q),cr=.42*t.h,cl=Math.min(d-cr-.6,dl-cr*.8-.4);f=clamp(cl/2.6,0,1)}
    if(f<.1)continue;t.d=d;t.f=f;near.push(t)}
  near.sort((a,b)=>a.d-b.d);
  function put(i,t){const k=t.k;lod[i][k].setMatrixAt(n[i][k]++,t.f<1?fm.copy(t.m).scale(fv.setScalar(t.f)):t.m)}
  // les plus proches en détail, puis moyen, lointain, très lointain : un budget de triangles par niveau et par palier de qualité, dépensé seulement dans le champ de la caméra
  let nh=0,nm=0,nf=0;
  for(const t of near){const d=t.d,k=t.k;
    if(d<T_RH[Q]&&nh<T_NH[Q]&&n[0][k]<20){put(0,t);put(4,t);nh++}
    else if(d<T_RM[Q]&&nm<T_NM[Q]&&n[1][k]<60){put(1,t);if(QS[Q].sh&&n[5][k]<10)put(5,t);nm++}
    else if(d<T_RF[Q]&&nf<T_NF[Q]&&n[2][k]<140){put(2,t);nf++}
    else put(3,t)}
  for(const t of side)if(n[5][t.k]<10){t.f=1;put(5,t)}
  {const nb=[0,1,2].map(()=>BK.map(()=>0)),near=[];
   for(const t of BUSH){if(t.c2&&worldCh<2)continue;const a=t.x-cam.position.x,b=t.z-cam.position.z,d=Math.hypot(a,b);if(d<3||d>[48,40,30,22][Q]||(d>12&&(a*dirV.x+b*dirV.z)/d<.2))continue;t.d=d;if(d<8)near.push(t);else lodB[d<26?1:2][t.k].setMatrixAt(nb[d<26?1:2][t.k]++,t.m)}
   near.sort((a,b)=>a.d-b.d);near.forEach((t,j)=>{if(j<[8,6,4,2][Q]&&nb[0][t.k]<8)lodB[0][t.k].setMatrixAt(nb[0][t.k]++,t.m);else if(nb[1][t.k]<90)lodB[1][t.k].setMatrixAt(nb[1][t.k]++,t.m)});
   lodB.forEach((l,i)=>l.forEach((m,k)=>{m.count=nb[i][k];m.instanceMatrix.needsUpdate=true}))}
  lod.forEach((l,i)=>l.forEach((m,k)=>{m.count=n[i][k];m.instanceMatrix.needsUpdate=true}));lastN=n.map(r=>r.reduce((a,b)=>a+b,0));
}

// ---------- Décor ----------
// ---------- repères du chapitre II : enseigne flottante et anneau de passage (porte de Dassom, passages vers la cité) ----------
function textSprite(t1,t2){const c=document.createElement('canvas');c.width=512;c.height=160;const g=c.getContext('2d');g.textAlign='center';g.shadowColor='#000';g.shadowBlur=14;
  g.font='bold 84px Georgia,serif';g.fillStyle='#ffe6a8';g.fillText(t1,256,86);if(t2){g.font='38px Georgia,serif';g.fillStyle='#fff';g.fillText(t2,256,138)}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,fog:false}));sp.scale.set(24,7.5,1);return sp}
const portals=[];let beamFade=null; // le rayon des passages s'estompe vers le haut (dégradé) et s'efface quand on s'en approche : plus de grand panneau pâle devant la porte
const beamTex=()=>beamFade||(beamFade=(()=>{const c=document.createElement('canvas');c.width=4;c.height=64;const g=c.getContext('2d'),l=g.createLinearGradient(0,0,0,64);l.addColorStop(0,'#000');l.addColorStop(.7,'#777');l.addColorStop(1,'#fff');g.fillStyle=l;g.fillRect(0,0,4,64);return new T.CanvasTexture(c)})());
function portalMarker(X,Z,col,r,label){const g=new T.Group(),Y=ground(X,Z)+.12;
  const ring=new T.Mesh(new T.RingGeometry(r*.72,r,40),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,fog:false}));ring.rotation.x=-Math.PI/2;ring.position.set(X,Y,Z);g.add(ring);
  const beam=new T.Mesh(new T.CylinderGeometry(r*.4,r*.5,9,20,1,true),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.2,alphaMap:beamTex(),side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,fog:false}));beam.position.set(X,Y+4.5,Z);g.add(beam);
  if(label){const sp=textSprite(label);sp.scale.set(11,3.4,1);sp.position.set(X,Y+10.5,Z);g.add(sp)}
  cityGroup.add(g);portals.push({ring,beam,x:X,z:Z});return g}
function decorate(){
  // Dassom n'existe plus dans le bois tendre : seule la porte de la cité reste, au bout du chemin, flanquée de remparts.
  // Franchir la porte (voir TRIGS, 'dassom') mène à toute la cité (dassom.js).
  putTo=cityGroup;putCity=true;
  {const G=[725,757],gate=putLod('entree-dassom','entree-dassom-lod',34,13,...G,{rot:Math.PI,sink:.2}),X=toX(G[0]),Z=toZ(G[1]);
   for(let i=-3;i<=3;i++){const q=[X+i*3.9,Z,2.7];q.city=true;solids.push(q)}
   for(const sd of [-1,1])for(let i=0;i<3;i++){put('rempart',6,...G,{name:'rempart',x:sd*(16.6+i*6.4),z:-.2,rot:Math.PI,r:3.5,sink:.3})}
   const label=textSprite('DASSOM','Entrée de la cité');label.position.set(X,ground(X,Z)+17.5,Z);cityGroup.add(label);
   portalMarker(X,Z-4.2,0xffd27a,3.4)
   for(const q of PASSAGES){const t=TRIGS.find(a=>a.k===q.k),[x,z]=trigXZ(t);portalMarker(x,z,0x9be7ff,2.4,'Retour à Dassom')}}
  putTo=scene;putCity=false;
  put('divers',2.2,727,985,{name:'pont-pierre',sink:.9,rot:Math.PI/2});
  // cabane du vieux fermier
  put('chaumiere-bois',4.2,792,434,{rot:-.2,r:2.2});put('puits',2,832,444,{r:1});for(const x of [-3,-1,1])put('village',.9,740,432,{name:'barriere-bois',x});
  // Berdésa et la mine
  put('chaumiere-bois',4.4,1145,436,{rot:.5,r:2.1});put('chaumiere-mixte',4.2,1190,420,{rot:0,r:2});put('auberge',4.8,1236,412,{rot:0,r:2.2});put('chaumiere-pierre',4,1282,428,{rot:-.7,r:2});put('chaumiere-bois',4,1196,496,{rot:2.8,r:2});put('maison-hacko',4,1262,492,{rot:-2.8,r:1.9});put('moulin',7,1105,415,{rot:.3,r:2.2});put('puits',2.2,1222,452,{r:1});
  {const o=putLod('entree-mine','entree-mine-lod',26,9,1354,408,{rot:0,sink:.35,z:-5.4}),X=toX(1354),Z=toZ(408);for(const [dx,dz,r] of [[-4.2,-1.8,2.3],[4.2,-1.8,2.3],[-3.4,-6,2.6],[3.4,-6,2.6],[0,-9,3.4]])solids.push([X+dx,Z+dz,r])}put('wagonnet',1.3,1338,446,{rot:.6,r:.8});put('village',1.1,1352,440,{name:'tonneau',r:.5});put('village',1.6,1326,412,{name:'brasero',r:.4});
  // grotte des jumeaux : porte, cristaux et braseros dans le défilé
  door(612,399,6.2,0,1);for(const sx of [-1,1]){const o=put('paroi-grotte-jumeaux',7,612,399,{rot:0,sink:.6,x:sx*9.4,z:.2,name:undefined});o.rotation.y=sx*.22;o.updateMatrixWorld(true);const X=toX(612)+sx*9.4,Z=toZ(399)+.2;solids.push([X,Z,3.2],[X+sx*4,Z,3.2])}for(const [u,v] of [[588,404],[640,402]])put('village',1.7,u,v,{name:'brasero',r:.4});
  [[590,372],[684,352],[640,310],[738,300],[694,262]].forEach(([u,v],i)=>put(i%2?'cristaux':'cristal-geant',i%2?2.2:3,u,v,{name:i%2?['cristal-a','cristal-f'][i>>1&1]:undefined,r:1,rot:i}));
  door(778,230,7,1,0,'arche-glace');for(const [dz,i] of [[-6.5,0],[-4.2,1],[4.4,0],[6.8,1]])put(i?'cristaux':'cristal-geant',i?2.4:3.4,778,230,{name:i?['cristal-a','cristal-f'][dz>0?1:0]:undefined,r:.9,rot:dz,x:-1.2,z:dz,sink:.2});
  // campement du lac rose
  // toiles grises ternes : teintées à l'exécution (rouge corail et bleu lagon) pour le camp du lac rose
  {const tint=(o,c)=>{o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.set(c)}});return o};
   tint(put('divers',2.4,910,246,{name:'tente-a',rot:2.6,r:1.3}),0xff8f78);tint(put('divers',2.2,872,250,{name:'tente-b',rot:.6,r:1.3}),0x6fc4ff)}put('village',1.5,890,240,{name:'brasero',r:.4});
  let s=11;const rnd=()=>(s=s*16807%2147483647)/2147483647,bits=[['sousbois','fougere',.8],['sousbois','rochers-a',.9],['sousbois','champignons-rouges',.6],['divers','rocher-buissons',1.3],['sousbois','fougere',1.1],['sousbois','souche-couchee',.8],['divers','menhir',2.4]];
  for(let i=0,n=0;n<95&&i<900;i++){const u=330+rnd()*980,v=400+rnd()*400,x=toX(u),z=toZ(v);if(ground(x,z)>5||solids.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+1)||Object.values(SPOTS).some(p=>Math.hypot(toX(p.at[0])-x,toZ(p.at[1])-z)<5))continue;const b=bits[n%bits.length];put(b[0],b[2]*(.8+rnd()*.5),u,v,{name:b[1],rot:rnd()*TAU,sink:.08});n++}
  // herbes hautes
  const bl=new T.ConeGeometry(.07,.6,3).translate(0,.28,0),N=2600,im=new T.InstancedMesh(bl,new T.MeshStandardMaterial({roughness:1}),N),o=new T.Object3D(),c=new T.Color();let k=0;
  for(let i=0;i<9000&&k<N;i++){const u=350+rnd()*930,v=415+rnd()*380,x=toX(u),z=toZ(v),y=ground(x,z);if(y>5)continue;for(let j=0;j<4&&k<N;j++){const X=x+(rnd()-.5)*1.1,Z=z+(rnd()-.5)*1.1;o.position.set(X,ground(X,Z),Z);o.rotation.set((rnd()-.5)*.7,rnd()*3,(rnd()-.5)*.7);o.scale.setScalar(.6+rnd()*.8);o.updateMatrix();im.setMatrixAt(k,o.matrix);im.setColorAt(k++,c.set(rnd()<.07?[0xffffff,0xffcf3d,0xe98bd0][rnd()*3|0]:[0x5f8a22,0x7da22f,0xa3ae3e][rnd()*3|0]))}}
  im.count=k;grassIm=im;grassN=k;im.receiveShadow=true;scene.add(im);
  decorVivant();
}
const boats=[];
function decorVivant(){
  putTo=scene;putCity=false;
  const an=(f,h,u,v,rot,r=0)=>put(f,h,u,v,{rot,r,sink:.03});
  // Lac rose : la source cartoon sur la rive sud, deux barques sur l’eau, une tirée sur la berge
  put('source-elementaire-b',2.3,945,208,{rot:.4,r:1.2,sink:.12});
  for(const [u,v,rot,h] of [[880,176,.7,3],[760,150,-.4,3]]){const o=fit(node('barque'),h),X=toX(u),Z=toZ(v);o.position.set(X,WATER-.18,Z);o.rotation.y=rot;scene.add(o);boats.push({o,y:WATER-.18,ph:u})}
  put('barque',3,838,211,{rot:2.2,sink:.35,r:1.2});
  // Ponton voûté du lac rose : de la rive sud, vers le large, avec un vrai sol de marche
  {const o=node('pont-traversee-eau');o.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(o),sz=bb.getSize(new T.Vector3()),LEN=6.8,k=LEN/Math.max(sz.x,sz.z),g=new T.Group(),X=toX(738),Z=toZ(192);
   o.position.set(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);g.add(o);g.scale.setScalar(k);g.position.set(X,WATER-.1,Z);g.rotation.y=BRIDGE_ROT;scene.add(g);g.updateMatrixWorld(true);
   BRIDGES.push({x:X,z:Z,rot:BRIDGE_ROT+(sz.x>=sz.z?Math.PI/2:0),hl:LEN/2+.6,hw:1.7,y:WATER+BRIDGE_DECK,arch:BRIDGE_ARCH})}
  // Berdésa : volailles, chat, chevaux, et quelques accessoires
  for(const [u,v,rot] of [[1209,463,.5],[1216,470,2.4],[1236,467,4],[1203,482,1.2]])an('poule',.7,u,v,rot);
  an('chat',.4,1246,428,-.6);
  an('cheval',1.7,1292,468,2.4,.9);an('cheval',1.7,1165,478,-.7,.9);
  for(const [u,v,n,h,rot] of [[1262,438,'tonneau',1,0],[1176,450,'caisse-a',.9,.4],[1182,455,'sac-a',.8,1.2]])put('village',h,u,v,{name:n,rot,r:.45});
  openGate(lib['entree-berdesa'].scene);{put('entree-berdesa',5,1274,505,{rot:0,sink:.1});const X=toX(1274),Z=toZ(505);for(const dx of [-3.1,-4.5,3.1,4.5])solids.push([X+dx,Z,1.15])} // porte du village, passage libre
  putLod('etal-fruits-legumes','etal-fruits-legumes-lod',14,2.4,1205,474,{rot:Math.PI,r:1.5,sink:.05}); // l’étal du marché de Berdésa, au bord de la rue
  // Bois tendre : cerfs à bonne distance du chemin ; cabane du fermier : un cheval derrière la barrière
  an('cerf',2,610,590,1,.9);an('cerf',2,790,610,-2,.9);an('cerf',2,860,575,2.6,.9);
  an('cheval',1.7,748,452,.8,.9);an('poule',.7,812,448,1);an('poule',.7,806,454,3);
}


// ---------- Vie : oiseaux, papillons, pollen et nuages ----------
const lifeObj={birds:null,bf:null,pollen:null,clouds:[]};
function lifeInit(){
  const dark=new T.MeshBasicMaterial({color:0x2b2f3a,side:T.DoubleSide,fog:true});
  const wg=new T.BufferGeometry();wg.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,.28,0,0,-.28,1.1,0,0]),3));wg.computeVertexNormals();
  lifeObj.birds=[0,1].map(()=>{const m=new T.InstancedMesh(wg,dark,24);m.count=0;m.frustumCulled=false;scene.add(m);return m});
  lifeObj.bird=Array.from({length:24},(_,i)=>({a:rnd2()*TAU,r:18+rnd2()*55,y:16+rnd2()*22,sp:(.18+rnd2()*.22)*(i%2?1:-1),ph:rnd2()*6,sz:.8+rnd2()*.5}));
  const bq=new T.BufferGeometry();bq.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,.16,0,0,-.16,.3,0,0]),3));
  lifeObj.bf=new T.InstancedMesh(bq,new T.MeshBasicMaterial({side:T.DoubleSide,fog:true}),30);lifeObj.bf.count=0;lifeObj.bf.frustumCulled=false;scene.add(lifeObj.bf);
  const cols=[0xffd24a,0xff9ccf,0xffffff,0x9fd0ff,0xff8a3d];lifeObj.butter=Array.from({length:30},(_,i)=>{lifeObj.bf.setColorAt(i,new T.Color(cols[i%cols.length]));return{x:0,z:0,ph:rnd2()*6,sp:.5+rnd2()*.7,r:1+rnd2()*1.6,live:false}});lifeObj.bf.instanceColor.needsUpdate=true;
  const N=140,pg=new T.BufferGeometry(),pp=new Float32Array(N*3);for(let i=0;i<N;i++){pp[i*3]=(rnd2()-.5)*36;pp[i*3+1]=rnd2()*9;pp[i*3+2]=(rnd2()-.5)*36}pg.setAttribute('position',new T.BufferAttribute(pp,3));
  const dc=document.createElement('canvas');dc.width=dc.height=32;{const g=dc.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,230,1)');r.addColorStop(1,'rgba(255,255,230,0)');g.fillStyle=r;g.fillRect(0,0,32,32)}
  const dt=new T.CanvasTexture(dc);lifeObj.pollen=new T.Points(pg,new T.PointsMaterial({map:dt,size:.22,transparent:true,opacity:.7,depthWrite:false,fog:false}));lifeObj.pollen.frustumCulled=false;lifeObj.pollen.userData.n=N;scene.add(lifeObj.pollen);
  const cc=document.createElement('canvas');cc.width=cc.height=128;{const g=cc.getContext('2d');for(let i=0;i<9;i++){const x=30+Math.random()*68,y=52+Math.random()*24,r=22+Math.random()*20,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)}}
  const ct=new T.CanvasTexture(cc);for(let i=0;i<8;i++){const sp=new T.Sprite(new T.SpriteMaterial({map:ct,transparent:true,opacity:.5,depthWrite:false,fog:false}));sp.scale.set(120+rnd2()*80,50+rnd2()*25,1);sp.userData={a:rnd2()*TAU,r:170+rnd2()*60,y:75+rnd2()*30,sp:.004+rnd2()*.004};scene.add(sp);lifeObj.clouds.push(sp)}
}
let seed2=99;const rnd2=()=>(seed2=seed2*16807%2147483647)/2147483647;
const lo=new T.Object3D(),oq=new T.Quaternion();
function lifeTick(dt,h){
  for(const b of boats){b.o.position.y=b.y+Math.sin(time*.9+b.ph)*.05;b.o.rotation.z=Math.sin(time*.7+b.ph)*.025;b.o.rotation.x=Math.cos(time*.6+b.ph)*.02}
  if(!lifeObj.birds)return;const q=QS[Q],nb=Math.min(24,q.birds);
  for(const m of lifeObj.birds)m.count=nb;
  for(let i=0;i<nb;i++){const b=lifeObj.bird[i];b.a+=b.sp*dt;const x=h.x+Math.cos(b.a)*b.r,z=h.z+Math.sin(b.a)*b.r,y=Math.max(ground(x,z),0)+b.y+Math.sin(time*.5+b.ph)*1.5,hd=-b.a+(b.sp>0?-Math.PI/2:Math.PI/2),fl=Math.sin(time*7+b.ph)*.7;
    for(let w=0;w<2;w++){lo.position.set(x,y,z);lo.rotation.set(0,hd,(w?fl:-fl));lo.scale.set((w?1:-1)*b.sz,1,b.sz);lo.updateMatrix();lifeObj.birds[w].setMatrixAt(i,lo.matrix)}}
  for(const m of lifeObj.birds)m.instanceMatrix.needsUpdate=true;
  const nf=Math.min(30,q.bf);lifeObj.bf.count=nf;
  for(let i=0;i<nf;i++){const b=lifeObj.butter[i];if(!b.live||Math.hypot(b.x-h.x,b.z-h.z)>26){for(let t=0;t<8;t++){const a=rnd2()*TAU,d=5+rnd2()*18,x=h.x+Math.cos(a)*d,z=h.z+Math.sin(a)*d;if(ground(x,z)>.9&&ground(x,z)<4){b.x=x;b.z=z;b.live=true;break}}}
    const X=b.x+Math.sin(time*b.sp+b.ph)*b.r,Z=b.z+Math.cos(time*b.sp*.8+b.ph)*b.r,Y=ground(X,Z)+.7+Math.sin(time*2+b.ph)*.35,f=Math.abs(Math.sin(time*(9+b.sp*4)+b.ph));
    lo.position.set(X,b.live?Y:-50,Z);lo.rotation.set(0,time*b.sp+b.ph,0);lo.scale.set(.4+f,1,1);lo.updateMatrix();lifeObj.bf.setMatrixAt(i,lo.matrix)}
  lifeObj.bf.instanceMatrix.needsUpdate=true;
  const P=lifeObj.pollen,n=Math.min(P.userData.n,q.pollen);P.visible=n>0;P.geometry.setDrawRange(0,n);if(n){P.position.set(h.x,Math.max(ground(h.x,h.z),0),h.z);const a=P.geometry.attributes.position;for(let i=0;i<n;i++){let x=a.getX(i)+Math.sin(time*.4+i)*.004+dt*.5,y=a.getY(i)+Math.sin(time*.7+i*1.7)*.003+dt*.08,z=a.getZ(i)+Math.cos(time*.3+i)*.004;if(x>18)x-=36;if(z>18)z-=36;if(y>9)y=0;a.setXYZ(i,x,y,z)}a.needsUpdate=true}
  for(const c of lifeObj.clouds){const u=c.userData;u.a+=u.sp*dt;c.position.set(cam.position.x+Math.cos(u.a)*u.r,u.y,cam.position.z+Math.sin(u.a)*u.r);c.visible=Q<3}
}
function applyQ(){const q=QS[Q];ratio=Math.min(devicePixelRatio,q.r);ren.setPixelRatio(ratio);size();
  if(q.sh){sun.castShadow=true;if(sun.shadow.mapSize.x!==q.sh){sun.shadow.mapSize.set(q.sh,q.sh);sun.shadow.map?.dispose();sun.shadow.map=null}}else sun.castShadow=false;
  TREE_D=q.tree;if(!IN)scene.fog.far=q.fog;if(grassIm)grassIm.count=Math.floor(grassN*q.grass)}

// ---------- Trésors cachés : sources de bubulles et boubourses perdues ----------
const TRES={items:[],total:0,found:new Set()};
const tglow=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const bubGeo=new T.SphereGeometry(1,12,9),bubMat=new T.MeshStandardMaterial({color:0xd6f2ff,transparent:true,opacity:.6,roughness:.05,metalness:.1,emissive:0x4aa8ff,emissiveIntensity:.55,depthWrite:false});
const springTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#1c6fc4');r.addColorStop(.6,'#2fb2e8');r.addColorStop(.88,'#8fe6f2');r.addColorStop(1,'#d9fbff');g.fillStyle=r;g.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
const bubIrid=new T.MeshStandardMaterial({color:0xe8f8ff,transparent:true,opacity:.62,roughness:.04,metalness:.15,emissive:0x62c0ff,emissiveIntensity:.7,depthWrite:false}),
  bubPink=new T.MeshStandardMaterial({color:0xffe8f6,transparent:true,opacity:.6,roughness:.04,metalness:.15,emissive:0xff7fd0,emissiveIntensity:.5,depthWrite:false}),
  rockM=new T.MeshStandardMaterial({color:0x8d8676,roughness:1,flatShading:true}),mossM=new T.MeshStandardMaterial({color:0x5f9a3c,roughness:1,flatShading:true});
function makeSource(){
  const g=new T.Group();
  const water=new T.Mesh(new T.CircleGeometry(1.05,32),new T.MeshStandardMaterial({map:springTex,transparent:true,opacity:.95,roughness:.05,emissive:0x1a7fc8,emissiveIntensity:.75}));water.rotation.x=-Math.PI/2;water.position.y=.07;g.add(water);
  const rim=new T.Group();
  for(let i=0;i<11;i++){const a=i/11*TAU+((i*7)%5)*.08,sz=.24+.2*((i*13)%7)/7,m=new T.Mesh(new T.IcosahedronGeometry(sz,0),i%3===2?mossM:rockM);m.position.set(Math.cos(a)*1.1,sz*.35,Math.sin(a)*1.1);m.scale.set(1.2,.7+.25*((i*5)%3),1);m.rotation.set(i,i*2,0);rim.add(m)}
  g.add(rim);
  const rings=[0,1].map(()=>{const m=new T.Mesh(new T.RingGeometry(.88,.97,32),new T.MeshBasicMaterial({color:0xd8f7ff,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.1;g.add(m);return m});
  const glow=new T.Sprite(new T.SpriteMaterial({map:tglow,color:0x7cc8ff,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,fog:false}));glow.scale.setScalar(4.2);glow.position.y=.6;g.add(glow);
  const beam=new T.Mesh(new T.CylinderGeometry(.55,.95,4.2,16,1,true),new T.MeshBasicMaterial({color:0x9fdcff,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false}));beam.position.y=2.1;g.add(beam);
  const bubs=[];
  for(let i=0;i<7;i++){const m=new T.Mesh(bubGeo,i%3?bubIrid:bubPink),sz=.17+.13*((i*13)%7)/7,r=.12+.55*((i*37)%10)/10;m.userData={a:i*2.4,r,sz,y:.32+((i*29)%10)/10*.35,ph:i*1.3};m.scale.setScalar(sz);g.add(m);bubs.push(m)}
  for(let i=0;i<9;i++){const m=new T.Mesh(bubGeo,bubIrid),sz=.05+.05*((i*11)%5)/5;m.userData={a:i*1.9,r:.15+.4*((i*17)%6)/6,sz,y:.1,ph:i*.37,rise:1,sp:.18+.06*(i%4)};m.scale.setScalar(sz);g.add(m);bubs.push(m)}
  return{g,water,rim,rings,glow,beam,bubs,kind:'source',gold:10,rad:1.8}
}
function makePouch(){
  const g=new T.Group(),brown=new T.MeshStandardMaterial({color:0x7a4a22,roughness:.9});
  const body=new T.Mesh(new T.SphereGeometry(.27,14,10),brown);body.scale.set(1,.85,1);body.position.y=.2;g.add(body);
  const neck=new T.Mesh(new T.CylinderGeometry(.1,.17,.15,12),brown);neck.position.y=.43;g.add(neck);
  const tie=new T.Mesh(new T.TorusGeometry(.115,.025,6,14),new T.MeshStandardMaterial({color:0xe0c060,roughness:.5,metalness:.3}));tie.rotation.x=Math.PI/2;tie.position.y=.48;g.add(tie);
  const top=new T.Mesh(new T.ConeGeometry(.1,.16,10),brown);top.position.y=.58;top.rotation.z=.25;g.add(top);
  const glow=new T.Sprite(new T.SpriteMaterial({map:tglow,color:0xffd36a,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,fog:false}));glow.scale.setScalar(1.7);glow.position.y=.4;g.add(glow);
  const bubs=[];for(let i=0;i<5;i++){const m=new T.Mesh(bubGeo,bubMat),sz=.06+.03*(i%3);m.userData={a:i*1.3,r:.3,sz,y:.55+i*.07,ph:i*1.7};m.scale.setScalar(sz);g.add(m);bubs.push(m)}
  g.rotation.z=.12;
  return{g,glow,bubs,rings:[],kind:'pouch',gold:40,rad:1.4}
}
function chestOn(it){ // le trésor est un coffre : classique pour les sources (10 bubulles), beau coffre pour les bourses rares (40) ; récompenses et ramassage inchangés
  const rare=it.kind==='pouch',o=fit(node(rare?'beau-coffre':'coffre-classique'),rare?1.15:1);
  for(const c of it.g.children)if(!it.bubs.includes(c)&&c!==it.glow)c.visible=false;
  it.g.rotation.z=0;it.g.add(o);it.chest=o;
  if(rare){const lo=fit(node('beau-coffre-lod'),1.15);lo.visible=false;it.g.add(lo);it.chestLo=lo} // le beau coffre refait pèse 158 000 triangles : de loin, sa version légère (26 000)
  return it}
function placeTreasures(){
  for(const it of TRES.items)scene.remove(it.g);TRES.items=[];
  TRES.found=new Set(window.HackeniaPortal?.profile?.()?.monde3d?.found||[]);
  let seed=424242;const rd=()=>(seed=seed*16807%2147483647)/2147483647;
  const cands=[...trees.filter(t=>!t.b).map(t=>({x:t.x,z:t.z,r:1})),...solids.filter(q=>q[2]>=1.4).map(q=>({x:q[0],z:q[1],r:q[2]}))];
  for(let i=cands.length-1;i>0;i--){const j=rd()*(i+1)|0;[cands[i],cands[j]]=[cands[j],cands[i]]}
  const beac=parts.map(p=>pos(p)),spots=[],RARE=['Bois tendre','Collines noires','Désert d’Alisk','La grotte des jumeaux','Berdésa'];
  const ok=(x,z,c)=>{if(!inZone(x,z))return false;const g=ground(x,z);if(!(g>1&&g<4.6)||Math.abs(g-ground(c.x,c.z))>1.1||Math.abs(x)>85||z<-65||z>75)return false;
    for(const q of solids)if(Math.hypot(q[0]-x,q[1]-z)<q[2]+1.1)return false;
    for(const t of trees)if(Math.hypot(t.x-x,t.z-z)<t.r+.6)return false;
    for(const b of beac)if(Math.hypot(b[0]-x,b[1]-z)<8)return false;
    for(const s of spots)if(Math.hypot(s.x-x,s.z-z)<14)return false;
    for(const [dx,dz] of [[1.3,0],[-1.3,0],[0,1.3],[0,-1.3]])if(Math.abs(ground(x+dx,z+dz)-g)>.5)return false;return true};
  const WANT=22;
  for(const c of cands){if(spots.length>=WANT)break;
    let bd=1e9,bb=null;for(const b of beac){const d=Math.hypot(c.x-b[0],c.z-b[1]);if(d<bd){bd=d;bb=b}}
    const base=bb?Math.atan2(c.z-bb[1],c.x-bb[0]):rd()*TAU;
    for(const da of [0,.6,-.6,1.2,-1.2]){const a=base+da,x=c.x+Math.cos(a)*(c.r+1.9),z=c.z+Math.sin(a)*(c.r+1.9);if(ok(x,z,c)){spots.push({x,z});break}}}
  const far=s=>Math.hypot(s.x-toX(725),s.z-toZ(870))>35&&RARE.includes(zone(s.x,s.z));
  let np=0;for(const s of spots)if(np<6&&far(s)){s.pouch=true;np++}
  for(const s of spots)s.id='t'+Math.round(s.x)+'_'+Math.round(s.z); // l’identifiant suit la place d’origine : la progression enregistrée reste valable
  {const br=BRIDGES[0];if(br&&spots.length){ // le bout du ponton du lac rose : un beau coffre, pris parmi les trésors existants (le total ne change pas)
    const ax=Math.sin(br.rot),az=Math.cos(br.rot),e1=[br.x+ax*(br.hl-1.3),br.z+az*(br.hl-1.3)],e2=[br.x-ax*(br.hl-1.3),br.z-az*(br.hl-1.3)],e=ground(...e1)<ground(...e2)?e1:e2;
    const dist=q=>Math.hypot(q.x-e[0],q.z-e[1]),open=spots.filter(q=>!TRES.found.has(q.id)),pool=[open.filter(q=>q.pouch),open,spots].find(l=>l.length),m=pool.reduce((a,b)=>dist(b)<dist(a)?b:a);
    m.pouch=true;m.x=e[0];m.z=e[1];m.deck=true}}
  for(const s of spots){const id=s.id,it=chestOn(s.pouch?makePouch():makeSource());it.id=id;it.x=s.x;it.z=s.z;it.state=TRES.found.has(id)?'gone':'idle';it.ph=rd()*6;
    it.g.position.set(s.x,s.deck?bridgeY(s.x,s.z):ground(s.x,s.z)-(it.kind==='pouch'?.06:.02),s.z);if(s.deck)it.g.rotation.y=Math.atan2(-Math.sin(BRIDGES[0].rot),-Math.cos(BRIDGES[0].rot));if(!s.deck)it.g.rotation.y=rd()*TAU;if(it.state==='gone')continue;scene.add(it.g);TRES.items.push(it)}
  TRES.total=spots.length;TRES.count=()=>TRES.total-TRES.items.filter(i=>i.state!=='gone').length;lootHud()
}
function lootHud(){const e=$('#loot');if(!e)return;const n=TRES.total-TRES.items.filter(i=>i.state!=='gone').length;e.textContent='💧 '+(TRES.total?n+' / '+TRES.total:'');e.hidden=!TRES.total}
function pay(it){const P=window.HackeniaPortal;if(!P?.profile||!P.commit)return false;const pr=P.profile(),next=structuredClone(pr);next.gold=(next.gold||0)+it.gold;next.monde3d={...(pr.monde3d||{}),found:[...new Set([...(pr.monde3d?.found||[]),it.id])]};return P.commit(next)}
function treasureTick(dt,h){
  for(let i=TRES.items.length-1;i>=0;i--){const it=TRES.items[i],d=Math.hypot(it.x-h.x,it.z-h.z);
    if(it.state==='gone'){continue}
    it.g.visible=d<70||it.state==='fly';if(!it.g.visible)continue;
    if(it.chestLo){const near=d<(it.chest.visible?13:11);it.chest.visible=near;it.chestLo.visible=!near}
    const live=QS[Q].pollen>0||Q<3;
    for(const b of it.bubs){const u=b.userData;if(it.state==='idle'){if(u.rise){const f=(time*u.sp+u.ph)%1;b.position.set(Math.cos(u.a+time*.5)*u.r*(.6+f*.5),.12+f*1.7,Math.sin(u.a+time*.5)*u.r*(.6+f*.5));b.scale.setScalar(u.sz*(f<.12?f/.12:1-Math.max(0,f-.85)/.15))}else b.position.set(Math.cos(u.a+time*.3)*u.r,u.y+Math.sin(time*1.5+u.ph)*.07,Math.sin(u.a+time*.3)*u.r)}}
    if(it.kind==='source'&&it.state==='idle'){it.rings.forEach((r,k)=>{const f=((time*.5+k*.5)%1);r.scale.setScalar(.4+f*.65);r.material.opacity=.5*(1-f)});it.glow.material.opacity=.45+Math.sin(time*2+it.ph)*.12;it.beam.material.opacity=.12+Math.sin(time*1.6+it.ph)*.05;it.water.material.emissiveIntensity=.7+Math.sin(time*2.2+it.ph)*.15}
    if(it.kind==='pouch'&&it.state==='idle')it.glow.material.opacity=.4+Math.sin(time*2.4+it.ph)*.15;
    if(it.state==='idle'&&d<it.rad&&on&&!talk){it.state='fly';it.t=0;if(pay(it)){TRES.found.add(it.id);const n=it.gold;banner(tr(it.kind==='pouch'?'Beau coffre trouvé !':'Coffre trouvé !')+' +'+n+' '+tr('Bubulles'));try{navigator.vibrate?.(30)}catch{}}else{it.state='idle'}}
    if(it.state==='fly'){it.t+=dt;const k=Math.min(1,it.t/.9),hp=new T.Vector3(h.x,ground(h.x,h.z)+1.6,h.z);
      for(const b of it.bubs){const wp=b.getWorldPosition(new T.Vector3()),q=Math.min(1,k*1.4);b.position.copy(it.g.worldToLocal(wp.lerp(hp,q*.18+.05)));b.scale.setScalar(b.userData.sz*(1-k*.8))}
      const s=Math.max(.001,1-k);if(it.water)it.water.scale.setScalar(s);if(it.rim)it.rim.scale.setScalar(s);it.rings.forEach(r=>r.visible=false);if(it.beam)it.beam.visible=false;if(it.chest)it.g.scale.setScalar(s);it.glow.material.opacity*=.9;
      if(k>=1){scene.remove(it.g);it.state='gone';lootHud()}}}
}
// ---------- Souterrains : la mine de Berdésa et la grotte des jumeaux ----------
let IN=null;const INS={};
const vn=(x,y)=>{const f=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)},i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,p=a*a*(3-2*a),q=b*b*(3-2*b);return f(i,j)*(1-p)*(1-q)+f(i+1,j)*p*(1-q)+f(i,j+1)*(1-p)*q+f(i+1,j+1)*p*q};
const segD=(x,z,c)=>{const e=c[2]-c[0],f=c[3]-c[1],t=clamp(((x-c[0])*e+(z-c[1])*f)/(e*e+f*f||1),0,1);return Math.hypot(x-c[0]-e*t,z-c[1]-f*t)};
const woodMat=new T.MeshStandardMaterial({color:0x6b4a2a,roughness:1}),ironMat=new T.MeshStandardMaterial({color:0x4a4d55,roughness:.6,metalness:.5});
const rockMap=f=>{let m=null;lib[f]?.scene.traverse(o=>{if(!m&&o.isMesh&&o.material?.map)m=o.material.map});if(!m)return null;m=m.clone();m.wrapS=m.wrapT=T.RepeatWrapping;m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;m.needsUpdate=true;return m};
function makeUnder(def){
  const {id,name,ox,oz,caps,H,rock,floor}=def,rects=def.rects||[],WOB=def.wob??1.6,JIT=def.jit??.7;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;
  for(const [a,b,c,d,w] of caps){x0=Math.min(x0,a,c)-w-3;x1=Math.max(x1,a,c)+w+3;z0=Math.min(z0,b,d)-w-3;z1=Math.max(z1,b,d)+w+3}
  for(const [a,b,c,d] of rects){x0=Math.min(x0,a)-3;x1=Math.max(x1,c)+3;z0=Math.min(z0,b)-3;z1=Math.max(z1,d)+3}
  x0=Math.floor(x0);z0=Math.floor(z0);const nx=Math.ceil(x1-x0),nz=Math.ceil(z1-z0),ins=new Uint8Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i+.5,z=z0+j+.5;let ok=0;for(const c of caps)if(segD(x,z,c)<c[4]+(vn(x*.45,z*.45)-.5)*WOB){ok=1;break}if(!ok)for(const r of rects)if(x>r[0]&&x<r[2]&&z>r[1]&&z<r[3]){ok=1;break}ins[j*nx+i]=ok}
  const cell=(x,z)=>{const i=Math.floor(x-x0),j=Math.floor(z-z0);return i>=0&&j>=0&&i<nx&&j<nz&&ins[j*nx+i]===1};
  const jx=(x,z)=>x+(vn(x*.9+3,z*.9)-.5)*JIT,jz=(x,z)=>z+(vn(x*.9,z*.9+8)-.5)*JIT,ch=(x,z)=>def.flat?H:H*(.8+.45*vn(x*.13+5,z*.13));
  // wallTex : murs et sol/plafond dans deux maillages, pour que les murs portent une texture tuilée (ex. parois runiques) et le reste non
  const wt=def.wallTex,mkA=()=>({pos:[],col:[],uv:[]}),GA=mkA(),GB=wt?mkA():GA,UVK=.17,cr=new T.Color(rock),cf=new T.Color(floor),ccol=def.ceil?new T.Color(def.ceil):cr,tc=new T.Color();
  const V=(x,y,z,c,sh,m)=>{const o=m==='f'?GA:GB;o.pos.push(jx(x,z),y,jz(x,z));if(wt&&m==='c')o.uv.push(x/wt.u,z/wt.v);else if(wt&&m!=='f')o.uv.push((m==='x'?z:x)/wt.u,y/wt.v);else o.uv.push((m==='x'?z:x+(m==='y'?z*.37:0))*UVK,(m==='f'||m==='c'?z:y)*UVK);const k=sh*(.72+.55*vn(x*.5+y*.3,z*.5));o.col.push(c.r*k,c.g*k,c.b*k)};
  const Q4=(A,B,C,D,c,sh,m='f')=>{for(const p of [A,B,C,A,C,D])V(p[0],p[1],p[2],c,sh,m)};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){if(!ins[j*nx+i])continue;const x=x0+i,z=z0+j;
    Q4([x,0,z],[x,0,z+1],[x+1,0,z+1],[x+1,0,z],def.tint?def.tint(x+.5,z+.5,cf):cf,1);
    Q4([x,ch(x,z),z],[x+1,ch(x+1,z),z],[x+1,ch(x+1,z+1),z+1],[x,ch(x,z+1),z+1],ccol,.62,def.ceilWall?'c':'f');
    const n=(dx,dz)=>!cell(x+dx+.5,z+dz+.5);
    if(n(-1,0))Q4([x,0,z],[x,ch(x,z),z],[x,ch(x,z+1),z+1],[x,0,z+1],cr,.9,'x');
    if(n(1,0))Q4([x+1,0,z],[x+1,0,z+1],[x+1,ch(x+1,z+1),z+1],[x+1,ch(x+1,z),z],cr,.8,'x');
    if(n(0,-1))Q4([x,0,z],[x+1,0,z],[x+1,ch(x+1,z),z],[x,ch(x,z),z],cr,.85,'z');
    if(n(0,1))Q4([x,0,z+1],[x,ch(x,z+1),z+1],[x+1,ch(x+1,z+1),z+1],[x+1,0,z+1],cr,.95,'z')}
  const geoOf=o=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(o.col,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.uv,2));g.computeVertexNormals();return g};
  const group=new T.Group();group.position.set(ox,0,oz);group.visible=false;scene.add(group);
  const rmap=def.map||(def.tex?rockMap(def.tex):null);group.add(new T.Mesh(geoOf(GA),new T.MeshStandardMaterial({vertexColors:true,map:wt?(def.map||null):rmap,roughness:1,flatShading:true,side:T.DoubleSide})));
  if(wt)group.add(new T.Mesh(geoOf(GB),new T.MeshStandardMaterial({vertexColors:true,map:wt.map,emissive:wt.emi?0x6f9bff:0,emissiveMap:wt.emi?wt.map:null,emissiveIntensity:wt.emi||0,roughness:1,flatShading:true,side:T.DoubleSide})));
  const U={id,name,ox,oz,y:0,H,group,solids:[],lights:[],flames:[],exits:def.exits,mapAt:def.mapAt,cell:(x,z)=>cell(x-ox,z-oz),ch:(x,z)=>ch(x-ox,z-oz),
    free(x,z){x-=ox;z-=oz;return cell(x,z)&&cell(x+.5,z)&&cell(x-.5,z)&&cell(x,z+.5)&&cell(x,z-.5)}};
  const P=(file,h,lx,lz,{name,rot=0,r=0,y=0}={})=>{const o=fit(node(file,name),h);o.position.set(lx,y,lz);o.rotation.y=rot;group.add(o);if(r)U.solids.push([ox+lx,oz+lz,r]);return o};
  const glow=(lx,y,lz,c,sc,op)=>{const s=new T.Sprite(new T.SpriteMaterial({map:tglow,color:c,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,fog:false}));s.scale.setScalar(sc);s.position.set(lx,y,lz);group.add(s);return s};
  const light=(lx,y,lz,c,i)=>U.lights.push({x:ox+lx,y,z:oz+lz,c,i});
  U.torch=(lx,lz,rot=0,col=0xff9a3c,lc=0xffa955)=>{if(!cell(lx,lz))return;P('village',1.5,lx,lz,{name:'brasero',r:.35,rot});const f=glow(lx,1.9,lz,col,2.6,.9);U.flames.push([f,Math.random()*6]);light(lx,2,lz,lc,70)};
  U.crystal=(lx,lz,sz,c,lit)=>{lit=lit||Math.random()<.3;P('cristaux',sz,lx,lz,{name:Math.random()<.5?'cristal-a':'cristal-f',rot:Math.random()*6,r:sz*.18});glow(lx,sz*.55,lz,c,sz*2.4,.55);if(lit)light(lx,sz*.6,lz,c,95)};
  U.beam=(c)=>{const [a,b,e,f,w]=c,L=Math.hypot(e-a,f-b);if(L<1)return;const dx=(e-a)/L,dz=(f-b)/L,px=dz,pz=-dx;for(let t=3;t<L;t+=6){const X=a+dx*t,Z=b+dz*t,hw=w-.4;
    for(const sd of [-1,1]){const m=new T.Mesh(new T.BoxGeometry(.38,H*.82,.38),woodMat);m.position.set(X+px*hw*sd,H*.41,Z+pz*hw*sd);group.add(m)}
    const l=new T.Mesh(new T.BoxGeometry(hw*2+.7,.4,.42),woodMat);l.position.set(X,H*.82,Z);l.rotation.y=Math.atan2(-pz,px);group.add(l)}};
  U.rails=(P2)=>{for(let i=0;i<P2.length-1;i++){const [a,b]=P2[i],[e,f]=P2[i+1],L=Math.hypot(e-a,f-b),dx=(e-a)/L,dz=(f-b)/L,rot=Math.atan2(dx,dz);
    for(const sd of [-.55,.55]){const m=new T.Mesh(new T.BoxGeometry(.1,.09,L),ironMat);m.position.set((a+e)/2+dz*sd,.12,(b+f)/2-dx*sd);m.rotation.y=rot;group.add(m)}
    for(let t=.5;t<L;t+=1.1){const m=new T.Mesh(new T.BoxGeometry(1.5,.07,.2),woodMat);m.position.set(a+dx*t,.05,b+dz*t);m.rotation.y=rot;group.add(m)}}};
  {let i0=nx,i1=0,j0=nz,j1=0;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)if(ins[j*nx+i]){i0=Math.min(i0,i);i1=Math.max(i1,i);j0=Math.min(j0,j);j1=Math.max(j1,j)}
   i0-=2;j0-=2;i1+=2;j1+=2;const w=i1-i0+1,hh=j1-j0+1,k=5,cv2=document.createElement('canvas');cv2.width=w*k;cv2.height=hh*k;const g=cv2.getContext('2d');g.fillStyle='#0d1018';g.fillRect(0,0,cv2.width,cv2.height);
   const fc='#'+new T.Color(floor).lerp(new T.Color(0xffffff),.45).getHexString();
   for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)if(ins[j*nx+i]){const X=(i1-i)*k,Y=(j1-j)*k;g.fillStyle=fc;g.fillRect(X,Y,k,k);g.fillStyle='#e8d9b0';
     if(!cell(x0+i+1.5,z0+j+.5))g.fillRect(X,Y,1.5,k);if(!cell(x0+i-.5,z0+j+.5))g.fillRect(X+k-1.5,Y,1.5,k);if(!cell(x0+i+.5,z0+j+1.5))g.fillRect(X,Y,k,1.5);if(!cell(x0+i+.5,z0+j-.5))g.fillRect(X,Y+k-1.5,k,1.5)}
   U.planUrl=cv2.toDataURL();U.frac=(lx,lz)=>[(i1+1-(lx-x0))/w,(j1+1-(lz-z0))/hh];U.asp=hh/w}
  U.P=P;U.glow=glow;U.light=light;U.actors=[];U.m=def.m;U.amb=def.amb;INS[id]=U;return U;
}
function pxSpace(X0,Y0,S=.05){const m=(px,py)=>[-(px-X0)*S,(Y0-py)*S];
  return{S,m,inv:(lx,lz)=>[X0-lx/S,Y0-lz/S],cap:(a,b,c,d,w)=>{const p=m(a,b),q=m(c,d);return[p[0],p[1],q[0],q[1],w*S]},
    rect:(x0,y0,x1,y1)=>{const p=m(x0,y0),q=m(x1,y1);return[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]}}}
const textPlate=(txt,w,h,col)=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');g.fillStyle='#161a26';g.fillRect(0,0,c.width,c.height);g.strokeStyle='#33405c';g.lineWidth=8;g.strokeRect(6,6,c.width-12,c.height-12);
  g.font='bold '+Math.round(c.height*.52)+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor=col;g.shadowBlur=28;g.fillStyle=col;g.fillText(txt,c.width/2,c.height/2+4);g.fillText(txt,c.width/2,c.height/2+4);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,fog:false}))};
const webTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.4;for(let i=0;i<14;i++){const a=i/14*Math.PI*2;g.beginPath();g.moveTo(128,128);g.lineTo(128+Math.cos(a)*126,128+Math.sin(a)*126);g.stroke()}
  for(let r=18;r<126;r+=16){g.beginPath();for(let i=0;i<=14;i++){const a=i/14*Math.PI*2,rr=r*(.92+.12*Math.sin(i*5+r));g[i?'lineTo':'moveTo'](128+Math.cos(a)*rr,128+Math.sin(a)*rr)}g.stroke()}return new T.CanvasTexture(c)})();
const MINE_ROCK=new T.Color(0x3a3532);
// triangles d'un modèle, déjà dans le repère du modèle, filtrés par leur centre : sert à garder le dessus des dalles et à séparer les rails
function bakeTris(file,keep){let m=null;lib[file].scene.updateMatrixWorld(true);lib[file].scene.traverse(o=>{if(!m&&o.isMesh)m=o});
  const g=m.geometry,P=g.attributes.position,N=g.attributes.normal,UV=g.attributes.uv,I=g.index.array,v=[new T.Vector3,new T.Vector3,new T.Vector3],pos=[],nor=[],uv=[],nm=new T.Matrix3().getNormalMatrix(m.matrixWorld),n=new T.Vector3;
  for(let i=0;i<I.length;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(P,I[i+k]).applyMatrix4(m.matrixWorld);if(!keep((v[0].x+v[1].x+v[2].x)/3,(v[0].y+v[1].y+v[2].y)/3,(v[0].z+v[1].z+v[2].z)/3))continue;
    for(let k=0;k<3;k++){pos.push(v[k].x,v[k].y,v[k].z);n.fromBufferAttribute(N,I[i+k]).applyMatrix3(nm).normalize();nor.push(n.x,n.y,n.z);uv.push(UV.getX(I[i+k]),UV.getY(I[i+k]))}}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(pos,3));o.setAttribute('normal',new T.Float32BufferAttribute(nor,3));o.setAttribute('uv',new T.Float32BufferAttribute(uv,2));o.computeBoundingBox();return {geo:o,map:m.material.map}}
// sol dallé : seules les dalles les plus proches du héros existent (10 / 6 / 4 selon la qualité, 0 au plus bas palier)
function mineFloor(U){
  const S=4,TW=1.9*S,TD=1.72*S,{geo,map}=bakeTris('sol-mine',(x,y)=>y>-.005);geo.scale(S,S,S);
  const mat=new T.MeshStandardMaterial({map,color:0xb4b0aa,roughness:1}),NMAX=10,mesh=new T.InstancedMesh(geo,mat,NMAX);mesh.frustumCulled=false;mesh.receiveShadow=false;mesh.count=0;U.group.add(mesh);
  const d=new T.Object3D,hash=(i,j)=>{const q=Math.sin(i*127.1+j*311.7)*43758.5453;return q-Math.floor(q)},pts=[[0,0],[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5],[0,-.5],[0,.5],[-.5,0],[.5,0]];let key='';
  U.tiles={update(x,z){const n=[10,6,4,0][Q];const i0=Math.floor(x/TW),j0=Math.floor(z/TD),k=i0+','+j0+','+n;if(k===key)return;key=k;if(!n){mesh.count=0;return}
    const c=[];for(let j=j0-3;j<=j0+3;j++)for(let i=i0-3;i<=i0+3;i++){const cx=(i+.5)*TW,cz=(j+.5)*TD;if(pts.some(p=>U.cell(cx+p[0]*TW,cz+p[1]*TD)))c.push([Math.hypot(cx-x,cz-z),i,j,cx,cz])}
    c.sort((a,b)=>a[0]-b[0]);const m=Math.min(n,c.length);for(let q=0;q<m;q++){const [,i,j,cx,cz]=c[q];d.position.set(cx-U.ox,-.2,cz-U.oz);d.rotation.y=hash(i,j)<.5?0:Math.PI;d.updateMatrix();mesh.setMatrixAt(q,d.matrix)}
    mesh.count=m;mesh.instanceMatrix.needsUpdate=true}};
}
// rails du modèle de Jo : tronçons droits en instances, traverses orange teintées en brun bois
function mineRails(U,paths){
  const {geo,map}=bakeTris('rails-pieces',(x,y,z)=>z<-.2&&x>-.05),bb=geo.boundingBox,len=bb.max.x-bb.min.x,wid=bb.max.z-bb.min.z,S=1.5/wid,SY=Math.min(S,.34/(bb.max.y-bb.min.y));
  geo.translate(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);
  const cv=document.createElement('canvas'),img=map.image;cv.width=img.width;cv.height=img.height;const cx=cv.getContext('2d');cx.drawImage(img,0,0);const id=cx.getImageData(0,0,cv.width,cv.height),D=id.data;
  for(let i=0;i<D.length;i+=4){const r=D[i],g=D[i+1],b=D[i+2];if(r>g*1.35&&r>b*2){D[i]=r*.52;D[i+1]=g*.6+6;D[i+2]=b*1.1+6}}cx.putImageData(id,0,0);
  const tex=new T.CanvasTexture(cv);tex.flipY=map.flipY;tex.colorSpace=T.SRGBColorSpace;tex.wrapS=map.wrapS;tex.wrapT=map.wrapT;tex.anisotropy=4;
  const jobs=[];for(const P of paths)for(let i=0;i<P.length-1;i++){const [a,b]=P[i],[e,f]=P[i+1],L=Math.hypot(e-a,f-b),n=Math.max(1,Math.round(L/(len*S))),sx=L/n/(len*S),th=-Math.atan2(f-b,e-a);for(let t=0;t<n;t++){const u=(t+.5)/n;jobs.push([a+(e-a)*u,b+(f-b)*u,th,sx])}}
  const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({map:tex,roughness:.8,metalness:.15,color:0xd8d4cc}),jobs.length),d=new T.Object3D;mesh.frustumCulled=false;
  jobs.forEach((q,i)=>{d.position.set(q[0],.06,q[1]);d.rotation.set(0,q[2],0);d.scale.set(S*q[3],SY,S);d.updateMatrix();mesh.setMatrixAt(i,d.matrix)});U.group.add(mesh);
}
function buildUnder(){
  // ======== La mine de Berdésa — d’après le plan de l’auteur (arrivée en bas à gauche) ========
  const mp=pxSpace(150,1295,.072),{cap:mc,rect:mr,m:mm}=mp;
  const M=makeUnder({id:'mine',name:'La mine de Berdésa',ox:700,oz:0,H:6.2,tex:'paroi-roche-mine',rock:0xa8947a,floor:0x5a4a3a,jit:.55,wob:1.3,m:mm,tint:()=>MINE_ROCK,
    caps:[mc(280,990,700,800,55),mc(235,625,235,625,95),mc(830,800,1230,800,108),mc(870,310,870,310,150),mc(545,240,545,240,75),mc(1050,170,1750,170,150)],
    rects:[mr(40,880,340,1295),mr(330,525,1480,655),mr(590,850,1850,960),mr(1690,520,1850,960),mr(1480,525,1850,650),mr(690,950,960,1290),mr(830,430,915,535),mr(515,300,575,535),mr(1390,320,1480,530),mr(1440,390,1590,470)],
    exits:[{lx:0,lz:.2,r:1.9,out:'mine'}],mapAt:[1354,408],
    amb:[['mineur','Mineur',1.7,1300,200,0],['mineur','Mineur',1.7,1370,245,0],['mineur','Mineur',1.7,1450,190,3],['mineur','Mineur',1.7,1530,240,3],['mineur','Mineur',1.7,1600,185,3]]});
  const R=M.P2=(px,py)=>mm(px,py);
  const frame=(px,py,hw,alongX)=>{const [x,z]=mm(px,py);for(const sd of [-1,1]){const b=new T.Mesh(new T.BoxGeometry(.38,M.H*.8,.38),woodMat);b.position.set(x+(alongX?0:sd*hw),M.H*.4,z+(alongX?sd*hw:0));M.group.add(b)}
    const l=new T.Mesh(new T.BoxGeometry(alongX?.42:hw*2+.7,.4,alongX?hw*2+.7:.42),woodMat);l.position.set(x,M.H*.8,z);M.group.add(l)};
  for(let px=430;px<=1440;px+=150)frame(px,590,4.2,true);
  for(let px=650;px<=1800;px+=170)frame(px,905,3.8,true);
  for(let py=420;py<=520;py+=100)frame(1422,py,2.0,false);
  for(const [x,y] of [[500,560],[700,620],[950,560],[1200,620],[1420,560],[700,880],[960,935],[1220,880],[1480,935],[1740,880],[470,820],[1640,870]])M.torch(...mm(x,y),0);
  mineRails(M,[[mm(220,1130),mm(300,990),mm(640,700),mm(700,590),mm(1450,590)],[mm(600,905),mm(1800,905)]]);mineFloor(M);
  M.P('wagonnet',1.5,...mm(960,905),{rot:Math.PI/2,r:.9});M.P('wagonnet',1.5,...mm(1500,590),{rot:Math.PI/2+.1,r:.9});M.P('wagonnet',1.5,...mm(1300,1e3-95),{rot:Math.PI/2});
  // porches de pierre éboulés entre les salles + éboulis (modèles de l’auteur)
  // deux seuils seulement : le porche est enchâssé dans un mur de roche qui va d'une paroi à l'autre et jusqu'au plafond (on ne voit plus la suite derrière)
  {const rockDark=new Map,dark=o=>{o.traverse(m=>{if(m.isMesh){if(!rockDark.has(m.material)){const c=m.material.clone();c.color.multiplyScalar(.55);rockDark.set(m.material,c)}m.material=rockDark.get(m.material)}});return o};
   const gate=(px,py,dx,dy,ow)=>{const a=mm(px,py),b=mm(px+dx,py+dy),L=Math.hypot(b[0]-a[0],b[1]-a[1]),fx=(b[0]-a[0])/L,fz=(b[1]-a[1])/L,qx=fz,qz=-fx,rot=Math.atan2(fx,fz),W=(x,z)=>M.cell(M.ox+x,M.oz+z);
     const reach=sg=>{let d=0;while(d<30&&W(a[0]+qx*sg*(d+.25),a[1]+qz*sg*(d+.25)))d+=.25;return d},dl=reach(-1),dr=reach(1),ph=Math.min(3.3,ow*.72);
     M.P('porche-mine',ph,...a,{rot});
     let hm=0;for(let t=-dl;t<=dr;t+=.5)hm=Math.max(hm,M.ch(M.ox+a[0]+qx*t,M.oz+a[1]+qz*t));const hc=hm+1.2,pw=1.5*hc*.8;
     for(const sg of [-1,1]){const from=ow/2,to=(sg<0?dl:dr)+2.4;for(let t=from+pw*.4;t-pw*.4<to;t+=pw){const X=a[0]+qx*sg*t,Z=a[1]+qz*sg*t;dark(M.P('paroi-roche-mine',hc,X,Z,{rot,y:-.1}))}
       for(let t=from;t<to;t+=1.4)M.solids.push([M.ox+a[0]+qx*sg*t,M.oz+a[1]+qz*sg*t,1])}
     // linteau au-dessus de l'ouverture
     dark(M.P('paroi-roche-mine',Math.max(.8,hc-ph*.78),a[0],a[1],{rot,y:ph*.78}));
     // appliques bleues de part et d'autre du seuil, sur les deux faces du mur
     for(const sg of [-1,1])for(const fs of [-1,1]){const X=a[0]+qx*sg*(ow/2+1.3)-fx*fs*1.7,Z=a[1]+qz*sg*(ow/2+1.3)-fz*fs*1.7,o=M.P('torche',1.5,X,Z,{rot:rot+(fs<0?0:Math.PI),y:.6}),lx=X-fx*fs*.4,lz=Z-fz*fs*.4,f=M.glow(lx,1.75,lz,0x6fb4ff,2.6,.9);M.flames.push([f,Math.random()*6]);if(sg<0)M.light(lx,1.8,lz,0x5aa2ff,60)}};
   gate(330,960,420,-190,4.6);gate(690,805,420,-190,4.6)}
  {
   for(const [x,y,w,r] of [[90,1250,6,.4],[300,1270,5,2],[1300,560,5,0],[1650,920,6,2.5],[1740,250,6,1.2]])M.P('roche-standard',w*.13,...mm(x,y),{rot:r})}
  // salle d’arrivée : torches bleutées, statues et l’inscription « Lumos »
  for(const [x,y] of [[85,960],[300,940],[85,1200],[305,1210]])M.torch(...mm(x,y),0,0x6fb4ff,0x5aa2ff);
  M.P('village',2.4,...mm(110,1060),{name:'statue',rot:-Math.PI/2,r:.7});M.P('village',2.4,...mm(110,1130),{name:'statue',rot:-Math.PI/2,r:.7});
  // torches murales (modèle de Jo) à flamme bleue : posées contre la paroi la plus proche dans la direction donnée
  {const wt=(px,py,dx,dz)=>{const [x,z]=mm(px,py);let d=0;while(d<9&&M.cell(M.ox+x+dx*d,M.oz+z+dz*d))d+=.25;if(d>=9)return;
    const o=M.P('torche',1.5,x+dx*(d-.5),z+dz*(d-.5),{rot:Math.atan2(dx,dz)+Math.PI,y:.6}),X=x+dx*(d-1),Z=z+dz*(d-1),f=M.glow(X,1.75,Z,0x6fb4ff,2.6,.9);M.flames.push([f,Math.random()*6]);M.light(X,1.8,Z,0x5aa2ff,70)};
   for(const [x,y,dx,dz] of [[100,930,1,0],[100,1100,1,0],[100,1250,1,0],[200,1285,0,-1],[300,1285,0,-1],[200,890,0,1],[320,1230,-1,0]])wt(x,y,dx,dz)}
  {const pl=textPlate('LUMOS',5,1.5,'#7cc4ff'),[x,z]=mm(46,1010);pl.position.set(x-.25,2.6,z);pl.rotation.y=-Math.PI/2;M.group.add(pl);M.light(x-1.2,2.4,z,0x66aaff,90)}
  M.glow(0,2.4,-1.6,0xfff1c4,9,.9);M.light(0,3,-1,0xfff1c4,70);
  // salle des vivres
  for(const [x,y] of [[730,1000],[760,1060],[905,1010],[925,1120],[735,1190],[915,1235]])M.P('village',1.1,...mm(x,y),{name:'tonneau',r:.5});
  for(const [x,y,r] of [[708,1100,-Math.PI/2],[952,1160,Math.PI/2]])M.P('village',2.2,...mm(x,y),{name:'etagere',rot:r,r:.8});
  for(const [x,y,n] of [[800,1230,'caisse-a'],[850,1250,'caisse-b'],[870,1210,'caisse-c'],[800,1020,'sac-a']])M.P('village',1,...mm(x,y),{name:n,rot:x,r:.5});
  M.torch(...mm(790,985));M.torch(...mm(880,1265));
  // veines d’or de la grande salle ovale et de la caverne
  for(const [x,y] of [[900,735],[1010,835],[1180,740],[1110,820],[950,830]])M.crystal(...mm(x,y),1.2,0xffc65a,Math.random()<.4);
  for(let i=0;i<10;i++)M.crystal(...mm(1090+i*70,70+(i%3)*30),1.3+(i%4)*.4,i%2?0xffc65a:0xff9a3c,i%3===0);
  for(const [x,y] of [[1160,300],[1280,320],[1620,300]])M.crystal(...mm(x,y),1.4,0xffc65a,false);
  // statues aux flambeaux bleus, petite pièce à droite
  for(const y of [405,455])M.P('village',2.4,...mm(1570,y),{name:'statue',rot:Math.PI/2*-1,r:.7});
  M.torch(...mm(1500,398),0,0x6fb4ff,0x5aa2ff);M.torch(...mm(1500,462),0,0x6fb4ff,0x5aa2ff);
  // cavernes des mineurs et lanternes
  for(const [x,y] of [[1220,230],[1650,260]])M.P('village',1,...mm(x,y),{name:'sac-b',rot:x,r:.5});
  M.torch(...mm(1020,60));M.torch(...mm(1700,70));M.torch(...mm(1400,300));
  // salle de l’araignée : toiles et cocons
  const webM=new T.MeshBasicMaterial({map:webTex,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false,fog:true});
  for(const [x,y,s,ry] of [[800,260,4,.5],[940,250,4.4,-.6],[870,200,5,0],[770,340,3.4,1.2],[970,350,3.6,-1.1]]){const w=new T.Mesh(new T.PlaneGeometry(s,s),webM),[X,Z]=mm(x,y);w.position.set(X,2.5+(y%3),Z);w.rotation.set(Math.PI/2*.2+.3,ry,.4);M.group.add(w)}
  const coc=new T.MeshStandardMaterial({color:0xe8e4da,roughness:1});for(const [x,y] of [[780,300],[960,300],[900,230],[820,380],[960,380]]){const c=new T.Mesh(new T.SphereGeometry(.55,10,8),coc),[X,Z]=mm(x,y);c.scale.set(.8,1.5,.8);c.position.set(X,.8,Z);M.group.add(c);M.solids.push([M.ox+X,M.oz+Z,.5])}
  for(const [x,y] of [[860,420],[890,450]])M.P('sousbois',.35,...mm(x,y),{name:'os',rot:x});
  M.torch(...mm(840,380),0,0xff7a3c,0xff8a50);
  for(const [x,y] of [[520,540],[560,520],[545,400]])M.P('sousbois',1.1,...mm(x,y),{name:'rochers-a',rot:x,r:.8});M.P('sousbois',1,...mm(235,640),{name:'rochers-b',r:.7});

  // ======== La grotte des jumeaux — d’après le plan de l’auteur (entrée T2 en bas à gauche) ========
  const CS=.06,cp=pxSpace(370,1105,CS),{cap:cc,rect:cr,m:cm}=cp;
  const blue=new T.Color(0x39598f),red=new T.Color(0x8a3a2c),ton=(c,k)=>c.clone().lerp(blue,k);
  const reg=(px,py,x0,y0,x1,y1)=>px>x0&&px<x1&&py>y0&&py<y1;
  const C=makeUnder({id:'cave',name:'La grotte des jumeaux',ox:700,oz:300,H:7.4,rock:0xd6dcff,ceil:0x22253a,floor:0x303548,wallTex:runeWall(),jit:.1,wob:0,m:cm,
    caps:[cc(1120,180,1120,180,100),cc(1790,180,1790,180,100)],
    rects:[cr(310,670,430,1112),cr(213,382,540,648),cr(342,640,412,705),cr(345,255,412,415),cr(335,140,410,270),cr(220,20,610,160),cr(590,40,660,110),cr(640,20,840,135),cr(690,100,840,625),cr(820,470,1030,575),cr(925,570,1030,700),cr(830,650,1160,900),cr(1140,700,1320,820),cr(1290,560,1620,990),cr(1600,690,1850,830),cr(1390,960,1530,1095),cr(1380,300,1530,600),cr(1150,0,1750,340)],
    exits:[{lx:0,lz:.2,r:1.9,out:'caveS'},{lx:-87.8,lz:20.7,r:1.9,out:'caveN'}],mapAt:[640,380],
    tint:(x,z,cf)=>{const px=370-x/CS,py=1105-z/CS;if(reg(px,py,830,650,1160,900)||Math.hypot(px-400,py-540)<150)return ton(cf,.3);if(reg(px,py,1290,560,1620,990))return ton(cf,.25);if(reg(px,py,1380,0,1530,340))return cf.clone().lerp(red,.45);if(reg(px,py,1150,0,1750,340))return ton(cf,.2);return cf}});
  // entrée : deux visages de pierre
  C.P('village',2.6,...cm(307,1060),{name:'statue',rot:-Math.PI/2*-1,r:.7});C.P('village',2.6,...cm(433,1060),{name:'statue',rot:Math.PI/2*-1,r:.7});
  C.glow(0,3,-1.8,0xfff1c4,9,.8);C.light(0,3,-1,0xfff1c4,70);
  C.torch(...cm(335,900));C.torch(...cm(405,820));
  // T3 : la première salle, modèles de Jo (voir caveModels)
  caveModels(C,cm);caveFloor(C);
  // T4 : couloir à torches, T5 : salle haute
  for(const x of [345,400])C.torch(...cm(x,200));
  for(const x of [270,340,490,560])C.P('village',3,...cm(x,60),{name:'pilier-a',r:.6});
  C.torch(...cm(415,120));C.P('village',2.2,...cm(415,90),{name:'statue',rot:Math.PI,r:.7});
  C.P('village',1.4,...cm(740,60),{name:'brasero',r:.4});C.torch(...cm(700,70));C.torch(...cm(780,70));
  // T7 : couloir piégé — pieux, fléchettes, ossements
  for(const y of [190,240,300,370,420])C.P('divers',1.7,...cm(815,y),{name:'pieux',rot:Math.PI/2,r:.3});
  for(const [x,y] of [[740,230],[780,330],[735,440],[770,520]]){C.P('divers',1.2,...cm(x,y),{name:'pieux-croises',rot:x,r:.5});C.P('sousbois',.7,...cm(x+30,y+35),{name:'os-pierres'})}
  C.P('sousbois',.8,...cm(760,150),{name:'crane-pierres'});C.torch(...cm(715,590));C.torch(...cm(815,590));
  C.crystal(...cm(715,300),1.1,0x6fb4ff,false);
  // T8-T9 : salle bleue, rochers et cristaux
  for(const [x,y] of [[870,700],[1120,690],[880,870],[1130,870],[990,780]])C.crystal(...cm(x,y),1.6+(x%3)*.4,0x7fd0ff,x%2===0);
  C.torch(...cm(940,640));C.torch(...cm(1040,640));
  // T10 : le portail de Caleïzis (modèle de Jo), contre le mur sud de la grande salle
  caveGate(C,cm);
  // T1 : grande salle fissurée
  {const crack=new T.Mesh(new T.PlaneGeometry(14,1.2,1,1),new T.MeshBasicMaterial({color:0x05060a}));const [x,z]=cm(1450,790);crack.rotation.x=-Math.PI/2;crack.rotation.z=.75;crack.position.set(x,.03,z);C.group.add(crack);
   for(const [px,py] of [[1330,600],[1580,600],[1580,950]])C.P('village',3.4,...cm(px,py),{name:'pilier-b',r:.7});
   for(const [px,py] of [[1380,650],[1530,900],[1560,700]])C.P('divers',1,...cm(px,py),{name:'rochers-blancs-a',rot:px,r:.7});
   C.torch(...cm(1330,780));C.torch(...cm(1580,860));C.crystal(...cm(1500,660),1.3,0x7fd0ff,true)}
  C.P('divers',1.4,...cm(1440,1030),{name:'mur-ruine-a',r:1});
  // salle de cérémonie (au nord) : bancs, statues face à face, sources élémentaires, coffre solide
  for(const [x,y,r] of [[1260,120,Math.PI/2],[1260,230,Math.PI/2],[1640,120,-Math.PI/2],[1640,230,-Math.PI/2]])C.P('village',2.6,...cm(x,y),{name:'statue',rot:r,r:.7});
  for(const [x,y] of [[1120,180],[1790,180]]){const [X,Z]=cm(x,y);C.P('village',1,X,Z,{name:'vasque',r:.9});const o=new T.Mesh(new T.SphereGeometry(1,20,14),new T.MeshBasicMaterial({color:0x8fd0ff,transparent:true,opacity:.85,fog:false}));o.position.set(X,2.1,Z);C.group.add(o);C.glow(X,2.1,Z,0x6fb4ff,7,.9);C.light(X,2.2,Z,0x6fb4ff,140)}
  for(const [x,y] of [[1330,60],[1570,60],[1330,300],[1570,300]])C.P('village',3.2,...cm(x,y),{name:'pilier-a',r:.6});
  C.P('village',1.1,...cm(1455,60),{name:'coffre-fer',rot:Math.PI,r:.8});
  for(const [x,y] of [[1350,160],[1350,200],[1560,160],[1560,200]])C.P('village',.9,...cm(x,y),{name:'chaise',rot:x<1450?-Math.PI/2:Math.PI/2});
  C.torch(...cm(1280,310));C.torch(...cm(1620,310));
  C.glow(-73.6,3,17.25,0xdffaff,12,.9);C.light(-74,3,17.25,0xdffaff,80);
}
// sol de la grotte : dalles du modèle de Jo, teintées en gris-bleu sombre ; les plus proches du héros seulement, hors de la salle 1 (qui a son propre sol)
function caveFloor(U){
  const S=3.2,TW=1.9*S,{geo,map}=bakeTris('sol-grotte-jumeaux',(x,y)=>y>-.005);geo.scale(S,S,S);
  const mat=new T.MeshStandardMaterial({map,color:0x4a5878,roughness:1}),mesh=new T.InstancedMesh(geo,mat,10),{z0,z1}=CAVE_ROOM;mesh.frustumCulled=false;mesh.count=0;U.group.add(mesh);
  const d=new T.Object3D,hash=(i,j)=>{const q=Math.sin(i*127.1+j*311.7)*43758.5453;return q-Math.floor(q)},pts=[[0,0],[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5],[0,-.5],[0,.5],[-.5,0],[.5,0]];let key='';
  U.tiles={update(x,z){const n=[10,6,4,0][Q],i0=Math.floor(x/TW),j0=Math.floor(z/TW),k=i0+','+j0+','+n;if(k===key)return;key=k;if(!n){mesh.count=0;return}
    const c=[];for(let j=j0-3;j<=j0+3;j++)for(let i=i0-3;i<=i0+3;i++){const cx=(i+.5)*TW,cz=(j+.5)*TW,lz=cz-U.oz;if(lz>z0-TW/2&&lz<z1+TW/2)continue;if(pts.some(p=>U.cell(cx+p[0]*TW,cz+p[1]*TW)))c.push([Math.hypot(cx-x,cz-z),i,j,cx,cz])}
    c.sort((a,b)=>a[0]-b[0]);const m=Math.min(n,c.length);for(let q=0;q<m;q++){const [,i,j,cx,cz]=c[q];d.position.set(cx-U.ox,-.02,cz-U.oz);d.rotation.y=hash(i,j)<.5?0:Math.PI;d.updateMatrix();mesh.setMatrixAt(q,d.matrix)}
    mesh.count=m;mesh.instanceMatrix.needsUpdate=true}};
}
// ---------- Grotte des jumeaux : les modèles de Jo (salle 1, sol, parois, stalagmites, portail) ----------
// une pièce d'un modèle groupé : triangles gardés par leur centre, posée au sol, à la hauteur voulue
function modelPiece(file,box,h){
  const {geo,map}=bakeTris(file,(x,y,z)=>!box||(x>box[0]&&x<box[1]&&y>box[2]&&y<box[3]&&z>box[4]&&z<box[5]));
  geo.computeBoundingBox();const b=geo.boundingBox,k=h/(b.max.y-b.min.y);geo.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);geo.scale(k,k,k);geo.computeBoundingBox();return {geo,map}
}
// les runes et les vitres bleues brillent : la texture elle-même éclaire, la pierre noire reste noire
const glowMat=(map,k,color=0xffffff)=>new T.MeshStandardMaterial({map,color,roughness:.85,emissive:0x7fa4ff,emissiveMap:map,emissiveIntensity:k});
const CAVE_ROOM={S:14,P:[-.4,37.5],z0:25,z1:51.5};
// portail de Caleïzis : rouge tant que sa partie n'est pas terminée, bleu ensuite ; le tourbillon est découpé dans le modèle
function caveGate(C,cm){
  const S=2.74,[x,z0]=cm(1340,990);let wz=z0+3;for(let n=0;n<40&&C.cell(C.ox+x,C.oz+wz-.25);n++)wz-=.25; // mur sud mesuré
  const VZ=[-.33,-.27],isV=(x,y,z)=>z>VZ[0]&&z<VZ[1]&&Math.abs(x)<.3&&y>-.62&&y<.5;
  const gate=bakeTris('portail-caleizis',(x,y,z)=>!isV(x,y,z)),vort=bakeTris('portail-caleizis',isV),g=new T.Group();
  for(const o of [gate,vort])o.geo.scale(S,S,S);
  g.add(new T.Mesh(gate.geo,new T.MeshStandardMaterial({map:gate.map,roughness:.9,emissive:0x9a7cff,emissiveMap:gate.map,emissiveIntensity:.25})));
  const vm=new T.MeshStandardMaterial({map:vort.map,roughness:.6,emissiveMap:vort.map}),v=new T.Mesh(vort.geo,vm);g.add(v);
  g.position.set(x,.95*S,wz+.66*S);C.group.add(g);
  const [gx,gz]=[C.ox+x,C.oz+wz+.66*S-.1*S],sp=C.glow(x,2.6,wz+1.4*S*.5,0xff6a40,8,.8),L={x:gx,y:2.6,z:gz,c:0xff6a40,i:110};C.lights.push(L);
  for(const dx of [-1.95,1.95])C.solids.push([C.ox+x+dx,C.oz+wz+.5,.9]);C.solids.push([C.ox+x,C.oz+wz+.6,1.2]);
  let st=-1;const part=()=>parts.find(q=>q.id==='c1p8'),paint=d=>{const c=d?0x6fa8ff:0xff5a3a,t=d?0xb8d4ff:0xff8a6a;vm.color.setHex(t);vm.emissive.setHex(c);sp.material.color.setHex(c);L.c=c;st=d};
  C.gate=()=>{const q=part(),d=q?+isDone(q):0;if(d!==st)paint(d);vm.emissiveIntensity=1.1+Math.sin(time*3)*.25}
  C.portal={material:{opacity:0}};
}
// murs de la grotte : la texture des parois runiques de Jo (trois dalles gravées), tuilée du sol au plafond sur tous les murs
function runeWall(){
  let im;lib['paroi-grotte-jumeaux'].scene.traverse(o=>{if(!im&&o.isMesh)im=o.material.map.image});
  const cv=document.createElement('canvas');cv.width=432;cv.height=316;cv.getContext('2d').drawImage(im,556,796,432,316,0,0,432,316);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;return {map,u:6,v:4.4,emi:1.6}
}
function caveModels(C,cm){
  const {S,P}=CAVE_ROOM,W=(x,z)=>[P[0]-x*S,P[1]-z*S],deco=[];
  const put=(o,x,z,R=32)=>{C.group.add(o);deco.push([o,C.ox+x,C.oz+z,R])};
  // la salle : zone complète, posée sol à 0, escalier au sud, arche au nord
  {const {geo,map}=bakeTris('salle1-grotte-jumeaux',()=>true);geo.scale(S,S,S);const m=new T.Mesh(geo,glowMat(map,.4,0xdcdaf2));m.position.set(P[0],.215*S,P[1]);m.rotation.y=Math.PI;C.group.add(m);
   const [ax,az]=W(0,.125);C.solids.push([C.ox+ax,C.oz+az,2.5]);
   C.glow(ax,3.4,az,0x9a8cff,9,.7);C.light(ax,3.4,az,0x8f86ff,130);
   for(const [x,z] of CAVE_LAMPS){const [lx,lz]=W(x,z),f=C.glow(lx,1.5,lz,0xff9a3c,2.4,.9);C.flames.push([f,Math.random()*6]);C.light(lx,1.8,lz,0xffa955,45)}
   const [nx,nz]=W(0,-.62);C.light(nx,3,nz,0x6f9bff,90)}
  const wallX=(lz,d)=>{let x=0;while(C.cell(C.ox+x+d*.25,C.oz+lz)&&Math.abs(x)<12)x+=d*.25;return x};
  // bosquets de stalagmites bleues
  {const {geo,map}=modelPiece('stalagmite-bleue',null,1.7),mat=new T.MeshStandardMaterial({map,color:0xcfe0ff,roughness:.8,emissive:0x2a5a9a,emissiveMap:map,emissiveIntensity:.5});
   for(const [lz,d,k] of [[22.5,-1,2],[53,1,3],[60,-1,4]]){const x=wallX(lz,d),m=new T.Mesh(geo,mat);m.position.set(x-d*.9,0,lz);m.rotation.y=k*1.7;put(m,x,lz,26);C.solids.push([C.ox+x-d*.9,C.oz+lz,1.1])}}
  C.lod=(x,z)=>{C.gate?.();for(const [o,ox,oz,R] of deco)o.visible=Math.hypot(ox-x,oz-z)<R}
}
const CAVE_LAMPS=[[-.28,-.47],[.245,-.47],[-.72,-.157],[.765,-.157],[-.3,.81],[.29,.81]];
const hl=new T.PointLight(0xffd9a8,28,15,2),tl=[0,1,2].map(()=>new T.PointLight(0xffaa55,0,16,2));scene.add(hl,...tl);hl.visible=false;tl.forEach(l=>l.visible=false);
const fadeEl=()=>$('#fade');let warping=false,warpLock=0;
function warp(fn){if(warping)return;warping=true;on=false;fadeEl().style.opacity=1;setTimeout(()=>{fn();fadeEl().style.opacity=0;setTimeout(()=>{warping=false;on=true;warpLock=1.4},380)},420)}
function setSpace(id){
  IN=id?INS[id]:null;const out=!IN,day=!!IN?.day,sk=out||(day&&!IN.night);if(out)for(const k of Object.keys(INS))if(INS[k].day)DZ.drop(k);
  for(const k in INS)INS[k].group.visible=INS[k]===IN;
  sky.material.uniforms.k.value=day?1:0;sky.visible=sk;sun.visible=sk;sun.intensity=day?IN.sunI:3.1;hemi.color.setHex(day&&IN.hemiC||0xe4f1ff);hemi.intensity=out?1.7:day?IN.hemiI:id==='cave'?.95:id==='taverne'?1.5:id==='pachie'?1.5:id==='mine'?1.75:1.2;ren.toneMappingExposure=out?.94:day?(IN.expo||.95):id==='taverne'?1.05:id==='mine'?1.4:1.25;
  scene.fog=sk?new T.Fog(HAZE,day?70:55,day?150:QS[Q].fog):id==='taverne'?new T.Fog(0x1c1008,20,70):new T.Fog(0x0a0a14,id==='mine'?12:5,id==='mine'?70:40);scene.background=sk?null:new T.Color(id==='taverne'?0x1c1008:0x040308);
  hl.visible=!out&&!day;tl.forEach(l=>l.visible=!out&&!day);
  lod.forEach(a=>a.forEach(m=>{m.visible=out}));for(const k of Object.keys(lifeObj)){const v=lifeObj[k];if(v?.visible!==undefined)v.visible=out}
  for(const c of lifeObj.clouds)c.visible=out;lifeObj.birds?.forEach(m=>m.visible=out);
  if(IN?.fogC){scene.fog=new T.Fog(IN.fogC,IN.fogN,IN.fogF);scene.background=new T.Color(IN.fogC);hemi.color.setHex(IN.ambC);hemi.intensity=IN.ambI}
  $('#cave').style.opacity=out?0:day?.22:1;if(!out)banner(IN.name);
}
// ---------- Dassom (chapitre II) : une zone par modèle, chargée seule ----------
const DZ=initDassom({T,scene,INS,lib,load,getQ:()=>Q});
const DASSOM={
  dentree:{id:'dentree',name:'Les portes de Dassom',ox:1500,oz:0,compose:entreeCompose,files:['entree-dassom','entree-dassom-lod','rempart','sol-quartier-teintable','sol-quartier-teintable-lod'],wall:7,hemiI:1.9,sunI:3,expo:1.2,spawn:[0,16],
    exits:[{lx:0,lz:2.2,r:2.2,nom:'Place de la citadelle',to:'dplace',tx:0,tz:10,dir:Math.PI},{lx:0,lz:42,r:2.6,nom:'Bois tendre',out:'dassom'}]},
  dnoble:{id:'dnoble',name:'Le quartier noble',ox:1700,oz:0,compose:nobleCompose,files:['sol-quartier-teintable','sol-quartier-teintable-lod','manoir','maison-tour-campagne','maison-tour-campagne-lod','tour','plantes-lumineuses-brumes','plantes-lumineuses-brumes-lod','lanterne-champignon','lanterne-champignon-lod','auberge','fontaine-majestueuse','banc-quartier-noble','banc-quartier-noble-lod','arbres','pack-jardin-fantaisie'],wall:6,wallFile:'mur-panneau',hemiI:2.7,sunI:2.4,expo:1.3,hemiC:0xfff4dc,spawn:[0,7.8],
    exits:[{lx:0,lz:15.5,r:2.2,nom:'Place de la citadelle',to:'dplace',tx:7.8,tz:-7.8,dir:-Math.PI/4},{lx:0,lz:-15.5,r:2.2,nom:'Grand escalier des myconides',to:'descalier',tx:0,tz:6,dir:Math.PI},{lx:15.5,lz:0,r:2.2,nom:'Temple',to:'dtemple',tx:0,tz:3,dir:Math.PI}]},
  dprimes:{id:'dprimes',name:'Le quartier des primes',ox:1900,oz:0,compose:primesCompose,files:['maison-tour-campagne-lod','maison-simple-brumes','maison-simple-brumes-lod','auberge','griffon-dore','puits','banc-quartier-noble','banc-quartier-noble-lod','plantes-lumineuses-brumes','plantes-lumineuses-brumes-lod','etal-epices-bazar','etal-epices-bazar-lod','sol-quartier-teintable','sol-quartier-teintable-lod','lanterne-champignon','lanterne-champignon-lod'],wall:6,wallFile:'mur-panneau',decor:11,hemiI:1.6,sunI:1.7,spawn:[0,26],exits:[{lx:0,lz:31,r:2.4,nom:'Place de la citadelle',to:'dplace',tx:7.8,tz:7.8,dir:-3*Math.PI/4},{lx:-2,lz:-19.7,r:1.5,nom:'Taverne du Griffon doré',under:'taverne',ulx:0,ulz:3.4,udir:0}]},
  dplace:{id:'dplace',name:'La place de la citadelle',ox:2500,oz:0,compose:placeCompose,files:['sol-quartier-teintable','sol-quartier-teintable-lod','manoir','maison-tour-campagne','maison-tour-campagne-lod','tour','plantes-lumineuses-brumes','plantes-lumineuses-brumes-lod','lanterne-champignon','lanterne-champignon-lod','auberge','fontaine-majestueuse','banc-quartier-noble','banc-quartier-noble-lod','arbres','palais-des-sages-lod','pack-jardin-fantaisie'],wall:6,wallFile:'mur-panneau',hemiI:2.7,sunI:2.4,expo:1.3,hemiC:0xfff4dc,spawn:[0,8],
    exits:[{lx:10.96,lz:-10.96,r:2.2,nom:'Quartier noble',to:'dnoble',tx:0,tz:7.8,dir:Math.PI},{lx:10.96,lz:10.96,r:2.2,nom:'Quartier des primes',to:'dprimes',tx:0,tz:26,dir:Math.PI},{lx:-10.96,lz:-10.96,r:2.2,nom:'Quartier des brumes',to:'dbrumes',tx:0,tz:26,dir:Math.PI},{lx:-10.96,lz:10.96,r:2.2,nom:'Quartier marchand',to:'dmarchand',tx:0,tz:26,dir:Math.PI},{lx:0,lz:-13.2,r:2.2,nom:'La citadelle',to:'dpalais',tx:0,tz:33,dir:Math.PI},{lx:0,lz:13.2,r:2.2,nom:'Portes de Dassom',to:'dentree',tx:0,tz:8,dir:0}]},
  dbrumes:{id:'dbrumes',name:'Le quartier des brumes',ox:3100,oz:0,compose:brumesCompose,files:['sol-grotte-jumeaux','maison-arbre-brumes','maison-arbre-brumes-lod','maison-arbre-brumes-b','maison-arbre-brumes-b-lod','boutique-magique-brumes','maison-simple-brumes','maison-simple-brumes-lod','tour-astronomie-brumes','maison-fee-pachie','maison-fee-pachie-lod','champignon-brumes-myconides','plantes-lumineuses-brumes','plantes-lumineuses-brumes-lod','banc-quartier-noble','banc-quartier-noble-lod','sol-quartier-teintable','sol-quartier-teintable-lod','lanterne-champignon','lanterne-champignon-lod'],wall:6,wallFile:'mur-panneau',hemiI:2.7,sunI:2.4,expo:1.3,hemiC:0xfff4dc,spawn:[0,26],exits:[{lx:0,lz:31,r:2.4,nom:'Place de la citadelle',to:'dplace',tx:-7.8,tz:-7.8,dir:Math.PI/4}]},
  dmarchand:{id:'dmarchand',name:'Le quartier marchand',ox:2700,oz:0,compose:marcheCompose,files:['maison-tour-campagne-lod','maison-simple-brumes','maison-simple-brumes-lod','auberge','manoir','puits','etal-epices-bazar','etal-epices-bazar-lod','forgeron-marchand','forgeron-marchand-lod','etal-fruits-legumes','etal-fruits-legumes-lod','ressources-marchand','ressources-marchand-lod','sol-quartier-teintable','sol-quartier-teintable-lod','lanterne-champignon','lanterne-champignon-lod'],wall:6,wallFile:'mur-panneau',hemiI:2.7,sunI:2.4,expo:1.3,hemiC:0xfff4dc,spawn:[0,26],exits:[{lx:0,lz:31,r:2.4,nom:'Place de la citadelle',to:'dplace',tx:-7.8,tz:7.8,dir:3*Math.PI/4}]},
  descalier:{id:'descalier',name:'Le grand escalier',ox:2900,oz:0,up:4,compose:escalierCompose,files:['arche-pierre-moussue','sol-quartier-teintable','sol-quartier-teintable-lod','mur-panneau','lanterne-champignon','lanterne-champignon-lod','plantes-lumineuses-brumes','plantes-lumineuses-brumes-lod','pack-pierres-desert-alisk','pack-jardin-fantaisie','maison-champignon-myconides-a','maison-champignon-myconides-b','maison-champignon-myconides-b-lod','champignon-brumes-myconides','paroi-roche-mine'],hemiI:2.4,sunI:1.6,expo:1.3,hemiC:0xd8f6e8,spawn:[0,6],exits:[{lx:0,lz:14,r:2.2,nom:'Quartier noble',to:'dnoble',tx:0,tz:-10.5,dir:0},{lx:0,lz:-33.5,r:2.2,nom:'Caverne des myconides',under:'myco',ulx:0,ulz:1.6,udir:0}]},
  dpalais:{id:'dpalais',name:'Le palais des sages',ox:2100,oz:0,file:'palais-des-sages',size:90,up:4,wall:6,extra:['entree-dassom-lod'],fond:{file:'entree-dassom-lod',w:30,z:41},hemiI:2,sunI:2,expo:1.15,spawn:[0,30],exits:[{lx:0,lz:38,r:2.4,nom:'Place de la citadelle',to:'dplace',tx:0,tz:-10,dir:0}]},
  dreve:{id:'dreve',name:'Une zone hors du temps',ox:3500,oz:0,file:'salle1-grotte-jumeaux',size:40,tint:0xd6c8ff,night:1,fogC:0x1c1440,fogN:28,fogF:120,ambC:0xe0d4ff,ambI:3.6,expo:1.15,spawn:[0,0],exits:[{lx:0,lz:15,r:2.4,nom:'Retour à Dassom',to:'dplace',tx:0,tz:8,dir:Math.PI}]},
  dlaby:{id:'dlaby',name:'Le labyrinthe des miroirs',ox:3700,oz:0,compose:labyCompose,files:['mur-miroir-droit','mur-miroir-impasse'],night:1,fogC:0x1c1440,fogN:12,fogF:60,ambC:0xe0d4ff,ambI:3.4,expo:1.15,spawn:[-12,11],exits:[{lx:-12,lz:17,r:1.6,nom:'Retour à Dassom',to:'dplace',tx:0,tz:8,dir:Math.PI}]},
  dbalance:{id:'dbalance',name:'La salle de la balance',ox:3900,oz:0,compose:balanceCompose,files:['balance-monumentale','mur-miroir-droit'],wall:6,wallFile:'mur-miroir-droit',wallH:3.4,night:1,fogC:0x140e30,fogN:14,fogF:60,ambC:0xd8ccff,ambI:3.2,expo:1.15,spawn:[0,12],exits:[{lx:0,lz:16,r:1.8,nom:'Retour à Dassom',to:'dplace',tx:0,tz:8,dir:Math.PI}]},
  dtemple:{id:'dtemple',name:'Le temple',ox:2300,oz:0,file:'temple-standard',size:25,up:4,wall:4,hemiI:1.6,sunI:1.7,spawn:[0,8],exits:[{lx:0,lz:10,r:2.6,nom:'Quartier noble',to:'dnoble',tx:10.5,tz:-2,dir:-1.57}]}};
let dzBusy=false;
async function enterDassom(id,lx,lz,dir){
  if(dzBusy||warping)return;dzBusy=true;
  try{if(!INS[id]){fadeEl().style.opacity=1;await DZ.build(DASSOM[id]);fadeEl().style.opacity=0}}catch(e){console.error(e);fadeEl().style.opacity=0;dzBusy=false;return}
  dzBusy=false;warp(()=>{setSpace(id);arrive(INS[id].ox+lx,INS[id].oz+lz,dir);for(const k of Object.keys(INS))if(INS[k].day&&k!==id)DZ.drop(k)});
}
const TRIGS=[ // entrées et sorties à ciel ouvert
  {k:'mine',u:1354,v:408,r:2.1,to:'mine',lx:0,lz:3.6,dir:0,out:{u:1354,v:408,dx:0,dz:5,dir:0}},
  {k:'caveS',u:612,v:399,r:2.1,to:'cave',lx:0,lz:3.6,dir:0,out:{u:612,v:399,dx:0,dz:5,dir:0}},
  {k:'dassom',u:725,v:732,r:3.4,to:'dentree',lx:0,lz:26,dir:Math.PI,lazy:1,city:1,out:{u:725,v:732,dx:0,dz:-6,dir:Math.PI}}, // la porte de Dassom, au bout du chemin : mène à la cité
  {k:'caveN',u:778,v:230,r:2.6,to:'cave',lx:-84.5,lz:20.7,dir:Math.PI/2,out:{u:778,v:230,dx:7,dz:-1.5,dir:Math.PI/2}}];
// Passages : des portes de la cité mènent aux lieux du chapitre II restés dans le bois tendre (brumes, myconides, caverne, fée Pachié).
// Chaque passage a sa sortie dans une zone de Dassom (lx, lz, arrivée al/az) et son anneau de retour dans le bois tendre (au point de l'étape, décalé de 5 m).
const PASSAGES=[
  {k:'pcaverne',nom:'La caverne',zone:'dnoble',lx:11.6,lz:-6,al:9.2,az:-6,adir:-Math.PI/2,u:612,v:424,wd:[-5,2],odir:Math.PI}];
const trigXZ=t=>[toX(t.u),toZ(t.v)];
for(const q of PASSAGES){DASSOM[q.zone].exits.push({lx:q.lx,lz:q.lz,r:2.2,out:q.k,nom:q.nom});
  TRIGS.push({k:q.k,u:q.u+q.wd[0]/.124,v:q.v+q.wd[1]/.166,r:2.2,to:q.zone,lx:q.al,lz:q.az,dir:q.adir,lazy:1,city:1,out:{u:q.u,v:q.v,dx:-q.wd[0],dz:-q.wd[1],dir:q.odir??Math.PI/2}})}
function arrive(x,z,dir){teleport(x,z);team.forEach(t=>t.dir=dir);yaw=dir+Math.PI}
function outArrive(k){const t=TRIGS.find(a=>a.k===k),[x,z]=trigXZ(t);arrive(x+t.out.dx,z+t.out.dz,t.out.dir)}
function triggers(h,dt){
  if(warpLock>0){warpLock-=dt;return}if(warping||!on||talk)return;
  if(!IN){for(const t of TRIGS){if(t.city&&!cityOn)continue;const [x,z]=trigXZ(t);if(Math.hypot(x-h.x,z-h.z)<t.r){if(t.lazy){enterDassom(t.to,t.lx,t.lz,t.dir);return}warp(()=>{setSpace(t.to);const U=IN;arrive(U.ox+t.lx,U.oz+t.lz,t.dir)});return}}}
  else for(const e of IN.exits){if(Math.hypot(IN.ox+e.lx-h.x,IN.oz+e.lz-h.z)<e.r){if(e.to){enterDassom(e.to,e.tx,e.tz,e.dir);return}if(e.under){const V=INS[e.under];if(V)warp(()=>{setSpace(e.under);arrive(V.ox+e.ulx,V.oz+e.ulz,e.udir||0)});return}warp(()=>{setSpace('');outArrive(e.out)});return}}
}
function underTick(dt,h){
  if(IN.tiles)IN.tiles.update(h.x,h.z);if(IN.lod)IN.lod(h.x,h.z);
  for(const k in INS){const U=INS[k];for(const a of U.actors){a.g.visible=U===IN;if(U===IN){if(Math.hypot(a.x-h.x,a.z-h.z)<9)a.face(h.x,h.z,dt);a.sync(dt)}}}
  if(IN.portal)IN.portal.material.opacity=.5+Math.sin(time*6)*.1+Math.sin(time*13)*.05;if(IN.orb)IN.orb.scale.setScalar(1+Math.sin(time*2)*.04);
  hl.position.set(h.x,3.2,h.z);hl.intensity=(IN.id==='cave'?44:IN.id==='mine'?40:30)+Math.sin(time*7)*1.5;
  const L=IN.lights.map(l=>[Math.hypot(l.x-h.x,l.z-h.z),l]).sort((a,b)=>a[0]-b[0]);
  tl.forEach((q,i)=>{const e=L[i];if(e){q.position.set(e[1].x,e[1].y,e[1].z);q.color.setHex(e[1].c);q.intensity=e[1].i*(1+Math.sin(time*9+i*3)*.06);q.distance=17}else q.intensity=0});
  for(const [f,ph] of IN.flames){f.scale.setScalar(2.4+Math.sin(time*11+ph)*.25+Math.sin(time*17+ph)*.12)}
}
// ---------- Histoire ----------
let curCh=1,ready=false,parts=[],team=[],npc={},beacons={},lead=0,on=false,talk=null,target=null,time=0,yaw=0,pitch=.42,place='',W;
const GS=()=>window.HackeniaStory,doneMap=()=>window.HackeniaPortal?.profile?.()?.story?.done||{};
const isDone=p=>!!doneMap()[p.id];
const nextPart=()=>parts.find(p=>!p.bonus&&!isDone(p)&&p.ch===worldCh);
const anyNext=()=>parts.find(p=>!p.bonus&&!isDone(p));
const open=p=>isDone(p)||!!GS()?.unlocked?.(p.id);
const pos=p=>{const S=SPOTS[p.id],U=S.in&&INS[S.in],D=S.in&&DASSOM[S.in];if(D)return[D.ox+S.px[0],D.oz+S.px[1]];if(S.in){if(!U)return[0,0];const l=U.m(...S.px);return[U.ox+l[0],U.oz+l[1]]}return[toX(S.at[0]),toZ(S.at[1])]};
const spaceOf=p=>SPOTS[p.id].in||'';
const outXZ=p=>{const S=SPOTS[p.id];if(!S.in)return pos(p);const t=DASSOM[S.in]?TRIGS.find(a=>a.k==='dassom'):TRIGS.find(a=>a.to===S.in),[x,z]=trigXZ(t);return[x+t.out.dx,z+t.out.dz]};
// objectif affiché : le point lui-même, sinon la porte qui y mène
// Dassom : prochaine porte à prendre pour aller d'une zone à l'autre (parcours en largeur)
function dzDoor(cur,dst){
  const adj=id=>id===''?TRIGS.filter(t=>t.lazy&&t.city).map(t=>[t.to,()=>trigXZ(t)]).sort((a,b)=>{const h=team[lead],f=v=>{const [x,z]=v[1]();return Math.hypot(x-h.x,z-h.z)};return f(a)-f(b)}):DASSOM[id]?DASSOM[id].exits.filter(e=>!e.under).map(e=>[e.to||'',()=>[DASSOM[id].ox+e.lx,DASSOM[id].oz+e.lz]]):[];
  const seen=new Set([cur]),q=[[cur,null]];
  while(q.length){const [id,first]=q.shift();if(id===dst)return first;for(const [nx,at] of adj(id)){if(seen.has(nx))continue;seen.add(nx);q.push([nx,first||at()])}}return null}
function goal(p){const sp=spaceOf(p),cur=IN?IN.id:'';if(sp===cur)return pos(p);if(DASSOM[cur]&&!sp){ // étape restée dans le bois tendre : on prend le passage le plus proche de l'étape
    const [px,pz]=pos(p),P=PASSAGES.map(q=>[Math.hypot(toX(q.u)-px,toZ(q.v)-pz),q]).sort((a,b)=>a[0]-b[0])[0][1];
    if(P.zone===cur)return [DASSOM[cur].ox+P.lx,DASSOM[cur].oz+P.lz];const d=dzDoor(cur,P.zone);if(d)return d}
  if(DASSOM[sp]||DASSOM[cur]){const d=dzDoor(cur,DASSOM[sp]?sp:'');if(d)return d}const h=team[lead];let c;
  if(IN)c=IN.exits.map(e=>[IN.ox+e.lx,IN.oz+e.lz]);else c=TRIGS.filter(t=>t.to===sp).map(trigXZ);
  return c.sort((a,b)=>Math.hypot(a[0]-h.x,a[1]-h.z)-Math.hypot(b[0]-h.x,b[1]-h.z))[0]}
const num=p=>p.bonus?'★':parts.filter(q=>!q.bonus).indexOf(p)+1;
const bumperClock={value:0},actPt=new T.Vector3();let actAt=null;
function beacon(p){ // bumper arc-en-ciel posé au sol (voir bumper.js)
  const [x,z]=pos(p);let y=0;if(!spaceOf(p)){y=-1e9;for(const [dx,dz] of [[0,0],[2,0],[-2,0],[0,2],[0,-2]])y=Math.max(y,ground(x+dx,z+dz))}
  const bu=makeBumper(T,bumperClock);bu.g.position.set(x,y+.03,z);bu.g.visible=false;scene.add(bu.g);
  beacons[p.id]={bu,y,paint(){const st=isDone(p)?'d':open(p)?'o':'l';if(st!==this.st){this.st=st;bu.set(st)}}};
}
const shown=p=>p.ch===curCh;
// Chapitre II : taverne, quartiers et maisons de Dassom, chargés seulement quand on y arrive
let LIEUX=null,lieuxP=null;
function lieuxInit(){if(!lieuxP)lieuxP=Promise.all(LIEUX_F.map(load)).then(()=>{LIEUX=lieux({T,scene,cityGroup,fit,node,toX,toZ,toU,toV,ground,makeUnder,rockMap,TRIGS,solids,tglow,WATER,Q:()=>Q});for(const k in INS)INS[k].group.visible=INS[k]===IN}).catch(e=>console.error(e));return lieuxP}
function setWorld(ch){worldCh=curCh=ch;cityOn=ch>=2;cityGroup.visible=cityOn;setTrees();if(parts.length&&ready)placeTreasures();if(ch>=2&&ready)lieuxInit()}
const chapterStart=ch=>parts.find(p=>p.ch===ch&&!p.bonus&&!isDone(p))||parts.find(p=>p.ch===ch&&!p.bonus);
function goChapter(ch){const f=chapterStart(ch);if(!f)return;if(ch>=2){setWorld(ch);refresh();enterDassom('dentree',0,26,Math.PI);return}warp(()=>{setSpace('');setWorld(ch);refresh();const [x,z]=outXZ(f);arrive(x,z+(spaceOf(f)?0:4),0)})}
function refresh(){parts.forEach(p=>beacons[p.id].paint());
  if(autoCh){const a=anyNext(),ch=a?a.ch:Math.max(1,...parts.map(p=>p.ch));if(ch!==worldCh){if(ready&&!warping)goChapter(ch);else setWorld(ch)}}
  target=nextPart()||null;$('#qt').textContent=target?target.titre:tr('Aventure 3D terminée');$('#lead').textContent=TEAM[lead][1];$('#chap').textContent=chapLabel();drawMap()}
function start(p,lines=p.intro,post=false){
  $('#act').hidden=true;talk={p,lines,i:0,after:post?'post':p.duel?'duel':'end',ang:yaw};$('#hud').hidden=true;$('#talk').hidden=false;team.forEach(t=>t.play('idle'));say();
}
function say(){const l=talk.lines[talk.i];if(!l)return finish();$('#who').textContent=tr(l.s);$('#line').textContent=tr(l.t);$('#count').textContent=`${talk.i+1} / ${talk.lines.length}`;
  const near=(npc[talk.p.id]||[]).concat(team);talk.who=near.find(a=>a.name===l.s||a.name.startsWith(l.s))||null;aim()}
// Dialogue : cherche un angle où rien ne cache celui qui parle
function aim(){const h=team[lead],[a,b]=pos(talk.p),f=talk.who||{x:(h.x+a)/2,z:(h.z+b)/2},all=[...team,...(npc[talk.p.id]||[])];let best=1e9,by=yaw;
  for(let i=0;i<16;i++){const o=(i&1?1:-1)*Math.ceil(i/2)*Math.PI/8,y=yaw+o;let c=Math.abs(o)*.6;
    for(let d=1.2;d<=7.4;d+=.6){const x=f.x+Math.sin(y)*.9*d,z=f.z+Math.cos(y)*.9*d;if(solids.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]*1.25+.7))c+=6;if(trees.some(t=>Math.abs(t.x-x)<2.4&&Math.abs(t.z-z)<2.4))c+=2;if(ground(x,z)>ground(f.x,f.z)+.6+d*.42)c+=6;if(d<3&&all.some(t=>t!==f&&Math.hypot(t.x-x,t.z-z)<.8))c+=1.5}
    if(f.dir!==undefined)c+=(1-Math.cos(y-f.dir))*1.2;if(c<best){best=c;by=y}}
  yaw=by}
function finish(){
  $('#talk').hidden=true;const p=talk.p,post=talk.after==='post';talk=null;
  if(post){$('#hud').hidden=false;refresh();banner(target?tr('Étape suivante : ')+target.titre:tr('Toute l’aventure en 3D est terminée'));return}
  if(p.duel){window.__m3Duel=p.id;leave();GS().duel(p.id);return}
  GS().complete(p.id);$('#hud').hidden=false;refresh();banner(target?tr('Étape suivante : ')+target.titre:tr('Toute l’aventure en 3D est terminée'));
}
$('#box').onclick=()=>{talk.i++;say()};$('#skip').onclick=()=>finish();
let bt;function banner(t){t=tr(t);const e=$('#place');e.textContent=t;e.style.fontSize=t.length>22?'27px':'';e.classList.add('on');clearTimeout(bt);bt=setTimeout(()=>e.classList.remove('on'),2800)}
// Carte
let miniIn='';
function drawMap(){const box=$('#img');box.querySelectorAll('button').forEach(b=>b.remove());for(const p of parts.filter(shown)){const b=document.createElement('button'),[u,v]=SPOTS[p.id].at;b.style.left=u/15.36+'%';b.style.top=v/10.24+'%';b.textContent=num(p);b.setAttribute('aria-label',p.titre);b.className=isDone(p)?'done':open(p)?'now':'';b.disabled=!isDone(p);b.onclick=()=>{closeMap();goTo(p)};box.append(b)}}
function goTo(p){const sp=spaceOf(p),cur=IN?IN.id:'';if(DASSOM[sp]){const [x,z]=pos(p),D=DASSOM[sp];enterDassom(sp,x-D.ox,z-D.oz+3,Math.PI);return}if(sp===cur&&!sp){teleport(...pos(p));return}warp(()=>{setSpace(sp);if(sp){const [x,z]=pos(p);arrive(x,z-3,0)}else{const [x,z]=outXZ(p);teleport(x,z)}})}
const closeMap=()=>{$('#bigmap').hidden=true;$('#hud').hidden=false;on=true};$('#closemap').onclick=closeMap;
$('#mini').onclick=()=>{on=false;$('#hud').hidden=true;const h=team[lead],e=$('#me');let fx,fy;
  $('#img').classList.toggle('plan',!!IN);$('#img img').src=IN?IN.planUrl:URLX('carte.webp');
  if(IN){const [a,b]=IN.frac(h.x-IN.ox,h.z-IN.oz);fx=clamp(a,0,1);fy=clamp(b,0,1)}else{fx=toU(h.x)/1536;fy=toV(h.z)/1024}
  e.style.left=fx*100+'%';e.style.top=fy*100+'%';$('#bigmap').hidden=false;const p=$('#pan');p.scrollLeft=fx*p.scrollWidth-p.clientWidth/2;p.scrollTop=fy*p.scrollHeight-p.clientHeight/2};
function onRoad(x,z){ // le point du chemin le plus proche : on n’apparaît jamais dans les collines ou dans un arbre
  if(!IN&&(roadDist(x,z)<ZW-1.5||DISCS.some(d=>Math.hypot(x-toX(d[0]),z-toZ(d[1]))<d[2]-1.5)||Math.hypot(x-toX(725),z-toZ(870))<12))return[x,z];let best=[x,z],bd=1e9;
  for(const L of ROAD_LINES)for(let i=0;i<L.length-1;i++){const ax=toX(L[i][0]),az=toZ(L[i][1]),bx=toX(L[i+1][0]),bz=toZ(L[i+1][1]),e=bx-ax,f=bz-az,t=clamp(((x-ax)*e+(z-az)*f)/(e*e+f*f||1),0,1),px=ax+e*t,pz=az+f*t,d=Math.hypot(x-px,z-pz);if(d<bd){bd=d;best=[px,pz]}}
  return best}
let trail=[];function teleport(x,z){team.forEach((t,i)=>{t.x=x+(i?Math.cos(i*1.5)*1.6:0);t.z=z+2+(i?Math.sin(i*1.5)*1.2:0)});team.forEach(t=>collide(t));trail=[];snap=true}
function popup(items){const e=$('#pop');if(!e.hidden){e.hidden=true;return}e.innerHTML='';for(const [label,fn,on] of items){const b=document.createElement('button');b.type='button';b.textContent=label;if(on)b.className='on';b.onclick=()=>{e.hidden=true;fn()};e.append(b)}e.hidden=false}
function setLead(i){if(i===lead)return;const a=team[lead],b=team[i],x=a.x,z=a.z,d=a.dir;a.x=b.x;a.z=b.z;b.x=x;b.z=z;b.dir=d;lead=i;$('#lead').textContent=TEAM[lead][1];trail=[];snap=true}
$('#lead').onclick=()=>popup(TEAM.map((t,i)=>[t[1],()=>setLead(i),i===lead]));
$('#lead').setAttribute('aria-label','Choisir le personnage mis en avant');
const ROMAN=['','I','II','III','IV','V'];
function chapList(){const c=new Set();for(const p of parts)if(open(p))c.add(p.ch);return [...c].sort((a,b)=>a-b)}
function chapLabel(){return tr('Chapitre')+' '+(ROMAN[worldCh]||worldCh)}
$('#chap').onclick=()=>popup(chapList().map(c=>[tr('Chapitre')+' '+(ROMAN[c]||c),()=>{const a=anyNext();autoCh=!!a&&a.ch===c;if(c===worldCh){return}goChapter(c)},c===worldCh]));

// ---------- Commandes ----------
let zoom=1,lastLook=0;const keys=new Set(),kb={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'},joy={id:null,x:0,y:0},look={id:null};
addEventListener('keydown',e=>{if(kb[e.code]&&on){keys.add(kb[e.code]);e.preventDefault()}if(e.code==='Enter'&&document.activeElement?.tagName!=='BUTTON'){if(talk&&!$('#talk').hidden)$('#box').click();else if(!$('#act').hidden)$('#act').click();e.preventDefault()}});
addEventListener('keyup',e=>keys.delete(kb[e.code]));addEventListener('blur',()=>keys.clear());
const cv=$('#m3c'),st=$('#stick'),knob=$('#stick i');let ox=0,oy=0;
const inStick=e=>{const b=st.getBoundingClientRect();return b.width&&Math.hypot(e.clientX-b.x-58,e.clientY-b.y-58)<75};
function stick(e){let x=(e.clientX-ox)/46,y=(e.clientY-oy)/46;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;knob.style.transform=`translate(${x*46}px,${y*46}px)`}
const pts=new Map(),pdist=()=>{const q=[...pts.values()];return Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1])||1};let pinch=0;
cv.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*(1+Math.sign(e.deltaY)*.1),.55,2.4)},{passive:false});
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);const s=inStick(e);if(on&&!talk&&joy.id===null&&s){joy.id=e.pointerId;const b=st.getBoundingClientRect();ox=b.x+58;oy=b.y+58;st.style.transform=`translate(${ox-b.x-58}px,${oy-b.y-58}px)`;stick(e)}else{pts.set(e.pointerId,[e.clientX,e.clientY]);if(look.id===null)Object.assign(look,{id:e.pointerId,x:e.clientX,y:e.clientY});else if(pts.size===2)pinch=pdist()}});
cv.addEventListener('pointermove',e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,[e.clientX,e.clientY]);if(e.pointerId===joy.id)stick(e);else if(pts.size>=2&&pinch){const d=pdist();zoom=clamp(zoom*pinch/d,.55,2.4);pinch=d;look.x=e.clientX;look.y=e.clientY}else if(e.pointerId===look.id){yaw-=(e.clientX-look.x)*.0085;pitch=clamp(pitch+(e.clientY-look.y)*.005,.12,1.05);look.x=e.clientX;look.y=e.clientY;lastLook=time}});
const up=e=>{pts.delete(e.pointerId);pinch=0;if(look.id!==null&&e.pointerId!==look.id&&pts.size===1){const q=[...pts][0];Object.assign(look,{id:q[0],x:q[1][0],y:q[1][1]})}if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;st.style.transform=knob.style.transform=''}if(e.pointerId===look.id)look.id=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);

// ---------- Boucle ----------
const BRIDGE_ROT=0,BRIDGE_DECK=.35,BRIDGE_ARCH=.35,BRIDGES=[]; // ponts à pied : rectangles (x,z,rot,demi-longueur,demi-largeur,hauteur du tablier)
const bridgeY=(x,z)=>{for(const b of BRIDGES){const dx=x-b.x,dz=z-b.z,c=Math.cos(b.rot),s=Math.sin(b.rot),l=dx*s+dz*c,w=dx*c-dz*s;if(Math.abs(l)<=b.hl&&Math.abs(w)<=b.hw)return b.y+(b.arch?b.arch*(1-(l/b.hl)**2):0)}return -1e9};
function walkable(x,z,fx,fz){if(IN)return IN.free(x,z);if(bridgeY(x,z)>-1e8)return true;if(!inZone(x,z))return false;const h=ground(x,z);return h>WATER-.35&&h-ground(fx,fz)<Math.hypot(x-fx,z-fz)*1.25+.01&&Math.abs(x)<92&&z>-72&&z<82}
const TR=1.4;
function step(a,dx,dz,d){ // glisse le long des obstacles
  const L=Math.hypot(dx,dz);dx=dx/L*d;dz=dz/L*d;
  const ox=a.x,oz=a.z;for(const [p,q] of [[dx,dz],[dx,0],[0,dz]])if((p||q)&&walkable(a.x+p,a.z+q,a.x,a.z)){a.x+=p;a.z+=q;break}
  collide(a);if(!IN&&!inZone(a.x,a.z)){a.x=ox;a.z=oz}} // un arbre ne pousse jamais hors de la zone
function collide(a){ // les arbres et les bâtiments sont des obstacles
  const push=(x,z,r)=>{const u=a.x-x,v=a.z-z,l=Math.hypot(u,v)||.01;if(l<r){a.x=x+u/l*r;a.z=z+v/l*r}};
  if(IN){for(const s of IN.solids)push(s[0],s[1],s[2]+.35);return}
  for(let k=0;k<6;k++){for(const s of solids)if(!s.city||cityOn)push(s[0],s[1],s[2]+.35);for(const t of trees)if(Math.abs(t.cx-a.x)<t.r&&Math.abs(t.cz-a.z)<t.r)push(t.cx,t.cz,t.r*.95)} // trois passes : sortir d’un obstacle ne doit pas jeter dans un arbre voisin
}
const want=new T.Vector3(),look3=new T.Vector3();let snap=true;
function tick(dt){
  time+=dt;for(const q of portals){q.ring.material.opacity=.6+.25*Math.sin(time*3);const fq=clamp((Math.hypot(cam.position.x-q.x,cam.position.z-q.z)-5)/9,0,1);q.beam.material.opacity=(.16+.06*Math.sin(time*2.2))*fq*fq*(3-2*fq);q.beam.visible=fq>.01}const h=team[lead];if(LIEUX)LIEUX.tick(h,IN);if(!IN)lifeTick(dt,h);triggers(h,dt);
  if(!IN){treasureTick(dt,h);wlod(h)}else underTick(dt,h);W.river.material.uniforms.t.value=W.lake.material.uniforms.t.value=time;
  let ix=joy.x+(keys.has('r')-keys.has('l')),iy=joy.y+(keys.has('d')-keys.has('u'));const l=Math.min(1,Math.hypot(ix,iy));
  if(on&&!talk&&l>.12){const s=Math.sin(yaw),c=Math.cos(yaw),dx=ix*c+iy*s,dz=-ix*s+iy*c;h.face(h.x+dx,h.z+dz,dt);step(h,dx,dz,SPEED*l*dt);h.a.walk.timeScale=.8+l*.9;h.play('walk');
    if(iy<-.35&&look.id===null&&time-lastLook>1.1){let df=Math.atan2(Math.sin(h.dir+Math.PI-yaw),Math.cos(h.dir+Math.PI-yaw));yaw+=df*Math.min(1,dt*1.7)}}else h.play('idle');
  {const SL=[[-1.5,-1.4],[1.5,-1.4],[-.75,-2.7],[.8,-2.8]],sd=Math.sin(h.dir),cd=Math.cos(h.dir);let n=0;
   for(let i=0;i<team.length;i++){if(i===lead)continue;const f=team[i],[sx,sz]=SL[n++%4],tx=h.x-cd*sx+sd*sz,tz=h.z+sd*sx+cd*sz,d=Math.hypot(tx-f.x,tz-f.z);
    if(d>.45){const sp=Math.min(d,SPEED*(d>3?1.6:1.05)*dt);f.face(tx,tz,dt);f.x+=(tx-f.x)/d*sp;f.z+=(tz-f.z)/d*sp;collide(f);f.a.walk.timeScale=1.4;f.play('walk')}else{f.play('idle');if(talk)f.face(...pos(talk.p),dt);else f.face(h.x+sd*5,h.z+cd*5,dt)}}}
  team.forEach(t=>t.sync(dt));
  bumperClock.value=time;let near=null;for(const p of parts){const [x,z]=pos(p),d=Math.hypot(x-h.x,z-h.z),b=beacons[p.id];const here=spaceOf(p)===(IN?IN.id:'');b.bu.g.visible=here&&d<95&&!talk&&shown(p);if(b.bu.g.visible)b.bu.tick(time,d);if(here&&shown(p)&&d<NEAR&&open(p)&&(!near||p===target))near=p;
    for(const a of npc[p.id]||[]){a.g.visible=here&&d<70&&shown(p);if(a.g.visible){if(d<14)a.face(h.x,h.z,dt);a.sync(dt)}}}
  if(!talk){const b=$('#act');actAt=null;if(near){b.hidden=false;const lab=tr(isDone(near)?'Revoir la partie':'Lancer la partie'),k=lab+'|'+near.titre;if(b.dataset.k!==k){b.dataset.k=k;b.textContent='';const t1=document.createElement('b'),t2=document.createElement('small');t1.textContent=lab;t2.textContent=near.titre;b.append(t1,t2)}b.onclick=()=>start(near);const [ax,az]=pos(near);actAt=[ax,beacons[near.id].y+2.1,az]}else b.hidden=true;
    if(target){const [x,z]=goal(target),d=Math.hypot(x-h.x,z-h.z);$('#qd').textContent=d<NEAR&&spaceOf(target)===(IN?IN.id:'')?tr('Tu y es !'):Math.round(d)+' m';$('#arrow').style.transform=`rotate(${Math.atan2(x-h.x,-(z-h.z))+yaw}rad)`}else{$('#qd').textContent=tr('Explore librement');$('#arrow').style.opacity=.2}
    {const mi=$('#mini');if(IN){if(miniIn!==IN.id){miniIn=IN.id;mi.classList.add('in');mi.style.backgroundImage=`url(${IN.planUrl})`;{let H=Math.round(122*IN.asp),Wd=122;if(H>140){Wd=Math.round(122*140/H);H=140}mi.style.height=H+'px';mi.style.width=Wd+'px'}mi.style.backgroundSize='100% 100%';mi.style.backgroundPosition='center'}
   const [a,b]=IN.frac(h.x-IN.ox,h.z-IN.oz),d=$('#mdot');d.style.left=clamp(a*100,0,100)+'%';d.style.top=clamp(b*100,0,100)+'%'}
  else{if(miniIn){miniIn='';mi.classList.remove('in');mi.style.backgroundImage='';mi.style.height='';mi.style.backgroundSize=''}const mu=toU(h.x),mv=toV(h.z);mi.style.backgroundPosition=`${52-mu*440/1536-3}px ${52-mv*440/1536-3}px`}}
    let z=IN?IN.name:zone(h.x,h.z);if(z==='Dassom'&&worldCh<2)z='Le Bois tendre';if(on&&z!==place){place=z;if(z)banner(z)}}
  // caméra
  let far=talk?6.4:(cam.aspect<1?15:13)*zoom;const p=talk?.46:pitch;let f=h;if(talk){const [a,b]=pos(talk.p);f=talk.who||{x:(h.x+a)/2,z:(h.z+b)/2,h:1.8}}
  const gy=IN?(IN.gy?IN.gy(f.x,f.z):0):Math.max(ground(f.x,f.z),WATER-.5);if(IN){for(let d=1.4;d<=far;d+=.5){const x=f.x+Math.sin(yaw)*Math.cos(p)*d,z=f.z+Math.cos(yaw)*Math.cos(p)*d;if(IN.camFree?!IN.camFree(x,z,gy+1.4+Math.sin(p)*d):!IN.cell(x,z)||IN.ch(x,z)<1.4+Math.sin(p)*d+.6){far=Math.max(2.6,d-.9);break}}}else for(let d=1.4;d<=far;d+=.4){const x=f.x+Math.sin(yaw)*Math.cos(p)*d,z=f.z+Math.cos(yaw)*Math.cos(p)*d;if(ground(x,z)+.8>gy+1.5+Math.sin(p)*d||ARCHES.some(q=>Math.abs(q[0]-x)<q[2]&&Math.abs(q[1]-z)<q[3])||1.4+Math.sin(p)*d<4.2&&solids.some(q=>q[2]>=1.9&&Math.hypot(q[0]-x,q[1]-z)<q[2]+.5)){far=Math.max(2.2,d-.8);break}} // la caméra se rapproche devant une falaise
  want.set(f.x+Math.sin(yaw)*Math.cos(p)*far,gy+(talk?.9:1.4)+Math.sin(p)*far,f.z+Math.cos(yaw)*Math.cos(p)*far);
  if(IN&&IN.ceil){const c=IN.ceil(want.x,want.z),ch=IN.ceil(f.x,f.z);if(ch!=null)want.y=Math.min(want.y,IN.gy(want.x,want.z)+3.4);if(c!=null)want.y=Math.min(want.y,c-.3)}
  if(IN){if(!IN.camFree)want.y=Math.min(want.y,IN.ch(want.x,want.z)-.55)}else for(let i=1;i<=4;i++){const q=i/4,x=f.x+(want.x-f.x)*q,z=f.z+(want.z-f.z)*q;want.y=Math.max(want.y,ground(x,z)+1.2)}
  look3.set(f.x,gy+(talk?0:1.7),f.z);const k=snap?1:1-Math.exp(-dt*(talk?4:15));cam.position.lerp(want,k);lookAt.lerp(look3,snap?1:1-Math.exp(-dt*(talk?5:22)));snap=false;cam.lookAt(lookAt);
  {const b=$('#act');let ok=false;if(actAt&&!b.hidden){cam.updateMatrixWorld();actPt.set(...actAt).project(cam);if(actPt.z<1&&Math.abs(actPt.x)<1.1){const W=innerWidth,H=innerHeight,px=clamp((actPt.x+1)/2*W,110,W-110),py=clamp((1-actPt.y)/2*H,90,H-210);b.style.left=px+'px';b.style.top=py+'px';ok=true}}b.classList.toggle('anch',ok)} // le bouton flotte au-dessus du bumper
  sky.position.copy(cam.position);if(!IN||IN.day){const gh=IN?IN.gy(h.x,h.z):ground(h.x,h.z);sun.position.set(h.x+28,gh+42,h.z+20);sun.target.position.set(h.x,gh,h.z)}
  if(!IN&&(lodT-=dt)<=0){lodT=.12;updateForest()}
}
let last=0,slow=0,frames=0;
function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000||0;last=t;if(ROOT.hidden)return;tick(Math.min(.05,raw));ren.render(scene,cam);
  if(on&&!talk&&raw<.5){slow+=raw;if(++frames===90){const f=slow/90;frames=slow=0;if(f>.034&&Q<3){Q++;try{localStorage.setItem(QKEY,String(Q))}catch{}applyQ()}}}} // s'adapte aux téléphones modestes

const SPOT_IDS=Object.keys(SPOTS);
function gameParts(){const sp=text=>{const m=/^(.*?)\s*:\s*(.+)$/.exec(text);return m?m[2]:text};
  return (GS()?.parts||[]).filter(p=>SPOT_IDS.includes(p.id)).map(p=>({id:p.id,titre:tr(sp(p.title)),bonus:!!p.optional,ch:p.chapter||1,duel:p.duel?.foe||'',intro:p.intro||[],victory:p.victory||[],lose:p.lose||[]}))}
async function boot(){
  try{
    const D=['chaumiere-bois','chaumiere-pierre','chaumiere-mixte','maison-hacko','auberge','herboriste','manoir','moulin','tour','rempart','fontaine-majestueuse','wagonnet','puits','entree-berdesa','pont-traversee-eau','cristal-geant','arche-glace','cathedrale','village','divers','sousbois','cristaux','entree-mine','porche-mine','paroi-roche-mine','sol-mine','rails-pieces','torche','entree-dassom','roche-standard','set-arbres-couleurs','set-arbres-mid','set-arbres-far','set-arbres-loin','set-arbres-doux','source-elementaire-b','barque','cerf','cheval','chat','poule','salle1-grotte-jumeaux','paroi-grotte-jumeaux','sol-grotte-jumeaux','stalagmite-bleue','structures-magiques','portail-caleizis','coffre-classique','beau-coffre','beau-coffre-lod','etal-fruits-legumes','etal-fruits-legumes-lod','entree-mine-lod','entree-dassom-lod'];
    const H=TEAM.flatMap(t=>[t[0],t[0]+'-walk']);total=D.length+H.length;
    const [list]=await Promise.all([fetch(URLX('arbres.json')).then(r=>r.json()),...[...D,...H].map(load)]);
    parts=gameParts();{const a=anyNext();worldCh=curCh=a?a.ch:Math.max(1,...parts.map(p=>p.ch));cityOn=worldCh>=2;cityGroup.visible=cityOn}W=build(scene,list);forest(list);decorate();buildUnder();lifeInit();placeTreasures();applyQ();
    team=TEAM.map(t=>new Actor(...t,true));parts.forEach(beacon);const prev=parts.filter(p=>isDone(p)&&!p.bonus&&p.ch===worldCh).pop();
    {const f=chapterStart(worldCh),q=parts.filter(p=>isDone(p)&&!p.bonus&&p.ch===worldCh).pop();
     if(worldCh>=2){ // au chapitre II on vit dans la cité : à la dernière étape faite si elle s'y trouve, sinon à la porte
       const D=q&&DASSOM[spaceOf(q)];dzStart=D?{id:spaceOf(q),lx:pos(q)[0]-D.ox,lz:pos(q)[1]-D.oz+3,dir:Math.PI}:{id:'dentree',lx:0,lz:26,dir:Math.PI};
       {const t=TRIGS.find(a=>a.k==='dassom'),[x,z]=trigXZ(t);teleport(x+t.out.dx,z+t.out.dz)}}
     else if(q)teleport(...onRoad(...outXZ(q)));else teleport(toX(722),toZ(795))}
    refresh();tick(0);
    $('#go').disabled=false;$('#go').textContent=tr(prev?'Reprendre le voyage':'Partir à l’aventure');requestAnimationFrame(loop);
    // les autres personnages arrivent pendant que l'on joue
    for(const p of parts){npc[p.id]=[];for(const [id,name,h,dx,dz] of SPOTS[p.id].who||[]){await load(id);const a=new Actor(id,tr(name),h);const [x,z]=pos(p);a.x=x+dx;a.z=z+dz;a.sync(0);npc[p.id].push(a)}}
    for(const k in INS){const U=INS[k];for(const [id,name,h,px,py,dir] of U.amb||[]){await load(id);const a=new Actor(id,tr(name),h),l=U.m(px,py);a.x=U.ox+l[0];a.z=U.oz+l[1];a.dir=dir;a.g.visible=false;U.actors.push(a)}}
    ready=true;if(worldCh>=2)lieuxInit();
  }catch(e){console.error(e);$('#go').textContent=tr('Le chargement a échoué : recharge la page')}
}
let booted=null,dzStart=false;
const music=new Audio(URLX('musique.mp3'));music.loop=true;music.volume=.35;
const musicOn=()=>{try{return window.HackeniaSettings?.get?.().music!==false}catch{return true}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause();else if(on&&!ROOT.hidden&&musicOn())music.play().catch(()=>{})});
function playMusic(){if(musicOn())music.play().catch(()=>{})}
$('#go').onclick=()=>{$('#start').hidden=true;$('#hud').hidden=false;on=true;playMusic();if(dzStart&&!IN){const z=dzStart;dzStart=false;enterDassom(z.id,z.lx,z.lz,z.dir)}};
// ---------- Entrée et sortie du monde 3D ----------
let pending=null;
function post(id,kind){pending={id,kind};enter()}
function runPending(){if(!pending||!parts.length)return;const {id,kind}=pending;pending=null;const p=parts.find(x=>x.id===id);if(!p)return;
  let lines=kind==='victory'?p.victory:p.lose;if(!lines?.length)lines=kind==='victory'?[]:[{s:'Voix off',t:'Ce duel est perdu… Reprenez votre souffle et retentez votre chance.'}];
  if(!lines.length){refresh();return}start(p,lines,true)}
function enter(){
  if(!ROOT.hidden&&booted){runPending();return}
  ROOT.hidden=false;document.body.classList.add('m3-open');size();
  if(!booted)booted=boot();
  else{refresh();$('#hud').hidden=false;$('#talk').hidden=true;$('#start').hidden=true;on=true;playMusic();snap=true;applyQ();runPending()}
}
function leave(){on=false;ROOT.hidden=true;document.body.classList.remove('m3-open');music.pause()}
function quit(){leave();try{localStorage.setItem('hackenia-story-view','map')}catch{}window.HackeniaPortal?.open('story')}
$('#quit').onclick=quit;
window.HackeniaMonde3D={forestN:()=>lastN,big:()=>{const a=[],fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));scene.traverseVisible(o=>{if(o.isMesh&&(o.isInstancedMesh||fr.intersectsObject(o))){const g=o.geometry,n=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);let p=o,path=[];for(let i=0;i<4&&p;i++){path.push(p.name||p.type);p=p.parent}a.push([Math.round(n),path.join('<')])}});a.sort((x,y)=>y[0]-x[0]);return a.slice(0,14)},rinfo:()=>({tri:ren.info.render.triangles,calls:ren.info.render.calls,tex:ren.info.memory.textures,geo:ren.info.memory.geometries}),texMem:()=>{const s=new Set;let b=0;scene.traverseVisible(o=>{for(const m of [].concat(o.material||[]))for(const k in m){const t=m[k];if(t&&t.isTexture&&t.image&&!s.has(t)){s.add(t);b+=(t.image.width||0)*(t.image.height||0)*4*1.33}}});return [s.size,Math.round(b/1048576)]},gxz:(x,z)=>ground(x,z),water:()=>WATER,treasures:()=>TRES.items.map(i=>[i.id,i.kind,+i.x.toFixed(1),+i.z.toFixed(1),i.state,+i.g.position.y.toFixed(2),i.g.visible,i.chest?new T.Box3().setFromObject(i.chest).getSize(new T.Vector3()).toArray().map(v=>+v.toFixed(2)):null]),treeList:()=>trees.map(t=>({k:t.k,h:t.h,x:t.x,z:t.z,cx:t.cx,cz:t.cz,r:t.r})),team:()=>team.map(a=>[a.x,a.z]),goXZ:(x,z,y=0)=>{if(IN)setSpace('');yaw=y;teleport(x,z)},walkTest:(x,z,dx,dz,n,d)=>{const a={x,z};for(let i=0;i<n;i++)step(a,dx,dz,d);return [a.x,a.z]},toXZ:(u,v)=>[toX(u),toZ(v)],pos:()=>{const h=team[lead];return[h.x,h.z]},walk:(id,x,z)=>{const U=INS[id];return !!U&&U.free(U.ox+x,U.oz+z)},treesXZ:()=>trees.map(t=>[t.cx,t.cz,t.r]),zoneAt:(x,z)=>inZone(x,z),enter,leave,quit,post,quality:n=>{Q=Math.min(3,Math.max(0,n|0));try{localStorage.setItem(QKEY,String(Q))}catch{}applyQ()},go:(u,v,y=0)=>{if(IN)setSpace('');yaw=y;teleport(toX(u),toZ(v))},dassom:(id,lx,lz,dir=0)=>enterDassom(id,lx,lz,dir),inside:(id,lx,lz,dir=0)=>{setSpace(id);arrive(INS[id].ox+lx,INS[id].oz+lz,dir)},reachIn:(id,a,b)=>{const U=INS[id],A=U.m(...a),B=U.m(...b),R=.5,seen=new Set,Qu=[[U.ox+A[0],U.oz+A[1]]],key=(x,z)=>Math.round(x/R)+','+Math.round(z/R);seen.add(key(...Qu[0]));let n=0;while(Qu.length&&n++<200000){const [x,z]=Qu.shift();if(Math.hypot(x-U.ox-B[0],z-U.oz-B[1])<1.5)return n;for(const [dx,dz] of [[R,0],[-R,0],[0,R],[0,-R]]){const X=x+dx,Z=z+dz,k=key(X,Z);if(seen.has(k))continue;seen.add(k);if(U.free(X,Z)&&!U.solids.some(q=>Math.hypot(q[0]-X,q[1]-Z)<q[2]+.35))Qu.push([X,Z])}}return -n},insidePx:(id,x,y,dir=0)=>{setSpace(id);const l=INS[id].m(x,y);arrive(INS[id].ox+l[0],INS[id].oz+l[1],dir)},trigs:()=>TRIGS.map(t=>[t.k,...trigXZ(t)]),goM:(x,z,y=0)=>{yaw=y;teleport(x,z)},reach:(x0,z0,x1,z1)=>{const R=.5,free=(x,z)=>{if(!walkable(x,z,x,z))return false;for(const q of solids)if(Math.hypot(q[0]-x,q[1]-z)<q[2]+.35)return false;for(const t of trees)if(Math.abs(t.x-x)<t.r&&Math.abs(t.z-z)<t.r&&Math.hypot(t.x-x,t.z-z)<t.r*.95)return false;return true},seen=new Set,Q=[[x0,z0]],key=(x,z)=>Math.round(x/R)+','+Math.round(z/R);seen.add(key(x0,z0));let n=0;while(Q.length&&n++<400000){const [x,z]=Q.shift();if(Math.hypot(x-x1,z-z1)<2)return n;for(const [dx,dz] of [[R,0],[-R,0],[0,R],[0,-R]]){const X=x+dx,Z=z+dz,k=key(X,Z);if(seen.has(k))continue;seen.add(k);if(free(X,Z)&&Math.abs(ground(X,Z)-ground(x,z))<.7)Q.push([X,Z])}}return -n},pos2:id=>pos(parts.find(p=>p.id===id)),gh:(u,v)=>ground(toX(u),toZ(v)),lodInfo:()=>lod[0].map(m=>{m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;const a=m.geometry.attributes.position;const R=[0,.1,.2,.3,.5,.8].map(f=>{let r=0;for(let i=0;i<a.count;i++){const y=a.getY(i);if(y>=f&&y<f+.1)r=Math.max(r,Math.hypot(a.getX(i),a.getZ(i)))}return r.toFixed(3)});return [b.max.x-b.min.x,b.max.y,R.join(',')]}),tr:()=>trees.map(t=>[t.x,t.z,t.r,t.h]),src:()=>TRES.items.map(i=>[i.x,i.z,i.kind]),planUrl:id=>INS[id].planUrl,view:()=>({wc:worldCh,nt:trees.length,inn:IN&&IN.id,tres:TRES.items.map(i=>[i.id,i.kind,i.state,Math.round(i.x),Math.round(i.z)]),total:TRES.total,q:Q,parts:parts.length,hero:team[lead]&&[team[lead].x,team[lead].z],talk:!!talk}),goalXZ:()=>{const p=anyNext();return p?goal(p):null},get active(){return !ROOT.hidden}};

