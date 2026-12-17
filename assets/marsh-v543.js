/* v543 — Terrain « Les marais de Filandrin » (v544 : repensé, plus sobre).
   Un vieux damier de pierre moussue posé sur une terre de marais : mousse, vase et herbes, creusée de mares d'eau sombre.
   Au fond à gauche, une cabane de pêcheur sur pilotis plantée dans la grande mare ; quelques grands arbres drapés de mousse
   sur l'arrière, une tour en ruine, des roseaux et des nénuphars au bord de l'eau, une lanterne qui flotte, des feux follets
   et une brume légère. Rien de haut du côté des joueurs. Eau et Foudre y sont favorisés (moteur du jeu).
   Les modèles viennent de decor-kit-v541.js ; en rendu logiciel, des formes dessinées les remplacent.
   Coordonnées réelles des cases (root.scale.z = 1/ZS appliqué par clearing-v105.js). */
import * as THREE from 'three';
import { addDecor, decorOr, loadPack } from './decor-kit-v541.js?v=20270102-v545';
export function createMarsh(world,software=false,rows=10,helpers={}){
const root=new THREE.Group();world.add(root);root.visible=false;
let seed=6271;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const HZ=rows/2,BX=4.3,BZ=HZ+.3,TOP=.2,WY=-.06;
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.9,...extra});
const add=(geo,material,parent=root,shadow=!software)=>{const m=new THREE.Mesh(geo,material);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m};
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
const updates=[],cellX=x=>x-3.5,cellZ=y=>y-(rows-1)/2,outside=(x,z)=>Math.max(Math.abs(x)-BX,Math.abs(z)-BZ),dummy=new THREE.Object3D();
const dotTex=canvasTex(32,32,g=>{const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32)});
const glow=(color,size,op=.7)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(size);return s};

// ---------- 1. La terre du marais et ses mares ----------
// Mares : creux du terrain ; l'eau (un seul plan) n'apparaît que là où le sol descend sous son niveau.
const POOLS=[{x:-BX-3,z:-2.6,rx:2.9,rz:2.6},{x:BX+2.6,z:-BZ+1.4,rx:1.7,rz:2},{x:-BX-1.9,z:BZ+1.9,rx:2.2,rz:1.5},{x:.6,z:-BZ-2.7,rx:2.6,rz:1.2},{x:BX+3,z:BZ+3.2,rx:2.4,rz:1.6},{x:-.8,z:BZ+5.2,rx:2.8,rz:1.3}];
const noise=(x,z)=>Math.sin(x*1.3+Math.sin(z*.9))*Math.cos(z*1.1-x*.4)*.5+Math.sin(x*3.1+z*2.7)*.18;
const poolK=(x,z)=>{let k=0;for(const P of POOLS){const d=Math.hypot((x-P.x)/P.rx,(z-P.z)/P.rz)+noise(x*1.6,z*1.6)*.12;if(d<1.25)k=Math.max(k,1-Math.max(0,d-.75)/.5)}return k};
function groundH(x,z){const d=outside(x,z);if(d<.15)return .02;const k=poolK(x,z);return .04+noise(x,z)*.05*Math.min(1,d)-k*k*(3-2*k)*.26}
const mudTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=rnd();g.fillStyle=v<.4?'rgba(40,52,28,.2)':v<.75?'rgba(120,140,80,.14)':'rgba(70,55,35,.2)';g.fillRect(rnd()*w,rnd()*h,1.5,2+rnd()*4)}});mudTex.repeat.set(9,9);
{const S=60,seg=software?60:140,geo=new THREE.PlaneGeometry(S,S,seg,seg);geo.rotateX(-Math.PI/2);const p=geo.attributes.position,col=[],c=new THREE.Color(),moss=new THREE.Color(0x3f4f2a),grass=new THREE.Color(0x55602f),mud=new THREE.Color(0x3a3122),wet=new THREE.Color(0x262a1d),tint=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=groundH(x,z);p.setY(i,y);const k=poolK(x,z),n=noise(x*.7+3,z*.7);c.copy(moss).lerp(grass,Math.max(0,n));if(k>0)c.lerp(mud,Math.min(1,k*1.8));if(y<WY+.02)c.lerp(wet,.7);col.push(c.r,c.g,c.b);const n2=noise(x*.33-7,z*.33+2),t=new THREE.Color(.82,.84,.72).lerp(new THREE.Color(.55,.6,.48),Math.min(1,Math.max(0,-n*1.4)));if(n2>.25)t.lerp(new THREE.Color(.5,.43,.32),Math.min(.75,(n2-.25)*2.2));if(k>0)t.lerp(new THREE.Color(.42,.36,.27),Math.min(1,k*1.8));if(y<WY+.02)t.lerp(new THREE.Color(.24,.26,.2),.7);tint.push(t.r,t.g,t.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
 const gm=mat(0xffffff,{map:mudTex,vertexColors:true,roughness:1});add(geo,gm,root,false);
 // Le sol marécageux modélisé (feuilles, boue, flaques) sert de texture répétée ; le sol dessiné reste en secours
 loadPack('sol-marais').then(({material})=>{const im=material?.map?.image;if(!im?.width)return;const W=im.width*.32,cv=document.createElement('canvas');cv.width=cv.height=256;{const g=cv.getContext('2d');g.drawImage(im,0,0,W,W,0,0,256,256);g.fillStyle='rgba(78,92,44,.3)';g.fillRect(0,0,256,256)}const m=new THREE.CanvasTexture(cv);m.colorSpace=THREE.SRGBColorSpace;m.wrapS=m.wrapT=THREE.MirroredRepeatWrapping;m.repeat.set(38,38);m.rotation=.62;m.anisotropy=4;geo.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));gm.map=m;gm.needsUpdate=true}).catch(()=>{})}
