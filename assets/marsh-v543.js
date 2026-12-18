/* v543 — Terrain « Les marais de Filandrin » (v545 : refait en tourbière boisée).
   Une tourbière sous de grands arbres : sol spongieux bosselé de buttes moussues et de creux où l'eau noire stagne,
   saules pleureurs drapés de mousse et vieux arbres de marais au fond et sur les côtés, racines, souches, fougères,
   champignons lumineux à leurs pieds, cabane sur pilotis au-dessus d'une mare, brume épaisse au ras du sol,
   lumière verdâtre filtrée. Côté joueurs : seulement des herbes basses, des mousses et des flaques.
   Eau et Foudre y sont favorisés (moteur du jeu). Les modèles viennent de decor-kit-v541.js ; en rendu logiciel,
   des formes dessinées les remplacent. Coordonnées réelles des cases (root.scale.z = 1/ZS appliqué par clearing-v105.js). */
import * as THREE from 'three';
import { addDecor, decorOr, loadPack } from './decor-kit-v541.js?v=20270102-v560';
export function createMarsh(world,software=false,rows=10,helpers={}){
const root=new THREE.Group();world.add(root);root.visible=false;
let seed=6271;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const HZ=rows/2,BX=4.3,BZ=HZ+.3,TOP=.2,WY=-.06,FX=7.4,FZ=BZ+3,DEEP=-1.25;
const edgeIn=(x,z)=>Math.min(FX-Math.abs(x),FZ-Math.abs(z));
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.9,...extra});
const add=(geo,material,parent=root,shadow=!software)=>{const m=new THREE.Mesh(geo,material);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m};
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
const updates=[],cellX=x=>x-3.5,cellZ=y=>y-(rows-1)/2,outside=(x,z)=>Math.max(Math.abs(x)-BX,Math.abs(z)-BZ),dummy=new THREE.Object3D();
const dotTex=canvasTex(32,32,g=>{const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32)});
const glow=(color,size,op=.7)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(size);return s};

