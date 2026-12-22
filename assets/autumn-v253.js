/* v253 — Terrain de saison « La forêt d’automne » : une clairière dorée sous les érables.
   Le damier est un parquet de dalles de pierre chaude jonché de feuilles ; autour, un tapis de feuilles orange et rouges,
   des érables flamboyants et des bouleaux, citrouilles (certaines éclairées), champignons, bottes de foin, lanternes,
   un petit ruisseau couvert de feuilles, et des feuilles qui tombent en tourbillonnant. Frolgor et Myconide s'y promènent.
   Terre et Vent y sont favorisés (règles : moteur du jeu). Coordonnées réelles des cases (root.scale.z = 1/ZS). */
import * as THREE from 'three';
import { addDecor, decorOr } from './decor-kit-v541.js?v=20270102-v585';
import { closeTerrain } from './terrain-box-v545.js?v=20270102-v585';
export function createAutumn(world,software=false,rows=10,helpers={}){
const root=new THREE.Group();world.add(root);root.visible=false;
let seed=1031;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const HZ=rows/2,BX=4.3,BZ=HZ+.3,TOP=.2,FX=7.4,FZ=BZ+3,DEEP=-1.25;
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.9,...extra});
const add=(geo,material,parent=root,shadow=!software)=>{const m=new THREE.Mesh(geo,material);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m};
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
const updates=[],cellX=x=>x-3.5,cellZ=y=>y-(rows-1)/2,outside=(x,z)=>Math.max(Math.abs(x)-BX,Math.abs(z)-BZ),dummy=new THREE.Object3D();
const LEAF=['#e8691e','#d2451c','#f29a2e','#b8321c','#f4bf3a','#a8521e','#e07a28'];
const dotTex=canvasTex(32,32,g=>{const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32)});
const glow=(color,size,op=.8)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(size);return s};
// petite feuille d'érable dessinée (texture partagée)
function mapleLeaf(g,cx,cy,r,rot,col){g.save();g.translate(cx,cy);g.rotate(rot);g.fillStyle=col;g.beginPath();for(let i=0;i<=10;i++){const a=-Math.PI/2+i/10*Math.PI*2,k=i%2?.48:1;g.lineTo(Math.cos(a)*r*k,Math.sin(a)*r*k)}g.closePath();g.fill();g.strokeStyle='rgba(90,30,10,.5)';g.lineWidth=Math.max(1,r*.08);g.beginPath();g.moveTo(0,r*1.1);g.lineTo(0,-r*.6);g.stroke();g.restore()}

// ---------- 1. Sol : tapis de feuilles mortes ----------
const streamX=z=>-BX-1.5+Math.sin(z*.6)*.45;/* v544 — le lit du ruisseau est creusé dans le sol */
/* v545 — sol refait : petites buttes, couleurs mêlées (litière orange, feuilles rouges et dorées, humus brun, mousse fanée),
   sentier de terre tassée là où passent les promeneurs, lit du ruisseau creusé ; terrain fermé par une tranche de terre */
