/* v541 — Terrain « Le Paradis perdu » : une île suspendue au-dessus d'une mer de nuages multicolores.
   Sur l'île : un damier de nacre et de jade cerclé d'or, des arbres arc-en-ciel et des arbres aux feuillages de couleurs,
   les ruines d'un ancien sanctuaire (colonnes, arche, statue, fontaine), des fleurs partout, une cascade qui tombe dans le vide.
   Autour : des îlots qui flottent, un arc-en-ciel, des nuages pastel qui dérivent et des lueurs qui montent.
   Les modèles viennent de decor-kit-v541.js ; en rendu logiciel, des arbres et des nuages dessinés les remplacent.
   Coordonnées réelles des cases (root.scale.z = 1/ZS appliqué par clearing-v105.js). Terre et Eau y sont favorisés (moteur du jeu). */
import * as THREE from 'three';
import { addDecor, decorOr } from './decor-kit-v541.js?v=20270102-v570';
export function createParadise(world,software=false,rows=10,helpers={}){
const root=new THREE.Group();world.add(root);root.visible=false;
let seed=4177;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const HZ=rows/2,BX=4.3,BZ=HZ+.3,TOP=.2,RX=7.4,RZ=HZ+2.9;
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.88,...extra});
const add=(geo,material,parent=root,shadow=!software)=>{const m=new THREE.Mesh(geo,material);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m};
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
const updates=[],cellX=x=>x-3.5,cellZ=y=>y-(rows-1)/2,outside=(x,z)=>Math.max(Math.abs(x)-BX,Math.abs(z)-BZ),dummy=new THREE.Object3D();
const dotTex=canvasTex(32,32,g=>{const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32)});
const glow=(color,size,op=.7)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(size);return s};
const PASTEL=[0xff80b8,0xa98aff,0xffad70,0x84c8ff,0x8ee6b4,0xffd65c,0xdd86ff];
// Bord de l'île : super-ellipse un peu irrégulière (rayon r(θ)).
const edgeR=a=>{const c=Math.cos(a),s=Math.sin(a),k=Math.pow(Math.pow(Math.abs(c)/RX,4)+Math.pow(Math.abs(s)/RZ,4),-.25);return k*(1+Math.sin(a*5+1.3)*.035+Math.sin(a*11)*.02)};
const inIsland=(x,z,m=0)=>Math.hypot(x,z)<edgeR(Math.atan2(z,x))-m;
/* v545 — prairie en petites buttes douces (plus de sol tout plat), qui redescend au ras du bord de l'île */
const noise=(x,z)=>Math.sin(x*1.3+Math.sin(z*.9))*Math.cos(z*1.1-x*.4)*.5+Math.sin(x*3.1+z*2.7)*.18;
const fbm=(x,z)=>noise(x*.55,z*.55)*.6+noise(x*1.4+5,z*1.4-3)*.3+noise(x*3.3-2,z*3.1+7)*.12;
const groundH=(x,z)=>{const d=outside(x,z);if(d<.4)return 0;const e=Math.min(1,Math.max(0,(edgeR(Math.atan2(z,x))-Math.hypot(x,z))/.9));return (.1+fbm(x,z)*.22+Math.sin(x*.9)*Math.cos(z*.7)*.05)*Math.min(1,(d-.4)/1.1)*e};

// ---------- 1. Le dessus de l'île : prairie pastel semée de fleurs ----------
const grassTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#eef3e6';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=rnd();g.fillStyle=v<.5?'rgba(200,215,190,.55)':v<.85?'rgba(255,255,245,.5)':'rgba(170,190,165,.5)';g.fillRect(rnd()*w,rnd()*h,2,4+rnd()*5)}
 const FL=['#ffffff','#ffd1e8','#fff3a0','#cfe0ff','#f6c9ff'];for(let i=0;i<260;i++){g.fillStyle=FL[Math.floor(rnd()*FL.length)];g.beginPath();g.arc(rnd()*w,rnd()*h,1.5+rnd()*2,0,7);g.fill()}});
