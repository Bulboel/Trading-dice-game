import * as T from 'three';
import {GLTFLoader} from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
import {clone} from '../vendor/three/examples/jsm/utils/SkeletonUtils.js';
import {build,ground,zone,toX,toZ,toU,toV,WATER,clamp,smooth} from './terrain.js';

const BASE_URL=new URL('./',import.meta.url),V=new URL(import.meta.url).search,URLX=f=>new URL(f,BASE_URL).href+V;
const tr=x=>{try{return window.HackeniaI18n?.t?.(x)??x}catch{return x}};
const ROOT=document.createElement('div');ROOT.id='m3';ROOT.hidden=true;{const l=document.createElement('link');l.rel='stylesheet';l.href=URLX('monde.css');document.head.append(l)}
ROOT.innerHTML=`<canvas id="m3c" aria-label="Le monde de Hackénia en 3D"></canvas>
<div id="hud" hidden>
 <div id="quest"><svg id="arrow" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 3 28 29 17 23 6 29Z" fill="#e0559a" stroke="#2b1c10" stroke-width="2.5" stroke-linejoin="round"/></svg><div><b class="t" id="qt"></b><span id="qd"></span></div></div>
 <button id="quit" type="button">✕ Quitter</button>
 <button id="mini" type="button" aria-label="Ouvrir la carte"></button>
 <button id="lead" type="button" aria-label="Changer de personnage"></button>
 <div id="place" class="t" role="status"></div>
 <div id="stick"><i></i></div>
 <button id="act" type="button" hidden></button>
</div>
<div id="talk" hidden><div id="tools"><button id="skip" type="button">Passer la scène</button><span id="count"></span></div><button id="box" type="button"><b class="t" id="who"></b><p id="line"></p></button></div>
<div id="bigmap" class="full" hidden><div id="sheet"><div id="pan"><div id="img"><img src="CARTE" alt="Carte du Bois tendre"><i id="me"></i></div></div><p>Touche une étape terminée pour y retourner.</p><button class="go" id="closemap" type="button">Fermer la carte</button></div></div>
<div id="start" class="full"><div class="card"><h1 class="t">Hackénia</h1><p><b>Chapitre I, à pied.</b> Pars de Dassom avec la troupe et rejoins le lac rose. Chaque partie de l’histoire t’attend à sa vraie place.</p><p>Pouce gauche pour marcher, glisse à droite pour tourner la vue. Au clavier : flèches ou ZQSD, et Entrée pour agir.</p><button class="go" id="go" type="button" disabled>Chargement du monde…</button></div></div>`.replace('CARTE',URLX('carte.webp'));document.body.append(ROOT);
{const w=document.createTreeWalker(ROOT,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();){const t=n.nodeValue.trim();if(t)n.nodeValue=n.nodeValue.replace(t,tr(t))}ROOT.querySelectorAll('[aria-label],[alt]').forEach(e=>{for(const k of ['aria-label','alt'])if(e.hasAttribute(k))e.setAttribute(k,tr(e.getAttribute(k)))})}
const $=s=>ROOT.querySelector(s),R=Math.random,TAU=Math.PI*2;
// ---------- Contenu : à modifier pour les autres chapitres ----------
const TEAM=[['bolduc','Bolduc',1.95],['grimgors','Grimgors',1.6],['jhimm','Jhimm',1.9],['kala','Kala',1.85],['eberien','Ébérien',1.85]];
const SPOTS={ // place de chaque partie sur la carte peinte, et personnages qui y attendent
  c1p1:{at:[722,770],who:[['kayla','Kayla',1.8,-2,-1],['hilam','Hilam',1.85,2,-1]]}, c1p2:{at:[690,640]},
  c1p3:{at:[795,470]}, c1p4:{at:[1118,464]}, c1p5:{at:[1322,428],who:[['araignee','L’araignée géante',2.6,0,-3]]},
  c1p6:{at:[634,546],who:[['loup','Loup',1.2,-2.5,-2],['loup','Loup',1.2,2.5,-2],['loup','Loup',1.2,0,-3.5]]},
  c1p6bis:{at:[596,506],who:[['ven','Ven',1.85,0,-2.5]]}, c1p6bonus:{at:[752,446],who:[['jordan','Jordan',1.3,0,-2]]},
  c1p7:{at:[607,428],who:[['fantome','Soldats fantomatiques',1.9,-2,-3],['fantome','Soldats fantomatiques',1.9,1.6,-3]]},
  c1p8:{at:[754,262],who:[['caleizis','Caleïzis',2.1,2.4,-1]]}, c1p8bis:{at:[838,229],who:[['balai','Messire Balai',1.5,1.8,-1.5]]},
  c1p9:{at:[985,218],who:[['gardienne','Gardienne du lac',2.1,-2,-2],['gardienne','Gardienne du lac',2.1,2,-2]]}, c1p10:{at:[905,226]}
};
const SPEED=8.5,NEAR=4.2;