const noise=(x,z)=>Math.sin(x*1.3+Math.sin(z*.9))*Math.cos(z*1.1-x*.4)*.5+Math.sin(x*3.1+z*2.7)*.18;
const fbm=(x,z)=>noise(x*.55,z*.55)*.6+noise(x*1.4+5,z*1.4-3)*.3+noise(x*3.3-2,z*3.1+7)*.12;
const PLX=5.3,PZ0=-(BZ+.95),PZ1=BZ+.85;
const pathD=(x,z)=>{const dx=Math.max(Math.abs(x)-PLX,0),inX=Math.abs(x)<=PLX,inZ=z>=PZ0&&z<=PZ1;if(inX&&inZ)return Math.min(PLX-Math.abs(x),z-PZ0,PZ1-z);return Math.hypot(dx,Math.max(PZ0-z,z-PZ1,0))};
const bedK=(x,z)=>{const sd=Math.abs(x-streamX(z));return sd<.85?Math.min(1,(1-sd/.85)*1.6):0};
function groundH(x,z){const d=outside(x,z);if(d<.12)return .01;const r=Math.min(1,(d-.12)/1.2),pk=1-Math.min(1,pathD(x,z)/.5);return .02+r*(.07+fbm(x,z)*.17)*(1-pk*.7)-bedK(x,z)*.32}
const floorTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#ddd3c4';g.fillRect(0,0,w,h);for(let i=0;i<1100;i++){const v=rnd();g.globalAlpha=.35+rnd()*.4;mapleLeaf(g,rnd()*w,rnd()*h,4+rnd()*8,rnd()*6.3,v<.4?'#fff6e6':v<.75?'#a88466':'#6e4e36')}g.globalAlpha=1;for(let i=0;i<220;i++){g.fillStyle=rnd()<.5?'rgba(60,40,20,.25)':'rgba(255,250,235,.25)';g.beginPath();g.arc(rnd()*w,rnd()*h,1+rnd()*3,0,7);g.fill()}});
floorTex.repeat.set(4,4*FZ/FX);
{const seg=software?60:150,geo=new THREE.PlaneGeometry(FX*2,FZ*2,seg,Math.round(seg*FZ/FX));geo.rotateX(-Math.PI/2);const p=geo.attributes.position,col=[],c=new THREE.Color(),
  litter=new THREE.Color(0xbf6a28),rust=new THREE.Color(0xa8401e),gold=new THREE.Color(0xe0a63c),humus=new THREE.Color(0x5e3c22),moss=new THREE.Color(0x7d7a3a),path=new THREE.Color(0xa8865c),mud=new THREE.Color(0x3a2818);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=groundH(x,z);p.setY(i,y);const a=fbm(x*.9+3,z*.9-7),b=fbm(x*1.7-9,z*1.7+2),e=fbm(x*.5+20,z*.5);
  c.copy(litter);c.lerp(rust,Math.min(1,Math.max(0,a)*2.2));c.lerp(gold,Math.min(1,Math.max(0,-a)*2));c.lerp(humus,Math.min(.85,Math.max(0,b)*2.6));c.lerp(moss,Math.min(.7,Math.max(0,e-.05)*2.2));
  const pk=1-Math.min(1,Math.max(0,(pathD(x,z)-.12)/.35));if(outside(x,z)>.2)c.lerp(path,pk*.75);c.lerp(mud,Math.min(1,bedK(x,z)*1.3));c.lerp(humus,Math.max(0,.35-outside(x,z))*.0);col.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
 const gm=mat(0xffffff,{map:floorTex,vertexColors:true,roughness:.95});
 gm.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#ifdef USE_MAP\n vec4 tA=texture2D(map,vMapUv),tB=texture2D(map,mat2(.8,-.6,.6,.8)*vMapUv*.43+vec2(.31,.17));\n diffuseColor*=mix(tA,tB,.5)*1.1;\n#endif')};gm.customProgramCacheKey=()=>'hk-antitile';
 add(geo,gm,root,false)}
closeTerrain(root,{FX,FZ,deep:DEEP,groundH,seed:1031,top:'rgba(220,120,40,',roots:'rgba(70,45,25,.8)',specks:['#8a7d6a','#6f6455','#a09280'],baseColor:0x241a12,
 bands:[[0,.07,'#b5602a'],[.07,.14,'#5e3c22'],[.14,.36,'#6e4a2e'],[.36,.42,'#8a6640'],[.42,.64,'#5a3d26'],[.64,.7,'#7a5c3e'],[.7,1,'#3e2a1c']]});