// L'eau : sombre et lisse, un léger miroitement qui glisse
const waterTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#2a3d33';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.strokeStyle=rnd()<.5?'rgba(90,125,105,.12)':'rgba(15,25,20,.14)';g.lineWidth=2+rnd()*3;g.beginPath();g.arc(rnd()*w,rnd()*h,10+rnd()*30,rnd()*3,rnd()*3+2);g.stroke()}});
const glintTex=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<50;i++){g.strokeStyle=`rgba(220,255,235,${.15+rnd()*.3})`;g.lineWidth=1+rnd();g.beginPath();const x=rnd()*w,y=rnd()*h;g.moveTo(x,y);g.quadraticCurveTo(x+6+rnd()*8,y-2,x+14+rnd()*12,y);g.stroke()}});
waterTex.repeat.set(10,10);glintTex.repeat.set(9,9);
{const geo=new THREE.PlaneGeometry(60,60);geo.rotateX(-Math.PI/2);
 const water=add(geo,new THREE.MeshStandardMaterial({color:0xffffff,map:waterTex,roughness:.12,metalness:.2,transparent:true,opacity:.93}),root,false);water.position.y=WY;
 const glint=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:glintTex,transparent:true,opacity:.18,depthWrite:false,blending:THREE.AdditiveBlending}));glint.position.y=WY+.004;root.add(glint);
 updates.push((t,l,moving)=>{if(moving){waterTex.offset.set(t*.005,t*.008);glintTex.offset.set(-t*.016,t*.01)}})}

// ---------- 2. Le damier : vieilles dalles moussues, cerclées de poutres ----------
const slabTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let i=0;i<160;i++){g.fillStyle=`rgba(${60+rnd()*40},${70+rnd()*40},${55+rnd()*30},.16)`;g.fillRect(rnd()*w,rnd()*h,2+rnd()*6,2+rnd()*4)}
 for(let i=0;i<60;i++){const e=rnd()*4|0,t=rnd()*w,d=rnd()*9;const x=e<2?t:(e===2?d:w-d),y=e<2?(e?h-d:d):t;g.fillStyle=`rgba(${90+rnd()*40},${140+rnd()*40},${60+rnd()*20},.5)`;g.beginPath();g.arc(x,y,2+rnd()*3.5,0,7);g.fill()}
 g.strokeStyle='rgba(40,45,35,.45)';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4)});