// ---------- Rendu ----------
const ren=new T.WebGLRenderer({canvas:$('#m3c'),antialias:true,powerPreference:'high-performance'});
let ratio=Math.min(devicePixelRatio,1.75);ren.setPixelRatio(ratio);ren.shadowMap.enabled=true;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=.94;
const scene=new T.Scene(),HAZE=0xcfe2ea;scene.fog=new T.Fog(HAZE,55,165);
const lookAt=new T.Vector3();
const cam=new T.PerspectiveCamera(55,1,.2,400);
scene.add(new T.HemisphereLight(0xe4f1ff,0x7d6a3c,1.7));
const sun=new T.DirectionalLight(0xffe3b0,3.1);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:5,far:110});sun.shadow.bias=-.0008;sun.shadow.normalBias=.08;scene.add(sun,sun.target);
const sky=new T.Mesh(new T.SphereGeometry(300,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){vec3 h=vec3(.62,.75,.82),z=vec3(.16,.42,.74),s=normalize(vec3(.5,.55,.35));vec3 c=mix(h,z,smoothstep(0.,.55,p.y));c+=vec3(1.,.75,.4)*pow(max(dot(normalize(p),s),0.),24.)*.35;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));scene.add(sky);
function size(){if(ROOT.hidden)return;ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?64:50;cam.updateProjectionMatrix()}addEventListener('resize',size);size();

// ---------- Modèles ----------
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),lib={};let done=0,total=1;
const load=n=>lib[n]??=loader.loadAsync(URLX('m/'+n+'.glb')).then(g=>{lib[n]=g;$('#go').style.setProperty('--p',++done/total*100+'%');return g});
function fit(obj,h,shadow=true){
  obj.updateMatrixWorld(true);const b=new T.Box3().setFromObject(obj),s=h/(b.max.y-b.min.y),c=b.getCenter(new T.Vector3()),w=new T.Group(),g=new T.Group();
  obj.position.x-=c.x;obj.position.y-=b.min.y;obj.position.z-=c.z;w.scale.setScalar(s);w.add(obj);g.add(w);
  g.traverse(o=>{if(o.isMesh){o.castShadow=shadow;o.receiveShadow=true;if(o.isSkinnedMesh)o.frustumCulled=false}});return g;
}
const node=(file,name)=>{const s=lib[file].scene;if(!name)return s.clone();const o=s.getObjectByName(name).clone();o.position.set(0,0,0);return o};
const solids=[];
function put(file,h,u,v,{rot=0,r=0,name,sink=.1,x=0,z=0}={}){const o=fit(node(file,name),h),X=toX(u)+x,Z=toZ(v)+z;o.position.set(X,ground(X,Z)-sink,Z);o.rotation.y=rot;scene.add(o);if(r)solids.push([X,Z,r]);o.updateMatrixWorld(true);o.traverse(q=>q.matrixAutoUpdate=false);return o}

class Actor{
  constructor(id,name,h,walk){const s=lib[id];this.name=name;this.h=h;this.g=fit(clone(s.scene),h);this.mix=new T.AnimationMixer(this.g);this.a={idle:s.animations[0]&&this.mix.clipAction(s.animations[0])};if(walk)this.a.walk=this.mix.clipAction(lib[id+'-walk'].animations[0]);this.x=this.z=0;this.dir=0;this.play('idle');scene.add(this.g)}
  play(k){if(this.cur===k||!this.a[k])return;const o=this.a[this.cur];this.cur=k;this.a[k].reset().play();if(o)o.crossFadeTo(this.a[k],.2,false)}
  face(x,z,dt){let d=Math.atan2(x-this.x,z-this.z)-this.dir;d=Math.atan2(Math.sin(d),Math.cos(d));this.dir+=d*Math.min(1,dt*9)}
  sync(dt){this.g.position.set(this.x,Math.max(ground(this.x,this.z),WATER-.5),this.z);this.g.rotation.y=this.dir;this.mix.update(dt)}
}

