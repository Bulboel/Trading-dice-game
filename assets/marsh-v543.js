/* v543 — Terrain « Les marais de Filandrin » : un vieux damier de pierre moussue posé sur des eaux noires et vertes.
   Autour : des îlots de vase couverts de mousse et d'herbes, de grands arbres drapés de mousse, une tour en ruine engloutie,
   la palissade d'un ancien village de pêcheurs, des nénuphars, des roseaux et des pierres de gué.
   L'eau bouge (deux couches qui glissent et des reflets), une lanterne cosmique flotte au-dessus de l'eau,
   les feux follets dansent, la brume dérive et l'orage gronde au loin. Eau et Foudre y sont favorisés (moteur du jeu).
   Les modèles viennent de decor-kit-v541.js ; en rendu logiciel, des formes dessinées les remplacent.
   Coordonnées réelles des cases (root.scale.z = 1/ZS appliqué par clearing-v105.js). */
import * as THREE from 'three';
import { addDecor, decorOr, tickFlow } from './decor-kit-v541.js?v=20270102-v542';
export function createMarsh(world,software=false,rows=10,helpers={}){
const root=new THREE.Group();world.add(root);root.visible=false;
let seed=6271;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const HZ=rows/2,BX=4.3,BZ=HZ+.3,TOP=.2,WY=-.16;
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.9,...extra});
const add=(geo,material,parent=root,shadow=!software)=>{const m=new THREE.Mesh(geo,material);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m};
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
const updates=[],cellX=x=>x-3.5,cellZ=y=>y-(rows-1)/2,outside=(x,z)=>Math.max(Math.abs(x)-BX,Math.abs(z)-BZ),dummy=new THREE.Object3D();
const dotTex=canvasTex(32,32,g=>{const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32)});
const glow=(color,size,op=.7)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(size);return s};

// ---------- 1. L'eau du marais : sombre, verte, qui glisse lentement, avec des reflets et des lentilles d'eau ----------
const waterTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#263c31';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.strokeStyle=rnd()<.5?'rgba(80,115,90,.1)':'rgba(15,28,22,.14)';g.lineWidth=2+rnd()*3;g.beginPath();g.arc(rnd()*w,rnd()*h,8+rnd()*30,rnd()*3,rnd()*3+2);g.stroke()}
 for(let i=0;i<7;i++){const x=rnd()*w,y=rnd()*h;for(let k=0;k<18;k++){g.fillStyle=`rgba(${100+rnd()*40},${140+rnd()*40},${55+rnd()*20},.6)`;g.beginPath();g.arc(x+(rnd()-.5)*22,y+(rnd()-.5)*16,1+rnd()*1.4,0,7);g.fill()}}});
const glintTex=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<90;i++){g.strokeStyle=`rgba(220,255,240,${.2+rnd()*.45})`;g.lineWidth=1+rnd()*1.4;g.beginPath();const x=rnd()*w,y=rnd()*h;g.moveTo(x,y);g.quadraticCurveTo(x+6+rnd()*8,y-3,x+14+rnd()*14,y);g.stroke()}});
waterTex.repeat.set(14,14);glintTex.repeat.set(12,12);
{const geo=new THREE.PlaneGeometry(90,90);geo.rotateX(-Math.PI/2);
 const water=add(geo,new THREE.MeshStandardMaterial({color:0xffffff,map:waterTex,roughness:.15,metalness:.15}),root,false);water.position.y=WY;
 const glint=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:glintTex,transparent:true,opacity:.16,depthWrite:false,blending:THREE.AdditiveBlending}));glint.position.y=WY+.005;root.add(glint);
 updates.push((t,l,moving)=>{if(moving){waterTex.offset.set(t*.006,t*.01);glintTex.offset.set(-t*.02,t*.012);glint.material.opacity=.16+Math.sin(t*.9)*.05}})}