const plinth=add(new THREE.BoxGeometry(BX*2,.4,BZ*2),mat(0x56604c,{roughness:1}));plinth.position.y=TOP-.26;
const slabs=new THREE.InstancedMesh(new THREE.BoxGeometry(.95,.1,.95).translate(0,-.05,0),mat(0xffffff,{map:slabTex,roughness:.85}),8*rows);let si=0;
for(let y=0;y<rows;y++)for(let x=0;x<8;x++){dummy.position.set(cellX(x),TOP,cellZ(y));dummy.rotation.set(0,0,0);dummy.updateMatrix();slabs.setMatrixAt(si,dummy.matrix);const c=new THREE.Color((x+y)%2?0x9aa688:0x717f63);c.offsetHSL((rnd()-.5)*.02,0,(rnd()-.5)*.04);slabs.setColorAt(si++,c)}
slabs.castShadow=false;slabs.receiveShadow=true;root.add(slabs);
const wood=mat(0x4f3c2a,{roughness:.95});
for(const s of[-1,1]){const a=add(new THREE.BoxGeometry(BX*2+.26,.13,.13),wood);a.position.set(0,TOP-.03,s*(BZ+.06));const b=add(new THREE.BoxGeometry(.13,.13,BZ*2+.26),wood);b.position.set(s*(BX+.06),TOP-.03,0)}
for(const sx of[-1,1])for(const sz of[-1,1]){const p=add(new THREE.CylinderGeometry(.08,.09,.42,7),wood);p.position.set(sx*(BX+.06),TOP+.08,sz*(BZ+.06))}

// ---------- 3. Ciel couvert vert-de-gris ----------
{const R=48,geo=new THREE.SphereGeometry(R,32,20),P=geo.attributes.position,col=[],c=new THREE.Color(),
  stops=[[-1,0x3d5248],[-.05,0x3d5248],[.06,0x6d876f],[.3,0x3c5752],[1,0x1c2e33]];
 for(let i=0;i<P.count;i++){const t=P.getY(i)/R;let k=0;while(k<stops.length-2&&t>stops[k+1][0])k++;const [a,ca]=stops[k],[b,cb]=stops[k+1];c.set(ca).lerp(new THREE.Color(cb),Math.min(1,Math.max(0,(t-a)/(b-a))));col.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 const dome=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));dome.renderOrder=-10;dome.userData.noBake=true;root.add(dome)}