grassTex.repeat.set(4,4*RZ/RX);
const N=96,shape=new THREE.Shape();for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,r=edgeR(a);i?shape.lineTo(Math.cos(a)*r,Math.sin(a)*r):shape.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
/* grille fine ramenée sur le contour de l'île (les points hors de l'île sont posés sur le bord) : le relief et les couleurs peuvent varier partout */
const topGeo=new THREE.PlaneGeometry(RX*2.1,RZ*2.1,software?60:140,software?70:170);topGeo.rotateX(-Math.PI/2);{const p=topGeo.attributes.position,uv=topGeo.attributes.uv,col=[],c=new THREE.Color(),
  mint=new THREE.Color(0x9fdc8e),deep=new THREE.Color(0x6fbf72),pink=new THREE.Color(0xf4b8d6),lilac=new THREE.Color(0xc8b6f4),butter=new THREE.Color(0xf2e29a);
 for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);const a=Math.atan2(z,x),R=edgeR(a),d=Math.hypot(x,z);if(d>R){x=Math.cos(a)*R;z=Math.sin(a)*R}p.setXYZ(i,x,groundH(x,z),z);uv.setXY(i,x/RX*.5+.5,z/RZ*.5+.5);
  const f=fbm(x*.8+11,z*.8-4),g=fbm(x*1.6-6,z*1.6+9),h=fbm(x*1.1+20,z*1.1);c.copy(mint).lerp(deep,Math.min(1,Math.max(0,f)*1.8));
  if(outside(x,z)>.5){c.lerp(pink,Math.min(.75,Math.max(0,g-.12)*2.6));c.lerp(lilac,Math.min(.7,Math.max(0,-g-.16)*2.6));c.lerp(butter,Math.min(.6,Math.max(0,h-.18)*2.4))}col.push(c.r,c.g,c.b)}
 topGeo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));topGeo.computeVertexNormals()}
const top=add(topGeo,mat(0xffffff,{map:grassTex,vertexColors:true,side:THREE.DoubleSide}),root,false);top.position.y=.005;

// ---------- 2. Le dessous : roche suspendue, racines et filets d'eau ----------
{const rings=9,seg=N,pos=[],col=[],idx=[],c=new THREE.Color();
 for(let k=0;k<=rings;k++){const t=k/rings,sc=1-Math.pow(t,1.35)*.92,y=-t*4.6-(k?0:0);
  for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,r=edgeR(a)*sc*(k?1+Math.sin(a*7+k*1.7)*.05+Math.sin(a*3-k)*.04:1);pos.push(Math.cos(a)*r,y+(k?Math.sin(a*9+k)*.12:0),Math.sin(a)*r);c.set(k===0?0x7ea86f:k===1?0x9b8a78:0xb7a79a).lerp(new THREE.Color(0x8f7fa6),t*.8);col.push(c.r,c.g,c.b)}}
 for(let k=0;k<rings;k++)for(let i=0;i<seg;i++){const a=k*seg+i,b=k*seg+(i+1)%seg,d=(k+1)*seg+i,e=(k+1)*seg+(i+1)%seg;idx.push(a,b,d,b,e,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 add(g,mat(0xffffff,{vertexColors:true,flatShading:true,side:THREE.DoubleSide,roughness:1}),root,false);
 // racines qui pendent sous le bord
 const rootMat=mat(0x6a5444);for(let i=0;i<0;i++){const a=rnd()*Math.PI*2,r=edgeR(a)*(.9+rnd()*.06),h=.6+rnd()*1.4,m=add(new THREE.CylinderGeometry(.015,.045,h,5),rootMat,root,false);m.position.set(Math.cos(a)*r,-h/2-.1,Math.sin(a)*r);m.rotation.set((rnd()-.5)*.4,0,(rnd()-.5)*.4)}}

// ---------- 3. Le damier : nacre et jade, cerclé d'or ----------
const slabTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let i=0;i<26;i++){g.strokeStyle=`rgba(${200+rnd()*40},${190+rnd()*40},${215+rnd()*40},.35)`;g.lineWidth=1+rnd()*2;g.beginPath();g.moveTo(rnd()*w,rnd()*h);g.bezierCurveTo(rnd()*w,rnd()*h,rnd()*w,rnd()*h,rnd()*w,rnd()*h);g.stroke()}g.strokeStyle='rgba(190,160,90,.55)';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4)});
const plinth=add(new THREE.BoxGeometry(BX*2,.5,BZ*2),mat(0xece6f2,{roughness:.5}));plinth.position.y=TOP-.31;
const slabs=new THREE.InstancedMesh(new THREE.BoxGeometry(.95,.1,.95).translate(0,-.05,0),mat(0xffffff,{map:slabTex,roughness:.35,metalness:.05}),8*rows);let si=0;
for(let y=0;y<rows;y++)for(let x=0;x<8;x++){dummy.position.set(cellX(x),TOP,cellZ(y));dummy.rotation.set(0,0,0);dummy.updateMatrix();slabs.setMatrixAt(si,dummy.matrix);const c=new THREE.Color((x+y)%2?0xfadceb:0xbfead6);c.offsetHSL((rnd()-.5)*.02,0,(rnd()-.5)*.02);slabs.setColorAt(si++,c)}
slabs.castShadow=false;slabs.receiveShadow=true;root.add(slabs);
const gold=mat(0xe2b85a,{metalness:.75,roughness:.3});
for(const s of[-1,1]){const a=add(new THREE.BoxGeometry(BX*2+.18,.1,.09),gold);a.position.set(0,TOP-.02,s*(BZ+.02));const b=add(new THREE.BoxGeometry(.09,.1,BZ*2+.18),gold);b.position.set(s*(BX+.02),TOP-.02,0)}
for(const sx of[-1,1])for(const sz of[-1,1]){const k=add(new THREE.OctahedronGeometry(.13,0),gold);k.position.set(sx*(BX+.02),TOP+.08,sz*(BZ+.02))}

