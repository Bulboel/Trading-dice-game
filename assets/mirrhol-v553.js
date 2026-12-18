/* v553 — Terrain « La brume de Mirrhol ».
   La route maudite des chapitres V à VIII, d'après l'illustration de l'Histoire : chemin boueux qui serpente sous la brume,
   vieux chênes roux, murets de pierre sèche, barrières de guingois, poteau à la bannière en lambeaux, flaques qui reflètent
   un ciel de crépuscule, feuilles mortes et herbes sèches. Au fond, la pierre d'Aliam luit faiblement et des formes
   passent dans la brume (chapitre VIII).
   Eau et Vent y sont favorisés (moteur du jeu). Les arbres, rochers, murets et ossements viennent des décors Meshy
   (decor-kit-v541.js) ; en rendu logiciel, des formes dessinées les remplacent.
   Même organisation que les marais : rien de haut devant (côté joueurs), les grandes pièces au fond et sur les côtés.
   Coordonnées réelles des cases (root.scale.z = 1/ZS appliqué par clearing-v105.js). */
import * as THREE from 'three';
import { closeTerrain } from './terrain-box-v545.js?v=20270102-v559';
import { addDecor, decorOr } from './decor-kit-v541.js?v=20270102-v559';
export function createMirrhol(world,software=false,rows=10,helpers={}){
const root=new THREE.Group();world.add(root);root.visible=false;
let seed=8053;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const HZ=rows/2,BX=4.3,BZ=HZ+.3,TOP=.2,WY=-.05,FX=7.4,FZ=BZ+3,DEEP=-1.25;
const edgeIn=(x,z)=>Math.min(FX-Math.abs(x),FZ-Math.abs(z));
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.9,...extra});
const add=(geo,material,parent=root,shadow=!software)=>{const m=new THREE.Mesh(geo,material);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m};
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
const updates=[],cellX=x=>x-3.5,cellZ=y=>y-(rows-1)/2,outside=(x,z)=>Math.max(Math.abs(x)-BX,Math.abs(z)-BZ),dummy=new THREE.Object3D();
const dotTex=canvasTex(32,32,g=>{const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32)});
const glow=(color,size,op=.7)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(size);return s};