// ---------- 2. Le damier : dalles de pierre chaude, quelques feuilles posées dessus ----------
const slabTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#c7a77c';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){const v=180+rnd()*40;g.fillStyle=`rgba(${v},${v-25},${v-60},.35)`;g.beginPath();g.arc(rnd()*w,rnd()*h,4+rnd()*10,0,7);g.fill()}for(let i=0;i<4;i++)mapleLeaf(g,10+rnd()*108,10+rnd()*108,5+rnd()*5,rnd()*6,LEAF[Math.floor(rnd()*LEAF.length)]);g.strokeStyle='rgba(70,40,20,.55)';g.lineWidth=5;g.strokeRect(2.5,2.5,w-5,h-5)});
const plinth=add(new THREE.BoxGeometry(BX*2,.5,BZ*2),mat(0x5b3d26));plinth.position.y=TOP-.31;
const slabs=new THREE.InstancedMesh(new THREE.BoxGeometry(.94,.1,.94).translate(0,-.05,0),mat(0xffffff,{map:slabTex,bumpMap:slabTex,bumpScale:.025,roughness:.85}),8*rows);let si=0;
for(let y=0;y<rows;y++)for(let x=0;x<8;x++){dummy.position.set(cellX(x),TOP,cellZ(y));dummy.rotation.set(0,(rnd()-.5)*.02,0);dummy.updateMatrix();slabs.setMatrixAt(si,dummy.matrix);const c=new THREE.Color((x+y)%2?0xf3dcb4:0xdcbb8c);c.offsetHSL((rnd()-.5)*.02,0,(rnd()-.5)*.03);slabs.setColorAt(si++,c)}
slabs.castShadow=false;slabs.receiveShadow=true;root.add(slabs);
// bordure : rondins de bois
const logMat=mat(0x6b4426,{roughness:1}),cutMat=mat(0xd9b07a);
function log(x,z,len,ry){const g=new THREE.Group();g.position.set(x,TOP-.02,z);g.rotation.y=ry;root.add(g);const l=add(new THREE.CylinderGeometry(.14,.15,len,10),logMat,g);l.rotation.z=Math.PI/2;for(const s of[-1,1]){const c=add(new THREE.CircleGeometry(.14,10),cutMat,g,false);c.position.x=s*len/2+s*.002;c.rotation.y=s*Math.PI/2}}
for(const s of[-1,1]){log(0,s*(BZ+.05),BX*2+.2,0);log(s*(BX+.05),0,BZ*2-.1,Math.PI/2)}

// ---------- 3. Arbres : érables flamboyants et bouleaux ----------
const trunkMat=mat(0x5a3820),birchMat=mat(0xece6da),crownMats=['#e05a1c','#c8341a','#f29a2e','#f4c03a','#b02a18','#e8782a'].map(c=>mat(c,{flatShading:true,roughness:.8}));
const crownGeo=new THREE.IcosahedronGeometry(1,1);
function tree(x,z,s,birch=false){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rnd()*6;g.scale.setScalar(s);root.add(g);
 const h=birch?2.6:1.9;const t=add(new THREE.CylinderGeometry(birch?.08:.13,birch?.11:.2,h,7),birch?birchMat:trunkMat,g);t.position.y=h/2;
 if(birch)for(let i=0;i<5;i++){const m=add(new THREE.BoxGeometry(.17,.03,.03),mat(0x2b2620),g,false);m.position.set(0,.4+i*.42,.07);m.rotation.y=rnd()*3}
 const n=birch?3:4+Math.floor(rnd()*2);for(let i=0;i<n;i++){const c=add(crownGeo,crownMats[Math.floor(rnd()*crownMats.length)],g);const a=i/n*6.3+rnd();c.position.set(Math.cos(a)*.45*(i?1:0),h+.25+rnd()*.5+(i?0:.35),Math.sin(a)*.45*(i?1:0));c.scale.set(.75+rnd()*.3,.62+rnd()*.25,.75+rnd()*.3).multiplyScalar(birch?.62:.9)}
 return g}