// ---------- 1. La tourbière : buttes moussues, creux d'eau noire ----------
const POOLS=[{x:-5.5,z:-6.3,rx:1.5,rz:1.25},{x:5.8,z:2.6,rx:1.05,rz:1.5},{x:-5.85,z:3.7,rx:1,rz:1.3},{x:1.6,z:-7,rx:1.5,rz:.8},{x:-1.3,z:BZ+1.75,rx:1.7,rz:.7},{x:4.3,z:BZ+1.9,rx:1.1,rz:.6},{x:-3.6,z:-BZ-1.4,rx:.8,rz:.55},{x:-5.6,z:BZ+1.8,rx:.9,rz:.5}];
const noise=(x,z)=>Math.sin(x*1.3+Math.sin(z*.9))*Math.cos(z*1.1-x*.4)*.5+Math.sin(x*3.1+z*2.7)*.18;
const fbm=(x,z)=>noise(x*.55,z*.55)*.6+noise(x*1.4+5,z*1.4-3)*.3+noise(x*3.3-2,z*3.1+7)*.12;
const poolK=(x,z)=>{let k=0;for(const P of POOLS){const d=Math.hypot((x-P.x)/P.rx,(z-P.z)/P.rz)+noise(x*1.9,z*1.9)*.16;if(d<1.3)k=Math.max(k,1-Math.max(0,d-.7)/.6)}return k};
function groundH(x,z){const d=outside(x,z);if(d<.12)return .02;const r=Math.min(1,(d-.12)/1.1),k=poolK(x,z);const e=Math.min(1,Math.max(0,(edgeIn(x,z)-.15)/.6));return .03+r*(.1+fbm(x,z)*.2)-k*k*(3-2*k)*.42*e}
{const seg=software?60:150,geo=new THREE.PlaneGeometry(FX*2,FZ*2,seg,Math.round(seg*FZ/FX));geo.rotateX(-Math.PI/2);const p=geo.attributes.position,col=[],c=new THREE.Color(),
  moss=new THREE.Color(0x6d7f3a),mossHi=new THREE.Color(0x8e9a48),peat=new THREE.Color(0x4a3b26),mud=new THREE.Color(0x33291c),wet=new THREE.Color(0x232318);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=groundH(x,z);p.setY(i,y);const k=poolK(x,z),f=fbm(x*.8+11,z*.8-4),g=fbm(x*2.2,z*2.2);
  c.copy(peat).lerp(moss,Math.min(1,Math.max(0,.5+f*1.6)));c.lerp(mossHi,Math.max(0,g)*.6);if(k>0)c.lerp(mud,Math.min(1,k*1.6));if(y<WY+.05)c.lerp(wet,Math.min(1,(WY+.05-y)*8));col.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
 const detail=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#d8d8d0';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=rnd();g.fillStyle=v<.45?`rgba(40,48,20,${.12+rnd()*.18})`:v<.8?`rgba(255,255,230,${.08+rnd()*.12})`:`rgba(70,50,30,${.15+rnd()*.15})`;const r=1+rnd()*3.5;g.beginPath();g.ellipse(rnd()*w,rnd()*h,r,r*(.5+rnd()),rnd()*3,0,7);g.fill()}});
 detail.repeat.set(12,12*FZ/FX);
 const gm=mat(0xffffff,{map:detail,vertexColors:true,roughness:.95});
 /* deux lectures de la texture à des échelles et angles différents, mélangées : plus de motif qui se répète en carrelage */
 const antiTile=m=>{m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#ifdef USE_MAP\n vec4 tA=texture2D(map,vMapUv),tB=texture2D(map,mat2(.8,-.6,.6,.8)*vMapUv*.37+vec2(.31,.17));\n diffuseColor*=mix(tA,tB,.5)*1.12;\n#endif')};m.customProgramCacheKey=()=>'hk-antitile'};antiTile(gm);
 add(geo,gm,root,false);
 // la texture du sol marécageux modélisé remplace le grain dessiné (mêmes deux échelles)
 if(!software)loadPack('sol-marais').then(({material})=>{const im=material?.map?.image;if(!im?.width)return;const W=im.width*.5,cv=document.createElement('canvas');cv.width=cv.height=512;{const g=cv.getContext('2d');g.drawImage(im,0,0,W,W,0,0,512,512);g.fillStyle='rgba(200,200,180,.42)';g.fillRect(0,0,512,512)}
  const m=new THREE.CanvasTexture(cv);m.colorSpace=THREE.SRGBColorSpace;m.wrapS=m.wrapT=THREE.MirroredRepeatWrapping;m.repeat.set(4.5,4.5*FZ/FX);m.anisotropy=4;gm.map=m;gm.needsUpdate=true}).catch(()=>{})}
// L'eau noire des creux : un seul plan, visible seulement là où le sol descend sous son niveau
const waterTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#1f2a20';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.strokeStyle=rnd()<.5?'rgba(110,140,100,.12)':'rgba(10,15,10,.16)';g.lineWidth=2+rnd()*3;g.beginPath();g.arc(rnd()*w,rnd()*h,10+rnd()*30,rnd()*3,rnd()*3+2);g.stroke()}});
const glintTex=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<40;i++){g.strokeStyle=`rgba(230,255,220,${.15+rnd()*.3})`;g.lineWidth=1+rnd();g.beginPath();const x=rnd()*w,y=rnd()*h;g.moveTo(x,y);g.quadraticCurveTo(x+6+rnd()*8,y-2,x+14+rnd()*12,y);g.stroke()}});
waterTex.repeat.set(3,3*FZ/FX);glintTex.repeat.set(2.6,2.6*FZ/FX);
{const geo=new THREE.PlaneGeometry(FX*2-.04,FZ*2-.04);geo.rotateX(-Math.PI/2);
 const water=add(geo,new THREE.MeshStandardMaterial({color:0xffffff,map:waterTex,roughness:.06,metalness:.35,transparent:true,opacity:.95}),root,false);water.position.y=WY;
 const glint=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:glintTex,transparent:true,opacity:.14,depthWrite:false,blending:THREE.AdditiveBlending}));glint.position.y=WY+.004;root.add(glint);
 updates.push((t,l,moving)=>{if(moving){waterTex.offset.set(t*.003,t*.005);glintTex.offset.set(-t*.01,t*.006)}})}

// ---------- 2. Le damier : vieilles dalles moussues, cerclées de poutres ----------
const slabTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let i=0;i<160;i++){g.fillStyle=`rgba(${60+rnd()*40},${70+rnd()*40},${55+rnd()*30},.16)`;g.fillRect(rnd()*w,rnd()*h,2+rnd()*6,2+rnd()*4)}
 for(let i=0;i<60;i++){const e=rnd()*4|0,t=rnd()*w,d=rnd()*9;const x=e<2?t:(e===2?d:w-d),y=e<2?(e?h-d:d):t;g.fillStyle=`rgba(${90+rnd()*40},${140+rnd()*40},${60+rnd()*20},.5)`;g.beginPath();g.arc(x,y,2+rnd()*3.5,0,7);g.fill()}
 g.strokeStyle='rgba(40,45,35,.45)';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4)});