// ---------- 1. La route : un chemin boueux qui longe le damier à gauche, passe derrière et repart à droite ----------
const ROAD=new THREE.CatmullRomCurve3([[-5.4,FZ+.4],[-5.65,BZ+1.2],[-5.95,2.3],[-5.55,-1.6],[-5.7,-BZ+.2],[-4.6,-BZ-1.15],[-2.2,-BZ-1.55],[1.2,-BZ-1.4],[3.8,-BZ-1.6],[6,-BZ-2.1],[7.9,-FZ-.6]].map(([x,z])=>new THREE.Vector3(x,0,z))).getPoints(70);
const roadD=(x,z)=>{let d=9;for(let i=0;i<ROAD.length-1;i++){const a=ROAD[i],b=ROAD[i+1],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz))),e=Math.hypot(x-a.x-dx*t,z-a.z-dz*t);if(e<d)d=e}return d};
const noise=(x,z)=>Math.sin(x*1.3+Math.sin(z*.9))*Math.cos(z*1.1-x*.4)*.5+Math.sin(x*3.1+z*2.7)*.18;
const fbm=(x,z)=>noise(x*.55,z*.55)*.6+noise(x*1.4+5,z*1.4-3)*.3+noise(x*3.3-2,z*3.1+7)*.12;
const roadK=(x,z)=>{const d=roadD(x,z)+noise(x*2.3,z*2.3)*.18;return d<1.45?Math.min(1,1.9-Math.max(0,d-.55)/.5):0};
const PUDDLES=[{x:-5.7,z:BZ+1.5,rx:.55,rz:.42},{x:-5.9,z:2.2,rx:.5,rz:.75},{x:-5.55,z:-1.7,rx:.52,rz:.6},{x:-3.1,z:-BZ-1.45,rx:.95,rz:.36},{x:1.7,z:-BZ-1.45,rx:.85,rz:.4},{x:5.4,z:-BZ-1.85,rx:.7,rz:.36},{x:-5.9,z:-BZ+.1,rx:.45,rz:.5},{x:-6.6,z:BZ+2.2,rx:.9,rz:.45}];
const poolK=(x,z)=>{let k=0;for(const P of PUDDLES){const d=Math.hypot((x-P.x)/P.rx,(z-P.z)/P.rz)+noise(x*1.9,z*1.9)*.14;if(d<1.25)k=Math.max(k,1-Math.max(0,d-.65)/.6)}return k};
function groundH(x,z){const d=outside(x,z);if(d<.12)return .02;const r=Math.min(1,(d-.12)/1.1),k=poolK(x,z),e=Math.min(1,Math.max(0,(edgeIn(x,z)-.15)/.6));return .03+r*(.09+fbm(x,z)*.2)-roadK(x,z)*.07*r-k*k*(3-2*k)*.24*e}
{const seg=software?60:150,geo=new THREE.PlaneGeometry(FX*2,FZ*2,seg,Math.round(seg*FZ/FX));geo.rotateX(-Math.PI/2);const p=geo.attributes.position,col=[],c=new THREE.Color(),
  grass=new THREE.Color(0x6f5a34),grassHi=new THREE.Color(0x8c7444),soil=new THREE.Color(0x40342a),moss=new THREE.Color(0x4f5438),mud=new THREE.Color(0x2c231d),wet=new THREE.Color(0x1a1512),leaf=new THREE.Color(0x7c3a1e);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=groundH(x,z);p.setY(i,y);const rk=roadK(x,z),k=poolK(x,z),f=fbm(x*.8+11,z*.8-4),g=fbm(x*2.2,z*2.2);
  c.copy(grass).lerp(soil,Math.min(1,Math.max(0,.35-f*1.2)));c.lerp(grassHi,Math.max(0,g)*.5);if(f>.28)c.lerp(moss,Math.min(1,(f-.28)*3));if(g<-.2)c.lerp(leaf,Math.min(.7,(-.2-g)*2.4));
  c.lerp(mud,Math.min(1,rk*1.3));if(y<WY+.05)c.lerp(wet,Math.min(1,(WY+.05-y)*8));col.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
 const detail=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#dcd6c8';g.fillRect(0,0,w,h);
  for(let i=0;i<2200;i++){const v=rnd();g.fillStyle=v<.35?`rgba(60,42,24,${.12+rnd()*.2})`:v<.6?`rgba(255,240,210,${.07+rnd()*.12})`:v<.85?`rgba(176,86,34,${.16+rnd()*.22})`:`rgba(120,120,110,${.15+rnd()*.15})`;const r=1+rnd()*3;g.beginPath();g.ellipse(rnd()*w,rnd()*h,r,r*(.4+rnd()),rnd()*3,0,7);g.fill()}
  g.lineCap='round';for(let i=0;i<260;i++){const x=rnd()*w,y=rnd()*h,l=5+rnd()*9;g.strokeStyle=`rgba(${150+rnd()*60},${112+rnd()*40},${50+rnd()*30},${.25+rnd()*.3})`;g.lineWidth=1+rnd();g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*4,y-l);g.stroke()}});
 detail.repeat.set(12,12*FZ/FX);
 const gm=mat(0xffffff,{map:detail,vertexColors:true,roughness:.95});
 /* deux lectures de la texture à des échelles et angles différents, mélangées : plus de motif qui se répète en carrelage */
 gm.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#ifdef USE_MAP\n vec4 tA=texture2D(map,vMapUv),tB=texture2D(map,mat2(.8,-.6,.6,.8)*vMapUv*.37+vec2(.31,.17));\n diffuseColor*=mix(tA,tB,.5)*1.12;\n#endif')};gm.customProgramCacheKey=()=>'hk-antitile';
 add(geo,gm,root,false)}