// ---------- Forêt : arbres détaillés tout près, légers au loin ----------
const KINDS=['arbre-vert','sapin-vert','arbre-orange','arbre-violet'];let trees=[],lod=[],lodT=0;
function forest(list){
  let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  trees=list.map(([u,v])=>{const q=rnd(),k=q<.68?0:q<.9?1:q<.96?2:3,h=(k===1?7:6)*(.8+rnd()*.5),x=toX(u),z=toZ(v);return{x,z,k,m:new T.Matrix4().compose(new T.Vector3(x,ground(x,z)-.15,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rnd()*TAU),new T.Vector3(h,h,h))}}).filter(t=>ground(t.x,t.z)>.9);
  lod=['arbres','arbres-loin'].map((f,i)=>KINDS.map(n=>{const o=node(f,n);let mesh;o.updateMatrixWorld(true);o.traverse(q=>{if(q.isMesh)mesh=q});const g=mesh.geometry.clone(),src=mesh.geometry.attributes.position,p=new Float32Array(src.count*3),v=new T.Vector3();for(let j=0;j<src.count;j++)v.fromBufferAttribute(src,j).applyMatrix4(mesh.matrixWorld).toArray(p,j*3);g.setAttribute('position',new T.BufferAttribute(p,3));g.computeBoundingBox();const b=g.boundingBox,h=b.max.y-b.min.y;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.scale(1/h,1/h,1/h);
    mesh.material.color.set(0xc4cbb4);const im=new T.InstancedMesh(g,mesh.material,i?trees.length:60);im.count=0;im.castShadow=true;im.receiveShadow=!i;im.frustumCulled=false;scene.add(im);return im}));
}
const dirV=new T.Vector3();
function updateForest(){
  cam.getWorldDirection(dirV);const n=[[0,0,0,0],[0,0,0,0]];
  for(const t of trees){const a=t.x-cam.position.x,b=t.z-cam.position.z,d=Math.hypot(a,b);if(d<3.5||d>125||(d>24&&(a*dirV.x+b*dirV.z)/d<.25))continue;if(d<16){const hx=lookAt.x-cam.position.x,hz=lookAt.z-cam.position.z,q=clamp((a*hx+b*hz)/(hx*hx+hz*hz||1),0,.93);if(Math.hypot(a-hx*q,b-hz*q)<3.3)continue}const i=d<22&&n[0][t.k]<60?0:1;lod[i][t.k].setMatrixAt(n[i][t.k]++,t.m)}
  lod.forEach((l,i)=>l.forEach((m,k)=>{m.count=n[i][k];m.instanceMatrix.needsUpdate=true}));
}