const plinth=add(new THREE.BoxGeometry(BX*2,.4,BZ*2),mat(0x4e5840,{roughness:1}));plinth.position.y=TOP-.26;
const slabs=new THREE.InstancedMesh(new THREE.BoxGeometry(.95,.1,.95).translate(0,-.05,0),mat(0xffffff,{map:slabTex,roughness:.85}),8*rows);let si=0;
for(let y=0;y<rows;y++)for(let x=0;x<8;x++){dummy.position.set(cellX(x),TOP,cellZ(y));dummy.rotation.set(0,0,0);dummy.updateMatrix();slabs.setMatrixAt(si,dummy.matrix);const c=new THREE.Color((x+y)%2?0x8d9677:0x626d52);c.offsetHSL((rnd()-.5)*.02,0,(rnd()-.5)*.04);slabs.setColorAt(si++,c)}
slabs.castShadow=false;slabs.receiveShadow=true;root.add(slabs);
const wood=mat(0x4f3c2a,{roughness:.95});
for(const s of[-1,1]){const a=add(new THREE.BoxGeometry(BX*2+.26,.13,.13),wood);a.position.set(0,TOP-.03,s*(BZ+.06));const b=add(new THREE.BoxGeometry(.13,.13,BZ*2+.26),wood);b.position.set(s*(BX+.06),TOP-.03,0)}
for(const sx of[-1,1])for(const sz of[-1,1]){const p=add(new THREE.CylinderGeometry(.08,.09,.42,7),wood);p.position.set(sx*(BX+.06),TOP+.08,sz*(BZ+.06))}