/* v545 — dix arbres placés à la main ; derrière le damier (côté adversaire) seulement des petits, les grands vont dans les coins et sur les côtés (au lieu d'une quarantaine semés au hasard), de tailles très différentes :
   érables rouges, orange et dorés, deux sapins sombres pour le contraste, rien de haut devant le damier */
const TREES=[['arbre-orange',-2.4,-7.7,1.9,0xffffff],['arbre-orange',1.2,-7.7,1.6,0xff8a70],['sapin-vert',3.4,-7.7,1.9,0x6f8a5a],['arbre-orange',6,-6.8,3.6,0xffd070],
 ['arbre-orange',-4.7,-7.3,3.1,0xfff0a0],['arbre-orange',6.3,-3.4,2.6,0xfff0a0],['sapin-vert',6.6,-1.5,1.7,0x6f8a5a],['arbre-orange',6.4,.6,2,0xe86a50],['arbre-orange',-6.8,-4.4,2.8,0xff8a70],['arbre-orange',-6.9,1.4,1.6,0xffd070]];
const treeSpots=TREES.map(([,x,z,h])=>[x,z,h/2.4,false]);
decorOr(()=>addDecor(root,'arbres',TREES.map(([n,x,z,h,tint],i)=>[n,x,groundH(x,z)-.05,z,h,i*1.7,{tint}]),{software,material:m=>m.color.setScalar(.85)}),()=>{for(const [x,z,s,b] of treeSpots)tree(x,z,s,b)});

// ---------- 4. Petit ruisseau couvert de feuilles (côté gauche) ----------
/* v544 — ruisseau refait : un ruban d'eau sombre posé dans son lit creusé, rives de boue humide, reflets qui coulent vers l'avant,
   galets et pierres sur les berges (au lieu du tube bleu clair aplati d'avant) */
const streamPts=[];for(let i=0;i<=24;i++){const z=-FZ+i/24*FZ*2;streamPts.push(new THREE.Vector3(streamX(z),-.06,z))}
const streamCurve=new THREE.CatmullRomCurve3(streamPts);
function ribbon(halfW,y,seg=80){const pos=[],uv=[],idx=[];for(let i=0;i<=seg;i++){const t=i/seg,z=-FZ+t*FZ*2,x=streamX(z),w=halfW*(1+Math.sin(z*1.7)*.18);pos.push(x-w,y,z,x+w,y,z);uv.push(0,t*FZ*1.2,1,t*FZ*1.2);if(i<seg){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
add(ribbon(.6,-.2),mat(0x3b2616,{roughness:1}),root,false);
const rippleTex=canvasTex(128,256,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){const y=rnd()*h,x=rnd()*w,l=10+rnd()*28;g.strokeStyle=`rgba(255,255,255,${.25+rnd()*.35})`;g.fillStyle='rgba(30,60,60,.18)';g.fillRect(x,y,2,l*.6);g.strokeStyle='rgba(200,230,230,.55)';g.lineWidth=1+rnd();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+(rnd()-.5)*8,y+l/2,x+(rnd()-.5)*4,y+l);g.stroke()}});
const waterMat=new THREE.MeshStandardMaterial({color:0x3f6a6c,map:rippleTex,roughness:.08,metalness:.25,transparent:true,opacity:.92,emissive:0x0d2224,emissiveIntensity:.5});
const water=add(ribbon(.42,-.11),waterMat,root,false);
updates.push((t,l,moving)=>{if(moving)rippleTex.offset.y=-t*.12});
/* v545 — le ruisseau sort du terrain par une encoche de la tranche avant : petite chute d'eau jusqu'au socle */
{const fallTex=rippleTex.clone();fallTex.needsUpdate=true;fallTex.repeat.set(1,1.4);const fm=waterMat.clone();fm.map=fallTex;fm.opacity=.85;fm.side=THREE.DoubleSide;
 const z=FZ+.005,x=streamX(FZ),w=.46*(1+Math.sin(FZ*1.7)*.18);const fw=new THREE.Mesh(new THREE.PlaneGeometry(w*2,-.11-DEEP-.18),fm);fw.position.set(x,(-.11+DEEP+.18)/2,z);root.add(fw);
 const foam=glow(0xe8fbff,1.1,.35);foam.scale.set(1.4,.4,1);foam.position.set(x,DEEP+.25,z+.08);root.add(foam);
 updates.push((t,l,moving)=>{if(moving)fallTex.offset.y=t*.9})}