// Les flaques : un seul plan qui reflète le ciel orangé du crépuscule, visible seulement là où le sol descend sous son niveau
const skyTex=canvasTex(128,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#cf8a5c');gr.addColorStop(.35,'#8b7a86');gr.addColorStop(1,'#4a4d66');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.fillStyle=`rgba(255,${210+rnd()*30|0},170,${.05+rnd()*.1})`;g.fillRect(rnd()*w,rnd()*h,10+rnd()*30,1+rnd()*2)}});
{const geo=new THREE.PlaneGeometry(FX*2-.04,FZ*2-.04);geo.rotateX(-Math.PI/2);skyTex.repeat.set(1.5,1.5*FZ/FX);
 const water=add(geo,new THREE.MeshBasicMaterial({map:skyTex,transparent:true,opacity:.92}),root,false);water.position.y=WY;
 updates.push((t,l,moving)=>{if(moving)skyTex.offset.set(Math.sin(t*.05)*.02,Math.cos(t*.04)*.02)})}

// ---------- 2. Le damier : vieilles dalles de pierre mouillées, cerclées de poutres ----------
const slabTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){g.fillStyle=`rgba(${50+rnd()*40},${52+rnd()*40},${56+rnd()*30},.16)`;g.fillRect(rnd()*w,rnd()*h,2+rnd()*6,2+rnd()*4)}
 for(let i=0;i<45;i++){const e=rnd()*4|0,t=rnd()*w,d=rnd()*8;const x=e<2?t:(e===2?d:w-d),y=e<2?(e?h-d:d):t;g.fillStyle=`rgba(${95+rnd()*30},${105+rnd()*30},${55+rnd()*20},.5)`;g.beginPath();g.arc(x,y,2+rnd()*3,0,7);g.fill()}
 g.strokeStyle='rgba(20,18,22,.5)';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);g.strokeStyle='rgba(20,18,22,.35)';g.lineWidth=2;g.beginPath();let x=rnd()*w,y=0;g.moveTo(x,y);for(let k=0;k<5;k++){x+=(rnd()-.5)*22;y+=h/5;g.lineTo(x,y)}g.stroke()});
const plinth=add(new THREE.BoxGeometry(BX*2,.4,BZ*2),mat(0x4a4a50,{roughness:1}));plinth.position.y=TOP-.26;
const slabs=new THREE.InstancedMesh(new THREE.BoxGeometry(.95,.1,.95).translate(0,-.05,0),mat(0xffffff,{map:slabTex,roughness:.7}),8*rows);let si=0;
for(let y=0;y<rows;y++)for(let x=0;x<8;x++){dummy.position.set(cellX(x),TOP,cellZ(y));dummy.rotation.set(0,0,0);dummy.updateMatrix();slabs.setMatrixAt(si,dummy.matrix);const c=new THREE.Color((x+y)%2?0x8d8a8c:0x5e5b66);c.offsetHSL((rnd()-.5)*.02,0,(rnd()-.5)*.05);slabs.setColorAt(si++,c)}
slabs.castShadow=false;slabs.receiveShadow=true;root.add(slabs);
const wood=mat(0x4a3a2b,{roughness:.95});
for(const s of[-1,1]){const a=add(new THREE.BoxGeometry(BX*2+.26,.13,.13),wood);a.position.set(0,TOP-.03,s*(BZ+.06));const b=add(new THREE.BoxGeometry(.13,.13,BZ*2+.26),wood);b.position.set(s*(BX+.06),TOP-.03,0)}
for(const sx of[-1,1])for(const sz of[-1,1]){const p=add(new THREE.CylinderGeometry(.08,.09,.42,7),wood);p.position.set(sx*(BX+.06),TOP+.08,sz*(BZ+.06))}