// ---------- 4. Cascade : un ruisseau sort d'une source et tombe dans le vide ----------
const fallTex=canvasTex(64,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'rgba(190,235,255,0)');gr.addColorStop(.25,'rgba(210,245,255,.85)');gr.addColorStop(.5,'rgba(255,255,255,.95)');gr.addColorStop(.75,'rgba(210,245,255,.85)');gr.addColorStop(1,'rgba(190,235,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.fillStyle='rgba(255,255,255,.6)';g.fillRect(8+rnd()*(w-16),rnd()*h,1.5,8+rnd()*22)}});
const WA=Math.PI*1.12,wr=edgeR(WA),WX=Math.cos(WA)*wr,WZ=Math.sin(WA)*wr;// bord gauche, vers l'arrière
const pool=add(new THREE.CircleGeometry(.55,24),new THREE.MeshPhysicalMaterial({color:0x8fdcff,roughness:.05,clearcoat:1,transparent:true,opacity:.85}),root,false);pool.rotation.x=-Math.PI/2;pool.position.set(WX*.86,.03,WZ*.86);
{const dir=new THREE.Vector2(WX,WZ).normalize(),len=wr*.14,brook=add(new THREE.PlaneGeometry(.34,len),new THREE.MeshPhysicalMaterial({color:0x9fe3ff,roughness:.05,clearcoat:1,transparent:true,opacity:.8}),root,false);brook.rotation.x=-Math.PI/2;brook.rotation.z=-Math.atan2(dir.y,dir.x)+Math.PI/2;brook.position.set(WX*.93,.035,WZ*.93)}
fallTex.repeat.set(1,2);const fall=new THREE.Mesh(new THREE.PlaneGeometry(.42,5.2),new THREE.MeshBasicMaterial({map:fallTex,transparent:true,depthWrite:false,side:THREE.DoubleSide}));fall.position.set(WX*1.005,-2.55,WZ*1.005);fall.lookAt(0,-2.55,0);root.add(fall);
const mist=glow(0xffffff,1.6,.45);mist.position.set(WX*1.02,-4.9,WZ*1.02);root.add(mist);
updates.push((t,l,moving)=>{if(moving){fallTex.offset.y=-t*.9;mist.material.opacity=.38+Math.sin(t*2)*.07}});

// ---------- 4 bis. Ciel en dégradé : bleu profond en haut, violet puis rose sous l'île ----------
{const R=46,geo=new THREE.SphereGeometry(R,32,20),P=geo.attributes.position,col=[],c=new THREE.Color(),
  stops=[[-1,0xf58fc0],[-.62,0xb592ee],[-.32,0x7ea6f4],[0,0x6b9ff0],[1,0x3e72d6]];
 for(let i=0;i<P.count;i++){const t=P.getY(i)/R;let k=0;while(k<stops.length-2&&t>stops[k+1][0])k++;const [a,ca]=stops[k],[b,cb]=stops[k+1];c.set(ca).lerp(new THREE.Color(cb),Math.min(1,Math.max(0,(t-a)/(b-a))));col.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 const dome=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));dome.renderOrder=-10;dome.userData.noBake=true;root.add(dome)}