const floating=new THREE.InstancedMesh(new THREE.PlaneGeometry(.12,.12).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,map:canvasTex(32,32,(g)=>mapleLeaf(g,16,16,13,0,'#fff')),transparent:true,alphaTest:.3}),40);
const floatData=[];for(let i=0;i<40;i++){floatData.push({u:rnd(),r:rnd()*6,s:.8+rnd()*.6,off:(rnd()-.5)*.35});floating.setColorAt(i,new THREE.Color(LEAF[i%LEAF.length]))}root.add(floating);
const bridge=new THREE.Group();bridge.position.set(streamX(-1),0,-1);root.add(bridge);
/* v544 — pont de bois modélisé ; en secours, les planches dessinées d'avant */
decorOr(()=>addDecor(bridge,'pont',[['pont',0,-.04,0,.36,0,{w:1.6}]],{software}),()=>{for(let i=0;i<6;i++){const p=add(new THREE.BoxGeometry(.9,.05,.14),mat(0x8a5a32),bridge);p.position.set(0,.16,-.4+i*.16)}for(const s of[-1,1]){const r=add(new THREE.BoxGeometry(.05,.05,1),mat(0x6b4426),bridge);r.position.set(s*.42,.42,0);for(const zz of[-.45,.45]){const post=add(new THREE.BoxGeometry(.05,.3,.05),mat(0x6b4426),bridge);post.position.set(s*.42,.28,zz)}}});

// ---------- 5. Citrouilles, champignons, foin, lanternes ----------
const pumpkinMat=mat(0xe8741c,{roughness:.6}),stemMat=mat(0x4b5a24),carved=new THREE.MeshStandardMaterial({color:0xffb347,emissive:0xff8a1f,emissiveIntensity:1.6});
const lights=[];
function pumpkin(x,z,s,lit=false){const g=new THREE.Group();g.position.set(x,groundH(x,z)-.02,z);g.rotation.y=rnd()*6;g.scale.setScalar(s);root.add(g);
 for(let i=0;i<6;i++){const lobe=add(new THREE.SphereGeometry(.2,12,10),pumpkinMat,g);const a=i/6*6.3;lobe.position.set(Math.cos(a)*.07,.17,Math.sin(a)*.07);lobe.scale.set(.75,.85,.75)}
 const st=add(new THREE.CylinderGeometry(.025,.035,.12,6),stemMat,g);st.position.y=.36;st.rotation.z=.25;
 if(lit){for(const [ex,ey,w] of[[-.07,.22,.05],[.07,.22,.05],[0,.12,.12]]){const e=add(new THREE.BoxGeometry(w,.035,.02),carved,g,false);e.position.set(ex,ey,.2)}const gl=glow(0xff9a3a,.9,.55);gl.position.set(0,.2,.18);g.add(gl);lights.push({gl,p:rnd()*6})}
 return g}