// ---------- Décor ----------
function decorate(){
  const C=[725,870];
  for(let i=0;i<14;i++){const a=i/14*TAU,x=Math.cos(a)*12.6,z=Math.sin(a)*12.6;if(Math.abs(x)<3)continue;put('rempart',2.6,...C,{name:'rempart',x,z,rot:-a+Math.PI/2,r:1.5,sink:.3})}
  for(const a of [-Math.PI/2-.3,-Math.PI/2+.3,Math.PI/2-.3,Math.PI/2+.3,0,Math.PI,.78,2.36,-.78,-2.36])put('tour',5.6,...C,{x:Math.cos(a)*12.6,z:Math.sin(a)*12.6,rot:a,r:1.3,sink:.3});
  put('cathedrale',9.5,...C,{x:-6.2,z:-3.6,rot:.7,r:3});put('manoir',6.6,...C,{x:6.4,z:-3.8,rot:-.8,r:2.8});put('fontaine-majestueuse',2.4,...C,{r:1.5,z:.5});
  put('auberge',4.4,...C,{x:-7.4,z:4,rot:1.9,r:2});put('herboriste',3.8,...C,{x:7.6,z:3.6,rot:-1.8,r:1.9});put('maison-hacko',3.8,...C,{x:4.6,z:8,rot:-2.6,r:1.7});put('chaumiere-pierre',3.6,...C,{x:-4.6,z:8.4,rot:2.6,r:1.7});
  for(const x of [-2.4,2.4])put('village',2.6,...C,{name:'banniere',x,z:-10.4,r:.3});
  put('divers',2.2,727,985,{name:'pont-pierre',sink:.9,rot:Math.PI/2});
  // cabane du vieux fermier
  put('chaumiere-bois',4.2,792,434,{rot:-.2,r:2.2});put('puits',2,832,444,{r:1});for(const x of [-3,-1,1])put('village',.9,740,432,{name:'barriere-bois',x});
  // Berdésa et la mine
  put('chaumiere-bois',4.4,1145,436,{rot:.5,r:2.1});put('chaumiere-mixte',4.2,1190,420,{rot:0,r:2});put('auberge',4.8,1236,412,{rot:0,r:2.2});put('chaumiere-pierre',4,1282,428,{rot:-.7,r:2});put('chaumiere-bois',4,1196,496,{rot:2.8,r:2});put('maison-hacko',4,1262,492,{rot:-2.8,r:1.9});put('moulin',7,1105,415,{rot:.3,r:2.2});put('puits',2.2,1222,452,{r:1});
  put('village',5.6,1354,408,{name:'arche',rot:-.5,sink:.2});put('wagonnet',1.3,1338,446,{rot:.6,r:.8});put('village',1.1,1352,440,{name:'tonneau',r:.5});put('village',1.6,1326,412,{name:'brasero',r:.4});
  // grotte des jumeaux : porte, cristaux et braseros dans le défilé
  put('village',6.2,612,398,{name:'arche',rot:.15,sink:.2});for(const [u,v] of [[588,404],[640,402]])put('village',1.7,u,v,{name:'brasero',r:.4});
  [[590,372],[684,352],[640,310],[738,300],[694,262]].forEach(([u,v],i)=>put(i%2?'cristaux':'cristal-geant',i%2?2.2:3,u,v,{name:i%2?['cristal-a','cristal-f'][i>>1&1]:undefined,r:1,rot:i}));
  put('arche-glace',7,772,254,{rot:-.75,sink:.2});
  // campement du lac rose
  put('divers',2.4,868,241,{name:'tente-a',rot:2.6,r:1.3});put('divers',2.2,822,241,{name:'tente-b',rot:.6,r:1.3});put('village',1.5,850,236,{name:'brasero',r:.4});
  let s=11;const rnd=()=>(s=s*16807%2147483647)/2147483647,bits=[['sousbois','fougere',.8],['sousbois','rochers-a',.9],['sousbois','champignons-rouges',.6],['divers','rocher-buissons',1.3],['divers','buisson-a',1.1],['sousbois','souche-couchee',.8],['divers','menhir',2.4]];
  for(let i=0,n=0;n<95&&i<900;i++){const u=330+rnd()*980,v=400+rnd()*400,x=toX(u),z=toZ(v);if(ground(x,z)>5||solids.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+1)||Object.values(SPOTS).some(p=>Math.hypot(toX(p.at[0])-x,toZ(p.at[1])-z)<5))continue;const b=bits[n%bits.length];put(b[0],b[2]*(.8+rnd()*.5),u,v,{name:b[1],rot:rnd()*TAU,sink:.08});n++}
  // herbes hautes
  const bl=new T.ConeGeometry(.07,.6,3).translate(0,.28,0),N=2600,im=new T.InstancedMesh(bl,new T.MeshStandardMaterial({roughness:1}),N),o=new T.Object3D(),c=new T.Color();let k=0;
  for(let i=0;i<9000&&k<N;i++){const u=350+rnd()*930,v=415+rnd()*380,x=toX(u),z=toZ(v),y=ground(x,z);if(y>5)continue;for(let j=0;j<4&&k<N;j++){const X=x+(rnd()-.5)*1.1,Z=z+(rnd()-.5)*1.1;o.position.set(X,ground(X,Z),Z);o.rotation.set((rnd()-.5)*.7,rnd()*3,(rnd()-.5)*.7);o.scale.setScalar(.6+rnd()*.8);o.updateMatrix();im.setMatrixAt(k,o.matrix);im.setColorAt(k++,c.set(rnd()<.07?[0xffffff,0xffcf3d,0xe98bd0][rnd()*3|0]:[0x5f8a22,0x7da22f,0xa3ae3e][rnd()*3|0]))}}
  im.count=k;im.receiveShadow=true;scene.add(im);
}