// ---------- 2. Îlots de vase, de mousse et d'herbe ----------
const ISLES=[{x:-BX-2.6,z:-1.8,rx:2.1,rz:3.2},{x:BX+1.6,z:-BZ-.3,rx:1.6,rz:1.9},{x:-.4,z:-BZ-3,rx:2.8,rz:1.6},{x:-BX-1.9,z:BZ+.7,rx:1.8,rz:1.9},{x:BX+1.9,z:BZ-1.2,rx:1.4,rz:1.6},{x:BX+4.4,z:-2.4,rx:1.3,rz:1.5},{x:-BX-6,z:-BZ-1,rx:1.8,rz:1.6},{x:3.6,z:-BZ-4.8,rx:1.6,rz:1.3},{x:-.9,z:BZ+4.3,rx:2.3,rz:1.5},{x:3.3,z:BZ+6.4,rx:1.7,rz:1.3},{x:-5.4,z:BZ+5.6,rx:1.4,rz:1.2},{x:BX+3.3,z:BZ+2.8,rx:1.9,rz:1.6},{x:BX+1.4,z:BZ+7.4,rx:1.6,rz:1.3},{x:-1.4,z:BZ+9.2,rx:2,rz:1.4},{x:BX+4.3,z:BZ+6.6,rx:1.7,rz:1.4}];
const isleTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let i=0;i<1600;i++){const v=rnd();g.fillStyle=v<.4?'rgba(70,95,45,.35)':v<.75?'rgba(140,170,80,.3)':'rgba(90,70,45,.3)';g.fillRect(rnd()*w,rnd()*h,2,3+rnd()*4)}});isleTex.repeat.set(2,2);
const isleMat=mat(0xffffff,{map:isleTex,vertexColors:true,roughness:1});
for(const I of ISLES){const geo=new THREE.CircleGeometry(1,40,0,Math.PI*2);const p=geo.attributes.position,col=[],c=new THREE.Color();I.k=rnd()*6;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),r=Math.hypot(x,y),a=Math.atan2(y,x),w=1+Math.sin(a*3+I.k)*.12+Math.sin(a*7)*.05;p.setXYZ(i,x*I.rx*w,y*I.rz*w,0);c.set(r>.86?0x4c4630:r>.6?0x58703a:0x6a8a44);col.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.rotateX(-Math.PI/2);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x/I.rx,z/I.rz);p.setY(i,(1-Math.min(1,r*r))*.22-.02)}geo.computeVertexNormals();
 const m=add(geo,isleMat,root,false);m.position.set(I.x,WY,I.z)}
const isleY=(x,z)=>{for(const I of ISLES){const r=Math.hypot((x-I.x)/I.rx,(z-I.z)/I.rz);if(r<1)return WY+(1-r*r)*.22-.02}return WY};
const inIsle=(x,z,m=0)=>ISLES.find(I=>Math.hypot((x-I.x)/(I.rx-m),(z-I.z)/(I.rz-m))<.86);

// ---------- 3. Le damier : vieilles dalles moussues sur un socle de pierre noyé, cerclé de poutres ----------
const slabTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let i=0;i<160;i++){g.fillStyle=`rgba(${60+rnd()*40},${70+rnd()*40},${55+rnd()*30},.16)`;g.fillRect(rnd()*w,rnd()*h,2+rnd()*6,2+rnd()*4)}
 for(let i=0;i<70;i++){const e=rnd()*4|0,t=rnd()*w,d=rnd()*10;const x=e<2?t:(e===2?d:w-d),y=e<2?(e?h-d:d):t;g.fillStyle=`rgba(${90+rnd()*40},${140+rnd()*40},${60+rnd()*20},.55)`;g.beginPath();g.arc(x,y,2+rnd()*4,0,7);g.fill()}
 g.strokeStyle='rgba(40,45,35,.45)';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4)});