// ---------- 5. Arc-en-ciel au loin ----------
{const C=[0xff6b6b,0xffa24c,0xffe066,0x7be08a,0x6cc6ff,0x8e86ff,0xd07dff],rb=new THREE.Group();rb.position.set(-2.5,-3.4,-RZ-7);rb.rotation.y=.28;root.add(rb);
 C.forEach((c,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(10.6-i*.34,.17,6,64,Math.PI),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.55,depthWrite:false,fog:false,toneMapped:false}));rb.add(m)});
 updates.push((t,l,moving)=>{const o=.5+(moving?Math.sin(t*.4)*.06:0);for(const m of rb.children)m.material.opacity=o})}

// ---------- 6. Composition : le sanctuaire au fond, les grands arbres aux coins arrière, des parterres bas côté joueurs ----------
/* v544 — décor épuré et composé : chaque objet a une place choisie (plus de semis au hasard).
   Rien de haut devant le damier ni sur la moitié avant des côtés (ce serait devant les pièces) : seulement fleurs, buissons, pierres. */
const deco=new THREE.Group();deco.userData.noBake=true;root.add(deco);
const g0=(x,z)=>groundH(x,z)-.03;
const crownCols=[0xff8ab8,0xffd36b,0x8fe0a0,0x87c9ff,0xc49bff,0xffa86b];
function drawnTree(x,z,s,i,parent=root){const g=new THREE.Group();g.position.set(x,parent===root?groundH(x,z):0,z);g.scale.setScalar(s);parent.add(g);const t=add(new THREE.CylinderGeometry(.08,.14,1.1,7),mat(0x7a5a46),g);t.position.y=.55;for(let j=0;j<5;j++){const c=add(new THREE.IcosahedronGeometry(.42,1),mat(crownCols[(i+j)%crownCols.length],{flatShading:true}),g);const a=j*1.26;c.position.set(Math.cos(a)*(j?.32:0),1.25+(j?0:.3),Math.sin(a)*(j?.3:0))}}
// Grands arbres, plus hauts que les créatures (≈ 3,5 cases), tous sur la moitié arrière de l'île
/* v545 — côté adversaire (derrière le damier) dégagé : les grands arbres vont dans les coins arrière, le temple sur le côté gauche */
const TREES=[['arbre-arc-en-ciel',-5.5,-5.7,3.6,.4],['saule-bleu',5.5,-5.5,3.2,2.2],['arbre-orange',6.2,-2.5,2.4,4]].filter(([,x,z])=>inIsland(x,z,.45)&&!(Math.hypot(x-WX*.86,z-WZ*.86)<1.3));
const treeSpots=TREES.map(t=>[t[1],t[3],t[3]/3]);
decorOr(()=>addDecor(deco,'arbres',TREES.map(([n,x,z,h,r])=>[n,x,g0(x,z),z,h,r]),{software,material:m=>m.color.setScalar(.8)}),()=>TREES.forEach(([,x,z,h],i)=>drawnTree(x,z,h/2.2,i)));
if(!software){
 // Le sanctuaire : le temple au centre du fond, deux colonnes au lierre, deux lampadaires de cristal aux coins du damier
 addDecor(deco,'sanctuaire',[['sanctuaire',-6.1,g0(-6.1,-2.4),-2.4,2.1,Math.PI/2],
  ['lampadaire-a',-BX-.5,g0(-BX-.5,-BZ-.5),-BZ-.5,1.2,0],['lampadaire-b',BX+.5,g0(BX+.5,-BZ-.5),-BZ-.5,1.2,0],
  ['puits-sacre',-6.2,g0(-6.2,.9),.9,1.4,Math.PI/2],['rochers-mousse',-1.6,g0(-1.6,-BZ-1.1),-BZ-1.1,.3,2],['rochers-mousse-b',2.2,g0(2.2,-BZ-1.3),-BZ-1.3,.25,.6],['rochers-mousse',-BX-1.3,g0(-BX-1.3,3.4),3.4,.35,1],['rochers-mousse-b',BX+1.4,g0(BX+1.4,4.4),4.4,.3,2.2]],
  {material:m=>m.color.setRGB(1.05,1.02,1.1)}).catch(()=>{});
 // La fontaine fleurie sur le côté droit, à mi-hauteur : basse, elle ne cache rien ; son eau bouge
 addDecor(deco,'fontaine-fleurie',[['fontaine-fleurie',BX+1.9,g0(BX+1.9,1.1),1.1,1,-Math.PI/2]],{flow:'eau'}).catch(()=>{});
 // Parterres : petits massifs de 4 à 6 fleurs serrées, côté joueurs et le long des côtés
 const BEDS=[[-BX-1.2,BZ-.9,['fleur-rose','fleur-mauve','fleurs-blanches-a','fleur-rose','violette']],[-1.9,BZ+1.05,['fleur-turquoise','iris','fleur-violette','fleur-turquoise']],[1.7,BZ+1.1,['fleur-rouge','fleurs-blanches-b','fleur-rouge','fleur-mauve','pousse']],
  [BX+1.3,BZ-1.5,['fleur-violette','iris','fleur-rose','fleurs-blanches-a']],[-BX-1.3,-BZ+2.8,['fleur-turquoise','fleur-rose','fleurs-blanches-b']],[BX+1.5,-BZ+2.4,['fleur-mauve','fleur-rouge','violette']],[-.4,-BZ-1.2,['fleur-rose','fleurs-blanches-a','fleur-turquoise','iris']],[3.6,-BZ-1.1,['fleur-violette','fleur-rose','fleurs-blanches-b']],[-3.4,-BZ-1.2,['fleur-mauve','iris','fleur-rose']]];
 const flowers=[];for(const [cx,cz,list] of BEDS)list.forEach((n,k)=>{const a=k*2.4+cx,r=k?.28+(k%2)*.16:0,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(inIsland(x,z,.3)&&outside(x,z)>.4)flowers.push([n,x,g0(x,z)+.02,z,.28+(k%3)*.05])});
 /* v545 — fleurs semées un peu partout dans la prairie (en plus des massifs), jamais sur le damier ni au pied du temple ou des arbres */
 const FLS=['fleur-rose','fleur-mauve','fleurs-blanches-a','fleur-turquoise','iris','fleur-violette','fleur-rouge','fleurs-blanches-b','violette'],busy=[[-6.1,-2.4,1.3],[-6.2,.9,.8],[BX+1.9,1.1,.9],...TREES.map(t=>[t[1],t[3],1])];
 for(let i=0,k=0;i<70&&k<900;k++){const x=(rnd()*2-1)*RX,z=(rnd()*2-1)*RZ;if(!inIsland(x,z,.35)||outside(x,z)<.45||busy.some(([bx,bz,r])=>Math.hypot(x-bx,z-bz)<r))continue;flowers.push([FLS[i%FLS.length],x,g0(x,z)+.02,z,.22+rnd()*.1,rnd()*6]);i++}
 addDecor(deco,'reliques',flowers,{size:1.6,material:m=>m.color.setScalar(1.05)}).catch(()=>{});
 // Quelques buissons bas et des champignons au pied des arbres
 addDecor(deco,'sous-bois',[['fougere',-BX-.8,g0(-BX-.8,BZ+.4),BZ+.4,.24],['herbe-pierres',BX+.9,g0(BX+.9,BZ+.3),BZ+.3,.3],['fougere',.1,g0(.1,BZ+1.45),BZ+1.45,.22],['fougere',-BX-1.2,g0(-BX-1.2,-BZ+3.2),-BZ+3.2,.24]].filter(it=>inIsland(it[1],it[3],.3)),{size:2}).catch(()=>{});
 addDecor(deco,'champignons',TREES.slice(0,3).map(([,x,z],i)=>{const a=i*1.7+.6,xx=x+Math.cos(a)*.75,zz=z+Math.sin(a)*.75;return[['amanites-trio','girolles','amanite-ronde','lepiotes'][i],xx,g0(xx,zz),zz,.22]}).filter(it=>inIsland(it[1],it[3],.3)&&outside(it[1],it[3])>.4)).catch(()=>{});
}