// ---------- 4. Décor : peu d'objets, chacun à sa place ----------
const deco=new THREE.Group();deco.userData.noBake=true;root.add(deco);
const on=(n,x,z,h,ry,o)=>[n,x,groundH(x,z)-.03,z,h,ry,o],wet=(n,x,z,h,ry,o)=>[n,x,WY-.04,z,h,ry,o];
// La cabane sur pilotis, dans la grande mare du fond à gauche (secours : cabane dessinée)
const CAB={x:-BX-3.1,z:-2.9};
decorOr(()=>addDecor(deco,'cabane-pilotis',[[ 'cabane-pilotis',CAB.x,WY-.25,CAB.z,2.6,.9]],{software}),()=>{const h=add(new THREE.BoxGeometry(1.4,.9,1.2),mat(0x6a5440));h.position.set(CAB.x,1.05,CAB.z);const r=add(new THREE.ConeGeometry(1.1,.6,4),mat(0x4a3c2e));r.rotation.y=Math.PI/4;r.position.set(CAB.x,1.8,CAB.z);for(const sx of[-.6,.6])for(const sz of[-.5,.5]){const p=add(new THREE.CylinderGeometry(.06,.06,.8,6),wood);p.position.set(CAB.x+sx,.25,CAB.z+sz)}});
// Grands arbres moussus, sur la moitié arrière seulement (secours : troncs et houppiers dessinés)
const TREES=[on('arbre-marais',-BX-1.5,.9,3.2,.4),on('arbre-marais',BX+1.9,-3.5,3,2.2),on('arbre-marais',-2.9,-BZ-1.5,3.4,1.4)];
const drawnTree=(x,y,z,h)=>{const t=add(new THREE.CylinderGeometry(.1,.22,h*.75,7),mat(0x4a3a2a));t.position.set(x,y+h*.37,z);for(let j=0;j<3;j++){const c=add(new THREE.IcosahedronGeometry(h*.22,1),mat(0x4f6a35,{flatShading:true}));c.position.set(x+(j-1)*h*.15,y+h*.78+j%2*.15,z)}};
decorOr(()=>addDecor(deco,'arbre-marais',TREES,{software}),()=>TREES.forEach(it=>drawnTree(it[1],it[2],it[3],it[4])));
if(!software){
 // La tour en ruine au fond à droite, un arbre mort dans la mare de droite
 addDecor(deco,'tour',[on('tour',2.3,-BZ-3.9,2.9,-.6)],{material:m=>m.color.setRGB(.66,.72,.6)}).catch(()=>{});
 addDecor(deco,'divers',[wet('arbre-sec-b',BX+2.8,-BZ+2,1.5,.6)],{material:m=>m.color.setRGB(.5,.55,.46)}).catch(()=>{});
 // Au bord des mares : touffes de roseaux, herbes et mousses (groupées, pas semées partout)
 const edge=(P,a,f=.92)=>[P.x+Math.cos(a)*P.rx*f,P.z+Math.sin(a)*P.rz*f];
 const reeds=[[0,.4],[0,1.3],[0,5.6],[1,2.6],[1,3.4],[2,5.2],[2,.2],[3,1.9],[4,3.6],[4,1.2],[5,2.4],[5,4.1]].map(([i,a])=>{const [x,z]=edge(POOLS[i],a);return wet(a>3?'roseaux-a':'roseaux-b',x,z,.5+((i*7+a*3)%3)*.08,a)}).filter(it=>outside(it[1],it[3])>.4);
 addDecor(deco,'marais',reeds,{material:m=>m.color.setRGB(.45,.55,.33)}).catch(()=>{});
 const V=['herbe-marais-a','mousse-marais-a','herbe-marais-c','feuillage-c','herbe-marais-e','mousse-marais-c'],veg=[];
 [[-BX-1,-1.4],[-BX-1.2,3.2],[BX+1,1.6],[BX+1.3,-1.2],[-1.6,BZ+1],[2.2,BZ+1.2],[-.9,-BZ-1],[BX+1.1,BZ-.6]].forEach(([x,z],i)=>{for(let k=0;k<3;k++){const xx=x+(k-1)*.35,zz=z+(k%2)*.3;if(outside(xx,zz)>.4)veg.push(on(V[(i+k)%V.length],xx,zz,.26+k*.06))}});
 addDecor(deco,'feuillage-marais',veg,{material:m=>m.color.setRGB(.72,.82,.62)}).catch(()=>{});
 addDecor(deco,'champignon-lumineux',[on('champignon-lumineux',-BX-1.9,.2,.4,0),on('champignon-lumineux',BX+1.4,-2.6,.32,1),on('champignon-lumineux',-2.1,-BZ-.9,.3,2)]).catch(()=>{});
 // Nénuphars dans les mares
 const pads=[[2,.1,.1,1.1],[0,.5,-.4,.9],[4,-.3,.2,1],[5,.3,0,1.2],[1,0,-.5,.6],[3,-.6,.1,.8]].map(([i,dx,dz,w],k)=>[k%2?'nenuphars':'nenuphar',POOLS[i].x+dx*POOLS[i].rx,WY-.01,POOLS[i].z+dz*POOLS[i].rz,0,k*1.7,{w:k%2?w:w*.4}]).filter(it=>Math.hypot(it[1]-CAB.x,it[3]-CAB.z)>1.3);
 addDecor(deco,'nenuphars',pads,{shadow:false}).catch(()=>{});
 // Un lampadaire de fer au bout du sentier de la cabane
 addDecor(deco,'lampadaires',[on('lampadaire',-BX-.6,-BZ+.7,1.5,0)]).catch(()=>{});
}
const lampG=glow(0xffe7a0,.55,.75);lampG.position.set(-BX-.6,groundH(-BX-.6,-BZ+.7)+1.36,-BZ+.7);root.add(lampG);

// Touffes d'herbe de marais (dessinées, instanciées) qui ondulent doucement
{const blades=[];for(let k=0;k<7;k++){const a=k/7*Math.PI*2,h=.3+rnd()*.22,g=new THREE.ConeGeometry(.035,h,3,1,true);g.translate(0,h/2,0);g.rotateZ(-.2-rnd()*.15);g.rotateY(a);blades.push(g)}
 let nv=0;for(const g of blades)nv+=g.attributes.position.count;const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),idx=[];let v=0;for(const g of blades){pos.set(g.attributes.position.array,v*3);nor.set(g.attributes.normal.array,v*3);for(let k=0;k<g.index.count;k++)idx.push(g.index.getX(k)+v);v+=g.attributes.position.count}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setIndex(idx);
 const M=software?20:80,inst=new THREE.InstancedMesh(geo,mat(0x6f7e3a,{roughness:1,side:THREE.DoubleSide}),M),T=[];
 for(let i=0;i<M;i++){let x,z,k=0;do{x=(rnd()*2-1)*10;z=(rnd()*2-1)*10;k++}while((outside(x,z)<.35||groundH(x,z)<WY+.03)&&k<40);T.push({x,z,y:groundH(x,z)-.01,s:.7+rnd()*.8,p:rnd()*6,r:rnd()*6});inst.setColorAt(i,new THREE.Color(0x8c9a4c).lerp(new THREE.Color(rnd()<.5?0x6c7a3a:0xa8a860),rnd()*.7))}
 const set=t=>{T.forEach((q,i)=>{dummy.position.set(q.x,q.y,q.z);dummy.rotation.set(Math.sin(t*1.2+q.p)*.06,q.r,Math.sin(t*.9+q.p)*.08);dummy.scale.setScalar(q.s);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix)});inst.instanceMatrix.needsUpdate=true};
 set(0);inst.castShadow=false;inst.receiveShadow=true;inst.userData.noBake=true;root.add(inst);updates.push((t,l,moving)=>{if(moving)set(t)})}