const plinth=add(new THREE.BoxGeometry(BX*2,.62,BZ*2),mat(0x56604c,{roughness:1}));plinth.position.y=TOP-.37;
const moss=add(new THREE.BoxGeometry(BX*2+.02,.05,BZ*2+.02),mat(0x5e7a3a,{roughness:1}),root,false);moss.position.y=WY+.03;
const slabs=new THREE.InstancedMesh(new THREE.BoxGeometry(.95,.1,.95).translate(0,-.05,0),mat(0xffffff,{map:slabTex,roughness:.85}),8*rows);let si=0;
for(let y=0;y<rows;y++)for(let x=0;x<8;x++){dummy.position.set(cellX(x),TOP,cellZ(y));dummy.rotation.set(0,0,0);dummy.updateMatrix();slabs.setMatrixAt(si,dummy.matrix);const c=new THREE.Color((x+y)%2?0x9aa688:0x717f63);c.offsetHSL((rnd()-.5)*.02,0,(rnd()-.5)*.04);slabs.setColorAt(si++,c)}
slabs.castShadow=false;slabs.receiveShadow=true;root.add(slabs);
const wood=mat(0x4f3c2a,{roughness:.95});
for(const s of[-1,1]){const a=add(new THREE.BoxGeometry(BX*2+.26,.13,.13),wood);a.position.set(0,TOP-.03,s*(BZ+.06));const b=add(new THREE.BoxGeometry(.13,.13,BZ*2+.26),wood);b.position.set(s*(BX+.06),TOP-.03,0)}
// Pieux plantés dans l'eau le long du socle
for(let i=0;i<(software?10:22);i++){const side=i%4,t=(rnd()*2-1);const x=side<2?t*BX:(side===2?-1:1)*(BX+.2),z=side<2?(side?1:-1)*(BZ+.2):t*BZ;const h=.55+rnd()*.35,p=add(new THREE.CylinderGeometry(.06,.07,h,6),wood);p.position.set(x,WY+h/2-.08,z);p.rotation.set((rnd()-.5)*.12,0,(rnd()-.5)*.12)}

// ---------- 4. Ciel d'orage vert-de-gris, éclairs au loin ----------
const domeCol=[];let dome;
{const R=48,geo=new THREE.SphereGeometry(R,32,20),P=geo.attributes.position,c=new THREE.Color(),
  stops=[[-1,0x34463d],[-.05,0x3d5248],[.06,0x6d876f],[.3,0x3c5752],[1,0x16262b]];
 for(let i=0;i<P.count;i++){const t=P.getY(i)/R;let k=0;while(k<stops.length-2&&t>stops[k+1][0])k++;const [a,ca]=stops[k],[b,cb]=stops[k+1];c.set(ca).lerp(new THREE.Color(cb),Math.min(1,Math.max(0,(t-a)/(b-a))));domeCol.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(domeCol.slice(),3));
 dome=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));dome.renderOrder=-10;dome.userData.noBake=true;root.add(dome)}
const flash=new THREE.HemisphereLight(0xd8e6ff,0x2a3a30,0);root.add(flash);
updates.push((t,l,moving)=>{if(!moving){flash.intensity=0;dome.material.color.setScalar(1);return}const k=t%11,f=k<.12?1:k<.2?.25:k<.32?.8:0;flash.intensity=f*1.6;dome.material.color.setScalar(1+f*.9)});