// ---------- 3. Le terrain fermé : tranche de terre et de cailloux, socle sombre ----------
closeTerrain(root,{FX,FZ,deep:DEEP,groundH,bands:[[0,.07,'#7a5a2c'],[.07,.13,'#4c3a26'],[.13,.36,'#5e4630'],[.36,.42,'#85735c'],[.42,.64,'#47382a'],[.64,.69,'#6a5c4c'],[.69,1,'#2e241a']],top:'rgba(190,130,50,',roots:'rgba(75,52,30,.75)',specks:['#77705e','#8d867a','#5d574e'],baseColor:0x1c1610,seed:5534});

// ---------- 4. Le décor : chênes roux, murets, barrières, pierre d'Aliam, ossements ----------
const deco=new THREE.Group();deco.userData.noBake=true;root.add(deco);
const on=(n,x,z,h,ry,o)=>[n,x,groundH(x,z)-.04,z,h,ry??rnd()*6,o];
const OAKS=[on('arbre-orange',-6.55,-1.7,5.3,.4),on('arbre-orange',6.35,-(FZ-1.4),4.8,2.2),on('arbre-orange',-6.2,-(FZ-1),4.2,5.1)];
const DEAD=[on('arbre-sec-c',6.6,-.6,2.8,1.1),on('arbre-sec-a',-6.9,3.4,2.5,.7),on('arbre-sec-d',6.55,-3.4,3.2,3.9),on('arbre-sec-b',5.6,-(FZ-.6),2.6,2),on('arbre-sec-e',-3.2,-(FZ-.45),2.4,5.5)];
const drawnTree=(x,y,z,h,c)=>{const t=add(new THREE.CylinderGeometry(.13,.28,h*.7,7),mat(0x4a3a2a));t.position.set(x,y+h*.35,z);for(let j=0;j<4;j++){const k=add(new THREE.IcosahedronGeometry(h*.2,1),mat(c,{flatShading:true}));k.position.set(x+(j-1.5)*h*.12,y+h*.78+j%2*.2,z+(j%2?.15:-.15))}};
decorOr(()=>Promise.all([addDecor(deco,'arbres',OAKS,{software,material:m=>{m.color.setRGB(.26,.18,.22);/* valeurs linéaires : ce roux rouille donne un orange sombre à l'écran */if(m.emissive)m.emissive.setRGB(0,0,0);m.emissiveMap=null}}),addDecor(deco,'divers',DEAD,{software,material:m=>m.color.setRGB(.7,.62,.55)})]),()=>{OAKS.forEach(it=>drawnTree(it[1],it[2],it[3],it[4],0xa5552a));DEAD.forEach(it=>drawnTree(it[1],it[2],it[3],it[4]*.8,0x5a4a3a))});
if(!software){
 const MX=-4.1,MZ=-(BZ+1.85);
 // Murets de pierre sèche, barrières de guingois et pieux, de part et d'autre de la route
 addDecor(deco,'divers',[on('mur-ruine-a',6.95,2.3,.7,1.57),on('mur-ruine-c',6.9,3.7,.62,1.5),on('mur-ruine-b',7.0,5.1,.66,1.65),on('mur-ruine-d',-7,.5,.7,1.6),on('mur-ruine-a',-3.2,-(FZ-.2),.6,0),
  on('palissade-a',-6.75,5.7,.7,1.6),on('barriere-cassee',-6.9,3.9,.75,1.55),on('pieux-penches',6.2,-1.9,.8,.6),on('palissade-angle',-2.6,BZ+2.35,.55,.2),on('pieux',3.2,BZ+2.45,.55,.5),on('barriere-cassee',1.2,-(FZ-.35),.7,0),on('pieux-croises',5.1,-(FZ-.7),.7,3.4),
  on('rochers-blancs-a',5.9,-3.9,.55,2),on('rochers-blancs-c',-5.0,BZ+1.8,.4,1),on('rocher-buissons',6.65,1.9,.6,3),on('buisson-rocher',-6.6,-4.2,.7,5)],{size:1,material:m=>m.color.setRGB(.74,.7,.66)}).catch(()=>{});
 addDecor(deco,'sous-bois',[on('tas-feuilles',-4.9,BZ+1.1,.14,1),on('tas-feuilles',5.2,BZ+1.4,.13,2),on('tas-feuilles',-6.3,.9,.15,4),on('tas-feuilles',4.4,-BZ-.7,.13,0),on('tas-feuilles',-1.3,-BZ-.85,.14,3),on('racine',6.1,-.6,.18,1),on('racine',-6.8,-3.2,.2,2),on('souche-couchee',5.5,-(BZ+.9),.34,.3),on('souche-couchee',-6.2,BZ+1.3,.3,2.7),on('rochers-a',6.4,BZ+1.4,.4,1),on('rochers-b',-6.9,-5.2,.5,2),on('tapis-feuilles',-5.4,-2.8,.1,0),on('tapis-feuilles',4.9,2.6,.1,2)],{size:2,material:m=>m.color.setRGB(.72,.62,.5)}).catch(()=>{});
 // La route maudite : un crâne, des os, des branches cassées, des galets
 addDecor(deco,'reliques',[on('crane',-5.45,2.9,.14,.6),on('os-a',-5.9,-.2,.12,2),on('os-a',-4.9,-BZ-1.2,.1,4),on('crane',3.0,-BZ-1.65,.12,5.5),on('branches',-6.1,-4.6,.1,1),on('branches',5.9,-BZ+.2,.1,3),on('galets',-5.7,BZ+.6,.1,2),on('galets',-3.8,-BZ-1.3,.1,1),on('galets',2.6,-BZ-1.4,.1,0),on('gland',-6.55,1.4,.07,1),on('gland',6.6,-.4,.07,2),on('pomme-pin',5.0,-(BZ+.8),.1,3)],{size:2,material:m=>m.color.setRGB(.9,.85,.78)}).catch(()=>{});
 // Herbes sèches en touffes (jamais devant, sauf très bas)
 const tufts=[];for(let i=0;i<46;i++){let x,z,k=0;do{x=(rnd()*2-1)*(FX-.5);z=(rnd()*2-1)*(FZ-.5);k++}while((outside(x,z)<.45||roadK(x,z)>.25||poolK(x,z)>.1)&&k<40);if(k<40)tufts.push(on(i%3?'herbe-haute':'crosse-fougere',x,z,z>BZ?.18:.3+rnd()*.16))}
 addDecor(deco,'reliques',tufts,{size:2,material:m=>m.color.setRGB(1,.86,.55)}).catch(()=>{});
 // Le poteau de la bannière en lambeaux et sa lanterne, au bord de la route
 const PX=4.3,PZ=-(BZ+.65),pole=new THREE.Group();pole.position.set(PX,groundH(PX,PZ)-.03,PZ);root.add(pole);
 const post=add(new THREE.CylinderGeometry(.06,.09,2.1,7),wood,pole);post.position.y=1.05;const arm=add(new THREE.BoxGeometry(.95,.07,.07),wood,pole);arm.position.set(.4,2.0,0);const bar=add(new THREE.BoxGeometry(.07,.5,.07),wood,pole);bar.position.set(-.15,1.8,0);
 const lantern=add(new THREE.BoxGeometry(.14,.2,.14),mat(0xffd89a,{emissive:0xffb060,emissiveIntensity:1.5,roughness:.4}),pole,false);lantern.position.set(-.15,1.5,0);
 const lg=glow(0xffb060,1.3,.7);lg.position.set(-.15,1.5,0);pole.add(lg);
 const flagTex=canvasTex(64,96,(g,w,h)=>{g.fillStyle='#6a4a3a';g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,h*.8);for(let i=0;i<6;i++)g.lineTo(w-(i+1)*w/6,h*(i%2?.78:.98)-rnd()*10);g.closePath();g.fill();g.strokeStyle='rgba(30,20,12,.5)';g.lineWidth=3;for(let i=0;i<5;i++){g.beginPath();g.moveTo(8+i*11,4);g.lineTo(8+i*11+(rnd()-.5)*5,h*.7);g.stroke()}});
 const fgeo=new THREE.PlaneGeometry(.42,.7,1,5).translate(0,-.35,0),flag=new THREE.Mesh(fgeo,new THREE.MeshStandardMaterial({map:flagTex,transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:1}));flag.position.set(.78,1.97,0);pole.add(flag);
 const fbase=Array.from(fgeo.attributes.position.array),flagP=rnd()*6;
 updates.push((t,l,moving)=>{const T=moving?t:0,p=fgeo.attributes.position;for(let i=0;i<p.count;i++){const k=-fbase[i*3+1]/.7;p.setZ(i,Math.sin(T*1.4+flagP+fbase[i*3+1]*4)*.06*k)}p.needsUpdate=true;lg.material.opacity=.55+Math.sin(T*5.3)*.12+Math.sin(T*2.1)*.1});
 // Une tour de guet à peine visible dans la brume, tout au fond
 addDecor(deco,'souches',[on('souches',-6.2,-2.0,.5,.4),on('souches',6.1,-2.8,.44,2.6)],{material:m=>m.color.setRGB(.8,.74,.78)}).catch(()=>{});
 addDecor(deco,'tour',[on('tour',3.4,-(FZ-.15),2.1,.4)],{material:m=>m.color.setRGB(.62,.62,.7)}).catch(()=>{});
 // La rune de la pierre d'Aliam : lueur au pied, halo à mi-hauteur, pouls lent
}else{
 const stone=(x,z,s)=>{const m=add(new THREE.DodecahedronGeometry(s,0),mat(0x77757a,{flatShading:true}));m.position.set(x,groundH(x,z)+s*.5,z);m.scale.y=.6};
 [[6.9,2.5,.4],[6.9,4.2,.35],[-7,.5,.4],[-6.9,5.6,.3],[5.9,-3.9,.45]].forEach(([x,z,s])=>stone(x,z,s));
}
// La pierre d'Aliam, au fond à gauche : un menhir gravé de runes qui s'éveillent d'un bleu pâle, puis s'éteignent
{const MX=-4.1,MZ=-(BZ+1.85),MH=3.1,gy=groundH(MX,MZ);
 const stoneTex=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#53566a';g.fillRect(0,0,w,h);for(let i=0;i<1400;i++){g.fillStyle=rnd()<.5?`rgba(20,22,34,${.1+rnd()*.2})`:`rgba(200,205,225,${.05+rnd()*.1})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*5,1+rnd()*3)}for(let i=0;i<30;i++){g.fillStyle=`rgba(${70+rnd()*30},${90+rnd()*30},${50+rnd()*20},.35)`;g.beginPath();g.arc(rnd()*w,h*(.7+rnd()*.3),3+rnd()*9,0,7);g.fill()}}),
 runeTex=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.strokeStyle='#a8e0ff';g.lineCap='round';g.lineJoin='round';
  for(const cx of[w*.12,w*.37,w*.62,w*.87])for(let k=0;k<8;k++){const y=h*(.12+k*.1)+rnd()*8,s=12+rnd()*8;g.lineWidth=3;g.beginPath();const t=Math.floor(rnd()*4);
   if(t===0){g.moveTo(cx,y-s);g.lineTo(cx,y+s);g.moveTo(cx-s*.7,y-s*.2);g.lineTo(cx,y+s*.3);g.lineTo(cx+s*.7,y-s*.2)}else if(t===1){g.arc(cx,y,s*.6,0,7);g.moveTo(cx,y-s);g.lineTo(cx,y+s)}else if(t===2){g.moveTo(cx-s*.6,y+s);g.lineTo(cx,y-s);g.lineTo(cx+s*.6,y+s);g.moveTo(cx-s*.4,y+s*.2);g.lineTo(cx+s*.4,y+s*.2)}else{g.moveTo(cx-s*.6,y-s);g.lineTo(cx+s*.6,y);g.lineTo(cx-s*.6,y+s)}g.stroke()}});
 const geo=new THREE.CylinderGeometry(.3,.55,MH,9,10),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),n=1+Math.sin(a*3+y*1.7)*.09+Math.sin(a*5-y*2.9)*.05;p.setXYZ(i,x*n,y+(y>MH/2-.01?x*.16:0),z*n)}geo.computeVertexNormals();
 const mm=new THREE.MeshStandardMaterial({map:stoneTex,emissiveMap:runeTex,emissive:0x8fd0ff,emissiveIntensity:.4,roughness:.9}),mh=add(geo,mm);mh.position.set(MX,gy+MH/2-.05,MZ);mh.rotation.y=.4;mh.rotation.z=.03;
 for(const [dx,dz,s,ry] of[[.95,.5,.34,1],[-.9,.7,.28,2],[.5,-.9,.3,3]]){const r=add(new THREE.DodecahedronGeometry(s,0),mat(0x5c5e70,{flatShading:true}));r.position.set(MX+dx,groundH(MX+dx,MZ+dz)+s*.35,MZ+dz);r.scale.y=.65;r.rotation.y=ry}
 const rg=glow(0x9fd8ff,2.4,.5),rg2=glow(0xbfe8ff,1.2,.7);rg.position.set(MX,gy+.25,MZ);rg2.position.set(MX,gy+1.8,MZ);root.add(rg,rg2);
 const ringG=new THREE.RingGeometry(.65,.95,40);ringG.rotateX(-Math.PI/2);const ring=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:0x8fd0ff,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending}));ring.position.set(MX,gy+.06,MZ);ring.userData.noBake=true;root.add(ring);
 updates.push((t,l,moving)=>{const T=moving?t:0,a=.5+Math.sin(T*.8)*.5;rg.material.opacity=.25+a*.4;rg2.material.opacity=.3+a*.4;ring.material.opacity=.12+a*.3;ring.scale.setScalar(1+a*.25);mm.emissiveIntensity=.25+a*1.3})}