// ---------- 3. Le terrain fermé : tranche de tourbe en couches, socle sombre (comme les premiers terrains) ----------
{const peatTex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#2e2418';g.fillRect(0,0,w,h);
  const bands=[[0,.07,'#6a7c38'],[.07,.13,'#55502f'],[.13,.34,'#664f33'],[.34,.4,'#7a6444'],[.4,.62,'#523f2a'],[.62,.67,'#6a5842'],[.67,1,'#3d3022']];
  for(const [a,b,c] of bands){g.fillStyle=c;g.beginPath();g.moveTo(0,a*h);for(let x=0;x<=w;x+=16)g.lineTo(x,a*h+Math.sin(x*.05+a*20)*3);for(let x=w;x>=0;x-=16)g.lineTo(x,b*h+Math.sin(x*.04+b*17)*3);g.fill()}
  for(let i=0;i<900;i++){const y=rnd()*h;g.fillStyle=y<h*.1?`rgba(120,150,60,${.2+rnd()*.3})`:rnd()<.5?`rgba(15,10,6,${.18+rnd()*.2})`:`rgba(120,100,70,${.1+rnd()*.15})`;g.fillRect(rnd()*w,y,1+rnd()*4,1+rnd()*2)}
  g.lineCap='round';for(let i=0;i<34;i++){let x=rnd()*w,y=h*(.05+rnd()*.25);g.strokeStyle=`rgba(${70+rnd()*30},${50+rnd()*20},30,.75)`;g.lineWidth=1+rnd()*2.5;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=(rnd()-.5)*18;y+=6+rnd()*14;g.lineTo(x,y)}g.stroke()}
  for(let i=0;i<26;i++){g.fillStyle=`rgb(${80+rnd()*30},${75+rnd()*25},${62+rnd()*20})`;g.beginPath();g.ellipse(rnd()*w,h*(.45+rnd()*.5),3+rnd()*7,2+rnd()*4,rnd()*3,0,7);g.fill()}});
 peatTex.wrapT=THREE.ClampToEdgeWrapping;
 const peat=mat(0xffffff,{map:peatTex,roughness:1});
 const side=(ax,az,bx,bz,len)=>{const n=Math.max(8,Math.round(len*6)),pos=[],uv=[],idx=[];for(let i=0;i<=n;i++){const t=i/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;pos.push(x,groundH(x,z),z,x,DEEP,z);uv.push(t*len/3,1,t*len/3,0);if(i<n){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g};
 const wall=(g)=>{const m=new THREE.Mesh(g,peat);m.receiveShadow=true;root.add(m)};
 wall(side(-FX,FZ,FX,FZ,FX*2));wall(side(FX,-FZ,-FX,-FZ,FX*2));wall(side(FX,FZ,FX,-FZ,FZ*2));wall(side(-FX,-FZ,-FX,FZ,FZ*2));
 peatTex.flipY=true;
 // socle de bois sombre sous la tourbe, cerclé d'une fine baguette de bronze
 const base=mat(0x231b14,{roughness:.8}),bronze=mat(0x8f7d4e,{metalness:.6,roughness:.45});
 const b=add(new THREE.BoxGeometry(FX*2+.3,.32,FZ*2+.3),base,root,false);b.position.y=DEEP-.1;
 for(const s of[-1,1]){const a=add(new THREE.BoxGeometry(FX*2+.32,.03,.03),bronze,root,false);a.position.set(0,DEEP+.02,s*(FZ+.15));const c=add(new THREE.BoxGeometry(.03,.03,FZ*2+.32),bronze,root,false);c.position.set(s*(FX+.15),DEEP+.02,0)}}

// ---------- 4. La tourbière boisée ----------
const deco=new THREE.Group();deco.userData.noBake=true;root.add(deco);
const on=(n,x,z,h,ry,o)=>[n,x,groundH(x,z)-.04,z,h,ry??rnd()*6,o],wetAt=(n,x,z,h,ry,o)=>[n,x,WY-.03,z,h,ry??rnd()*6,o];
// La cabane de pêcheur sur pilotis, plantée dans la mare du fond à gauche
const CAB=POOLS[0];
decorOr(()=>addDecor(deco,'cabane-pilotis',[['cabane-pilotis',CAB.x+.1,WY-.3,CAB.z,2.5,.75]],{software,material:m=>m.color.setRGB(.82,.85,.76)}),()=>{const h=add(new THREE.BoxGeometry(1.4,.9,1.2),mat(0x6a5440));h.position.set(CAB.x,1.05,CAB.z);const r=add(new THREE.ConeGeometry(1.1,.6,4),mat(0x4a3c2e));r.rotation.y=Math.PI/4;r.position.set(CAB.x,1.8,CAB.z)});
// Grands arbres : saules pleureurs moussus et vieux arbres de marais, au fond et sur les côtés arrière (jamais devant)
/* v545 — côté adversaire (derrière le damier) : rien de haut, les grands arbres vont dans les coins */
const WILLOWS=[on('saule-bleu',5.6,-7.2,4.2,1.1),on('saule-bleu',-6.3,-1.3,3,.3),on('saule-bleu',-1.1,-7.6,2,4)];
const OLD=[on('arbre-marais',6.3,-4.6,3.7,2.4),on('arbre-marais',-6.2,1.9,2.3,.6),on('arbre-marais',6.2,-.2,1.9,3.3)];
const drawnTree=(x,y,z,h)=>{const t=add(new THREE.CylinderGeometry(.12,.26,h*.75,7),mat(0x4a3a2a));t.position.set(x,y+h*.37,z);for(let j=0;j<3;j++){const c=add(new THREE.IcosahedronGeometry(h*.24,1),mat(0x55703a,{flatShading:true}));c.position.set(x+(j-1)*h*.16,y+h*.8+j%2*.15,z)}};
decorOr(()=>Promise.all([addDecor(deco,'arbres',WILLOWS,{software,material:m=>{m.color.setRGB(1,1,1);if(m.emissive)m.emissive.setRGB(0,0,0);m.emissiveMap=null;m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=vec3(diffuseColor.b*.34+diffuseColor.g*.08,diffuseColor.g*.58+diffuseColor.b*.06,diffuseColor.r*.45)*.72;');};m.customProgramCacheKey=()=>'marsh-willow';}}),addDecor(deco,'arbre-marais',OLD,{software,material:m=>m.color.setRGB(.92,.95,.85)})]),()=>[...WILLOWS,...OLD].forEach(it=>drawnTree(it[1],it[2],it[3],it[4])));
const FEET=[...WILLOWS,...OLD].map(it=>[it[1],it[3]]);
if(!software){
 // Au pied de chaque arbre : racines, fougères et mousses, et parfois des champignons qui luisent
 const veg=[],roots=[],forest=[],shrooms=[];
 FEET.forEach(([x,z],i)=>{const a=rnd()*6;for(let k=0;k<3;k++){const b=a+k*2.1,r=.75+rnd()*.35,xx=x+Math.cos(b)*r,zz=z+Math.sin(b)*r;if(outside(xx,zz)>.5&&poolK(xx,zz)<.3)veg.push(on(['feuillage-a','feuillage-d','feuillage-e','mousse-marais-a','feuillage-b','mousse-marais-c'][(i+k)%6],xx,zz,.3+rnd()*.15))}
  if(i%2===0)roots.push(on('racine',x+.45,z+.4,.15,a));if(i%3===1)forest.push(on('souche-mousse',x-.7,z+.5,.3));
  if(i%2===1){const xx=x+.6,zz=z+.6;if(outside(xx,zz)>.4)shrooms.push([xx,zz])}});
 addDecor(deco,'rainette',[on('rainette',-5.5,3.6,.5,.9),on('rainette',5.3,-4.4,.4,3.9)],{}).catch(()=>{});
 addDecor(deco,'feuillage-marais',veg,{material:m=>m.color.setRGB(.8,.86,.68)}).catch(()=>{});
 addDecor(deco,'sous-bois',[...roots,on('souche-couchee',-3.2,-6.4,.34,.4),on('souche-couchee',5.1,-6,.3,2.2),on('branche',-5.2,2.1,.12,1)],{size:2,material:m=>m.color.setRGB(.5,.48,.38)}).catch(()=>{});
 addDecor(deco,'reliques',[...forest,on('mousse-boule',-5,-1.2,.22),on('mousse-boule',5.4,.6,.2),on('champignons-bruns',-5.6,-4.4,.16),on('mousse-a',5.1,-3.2,.16),on('mousse-d',-5.3,5.2,.14),on('mousse-a',2.8,BZ+1.1,.12),on('mousse-d',-3.2,BZ+1.3,.12),on('mousse-a',-6.6,BZ+2.5,.13),on('mousse-d',1.4,BZ+2.5,.12),on('champignons-bruns',6.3,BZ+2.3,.14),on('mousse-boule',-3.6,BZ+2.6,.15),on('mousse-a',6.6,BZ+.4,.13),on('champignons-bruns',-6.8,-BZ-2.2,.13)],{size:2,material:m=>m.color.setRGB(.55,.58,.45)}).catch(()=>{});
 // Champignons lumineux en petites colonies
 const SH=[...shrooms,[-5.1,-4.9],[5.4,-3.6]];addDecor(deco,'champignon-lumineux',SH.flatMap(([x,z],i)=>[on('champignon-lumineux',x,z,.36,i),on('champignon-lumineux',x+.25,z-.18,.22,i+2)])).catch(()=>{});
 for(const [x,z] of SH){const g=glow(0x9fffcf,.9,.35);g.position.set(x+.1,groundH(x,z)+.25,z-.05);root.add(g)}
 // Herbes de marais en touffes au bord de l'eau (devant : uniquement du bas)
 const edge=(P,a,f=.95)=>[P.x+Math.cos(a)*P.rx*f,P.z+Math.sin(a)*P.rz*f],tufts=[];
 POOLS.forEach((P,i)=>{for(let k=0;k<(i===0?5:4);k++){const [x,z]=edge(P,k*1.6+i);if(outside(x,z)>.35&&edgeIn(x,z)>.25)tufts.push(on(['herbe-marais-a','herbe-marais-c','herbe-marais-e','herbe-marais-f','herbe-marais-b'][(i+k)%5],x,z,.32+((i+k)%3)*.07))}});
 [[-5.2,.2],[5.3,1.1],[-2.4,BZ+.75],[1.9,BZ+.8],[5,BZ+.6],[-5.1,BZ-.4],[4.9,-BZ+.3],[-4.9,-BZ+.6],[.4,-BZ-.8],[-6.8,BZ+1.1],[-3.2,BZ+2.6],[.6,BZ+2.7],[2.6,BZ+2.4],[6.7,BZ+2.6],[-6.2,BZ+2.7],[6.4,BZ-1.5],[-6.6,-BZ-.6]].forEach(([x,z],i)=>tufts.push(on(['herbe-marais-d','herbe-marais-b','pousse-marais','herbe-marais-a'][i%4],x,z,.28)));
 addDecor(deco,'feuillage-marais',tufts,{material:m=>m.color.setRGB(.82,.86,.62)}).catch(()=>{});
 // Roseaux dans l'eau, lentilles d'eau et nénuphars dans les mares
 const reeds=[[0,.8],[0,2.4],[1,4],[2,.9],[3,3.6],[4,5.6],[5,2.2]].map(([i,a])=>{const [x,z]=edge(POOLS[i],a,.8);return wetAt(a>3?'roseaux-a':'roseaux-b',x,z,.5,a)}).filter(it=>outside(it[1],it[3])>.4&&edgeIn(it[1],it[3])>.3);
 addDecor(deco,'marais',reeds,{material:m=>m.color.setRGB(.5,.58,.36)}).catch(()=>{});
 addDecor(deco,'feuillage-marais',POOLS.slice(1).map((P,i)=>wetAt('lentilles-eau',P.x+(i%2?.2:-.2),P.z,0,i,{w:Math.min(P.rx,P.rz)*1.2})),{shadow:false,material:m=>m.color.setRGB(.8,.9,.6)}).catch(()=>{});
 addDecor(deco,'nenuphars',[[1,.2,-.3,.9],[2,-.2,.3,.7],[3,.3,0,1],[4,-.35,0,.8],[5,0,.1,.6],[0,.5,.6,.8]].map(([i,dx,dz,w],k)=>[k%2?'nenuphars':'nenuphar',POOLS[i].x+dx*POOLS[i].rx,WY-.01,POOLS[i].z+dz*POOLS[i].rz,0,k*1.7,{w:k%2?w:w*.4}]),{shadow:false}).catch(()=>{});
}

// ---------- 5. Feux follets, lucioles et brume épaisse au ras du sol ----------
const wisps=[];for(let i=0;i<(software?2:4);i++){const P=POOLS[[0,1,3,2][i]],g=glow(i%2?0x9dffd0:0xb6f0ff,.42,.9);root.add(g);wisps.push({g,x:P.x,z:P.z,p:rnd()*6,r:.5+rnd()*.6})}
const NF=software?16:46,fgeo=new THREE.BufferGeometry(),fp=new Float32Array(NF*3),fd=[];for(let i=0;i<NF;i++){let x,z,k=0;do{x=(rnd()*2-1)*(FX-.5);z=(rnd()*2-1)*(FZ-.5);k++}while(outside(x,z)<.6&&k<30);fd.push({x,z,y:.2+rnd()*1.4,p:rnd()*6})}
fgeo.setAttribute('position',new THREE.BufferAttribute(fp,3));
const flies=new THREE.Points(fgeo,new THREE.PointsMaterial({map:dotTex,color:0xe0ff9a,size:.08,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending}));flies.userData.noBake=true;root.add(flies);
const fogTex=canvasTex(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,.55)');r.addColorStop(.55,'rgba(255,255,255,.2)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const mists=[];for(let i=0;i<(software?8:26);i++){let x,z,k=0;do{x=(rnd()*2-1)*(FX-1.6);z=(rnd()*2-1)*(FZ-1);k++}while(outside(x,z)<.5&&k<30);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:fogTex,color:0xd4e2cc,transparent:true,opacity:.3+rnd()*.12,depthWrite:false}));s.scale.set(2.8+rnd()*1.8,.8+rnd()*.4,1);s.position.set(x,.3,z);s.renderOrder=2;root.add(s);mists.push({s,x,z,p:rnd()*6})}
updates.push((t,l,moving)=>{const T=moving?t:0;
 for(const W of wisps){W.g.position.set(W.x+Math.sin(T*.5+W.p)*W.r,.45+Math.sin(T*1.3+W.p)*.15,W.z+Math.cos(T*.37+W.p)*W.r);W.g.material.opacity=.55+Math.sin(T*3+W.p)*.3}
 for(let i=0;i<NF;i++){const d=fd[i];fp[i*3]=d.x+Math.sin(T*.6+d.p)*.3;fp[i*3+1]=d.y+Math.sin(T*1.1+d.p*2)*.12;fp[i*3+2]=d.z+Math.cos(T*.5+d.p)*.3}fgeo.attributes.position.needsUpdate=true;
 flies.material.opacity=.5+Math.sin(T*2.2)*.3;
 for(const M of mists){M.s.position.x=M.x+Math.sin(T*.06+M.p)*.7;M.s.position.z=M.z+Math.cos(T*.05+M.p)*.4}});

return{root,update(t,light,moving){for(const u of updates)u(t,light,moving)}};
}