// ---------- Histoire ----------
let parts=[],team=[],npc={},beacons={},lead=0,on=false,talk=null,target=null,time=0,yaw=0,pitch=.42,place='',W;
const GS=()=>window.HackeniaStory,doneMap=()=>window.HackeniaPortal?.profile?.()?.story?.done||{};
const isDone=p=>!!doneMap()[p.id];
const nextPart=()=>parts.find(p=>!p.bonus&&!isDone(p));
const open=p=>isDone(p)||!!GS()?.unlocked?.(p.id);
const pos=p=>[toX(SPOTS[p.id].at[0]),toZ(SPOTS[p.id].at[1])];
const num=p=>p.bonus?'★':parts.filter(q=>!q.bonus).indexOf(p)+1;
function beacon(p){
  const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  const s=new T.Sprite(new T.SpriteMaterial({map:tex,fog:false})),b=new T.Mesh(new T.CylinderGeometry(.55,.9,26,20,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(0xffc34a)}},vertexShader:'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;varying float y;void main(){gl_FragColor=vec4(c,pow(1.-y,1.8)*.2);}'}));
  const [x,z]=pos(p),y=ground(x,z);b.position.set(x,y+13,z);s.position.set(x,y+4,z);s.scale.setScalar(1.7);scene.add(s,b);
  beacons[p.id]={s,b,y,paint(){const st=isDone(p)?'d':open(p)?'o':'l';if(st===this.st)return;this.st=st;g.clearRect(0,0,128,128);g.beginPath();g.arc(64,64,54,0,TAU);g.fillStyle={d:'#e9b949',o:'#e0559a',l:'#5c6470'}[st];g.fill();g.lineWidth=9;g.strokeStyle=st==='o'?'#fff':'#f3e2bb';g.stroke();g.fillStyle=st==='d'?'#2b1c10':'#fff';g.font='bold 62px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(num(p),64,69);tex.needsUpdate=true;b.visible=st==='o';s.material.opacity=st==='l'?.6:1}};
}
function refresh(){parts.forEach(p=>beacons[p.id].paint());target=nextPart()||null;$('#qt').textContent=target?target.titre:tr('Chapitre I terminé');$('#lead').textContent=TEAM[lead][1];drawMap()}
function start(p){
  $('#act').hidden=true;talk={p,lines:p.intro,i:0,after:p.duel?'duel':'end',ang:yaw};$('#hud').hidden=true;$('#talk').hidden=false;team.forEach(t=>t.play('idle'));say();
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
  $('#talk').hidden=true;const p=talk.p;talk=null;
  if(p.duel){leave();GS().duel(p.id);return}
  GS().complete(p.id);$('#hud').hidden=false;refresh();banner(target?tr('Étape suivante : ')+target.titre:tr('Le chapitre I est terminé'));
}
$('#box').onclick=()=>{talk.i++;say()};$('#skip').onclick=()=>finish();
let bt;function banner(t){t=tr(t);const e=$('#place');e.textContent=t;e.style.fontSize=t.length>22?'27px':'';e.classList.add('on');clearTimeout(bt);bt=setTimeout(()=>e.classList.remove('on'),2800)}
// Carte
function drawMap(){const box=$('#img');box.querySelectorAll('button').forEach(b=>b.remove());for(const p of parts){const b=document.createElement('button'),[u,v]=SPOTS[p.id].at;b.style.left=u/15.36+'%';b.style.top=v/10.24+'%';b.textContent=num(p);b.setAttribute('aria-label',p.titre);b.className=isDone(p)?'done':open(p)?'now':'';b.disabled=!isDone(p);b.onclick=()=>{teleport(...pos(p));closeMap()};box.append(b)}}
const closeMap=()=>{$('#bigmap').hidden=true;$('#hud').hidden=false;on=true};$('#closemap').onclick=closeMap;
$('#mini').onclick=()=>{on=false;$('#hud').hidden=true;const h=team[lead],e=$('#me');e.style.left=toU(h.x)/15.36+'%';e.style.top=toV(h.z)/10.24+'%';$('#bigmap').hidden=false;const p=$('#pan');p.scrollLeft=toU(h.x)/1536*p.scrollWidth-p.clientWidth/2;p.scrollTop=toV(h.z)/1024*p.scrollHeight-p.clientHeight/2};
let trail=[];function teleport(x,z){team.forEach((t,i)=>{t.x=x+(i?Math.cos(i*1.5)*1.6:0);t.z=z+2+(i?Math.sin(i*1.5)*1.2:0)});trail=[];snap=true}
$('#lead').onclick=()=>{const a=team[lead];lead=(lead+1)%team.length;const b=team[lead],x=a.x,z=a.z;a.x=b.x;a.z=b.z;b.x=x;b.z=z;$('#lead').textContent=TEAM[lead][1];trail=[]};
$('#lead').setAttribute('aria-label','Changer de personnage');

// ---------- Commandes ----------
const keys=new Set(),kb={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'},joy={id:null,x:0,y:0},look={id:null};
addEventListener('keydown',e=>{if(kb[e.code]&&on){keys.add(kb[e.code]);e.preventDefault()}if(e.code==='Enter'&&document.activeElement?.tagName!=='BUTTON'){if(talk&&!$('#talk').hidden)$('#box').click();else if(!$('#act').hidden)$('#act').click();e.preventDefault()}});
addEventListener('keyup',e=>keys.delete(kb[e.code]));addEventListener('blur',()=>keys.clear());
const cv=$('#m3c'),st=$('#stick'),knob=$('#stick i');let ox=0,oy=0;
const inStick=e=>{const b=st.getBoundingClientRect();return b.width&&Math.hypot(e.clientX-b.x-58,e.clientY-b.y-58)<75};
function stick(e){let x=(e.clientX-ox)/46,y=(e.clientY-oy)/46;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;knob.style.transform=`translate(${x*46}px,${y*46}px)`}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);const s=inStick(e);if(on&&!talk&&joy.id===null&&(s||e.pointerType!=='mouse'&&e.clientX<innerWidth/2)){joy.id=e.pointerId;const b=st.getBoundingClientRect();ox=s?b.x+58:e.clientX;oy=s?b.y+58:e.clientY;st.style.transform=`translate(${ox-b.x-58}px,${oy-b.y-58}px)`;stick(e)}else if(look.id===null)Object.assign(look,{id:e.pointerId,x:e.clientX,y:e.clientY})});
cv.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)stick(e);else if(e.pointerId===look.id){yaw-=(e.clientX-look.x)*.007;pitch=clamp(pitch+(e.clientY-look.y)*.004,.12,1.05);look.x=e.clientX;look.y=e.clientY}});
const up=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;st.style.transform=knob.style.transform=''}if(e.pointerId===look.id)look.id=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);