// ---------- 5. Feuilles mortes au sol et feuilles qui tombent ----------
{const NL=software?60:220,lg=new THREE.PlaneGeometry(.17,.21);lg.rotateX(-Math.PI/2);const li=new THREE.InstancedMesh(lg,new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.DoubleSide}),NL);li.castShadow=false;li.receiveShadow=true;li.userData.noBake=true;
 const LC=[0xb4531f,0xc97a2c,0x8a3a1c,0xd9a040,0x6e4a26,0xa8402a];let n=0;
 while(n<NL){const x=(rnd()*2-1)*(FX-.4),z=(rnd()*2-1)*(FZ-.4);if(outside(x,z)<.18||poolK(x,z)>.15)continue;dummy.position.set(x,groundH(x,z)+.015,z);dummy.rotation.set((rnd()-.5)*.3,rnd()*6.28,(rnd()-.5)*.3);dummy.scale.setScalar(.7+rnd()*.7);dummy.updateMatrix();li.setMatrixAt(n,dummy.matrix);li.setColorAt(n++,new THREE.Color(LC[Math.floor(rnd()*LC.length)]))}
 dummy.scale.set(1,1,1);root.add(li);
 const NF=software?8:30,fg=new THREE.PlaneGeometry(.16,.2),fi=new THREE.InstancedMesh(fg,new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}),NF);fi.frustumCulled=false;fi.userData.noBake=true;const fd=[];
 for(let i=0;i<NF;i++){fd.push({x:(rnd()*2-1)*(FX-.5),z:(rnd()*2-1)*(FZ-.5),y:rnd()*4,v:.25+rnd()*.25,p:rnd()*6});fi.setColorAt(i,new THREE.Color(LC[i%LC.length]))}root.add(fi);
 updates.push((t,l,moving)=>{const T=moving?t:0;for(let i=0;i<NF;i++){const d=fd[i],y=4-((d.y+T*d.v)%4);dummy.position.set(d.x+Math.sin(T*.7+d.p)*.5+T*.04%1,y,d.z+Math.cos(T*.5+d.p)*.4);dummy.rotation.set(T*1.3+d.p,T*.9+d.p*2,T*1.1);dummy.updateMatrix();fi.setMatrixAt(i,dummy.matrix)}fi.instanceMatrix.needsUpdate=true})}