const capMat=mat(0xc8321e,{roughness:.5}),dotMat=mat(0xfff6e6),mStem=mat(0xf0e6d0);
function mushroom(x,z,s){const g=new THREE.Group();g.position.set(x,groundH(x,z)-.01,z);g.scale.setScalar(s);root.add(g);const st=add(new THREE.CylinderGeometry(.04,.05,.18,8),mStem,g,false);st.position.y=.09;const cap=add(new THREE.SphereGeometry(.11,12,8,0,6.3,0,1.6),capMat,g,false);cap.position.y=.17;cap.scale.y=.7;for(let i=0;i<4;i++){const d=add(new THREE.SphereGeometry(.018,6,4),dotMat,g,false);const a=i*1.6;d.position.set(Math.cos(a)*.07,.22,Math.sin(a)*.07)}}
function hay(x,z,ry){const h=add(new THREE.BoxGeometry(.7,.42,.45),mat(0xd8b25a,{map:canvasTex(64,64,(g,w,hh)=>{g.fillStyle='#d6ae55';g.fillRect(0,0,w,hh);g.strokeStyle='rgba(140,100,30,.6)';for(let i=0;i<50;i++){g.beginPath();const y=rnd()*hh;g.moveTo(0,y);g.lineTo(w,y+(rnd()-.5)*8);g.stroke()}})}));const gy=groundH(x,z);h.position.set(x,.21+gy,z);h.rotation.y=ry;for(const s of[-1,1]){const band=add(new THREE.BoxGeometry(.03,.43,.46),mat(0x7a4e22),root,false);band.position.set(x+Math.cos(ry)*s*.18,.21+gy,z-Math.sin(ry)*s*.18);band.rotation.y=ry}}
function lantern(x,z){const g=new THREE.Group();g.position.set(x,groundH(x,z),z);root.add(g);const post=add(new THREE.CylinderGeometry(.035,.045,1.3,6),mat(0x3a2a1c),g);post.position.y=.65;const arm=add(new THREE.BoxGeometry(.3,.03,.03),mat(0x3a2a1c),g,false);arm.position.set(.13,1.27,0);const box=add(new THREE.BoxGeometry(.16,.2,.16),new THREE.MeshStandardMaterial({color:0xffd27a,emissive:0xffa53a,emissiveIntensity:1.4}),g,false);box.position.set(.27,1.14,0);const gl=glow(0xffb45a,1.1,.5);gl.position.set(.27,1.14,0);g.add(gl);lights.push({gl,p:rnd()*6})}
// coins du damier : citrouilles et lanternes
for(const [sx,sz] of[[-1,-1],[1,-1],[-1,1],[1,1]]){pumpkin(sx*(BX+.55),sz*(BZ+.5),.95,true);pumpkin(sx*(BX+.95),sz*(BZ+.2),.6);lantern(sx*(BX+.45),sz*(BZ-.9))}
for(let i=0;i<(software?10:22);i++){let x,z,k=0;do{x=(rnd()*2-1)*FX*.9;z=(rnd()*2-1)*FZ*.9;k++}while((outside(x,z)<.6||bedK(x,z)>0||pathD(x,z)<.35)&&k<30);const r=rnd();if(r<.4)pumpkin(x,z,.5+rnd()*.45,rnd()<.3);else mushroom(x,z,.8+rnd()*.8)}
hay(BX+1.6,-HZ+.6,.3);hay(BX+2.1,-HZ+1.3,-.2);hay(-BX-.65,HZ+1.6,.6);
// tas de feuilles
const pileGeo=new THREE.SphereGeometry(.5,10,6,0,6.3,0,1.3);for(let i=0;i<(software?6:12);i++){let x,z,k=0;do{x=(rnd()*2-1)*FX*.9;z=(rnd()*2-1)*FZ*.9;k++}while((outside(x,z)<.8||bedK(x,z)>0||pathD(x,z)<.5)&&k<30);const p=add(pileGeo,mat(LEAF[Math.floor(rnd()*LEAF.length)],{flatShading:true}),root,false);p.position.set(x,groundH(x,z)-.12,z);p.scale.set(.5+rnd()*.5,.3,.5+rnd()*.5)}

/* v544 — sous-bois d'automne modélisé : galets et pierres sur les berges du ruisseau, souches, bûches, fagots, tas de feuilles,
   champignons, paniers de pommes près du foin, vieille barrière ; rien de haut devant le damier */