// ---------- 5. Arbres, ruines et végétation (modèles) ----------
const deco=new THREE.Group();deco.userData.noBake=true;root.add(deco);
const on=(n,x,z,h,ry,o)=>[n,x,isleY(x,z)-.03,z,h,ry,o],wet=(n,x,z,h,ry,o)=>[n,x,WY-.05,z,h,ry,o];
const MOSSY=0x9fb08a,DARK=0x6c7a64;
// Grands arbres moussus (secours : troncs et houppiers dessinés)
const TREES=[on('arbre-marais',-BX-2.5,-3.4,3.1,.4),on('arbre-marais',-BX-3.1,.4,2.5,2.2),on('arbre-marais',BX+2.1,-BZ+.4,2.6,-.8),on('arbre-marais',-1.2,BZ+4.5,3,.9),on('arbre-marais',3.6,BZ+6.5,2.3,2.6),on('arbre-marais',BX+3.9,BZ+3.2,2.7,.2),on('arbre-marais',-1.8,BZ+9.3,2.8,1.7),on('arbre-marais',BX+4.6,BZ+6.4,2.5,2.9),on('arbre-marais',-1.8,-BZ-3.3,2.6,1.4),on('arbre-marais',-BX-6.2,-BZ-1.2,3.2,3),on('arbre-marais',BX+4.5,-2.6,2.4,1.9)];
const drawnTree=(x,y,z,h)=>{const t=add(new THREE.CylinderGeometry(.1,.22,h*.75,7),mat(0x4a3a2a));t.position.set(x,y+h*.37,z);for(let j=0;j<3;j++){const c=add(new THREE.IcosahedronGeometry(h*.22,1),mat(0x4f6a35,{flatShading:true}));c.position.set(x+(j-1)*h*.15,y+h*.78+j%2*.15,z)}};
decorOr(()=>addDecor(deco,'arbre-marais',TREES,{software}),()=>TREES.forEach(it=>drawnTree(it[1],it[2],it[3],it[4])));
if(!software){
 // Arbres morts qui sortent de l'eau, d'un gris-vert délavé
 addDecor(deco,'divers',[wet('arbre-sec-b',BX+1.2,-BZ-1.6,1.6,.6),wet('arbre-sec-e',-BX-.9,BZ+1.6,1.4,2),on('arbre-sec-f',BX+2.2,BZ-1.5,1.5,1),wet('arbre-sec-a',2.6,-BZ-2.6,1.3,2.8)],{material:m=>m.color.setHex(DARK)}).catch(()=>{});
 // La tour de guet engloutie et les ruines moussues
 addDecor(deco,'tour',[on('tour',.9,-BZ-3.3,2.8,-.5)],{material:m=>m.color.setHex(MOSSY)}).catch(()=>{});
 addDecor(deco,'ruine-moussue',[on('ruine-moussue',-BX-2.3,-BZ+.2,.9,.8)],{material:m=>m.color.setRGB(.8,.86,.76)}).catch(()=>{});
 addDecor(deco,'divers',[on('mur-ruine-a',BX+1.1,-BZ-.6,.8,.2),on('mur-ruine-c',BX+3.6,BZ+2.4,.9,2.2),on('menhir',BX+2.6,BZ+3.4,.8,1),on('menhir',-1.9,-BZ-2.3,1,.6),wet('pont-pierre',BX+.4,-BZ-3.6,.55,1.2),wet('mur-ruine-d',-BX-1,-BZ-1.2,.7,1.9)],{material:m=>m.color.setHex(MOSSY)}).catch(()=>{});
 addDecor(deco,'pilier-lierre',[on('pilier-lierre',-.6,-BZ-2.6,1.05,0),on('pilier-lierre',BX+1.1,BZ+7.3,.9,.4)],{material:m=>m.color.setRGB(.8,.86,.76)}).catch(()=>{});
 // Village de pêcheurs abandonné, devant à gauche
 addDecor(deco,'divers',[on('palissade-a',-BX-2.5,BZ-.4,.8,1.3),on('palissade-angle',-BX-1.2,BZ+1.6,.75,.4),on('ruine-bois',-BX-2.7,BZ+1.4,.7,2),wet('pieux-penches',-BX-.6,BZ-.2,.7,1.6),wet('pieux',-BX-3.9,BZ+.6,.6,.5),on('planches-rocher',-BX-1.6,BZ+.9,.45,2.4),wet('pieux',-3.2,BZ+3.2,.55,2)],{material:m=>m.color.setRGB(.78,.8,.72)}).catch(()=>{});
 // Lampadaires de fer aux coins du fond du damier
 addDecor(deco,'lampadaires',[['lampadaire-triple',-BX-.35,TOP-.05,-BZ-.4,1.7,.3],['lampadaire',BX+.35,TOP-.05,-BZ-.4,1.55,0]],{material:m=>{m.emissive=new THREE.Color(0xfff2b0);m.emissiveIntensity=0}}).catch(()=>{});
 // Végétation des îlots : herbes, mousses, feuillages, champignons lumineux
 const veg=[],V=['herbe-marais-a','mousse-marais-a','feuillage-a','herbe-marais-c','mousse-marais-c','feuillage-c','herbe-marais-e','pousse-marais','feuillage-e','herbe-marais-f','mousse-marais-d','feuillage-b'];
 for(let i=0;i<90;i++){const I=ISLES[i%ISLES.length],a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*.85,x=I.x+Math.cos(a)*I.rx*r,z=I.z+Math.sin(a)*I.rz*r;if(outside(x,z)<.5||TREES.some(t=>Math.hypot(t[1]-x,t[3]-z)<.55))continue;veg.push(on(V[i%V.length],x,z,.3+rnd()*.35))}
 addDecor(deco,'feuillage-marais',veg,{material:m=>m.color.setRGB(.72,.82,.62)}).catch(()=>{});
 addDecor(deco,'champignon-lumineux',[on('champignon-lumineux',-BX-2,-2.3,.45,0),on('champignon-lumineux',BX+2.1,-BZ-1.3,.35,1),on('champignon-lumineux',.4,BZ+4.7,.38,2.5),on('champignon-lumineux',2.7,BZ+6,.3,1),on('champignon-lumineux',-BX-1.7,BZ-2.1,.3,2),on('champignon-lumineux',.9,-BZ-3.7,.32,3)]).catch(()=>{});
 addDecor(deco,'champignons',[on('amanites-trio',-BX-3.6,-1.2,.3,0),on('pleurotes',BX+.8,-BZ+.3,.25,1),on('amanites-grappe',-.2,BZ+3.8,.3,2),on('cepes',-5.2,BZ+5.5,.28,1),on('bolets-touffe',-2.6,-BZ-2.6,.25,2)]).catch(()=>{});
 // Dans l'eau : roseaux, nénuphars, lentilles d'eau et pierres de gué
 const reeds=[[-BX-.7,-3.6],[-BX-.6,1.6],[BX+.8,-1],[BX+.7,2.2],[1.6,-BZ-.9],[-2.8,-BZ-.8],[-2.4,BZ+1.4],[BX+3.8,-.8],[-BX-4.8,-4.6],[1.3,BZ+4.4],[-3.4,BZ+4.6],[4.9,BZ+5.8],[1.8,BZ+7.4]];
 addDecor(deco,'marais',reeds.map(([x,z],i)=>wet(i%3?'roseaux-a':'roseaux-b',x,z,.55+rnd()*.25)),{material:m=>m.color.setRGB(.42,.52,.32)}).catch(()=>{});
 addDecor(deco,'marais',[wet('pierres-gue',BX+.95,BZ-2.6,.18,1.6),wet('pierres-pas',BX+1.4,BZ-3.4,.16,.4),wet('pierre-c',-BX-.75,-.6,.2,.6),wet('pierres-double',1.2,BZ+1.2,.15,0)],{material:m=>m.color.setRGB(.66,.74,.6)}).catch(()=>{});
}
// Nénuphars et lentilles : posés sur l'eau, ils bercent doucement
const pads=new THREE.Group();root.add(pads);
if(!software){const P=[['nenuphars',-.4,BZ+2,1.3],['nenuphars',.6,BZ+6.4,1.2],['nenuphar',-2.6,BZ+6.6,.5],['lentilles-eau',5.2,BZ+3.8,1.2],['nenuphars',BX+1.5,.8,1],['nenuphar',2.4,BZ+1.5,.45],['nenuphar',-BX-.9,-2.4,.38],['nenuphars',-BX-1.2,3.6,.9],['lentilles-eau',3.6,BZ+2.6,1.1],['nenuphar',BX+1.2,-BZ+.2,.4],['nenuphars',1.2,-BZ-1.5,.8],['lentilles-eau',-BX-1.4,-BZ-.4,.9],['nenuphar-coupe',.4,BZ+3.2,.4]];
 const pk=P.filter(p=>p[0]!=='lentilles-eau'),lk=P.filter(p=>p[0]==='lentilles-eau');
 addDecor(pads,'nenuphars',pk.map(([n,x,z,w])=>[n,x,WY-.01,z,0,rnd()*6,{w}]),{shadow:false}).catch(()=>{});
 addDecor(pads,'feuillage-marais',lk.map(([n,x,z,w])=>[n,x,WY-.02,z,0,rnd()*6,{w}]),{shadow:false}).catch(()=>{});
 updates.push((t,l,moving)=>{if(moving){pads.position.y=Math.sin(t*.8)*.012;pads.rotation.y=Math.sin(t*.1)*.004}})}