// ---------- 6 bis. Brins d'herbe : touffes fines qui ondulent dans la brise ----------
{const parts=[];for(let k=0;k<7;k++){const a=k/7*Math.PI*2+rnd()*.5,lean=.12+rnd()*.22,h=.16+rnd()*.14,g=new THREE.ConeGeometry(.014,h,3,1,true);g.translate(0,h/2,0);g.rotateZ(-lean);g.rotateY(a);g.translate(Math.cos(a)*.03,0,-Math.sin(a)*.03);parts.push(g)}
 let nv=0;for(const g of parts)nv+=g.attributes.position.count;const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),idx=[];let v=0;for(const g of parts){pos.set(g.attributes.position.array,v*3);nor.set(g.attributes.normal.array,v*3);const I=g.index;for(let q=0;q<I.count;q++)idx.push(I.getX(q)+v);v+=g.attributes.position.count}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setIndex(idx);
 const M=software?120:820,inst=new THREE.InstancedMesh(geo,mat(0xffffff,{roughness:.9,side:THREE.DoubleSide}),M),tufts=[],G=[0x7fcf74,0x9ade82,0x6dbb6a,0xb4e690,0x8fd88a];
 for(let i=0;i<M;i++){let x,z,k=0;do{x=(rnd()*2-1)*RX;z=(rnd()*2-1)*RZ;k++}while((!inIsland(x,z,.25)||outside(x,z)<.3)&&k<40);tufts.push({x,z,y:groundH(x,z),s:.7+rnd()*.8,p:rnd()*6,r:rnd()*6});inst.setColorAt(i,new THREE.Color(G[i%G.length]).offsetHSL(0,0,(rnd()-.5)*.08))}
 const setT=t=>{tufts.forEach((T,i)=>{dummy.position.set(T.x,T.y,T.z);dummy.rotation.set(Math.sin(t*1.5+T.p)*.08,T.r,Math.sin(t*1.2+T.p)*.1);dummy.scale.setScalar(T.s);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix)});inst.instanceMatrix.needsUpdate=true};
 setT(0);inst.castShadow=false;inst.receiveShadow=true;inst.userData.noBake=true;root.add(inst);updates.push((t,l,moving)=>{if(moving)setT(t)})}