if(!software){const at=(n,x,z,h,ry)=>[n,x,groundH(x,z)-.03,z,h,ry??rnd()*6],bank=[];
 for(let i=0;i<14;i++){const z=-FZ+1+i/13*(FZ*2-2),side=i%2?1:-1,x=streamX(z)+side*(.5+rnd()*.15);if(Math.abs(z+1)<.8)continue;bank.push([['galets','pierre-grise','rocher-plat','galet-blanc'][i%4],x,-.14,z,.1+rnd()*.08,rnd()*6])}
 addDecor(root,'reliques',[...bank,at('souche-mousse',BX+2.3,-HZ-.6,.32),at('buche',-BX-2.9,2.6,.16,1.2),at('champignons-bruns',BX+1.4,2.2,.16),at('amanite-a',-BX-.8,-HZ+.4,.15),at('pomme-pin',BX+2.6,4.1,.08),at('champignon-rouge',-7,-.6,.16),at('champignons-bruns',-1.8,-BZ-1.4,.16),at('souche-mousse',2.6,-BZ-1.8,.3)],{size:2,material:m=>m.color.setScalar(.85)}).catch(()=>{});
 addDecor(root,'sous-bois',[at('souche-couchee',-2.4,-BZ-2.1,.32,.3),at('bois-fagot',BX+1.2,-HZ-.2,.24,1),at('tas-feuilles',BX+1.5,BZ+.9,.16),at('tas-feuilles',-BX-.8,BZ+1.1,.16),at('champignon-orange',1.3,BZ+1.3,.2),at('branche',-BX-2.6,-HZ+1.6,.12,.6),at('racine',.8,-BZ-2.4,.24,2)],{size:2,material:m=>m.color.setRGB(.95,.8,.65)}).catch(()=>{});
 addDecor(root,'village',[at('panier',BX+1.1,-HZ+1.3,.24,.4),at('pomme',BX+1.25,-HZ+1.05,.07),at('pomme',BX+.95,-HZ+1.5,.07),at('tonneau',BX+2.4,-HZ+1.9,.44,.8),at('panier',-BX-2.4,HZ-.5,.22,2)],{size:1.6}).catch(()=>{});
 // six tas de feuilles semés à terre (jamais dans le ruisseau, sur le damier ni sous un arbre), au même endroit à chaque partie
 {let sd=20261218;const R=()=>(sd=(sd*1664525+1013904223)>>>0)/4294967296,piles=[];
  for(let k=0;k<4000&&piles.length<6;k++){const x=(R()*2-1)*6.7,z=(R()*2-1)*7.3;
   if(outside(x,z)<.8||Math.abs(x-streamX(z))<1.5||pathD(x,z)<.9)continue;
   if(TREES.some(([,tx,tz,th])=>Math.hypot(x-tx,z-tz)<th*.45+.8)||piles.some(([px,pz])=>Math.hypot(x-px,z-pz)<2.6))continue;
   piles.push([x,z,.26+R()*.1,R()*6.28])}
  addDecor(root,'tas-feuilles-automne',piles.map(([x,z,h,ry])=>at('tas-feuilles-automne',x,z,h,ry)),{}).catch(()=>{})}
 addDecor(root,'souches',[at('souches',-6.3,-3.4,.5,.6),at('souches',6.2,4.6,.46,3.5)],{}).catch(()=>{});
 addDecor(root,'chaumiere-mixte',[at('chaumiere-mixte',-6.2,-5.6,1.5,.5)],{}).catch(()=>{});
 addDecor(root,'divers',[at('barriere-cassee',BX+2.6,1,.5,Math.PI/2),at('pieux-penches',-7,.2,.5,.4)],{material:m=>m.color.setScalar(.8)}).catch(()=>{})}