// ---------- 5. La lanterne cosmique, qui flotte au-dessus de la mare de devant à droite ----------
const lantern=new THREE.Group();lantern.position.set(BX+3,.9,BZ+3.2);root.add(lantern);
const lGlow=glow(0x6fd8ff,1.5,.8);lGlow.position.y=.52;lantern.add(lGlow);
decorOr(()=>addDecor(lantern,'lanterne-cosmique',[['lanterne-cosmique',0,0,0,1.1,.4]],{software,merge:false,material:m=>{m.emissive=new THREE.Color(0x56c8ff);m.emissiveIntensity=.35}}),()=>{const c=add(new THREE.OctahedronGeometry(.18,0),mat(0x6fd8ff,{emissive:0x3aa0d0}),lantern,false);c.position.y=.5});
if(!software){const lLight=new THREE.PointLight(0x7fdcff,1.3,5,1.5);lLight.position.y=.52;lantern.add(lLight)}
updates.push((t,l,moving)=>{if(moving){lantern.position.y=.95+Math.sin(t*1.1)*.1;lantern.rotation.y=Math.sin(t*.4)*.3;lGlow.material.opacity=.65+Math.sin(t*2.3)*.15}});

// ---------- 6. Feux follets, lucioles et brume légère ----------
const wisps=[];for(let i=0;i<(software?2:4);i++){const P=POOLS[[0,2,3,5][i]],g=glow(i%2?0x8dffd0:0x9fe6ff,.4,.9);root.add(g);wisps.push({g,x:P.x,z:P.z,p:rnd()*6,r:.5+rnd()*.6})}
const NF=software?16:40,fgeo=new THREE.BufferGeometry(),fp=new Float32Array(NF*3),fd=[];for(let i=0;i<NF;i++){let x,z,k=0;do{x=(rnd()*2-1)*10;z=(rnd()*2-1)*10;k++}while(outside(x,z)<.6&&k<30);fd.push({x,z,y:.15+rnd()*1.2,p:rnd()*6})}
fgeo.setAttribute('position',new THREE.BufferAttribute(fp,3));
const flies=new THREE.Points(fgeo,new THREE.PointsMaterial({map:dotTex,color:0xd8ff8a,size:.08,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending}));flies.userData.noBake=true;root.add(flies);
const fogTex=canvasTex(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,.45)');r.addColorStop(.6,'rgba(255,255,255,.15)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const mists=[];for(const P of POOLS.slice(0,software?2:5)){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:fogTex,color:0xc9dccb,transparent:true,opacity:.18,depthWrite:false}));s.scale.set(P.rx*2.4,.9,1);s.position.set(P.x,WY+.35,P.z);root.add(s);mists.push({s,x:P.x,p:rnd()*6})}
updates.push((t,l,moving)=>{const T=moving?t:0;
 for(const W of wisps){W.g.position.set(W.x+Math.sin(T*.5+W.p)*W.r,.4+Math.sin(T*1.3+W.p)*.15,W.z+Math.cos(T*.37+W.p)*W.r);W.g.material.opacity=.55+Math.sin(T*3+W.p)*.3}
 for(let i=0;i<NF;i++){const d=fd[i];fp[i*3]=d.x+Math.sin(T*.6+d.p)*.3;fp[i*3+1]=d.y+Math.sin(T*1.1+d.p*2)*.12;fp[i*3+2]=d.z+Math.cos(T*.5+d.p)*.3}fgeo.attributes.position.needsUpdate=true;
 flies.material.opacity=.5+Math.sin(T*2.2)*.3;
 for(const M of mists)M.s.position.x=M.x+Math.sin(T*.07+M.p)*.5});

return{root,update(t,light,moving){for(const u of updates)u(t,light,moving)}};
}