// ---------- 7. Îlots flottants qui dansent autour de l'île ----------
const islets=[];
for(const [x,z,s,y,kind] of[[-RX-2.2,-2.4,.8,-.6,'arbre-violet'],[RX+2.4,-4.2,.7,-.2,'arbre-arc-en-ciel'],[RX+1.8,3.6,.55,-1.2,'arbre-givre']]){
 const g=new THREE.Group();g.position.set(x,y,z);root.add(g);
 const rock=add(new THREE.ConeGeometry(.9*s,1.8*s,8,2),mat(0xb3a3b8,{flatShading:true}),g,false);rock.rotation.x=Math.PI;rock.position.y=-.9*s;
 const cap=add(new THREE.CylinderGeometry(.92*s,.9*s,.14,10),mat(0x8fcf8a,{flatShading:true}),g,false);cap.position.y=0;
 islets.push({g,y,p:rnd()*6});
 decorOr(()=>addDecor(g,'arbres',[[kind,0,.05,0,1.2*s]],{size:1.65,software,material:m=>m.color.setScalar(.74)}),()=>drawnTree(0,0,s*.8,islets.length,g));
}
updates.push((t,l,moving)=>{for(const I of islets){I.g.position.y=I.y+(moving?Math.sin(t*.6+I.p)*.18:0);I.g.rotation.y=moving?Math.sin(t*.15+I.p)*.2:0}});