// ---------- 6. La lanterne cosmique, qui flotte au-dessus de l'eau ----------
const lantern=new THREE.Group();lantern.position.set(1.7,.9,BZ+2.4);root.add(lantern);
const lGlow=glow(0x6fd8ff,1.5,.8);lGlow.position.y=.52;lantern.add(lGlow);
decorOr(()=>addDecor(lantern,'lanterne-cosmique',[['lanterne-cosmique',0,0,0,1.2,.4]],{software,merge:false,material:m=>{m.emissive=new THREE.Color(0x56c8ff);m.emissiveIntensity=.35}}),()=>{const c=add(new THREE.OctahedronGeometry(.18,0),mat(0x6fd8ff,{emissive:0x3aa0d0}),lantern,false);c.position.y=.42});
let lLight=null;if(!software){lLight=new THREE.PointLight(0x7fdcff,1.4,5,1.5);lLight.position.y=.42;lantern.add(lLight)}
updates.push((t,l,moving)=>{if(moving){lantern.position.y=.95+Math.sin(t*1.1)*.1;lantern.rotation.y=Math.sin(t*.4)*.3;lGlow.material.opacity=.65+Math.sin(t*2.3)*.15}});
// Lueurs des lampadaires
for(const [x,y,z] of[[-BX-.35-.3,1.52,-BZ-.4],[-BX-.35+.3,1.52,-BZ-.4],[-BX-.35,1.66,-BZ-.4],[BX+.35,1.42,-BZ-.4]]){const g=glow(0xffe7a0,.55,.75);g.position.set(x,y,z);root.add(g)}