// ---------- Boucle ----------
function walkable(x,z,fx,fz){const h=ground(x,z);return h>WATER-.35&&h-ground(fx,fz)<Math.hypot(x-fx,z-fz)*1.25+.01&&Math.abs(x)<92&&z>-72&&z<82}
function step(a,dx,dz,d){ // glisse le long des obstacles
  const L=Math.hypot(dx,dz);dx=dx/L*d;dz=dz/L*d;
  for(const [p,q] of [[dx,dz],[dx,0],[0,dz]])if((p||q)&&walkable(a.x+p,a.z+q,a.x,a.z)){a.x+=p;a.z+=q;break}
  const push=(x,z,r)=>{const u=a.x-x,v=a.z-z,l=Math.hypot(u,v)||.01;if(l<r){a.x=x+u/l*r;a.z=z+v/l*r}};
  for(const s of solids)push(s[0],s[1],s[2]+.35);for(const t of trees)if(Math.abs(t.x-a.x)<1&&Math.abs(t.z-a.z)<1)push(t.x,t.z,.75);
}
const want=new T.Vector3(),look3=new T.Vector3();let snap=true;
function tick(dt){
  time+=dt;const h=team[lead];W.river.material.uniforms.t.value=W.lake.material.uniforms.t.value=time;
  let ix=joy.x+(keys.has('r')-keys.has('l')),iy=joy.y+(keys.has('d')-keys.has('u'));const l=Math.min(1,Math.hypot(ix,iy));
  if(on&&!talk&&l>.12){const s=Math.sin(yaw),c=Math.cos(yaw),dx=ix*c+iy*s,dz=-ix*s+iy*c;h.face(h.x+dx,h.z+dz,dt);step(h,dx,dz,SPEED*l*dt);h.a.walk.timeScale=.8+l*.9;h.play('walk');
    const t=trail[0];if(!t||Math.hypot(t[0]-h.x,t[1]-h.z)>.3){trail.unshift([h.x,h.z]);trail.length=Math.min(trail.length,60)}}else h.play('idle');
  let n=0;for(let i=0;i<team.length;i++){if(i===lead)continue;const f=team[i],t=trail[Math.min(trail.length-1,++n*6)];
    const d=t?Math.hypot(t[0]-f.x,t[1]-f.z):0;if(d>.5&&trail.length>n*6){const sp=Math.min(d,SPEED*(d>3?1.5:1.02)*dt);f.face(t[0],t[1],dt);f.x+=(t[0]-f.x)/d*sp;f.z+=(t[1]-f.z)/d*sp;f.a.walk.timeScale=1.5;f.play('walk')}else{f.play('idle');if(talk)f.face(...pos(talk.p),dt)}}
  team.forEach(t=>t.sync(dt));
  let near=null;for(const p of parts){const [x,z]=pos(p),d=Math.hypot(x-h.x,z-h.z),b=beacons[p.id];b.s.position.y=b.y+4+Math.sin(time*2+x)*.18;b.s.visible=d<95&&!talk;if(d<NEAR&&open(p)&&(!near||p===target))near=p;
    for(const a of npc[p.id]||[]){a.g.visible=d<70;if(a.g.visible){if(d<14)a.face(h.x,h.z,dt);a.sync(dt)}}}
  if(!talk){const b=$('#act');if(near){b.hidden=false;const s=tr(isDone(near)?'Revoir : ':near.duel?'Duel : ':'Récit : ')+near.titre;if(b.textContent!==s)b.textContent=s;b.onclick=()=>start(near)}else b.hidden=true;
    if(target){const [x,z]=pos(target),d=Math.hypot(x-h.x,z-h.z);$('#qd').textContent=d<NEAR?tr('Tu y es !'):Math.round(d)+' m';$('#arrow').style.transform=`rotate(${Math.atan2(x-h.x,-(z-h.z))+yaw}rad)`}else{$('#qd').textContent=tr('Explore librement');$('#arrow').style.opacity=.2}
    $('#mini').style.backgroundPosition=`${52-toU(h.x)*440/1536-3}px ${52-toV(h.z)*440/1536-3}px`;
    const z=zone(h.x,h.z);if(on&&z!==place){place=z;if(z)banner(z)}}
  // caméra
  let far=talk?6.4:cam.aspect<1?11:10;const p=talk?.46:pitch;let f=h;if(talk){const [a,b]=pos(talk.p);f=talk.who||{x:(h.x+a)/2,z:(h.z+b)/2,h:1.8}}
  const gy=Math.max(ground(f.x,f.z),WATER-.5);for(let d=2;d<=far;d+=.75){const x=f.x+Math.sin(yaw)*Math.cos(p)*d,z=f.z+Math.cos(yaw)*Math.cos(p)*d;if(ground(x,z)>gy+1.2+Math.sin(p)*d+2.2||1.4+Math.sin(p)*d<4.2&&solids.some(q=>q[2]>=1.9&&Math.hypot(q[0]-x,q[1]-z)<q[2]+.5)){far=Math.max(3.4,d-.75);break}} // la caméra se rapproche devant une falaise
  want.set(f.x+Math.sin(yaw)*Math.cos(p)*far,gy+(talk?.9:1.4)+Math.sin(p)*far,f.z+Math.cos(yaw)*Math.cos(p)*far);
  for(let i=1;i<=4;i++){const q=i/4,x=f.x+(want.x-f.x)*q,z=f.z+(want.z-f.z)*q;want.y=Math.max(want.y,ground(x,z)+1.2)}
  look3.set(f.x,gy+(talk?0:1.7),f.z);const k=snap?1:Math.min(1,dt*(talk?3.5:7));cam.position.lerp(want,k);lookAt.lerp(look3,snap?1:Math.min(1,dt*(talk?4:12)));snap=false;cam.lookAt(lookAt);
  sky.position.copy(cam.position);sun.position.set(h.x+28,ground(h.x,h.z)+42,h.z+20);sun.target.position.set(h.x,ground(h.x,h.z),h.z);
  if((lodT-=dt)<=0){lodT=.12;updateForest()}
}
let last=0,slow=0,frames=0;
function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000||0;last=t;if(ROOT.hidden)return;tick(Math.min(.05,raw));ren.render(scene,cam);
  if(on&&raw<.5){slow+=raw;if(++frames===90){const f=slow/90;frames=slow=0;if(f>.03){if(ratio>1){ratio=Math.max(1,ratio-.35);ren.setPixelRatio(ratio);size()}else if(sun.castShadow)sun.castShadow=false}}}} // s'adapte aux téléphones modestes