// ---------- 6. La brume épaisse, les formes qui passent et les lueurs ----------
const fogTex=canvasTex(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,.6)');r.addColorStop(.55,'rgba(255,255,255,.22)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const mists=[];for(let i=0;i<(software?12:52);i++){let x,z,k=0;do{x=(rnd()*2-1)*(FX-1.2);z=(rnd()*2-1)*(FZ-.6);k++}while(outside(x,z)<.5&&k<30);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:fogTex,color:0xcdcde0,transparent:true,opacity:.34+rnd()*.18,depthWrite:false}));s.scale.set(3.6+rnd()*2.6,1.1+rnd()*.7,1);s.position.set(x,.32+rnd()*.2,z);s.renderOrder=2;root.add(s);mists.push({s,x,z,p:rnd()*6})}
// formes dans la brume : silhouettes encapuchonnées qui apparaissent puis s'effacent
const ghostTex=canvasTex(64,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(210,218,240,.85)');gr.addColorStop(1,'rgba(210,218,240,0)');g.fillStyle=gr;g.beginPath();g.ellipse(w/2,26,13,16,0,0,7);g.fill();g.beginPath();g.moveTo(w/2-14,34);g.quadraticCurveTo(w/2-26,80,w/2-24,h);g.lineTo(w/2+24,h);g.quadraticCurveTo(w/2+26,80,w/2+14,34);g.closePath();g.fill();g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,.9)';g.beginPath();g.ellipse(w/2-5,28,2.5,3.5,0,0,7);g.ellipse(w/2+5,28,2.5,3.5,0,0,7);g.fill()});
const ghosts=software?[]:[[-3.6,-(BZ+2.2),0],[2.4,-(BZ+2.1),2.5],[-6.3,BZ+1.1,4.1]].map(([x,z,p])=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ghostTex,color:0xdce4ff,transparent:true,opacity:0,depthWrite:false}));s.scale.set(.9,1.8,1);s.position.set(x,.95,z);s.renderOrder=3;root.add(s);return{s,x,z,p}});
const wisps=[];for(let i=0;i<(software?2:5);i++){const g=glow(i%2?0xbfe0ff:0xffd0a0,.4,.8);root.add(g);wisps.push({g,x:(rnd()*2-1)*(FX-1.5),z:-(BZ+.8+rnd()*1.8),p:rnd()*6,r:.5+rnd()*.7})}
updates.push((t,l,moving)=>{const T=moving?t:0;
 for(const M of mists){M.s.position.x=M.x+Math.sin(T*.05+M.p)*.9;M.s.position.z=M.z+Math.cos(T*.04+M.p)*.5;M.s.material.opacity=.3+(Math.sin(T*.12+M.p)*.5+.5)*.2}
 for(const G of ghosts){const c=Math.sin(T*.22+G.p),a=Math.max(0,c-.55)/.45;G.s.material.opacity=a*.3;G.s.position.x=G.x+Math.sin(T*.18+G.p)*.8;G.s.position.y=.95+Math.sin(T*.9+G.p)*.06}
 for(const W of wisps){W.g.position.set(W.x+Math.sin(T*.4+W.p)*W.r,.5+Math.sin(T*1.1+W.p)*.18,W.z+Math.cos(T*.33+W.p)*W.r);W.g.material.opacity=.4+Math.sin(T*2.6+W.p)*.3}});

return{root,update(t,light,moving){for(const u of updates)u(t,light,moving)}};
}