// ---------- 7. Feux follets, lucioles et brume ----------
const wisps=[];for(let i=0;i<(software?3:6);i++){const g=glow(i%2?0x8dffd0:0x9fe6ff,.42,.9);root.add(g);let x,z,k=0;do{x=(rnd()*2-1)*9;z=(rnd()*2-1)*9-1;k++}while(outside(x,z)<.8&&k<30);wisps.push({g,x,z,p:rnd()*6,r:.6+rnd()*.8})}
const NF=software?20:60,fgeo=new THREE.BufferGeometry(),fp=new Float32Array(NF*3),fd=[];for(let i=0;i<NF;i++){let x,z,k=0;do{x=(rnd()*2-1)*10;z=(rnd()*2-1)*10;k++}while(outside(x,z)<.4&&k<30);fd.push({x,z,y:.1+rnd()*1.4,p:rnd()*6})}
fgeo.setAttribute('position',new THREE.BufferAttribute(fp,3));
const flies=new THREE.Points(fgeo,new THREE.PointsMaterial({map:dotTex,color:0xd8ff8a,size:.09,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending}));flies.userData.noBake=true;root.add(flies);
const fogTex=canvasTex(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,.5)');r.addColorStop(.6,'rgba(255,255,255,.18)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const mists=[];for(let i=0;i<(software?4:11);i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:fogTex,color:0xc9dccb,transparent:true,opacity:.22,depthWrite:false}));let x,z,k=0;do{x=(rnd()*2-1)*11;z=(rnd()*2-1)*11;k++}while(outside(x,z)<1.2&&k<30);s.scale.set(5+rnd()*3,1.4,1);s.position.set(x,WY+.45,z);root.add(s);mists.push({s,x,p:rnd()*6})}
updates.push((t,l,moving)=>{const T=moving?t:0;
 for(const W of wisps){W.g.position.set(W.x+Math.sin(T*.5+W.p)*W.r,.45+Math.sin(T*1.3+W.p)*.2,W.z+Math.cos(T*.37+W.p)*W.r);W.g.material.opacity=.6+Math.sin(T*3+W.p)*.3}
 for(let i=0;i<NF;i++){const d=fd[i];fp[i*3]=d.x+Math.sin(T*.6+d.p)*.3;fp[i*3+1]=d.y+Math.sin(T*1.1+d.p*2)*.15;fp[i*3+2]=d.z+Math.cos(T*.5+d.p)*.3}fgeo.attributes.position.needsUpdate=true;
 flies.material.opacity=.55+Math.sin(T*2.2)*.35;
 for(const M of mists){M.s.position.x=M.x+Math.sin(T*.07+M.p)*1.2}
 if(moving)tickFlow(t)});

return{root,update(t,light,moving){for(const u of updates)u(t,light,moving)}};
}