const SPOT_IDS=Object.keys(SPOTS);
function gameParts(){const sp=text=>{const m=/^(.*?)\s*:\s*(.+)$/.exec(text);return m?m[2]:text};
  return (GS()?.parts||[]).filter(p=>SPOT_IDS.includes(p.id)).map(p=>({id:p.id,titre:tr(sp(p.title)),bonus:!!p.optional,duel:p.duel?.foe||'',intro:p.intro||[]}))}
async function boot(){
  try{
    const D=['chaumiere-bois','chaumiere-pierre','chaumiere-mixte','maison-hacko','auberge','herboriste','manoir','moulin','tour','rempart','fontaine-majestueuse','wagonnet','puits','cristal-geant','arche-glace','cathedrale','village','divers','sousbois','cristaux','arbres','arbres-loin'];
    const H=TEAM.flatMap(t=>[t[0],t[0]+'-walk']);total=D.length+H.length;
    const [list]=await Promise.all([fetch(URLX('arbres.json')).then(r=>r.json()),...[...D,...H].map(load)]);
    parts=gameParts();W=build(scene,list);forest(list);decorate();
    team=TEAM.map(t=>new Actor(...t,true));parts.forEach(beacon);const prev=parts.filter(p=>isDone(p)&&!p.bonus).pop();
    if(prev)teleport(...pos(prev));else{teleport(toX(725),toZ(818));}
    refresh();tick(0);
    $('#go').disabled=false;$('#go').textContent=tr(prev?'Reprendre le voyage':'Partir à l’aventure');requestAnimationFrame(loop);
    // les autres personnages arrivent pendant que l'on joue
    for(const p of parts){npc[p.id]=[];for(const [id,name,h,dx,dz] of SPOTS[p.id].who||[]){await load(id);const a=new Actor(id,tr(name),h);const [x,z]=pos(p);a.x=x+dx;a.z=z+dz;a.sync(0);npc[p.id].push(a)}}
    ready=true;
  }catch(e){console.error(e);$('#go').textContent=tr('Le chargement a échoué : recharge la page')}
}
let ready=false,booted=null;
const music=new Audio(URLX('musique.mp3'));music.loop=true;music.volume=.35;
const musicOn=()=>{try{return window.HackeniaSettings?.get?.().music!==false}catch{return true}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause();else if(on&&!ROOT.hidden&&musicOn())music.play().catch(()=>{})});
function playMusic(){if(musicOn())music.play().catch(()=>{})}
$('#go').onclick=()=>{$('#start').hidden=true;$('#hud').hidden=false;on=true;playMusic()};
// ---------- Entrée et sortie du monde 3D ----------
function enter(){
  ROOT.hidden=false;document.body.classList.add('m3-open');size();
  if(!booted)booted=boot();
  else{refresh();$('#hud').hidden=false;$('#talk').hidden=true;$('#start').hidden=true;on=true;playMusic();snap=true}
  if(ready&&$('#start').hidden===false){}
}
function leave(){on=false;ROOT.hidden=true;document.body.classList.remove('m3-open');music.pause()}
function quit(){leave();try{localStorage.setItem('hackenia-story-view','map')}catch{}window.HackeniaPortal?.open('story')}
$('#quit').onclick=quit;
window.HackeniaMonde3D={enter,leave,quit,get active(){return !ROOT.hidden}};