// ---------- 8. La mer de nuages multicolores ----------
const cloudItems=[];{let q=0;
 for(let i=0;i<(software?14:30);i++){const a=rnd()*Math.PI*2,r=3+rnd()*13,x=Math.cos(a)*r*1.1,z=Math.sin(a)*r,y=-4.4-rnd()*2.4;cloudItems.push(['nuage-'+String(q%12).padStart(2,'0'),x,y,z,0,rnd()*6.28,{w:3.2+rnd()*3,tint:PASTEL[q++%PASTEL.length]}])}
 for(const [x,z,w,y] of [[-RX-.9,-5.6,2.8,-.9],[RX+.9,-6.4,3,-1.1],[-RX-1.3,.4,2.4,-1.5],[RX+1.2,.8,2.6,-1.4],[-4,-RZ-1.3,3.2,-1.2],[3.8,-RZ-1.6,3.4,-1.6],[-RX+.2,RZ-.6,2.4,-1.8],[RX-.4,RZ+.6,2.6,-2]])cloudItems.push(['nuage-'+String(q%12).padStart(2,'0'),x,y,z,0,rnd()*6.28,{w,tint:PASTEL[q++%PASTEL.length]}])}
const cloudLayer=new THREE.Group();root.add(cloudLayer);
decorOr(()=>addDecor(cloudLayer,'nuages',cloudItems,{software,shadow:false,receive:false,material:m=>{m.emissive.set(0xffffff);m.emissiveIntensity=.16;m.fog=false}}),()=>{const cm=PASTEL.map(c=>new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.35}));for(const [, x,y,z,, ,o] of cloudItems){const g=new THREE.Group();g.position.set(x,y,z);cloudLayer.add(g);for(let k=0;k<4;k++){const m=new THREE.Mesh(new THREE.SphereGeometry(o.w*.18,8,6),cm[k%cm.length]);m.position.set((k-1.5)*o.w*.2,Math.sin(k)*o.w*.04,0);g.add(m)}}});
updates.push((t,l,moving)=>{if(moving){cloudLayer.position.x=Math.sin(t*.05)*.6;cloudLayer.position.y=Math.sin(t*.21)*.12}});

// ---------- 9. Lueurs qui montent et pétales qui volent ----------
const NM=software?18:46,moteGeo=new THREE.BufferGeometry(),mp=new Float32Array(NM*3),md=[];for(let i=0;i<NM;i++){md.push({x:(rnd()*2-1)*RX,z:(rnd()*2-1)*RZ,y:rnd()*3,v:.15+rnd()*.25,p:rnd()*6})}
moteGeo.setAttribute('position',new THREE.BufferAttribute(mp,3));
const motes=new THREE.Points(moteGeo,new THREE.PointsMaterial({map:dotTex,color:0xfff4c8,size:.13,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending}));root.add(motes);
let lastT=0;
updates.push((t,l,moving)=>{const dt=Math.min(.1,Math.max(0,t-lastT));lastT=t;for(let i=0;i<NM;i++){const d=md[i];if(moving){d.y+=d.v*dt;if(d.y>3.4)d.y=0}mp[i*3]=d.x+Math.sin((moving?t:0)*.7+d.p)*.25;mp[i*3+1]=d.y+.15;mp[i*3+2]=d.z}moteGeo.attributes.position.needsUpdate=true});
// Une lumière douce qui vient de l'arc-en-ciel (aucune en mode léger)
if(!software){const warm=new THREE.PointLight(0xffd6f0,1.6,14,1.4);warm.position.set(0,3.5,-RZ);root.add(warm)}

return{root,update(t,light,moving){for(const u of updates)u(t,light,moving)}};
}