// ---------- 6. Feuilles qui tombent ----------
const leafTex=canvasTex(64,64,g=>mapleLeaf(g,32,32,26,0,'#ffffff'));
const N=software?40:140,leaves=new THREE.InstancedMesh(new THREE.PlaneGeometry(.16,.16),new THREE.MeshStandardMaterial({map:leafTex,side:THREE.DoubleSide,transparent:true,alphaTest:.3,roughness:.8}),N);leaves.castShadow=false;
const fall=[];for(let i=0;i<N;i++){fall.push({x:(rnd()*2-1)*FX,z:(rnd()*2-1)*FZ,y:rnd()*6,v:.25+rnd()*.35,sw:rnd()*6,r:rnd()*6,spin:1+rnd()*2});leaves.setColorAt(i,new THREE.Color(LEAF[i%LEAF.length]))}root.add(leaves);
let lastT=0;
updates.push((t,l,moving)=>{const dt=Math.min(.1,Math.max(0,t-lastT));lastT=t;
 for(let i=0;i<N;i++){const f=fall[i];if(moving){f.y-=f.v*dt;if(f.y<.05){f.y=5.5+rnd();f.x=(rnd()*2-1)*FX;f.z=(rnd()*2-1)*FZ}}const T=moving?t:0;dummy.position.set(f.x+Math.sin(T*1.1+f.sw)*.45,f.y,f.z+Math.cos(T*.8+f.sw)*.25);dummy.rotation.set(T*f.spin+f.r,T*.7+f.r,Math.sin(T*2+f.sw)*.8);dummy.scale.setScalar(1);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix)}leaves.instanceMatrix.needsUpdate=true;
 for(let i=0;i<floatData.length;i++){const f=floatData[i];if(moving)f.u=(f.u+dt*.02*f.s)%1;const p=streamCurve.getPointAt(f.u);dummy.position.set(p.x+f.off,-.1,p.z);dummy.rotation.set(0,f.r+(moving?t*.3:0),0);dummy.updateMatrix();floating.setMatrixAt(i,dummy.matrix)}floating.instanceMatrix.needsUpdate=true;
 for(const L of lights)L.gl.material.opacity=.42+(moving?Math.sin(t*3+L.p)*.08+Math.sin(t*11+L.p)*.04:0)});

// ---------- 7. Promeneurs : Frolgor et Myconide flânent dans les feuilles ----------
const LX=5.3,LZ0=-(BZ+.95),LZ1=BZ+.85,loop=[[-LX,LZ0],[LX,LZ0],[LX,LZ1],[-LX,LZ1]],segLen=loop.map((p,i)=>{const q=loop[(i+1)%4];return Math.hypot(q[0]-p[0],q[1]-p[1])}),total=segLen.reduce((a,b)=>a+b,0);
function onLoop(d){d=((d%total)+total)%total;let i=0;while(d>segLen[i]){d-=segLen[i];i++}const p=loop[i],q=loop[(i+1)%4],k=d/segLen[i];return{x:p[0]+(q[0]-p[0])*k,z:p[1]+(q[1]-p[1])*k,yaw:Math.atan2(q[0]-p[0],q[1]-p[1])}}
const walkers=[];let lastW=0;
if(!software&&helpers.spawnWalker){[['frolgor',1,.22,0],['myconide',-1,.2,.45],['orven',1,.26,.7]].forEach(([key,dir,speed,start],n)=>setTimeout(()=>helpers.spawnWalker(key,.9).then(w=>{if(!w)return;root.add(w.group);walkers.push({w,dir,speed,d:start*total,yaw:0})}),700+n*900))}
updates.push((t,l,moving)=>{const dt=Math.min(.1,Math.max(0,t-lastW));lastW=t;for(const W of walkers){if(moving)W.d+=W.dir*W.speed*dt;const p=onLoop(W.d),yaw=p.yaw+(W.dir<0?Math.PI:0);let dy=yaw-W.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));W.yaw+=dy*Math.min(1,dt*6+(moving?0:1));W.w.group.position.set(p.x,.03,p.z);W.w.group.rotation.y=W.yaw;if(moving)W.w.update(dt)}});
return{root,update(t,light,moving){for(const u of updates)u(t,light,moving)}};
}
