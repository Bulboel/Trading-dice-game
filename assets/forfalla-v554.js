/* v554 — Terrain « Les rues de Forfalla ».
   La grande cité nordique du chapitre IX, d'après l'illustration de l'Histoire : une rue pavée sous la neige,
   maisons à colombages aux fenêtres allumées, lampadaires, porte fortifiée aux bannières de la Légion de Lunargent
   et, derrière, la masse du château et des flèches du temple d'Égide.
   Glace et Terre y sont favorisées (moteur du jeu). Les maisons, la porte et le château sont dessinés ici en volume :
   la ville reste donc belle en rendu logiciel. Seuls les étals, tonneaux, bûches et sacs viennent des décors Meshy (decor-kit-v541.js).
   Même organisation que les autres terrains : rien de haut devant (côté joueurs), les grandes pièces au fond et sur les côtés.
   Les maisons du côté droit ont leur pignon vers l'avant : leur faîtage ne cache jamais le damier.
   Coordonnées réelles des cases (root.scale.z = 1/ZS appliqué par clearing-v105.js). */
import * as THREE from 'three';
import { closeTerrain } from './terrain-box-v545.js?v=20270102-v570';
import { addDecor, decorOr } from './decor-kit-v541.js?v=20270102-v570';
export function createForfalla(world,software=false,rows=10,helpers={}){
const root=new THREE.Group();world.add(root);root.visible=false;
let seed=5541;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const HZ=rows/2,BX=4.3,BZ=HZ+.3,TOP=.2,FX=7.4,FZ=BZ+3,DEEP=-1.25,FLOOR=.02;
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.6,...extra});
const add=(geo,material,parent=root,shadow=!software)=>{const m=new THREE.Mesh(geo,material);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m};
const canvasTex=(w,h,draw,wrap=THREE.ClampToEdgeWrapping)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=wrap;t.anisotropy=4;return t};
const updates=[],cellX=x=>x-3.5,cellZ=y=>y-(rows-1)/2,dummy=new THREE.Object3D();
const dotTex=canvasTex(32,32,g=>{const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32)});
const glow=(color,size,op=.7)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(size);s.userData.noBake=true;return s};
/* répète la texture d'une boîte selon ses dimensions (une tuile par unité) */
const boxUV=(geo,w,h,d,tw=1,th=1)=>{const uv=geo.attributes.uv,S=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++){const ru=Math.max(1,Math.round(S[f][0]/tw)),rv=Math.max(1,Math.round(S[f][1]/th));for(let i=0;i<4;i++){const k=f*4+i;uv.setXY(k,uv.getX(k)*ru,uv.getY(k)*rv)}}return geo};
const scaleUV=(geo,ru,rv)=>{const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*ru,uv.getY(i)*rv);return geo};

// ---------- Textures et matières ----------
const stoneTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#5f594f';g.fillRect(0,0,w,h);for(let r=0;r<4;r++){let x=-(r%2)*44;while(x<w){const bw=74+rnd()*52,l=146+rnd()*42;g.fillStyle=`rgb(${l},${l-8},${l-24})`;g.fillRect(x+2,r*64+2,bw-4,60);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x+2,r*64+2,bw-4,4);g.fillStyle='rgba(30,25,18,.16)';g.fillRect(x+2,r*64+56,bw-4,6);for(let k=0;k<16;k++){g.fillStyle=`rgba(${rnd()<.5?'255,255,255':'30,25,18'},${.05+rnd()*.12})`;g.fillRect(x+4+rnd()*(bw-10),r*64+4+rnd()*54,1+rnd()*5,1+rnd()*3)}x+=bw}}},THREE.RepeatWrapping);
const plasterTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#e2d3b4';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=`rgba(${rnd()<.5?'120,95,60':'255,250,235'},${.03+rnd()*.07})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*5,1+rnd()*3)}
 g.fillStyle='#4a3524';g.fillRect(0,0,10,h);g.fillRect(w-10,0,10,h);g.fillRect(0,0,w,10);g.fillRect(0,h-10,w,10);g.strokeStyle='#4a3524';g.lineWidth=9;g.beginPath();g.moveTo(10,h-10);g.lineTo(w-10,10);g.stroke();
 g.strokeStyle='rgba(20,12,6,.4)';g.lineWidth=1;for(let k=0;k<14;k++){const y=rnd()*h;g.beginPath();g.moveTo(0,y);g.lineTo(10,y+rnd()*6-3);g.moveTo(w-10,y);g.lineTo(w,y+rnd()*6-3);g.stroke()}},THREE.RepeatWrapping);
const winTex=canvasTex(64,80,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#ffd88a');gr.addColorStop(1,'#ff9f42');g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='#33241a';g.lineWidth=3;for(let k=-4;k<10;k++){g.beginPath();g.moveTo(k*14,0);g.lineTo(k*14+h*.6,h);g.moveTo(k*14+h*.6,0);g.lineTo(k*14,h);g.stroke()}g.lineWidth=6;g.strokeRect(0,0,w,h)});
const stoneM=[0xffffff,0xd9d3c8,0xcfd6e0].map(c=>mat(c,{map:stoneTex,roughness:.92})),plasterM=[0xffffff,0xf1dcb4,0xdfe5ee,0xf4d6c0].map(c=>mat(c,{map:plasterTex,roughness:.9})),roofC=[0x4b4540,0x3d4552,0x5a3f3a,0x474a55].map(c=>mat(c,{roughness:.9}));
const snowM=mat(0xf3f6fb,{roughness:.95}),woodM=mat(0x4a3524,{roughness:.8}),doorM=mat(0x5b3d24,{roughness:.8}),ironM=mat(0x23262d,{roughness:.5,metalness:.5});
const winMats=[0,1].map(()=>new THREE.MeshStandardMaterial({map:winTex,emissiveMap:winTex,emissive:0xffffff,emissiveIntensity:.95,roughness:.5,side:THREE.DoubleSide}));
let winCount=0;

// ---------- 1. Le sol : pavés sous la neige, plus épaisse hors du damier ----------
const floorTex=canvasTex(1024,Math.round(1024*FZ/FX),(g,w,h)=>{
 const u=w/(2*FX);g.fillStyle='#4f5058';g.fillRect(0,0,w,h);
 const s=.36*u;let row=0;for(let y=0;y<h;y+=s*.78,row++){for(let x=-(row%2)*s*.5;x<w;x+=s*(.85+rnd()*.3)){const l=112+rnd()*44;g.fillStyle=`rgb(${l},${l-2},${l+6})`;g.beginPath();g.ellipse(x+s*.45,y+s*.4,s*.46,s*.38,rnd()*.4-.2,0,7);g.fill();g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.ellipse(x+s*.4,y+s*.3,s*.28,s*.16,0,0,7);g.fill()}}
 g.strokeStyle='rgba(60,45,30,.22)';g.lineWidth=.14*u;for(const rx of[-1.15,1.15]){g.beginPath();g.moveTo((rx+FX)*u,0);g.lineTo((rx+FX)*u,h);g.stroke()}
 for(let i=0;i<1400;i++){const px=rnd()*w,py=rnd()*h,wx=px/u-FX,wz=py/u-FZ,out=Math.max(Math.abs(wx)-BX,Math.abs(wz)-BZ),near=out>-.2;const a=near?.16+rnd()*.34:.05+rnd()*.07,r=(near?.18+rnd()*.5:.12+rnd()*.25)*u;const gr=g.createRadialGradient(px,py,0,px,py,r);gr.addColorStop(0,`rgba(244,248,255,${a})`);gr.addColorStop(1,'rgba(244,248,255,0)');g.fillStyle=gr;g.fillRect(px-r,py-r,r*2,r*2)}
 for(let i=0;i<2600;i++){g.fillStyle=`rgba(246,249,255,${.25+rnd()*.4})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,.02*u+rnd()*.05*u,.012*u+rnd()*.03*u,rnd()*3,0,7);g.fill()}});
{const geo=new THREE.PlaneGeometry(FX*2,FZ*2);geo.rotateX(-Math.PI/2);const f=add(geo,mat(0xffffff,{map:floorTex,roughness:.9}),root,false);f.position.y=FLOOR}

// ---------- 2. Le damier : dalles de pierre givrée ----------
const slabTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=`rgba(${rnd()<.5?'70,65,60':'255,255,255'},${.04+rnd()*.1})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*5,1+rnd()*3)}
 g.fillStyle='rgba(255,255,255,.55)';g.fillRect(0,0,w,5);g.fillRect(0,0,5,h);g.fillStyle='rgba(40,38,45,.4)';g.fillRect(0,h-6,w,6);g.fillRect(w-6,0,6,h);g.strokeStyle='rgba(30,28,35,.5)';g.lineWidth=2;g.strokeRect(1,1,w-2,h-2);
 for(let i=0;i<5;i++){const x=rnd()<.5?rnd()*30:w-rnd()*30,y=rnd()<.5?rnd()*30:h-rnd()*30,gr=g.createRadialGradient(x,y,0,x,y,26);gr.addColorStop(0,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x-26,y-26,52,52)}});
const dais=add(new THREE.BoxGeometry(BX*2+.6,.1,BZ*2+.6),mat(0x6d685f,{roughness:.9}));dais.position.y=.07;
const plinth=add(new THREE.BoxGeometry(BX*2,.4,BZ*2),mat(0x7b766c,{roughness:.9}));plinth.position.y=TOP-.26;
const slabs=new THREE.InstancedMesh(new THREE.BoxGeometry(.95,.1,.95).translate(0,-.05,0),mat(0xffffff,{map:slabTex,roughness:.8}),8*rows);let si=0;
for(let y=0;y<rows;y++)for(let x=0;x<8;x++){dummy.position.set(cellX(x),TOP,cellZ(y));dummy.rotation.set(0,0,0);dummy.updateMatrix();slabs.setMatrixAt(si,dummy.matrix);const c=new THREE.Color((x+y)%2?0xe4e9f1:0x8a8374);c.offsetHSL((rnd()-.5)*.014,0,(rnd()-.5)*.04);slabs.setColorAt(si++,c)}
slabs.castShadow=false;slabs.receiveShadow=true;root.add(slabs);
for(const s of[-1,1]){const a=add(new THREE.BoxGeometry(BX*2+.34,.07,.13),snowM);a.position.set(0,TOP-.01,s*(BZ+.07));const b=add(new THREE.BoxGeometry(.13,.07,BZ*2+.34),snowM);b.position.set(s*(BX+.07),TOP-.01,0)}

// ---------- 3. Le terrain fermé : neige, pavés, terre gelée ----------
closeTerrain(root,{FX,FZ,deep:DEEP,groundH:()=>FLOOR,bands:[[0,.07,'#f4f7fb'],[.07,.14,'#ccd5e3'],[.14,.45,'#8a8270'],[.45,.52,'#5f5a4e'],[.52,1,'#3b382f']],top:'rgba(235,241,252,',roots:'rgba(70,60,50,.5)',specks:['#aaa595','#7b7566','#d9dee8'],baseColor:0x1d1f27,seed:5542});

// ---------- 4. Maisons à colombages ----------
const smokes=[];
function window3d(g,x,y,z,ry,ww=.34,hh=.44,mi=0){const m=add(new THREE.PlaneGeometry(ww,hh),winMats[mi%2],g,false);m.position.set(x,y,z);m.rotation.y=ry;const fr=add(new THREE.BoxGeometry(ww+.1,hh+.1,.04),woodM,g,false);fr.position.set(x,y,z-Math.cos(ry)*.025);
 const sill=add(new THREE.BoxGeometry(ww+.18,.05,.1),snowM,g,false);sill.position.set(x,y-hh/2-.06,z+Math.cos(ry)*.04);
 const gl=glow(0xffbd66,.8,.34);gl.position.set(x,y,z+Math.cos(ry)*.12);g.add(gl);winCount++}
function house(x,z,ry,o={}){
 const HS=.82,w=o.w||2.3,d=o.d||1.7,h1=(o.h1||.9)*HS,h2=(o.h2||.88)*HS,rh=(o.rh||1.3)*HS,pm=plasterM[o.pi||0],sm=stoneM[o.si||0],rm=roofC[o.ri||0];
 const g=new THREE.Group();g.position.set(x,FLOOR,z);g.rotation.y=ry;root.add(g);
 const gf=add(boxUV(new THREE.BoxGeometry(w,h1,d),w,h1,d,1,1),sm,g);gf.position.y=h1/2;
 const J=.14,up=add(boxUV(new THREE.BoxGeometry(w+J,h2,d+J),w+J,h2,d+J,1.1,.9),pm,g);up.position.y=h1+h2/2;
 const bm=add(new THREE.BoxGeometry(w+J+.04,.08,d+J+.04),woodM,g);bm.position.y=h1;
 const top=h1+h2,rw=w+.4,rd=d+J+.4;
 const tri=(a,b,c)=>{const s=new THREE.Shape();s.moveTo(-a,0);s.lineTo(a,0);s.lineTo(0,b);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:c,bevelEnabled:false}).translate(0,0,-c/2)};
 const roof=add(tri(rw/2,rh,rd),rm,g);roof.position.y=top;
 {const ang=Math.atan2(rh,rw/2),Ls=Math.hypot(rw/2,rh)-.06;for(const s of[-1,1]){const sl=add(new THREE.BoxGeometry(Ls,.09,rd+.1),snowM,g);sl.position.set(s*(rw/4-.02)-s*Math.sin(ang)*-.05,top+rh/2+Math.cos(ang)*.05,0);sl.position.x=s*(rw/4-.03)+s*Math.sin(ang)*.05;sl.rotation.z=-s*ang}
  const rg=add(new THREE.BoxGeometry(.2,.09,rd+.1),snowM,g);rg.position.y=top+rh+.02}
 for(const s of[-1,1]){const tg=new THREE.ShapeGeometry((()=>{const sh=new THREE.Shape();sh.moveTo(-(w+J)/2-.05,0);sh.lineTo((w+J)/2+.05,0);sh.lineTo(0,rh*.92);sh.closePath();return sh})());
  const pg=add(tg,pm,g);pg.position.set(0,top,s*(rd/2+.004));if(s<0)pg.rotation.y=Math.PI;scaleUV(tg,.9,1.1)}
 // fenêtres (devant : tout le décor ; derrière : un peu moins) et porte
 const nw=Math.max(1,Math.round(w/1.05));
 for(let i=0;i<nw;i++){const px=(i-(nw-1)/2)*(w/nw);window3d(g,px,h1+h2*.5,(d+J)/2+.012,0,.34,.44,i+(o.pi||0));if(Math.abs(px-(-w*.26))>.55)window3d(g,px,h1*.55,d/2+.012,0,.3,.38,i+1);window3d(g,px,h1+h2*.5,-(d+J)/2-.012,Math.PI,.34,.44,i)}
 if(rh>1.15)window3d(g,0,top+rh*.42,rd/2+.02,0,.26,.34,1);
 const dr=add(new THREE.BoxGeometry(.46,.7,.06),doorM,g);dr.position.set(-w*.26,.35,d/2+.012);const ar=add(new THREE.BoxGeometry(.62,.84,.05),stoneM[1],g,false);ar.position.set(-w*.26,.42,d/2-.005);const st=add(new THREE.BoxGeometry(.7,.09,.28),snowM,g,false);st.position.set(-w*.26,.045,d/2+.16);
 const dgl=glow(0xffb866,.7,.22);dgl.position.set(-w*.26,.36,d/2+.2);g.add(dgl);
 // cheminée + fumée
 if(o.chim!==false){const cx=w*.28,cz=-d*.18,cy=top+rh*.55,ch=add(new THREE.BoxGeometry(.3,.8,.3),sm,g);ch.position.set(cx,cy,cz);const cc=add(new THREE.BoxGeometry(.38,.08,.38),snowM,g);cc.position.set(cx,cy+.42,cz);
  g.updateMatrix();const v=new THREE.Vector3(cx,cy+.45,cz).applyMatrix4(g.matrix);smokes.push(v)}
 return g}
// colonne de gauche : pignon tourné vers le damier ; au fond : une rangée de face ; à droite, au fond : pignon vers l'avant
function buildLeftAndBack(){
{const L0=-FZ+1.95,L1=BZ+1.1,n=Math.floor((L1-L0)/2.35),w=((L1-L0)-(n-1)*.08)/n;
 for(let i=0;i<n;i++)house(-6.3,L0+w/2+i*(w+.08),Math.PI/2,{w,d:1.7,h2:.8+rnd()*.2,rh:1.15+rnd()*.35,pi:i%4,si:i%3,ri:(i+1)%4,chim:i%2===0})}
for(const [i,cx] of[-6.0,-3.6].entries())house(cx,-(FZ-.95),0,{w:2.35,d:1.7,h1:.85,h2:.7,rh:.95+rnd()*.2,pi:(i+1)%4,si:i,ri:i,chim:i===1});
for(const [i,cx] of[3.6,6.0].entries())house(cx,-(FZ-.95),0,{w:2.35,d:1.7,h1:.85,h2:.7,rh:.95+rnd()*.2,pi:(i+2)%4,si:(i+1)%3,ri:i+2,chim:i===0});
}
function buildRightRow(){{const L0=-FZ+1.95,L1=-.6,n=Math.max(1,Math.floor((L1-L0)/2.45)),d=((L1-L0)-(n-1)*.1)/n;
 for(let i=0;i<n;i++)house(6.3,L0+d/2+i*(d+.1),0,{w:1.8,d,h1:.85,h2:.8,rh:1.1+rnd()*.2,pi:(i+3)%4,si:(i+2)%3,ri:(i+3)%4,chim:true})}}
/* v570 — toutes les maisons sont des modèles 3D (gauche : manoir, herboriste, arcade, deux chaumières ; fond : deux chaumières ; droite : deux chaumières) ; sans fumée.
   Les maisons dessinées restent en secours (rendu logiciel ou modèle illisible). */
{const S=.65,Y=FLOOR,R=Math.PI/2,H=(pack,items)=>addDecor(root,pack,items,{software,snow:S});
decorOr(()=>Promise.all([
 H('manoir',[['manoir',-6.2,Y,-5.0,1.9,R]]),
 H('herboriste',[['herboriste',-6.3,Y,-2.6,2.1,R],['herboriste',4.55,Y,-(FZ-.95),1.9,0]]),
 H('arcade-marche',[['arcade-marche',-6.45,Y,.0,1.3,R]]),
 H('chaumiere-pierre',[['chaumiere-pierre',-6.1,Y,2.6,1.5,R],['chaumiere-pierre',6.3,Y,-2.2,1.65,-R]]),
 H('chaumiere-bois',[['chaumiere-bois',-6.3,Y,4.75,1.5,R],['chaumiere-bois',6.3,Y,-5.15,1.65,-R]]),
 H('chaumiere-mixte',[['chaumiere-mixte',-4.55,Y,-(FZ-.95),1.5,0]])
]),()=>{buildLeftAndBack();buildRightRow()})}

// ---------- 5. La porte fortifiée, bannières de Lunargent, et le château derrière ----------
function buildGate(){
const castleM=mat(0xb4bccd,{map:stoneTex,roughness:.95}),castleRoof=mat(0x4a5266,{roughness:.9}),castleSnow=mat(0xf2f6fc,{roughness:.95});
const merlons=[];
const GZ=-(BZ+1.35);
{const g=new THREE.Group();g.position.set(0,FLOOR,GZ);root.add(g);
 const sh=new THREE.Shape();sh.moveTo(-1.2,0);sh.lineTo(1.2,0);sh.lineTo(1.2,2.3);sh.lineTo(-1.2,2.3);sh.closePath();const hole=new THREE.Path();hole.moveTo(-.66,0);hole.lineTo(.66,0);hole.lineTo(.66,1.05);hole.absarc(0,1.05,.66,0,Math.PI,false);hole.lineTo(-.66,0);sh.holes.push(hole);
 const wall=add(new THREE.ExtrudeGeometry(sh,{depth:.8,bevelEnabled:false}).translate(0,0,-.4),stoneM[0],g);
 const cap=add(new THREE.BoxGeometry(2.5,.1,.9),snowM,g);cap.position.y=2.35;
 const mist=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.9),new THREE.MeshBasicMaterial({color:0xaab4cc}));mist.position.set(0,.95,-.2);mist.userData.noBake=true;g.add(mist);
 for(const sx of[-1,1]){const tw=add(scaleUV(new THREE.CylinderGeometry(.62,.68,3.0,18),5,3),stoneM[0],g);tw.position.set(sx*1.5,1.5,0);
  const ring=add(new THREE.CylinderGeometry(.72,.64,.22,18),stoneM[1],g);ring.position.set(sx*1.5,3.0,0);
  for(let k=0;k<10;k++){const a=k*Math.PI/5;merlons.push([sx*1.5+Math.cos(a)*.69,3.2,Math.sin(a)*.69,a])}
  const rf=add(new THREE.CylinderGeometry(0,.84,1.05,16),castleRoof,g);rf.position.set(sx*1.5,3.75,0);const rs=add(new THREE.CylinderGeometry(0,.71,.84,16),snowM,g);rs.position.set(sx*1.5,3.875,0);
  const fl=add(new THREE.CylinderGeometry(.015,.015,.7,5),ironM,g,false);fl.position.set(sx*1.5,4.6,0);
  for(const wy of[1.2,2.1]){const wn=add(new THREE.PlaneGeometry(.16,.3),winMats[wy>1.5?1:0],g,false);wn.position.set(sx*1.5,wy,.69);}}
 for(let k=0;k<7;k++){const x=-.96+k*.32;merlons.push([x,2.52,.31,0]);merlons.push([x,2.52,-.31,0])}
 g.userData.gate=true}
{const m=new THREE.InstancedMesh(new THREE.BoxGeometry(.22,.26,.2),stoneM[0],merlons.length);m.castShadow=!software;m.receiveShadow=true;merlons.forEach(([x,y,z,a],i)=>{dummy.position.set(x,FLOOR+y,GZ+z);dummy.rotation.set(0,-a,0);dummy.scale.set(1,1,1);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});root.add(m)}
// bannières bleues au croissant d'argent, accrochées aux tours
const bannerTex=canvasTex(128,320,(g,w,h)=>{g.fillStyle='#27407a';g.fillRect(0,0,w,h);g.strokeStyle='#cfd8ea';g.lineWidth=7;g.strokeRect(6,6,w-12,h-12);g.beginPath();g.moveTo(6,h-6);g.lineTo(w/2,h-50);g.lineTo(w-6,h-6);g.stroke();
 g.fillStyle='#e8eef9';g.beginPath();g.arc(w/2,h*.4,34,0,7);g.fill();g.fillStyle='#27407a';g.beginPath();g.arc(w/2+14,h*.4-6,30,0,7);g.fill()});
const banners=[];
for(const sx of[-1,1]){const geo=new THREE.PlaneGeometry(.5,1.3,1,6).translate(0,-.65,0),m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:bannerTex,roughness:.85,side:THREE.DoubleSide}));m.position.set(sx*1.5,2.75,GZ+.7);m.receiveShadow=true;root.add(m);banners.push({m,base:Array.from(geo.attributes.position.array),p:rnd()*6});
 const bar=add(new THREE.CylinderGeometry(.02,.02,.6,5),ironM,root,false);bar.rotation.z=Math.PI/2;bar.position.set(sx*1.5,2.77,GZ+.7)}
updates.push((t,l,moving)=>{const T=moving?t:0;for(const B of banners){const p=B.m.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=B.base[i*3+1],k=-y/1.3;p.setZ(i,Math.sin(T*1.2+B.p+y*2.4)*.05*k)}p.needsUpdate=true}});
// château et flèches du temple d'Égide, bleutés par la distance
{const cx=-.2,cz=-(FZ-.65),g=new THREE.Group();g.position.set(cx,FLOOR,cz);root.add(g);
 const box=(w,h,d,x,y,z,m=castleM)=>{const b=add(boxUV(new THREE.BoxGeometry(w,h,d),w,h,d,1,1),m,g);b.position.set(x,y,z);return b};
 const spire=(x,y,z,r,hh)=>{const a=add(new THREE.CylinderGeometry(0,r,hh,12),castleRoof,g);a.position.set(x,y+hh/2,z);const b=add(new THREE.CylinderGeometry(0,r*.8*1.05,hh*.8,12),castleSnow,g);b.position.set(x,y+hh-hh*.4+.02,z)};
 box(5.0,3.0,.9,0,1.5,0);const cap=add(new THREE.BoxGeometry(5.1,.08,1.0),castleSnow,g);cap.position.y=3.04;
 box(1.3,4.6,.8,.7,2.3,-.05);spire(.7,4.6,-.05,.95,2.0);
 box(.85,3.9,.8,-1.9,1.95,.05);spire(-1.9,3.9,.05,.65,1.6);
 box(.7,3.5,.7,2.4,1.75,.05);spire(2.4,3.5,.05,.55,1.4);
 box(.6,3.6,.6,-.6,1.8,-.05);spire(-.6,3.6,-.05,.46,2.3);
 spire(1.5,3.04,0,.36,1.5);spire(-1.2,3.04,0,.3,1.2);
 for(const [x,y,z] of[[-2.1,1.6,.46],[-1.2,1.8,.46],[-.2,1.8,.46],[1.2,1.8,.46],[1.9,1.6,.46],[.7,3.4,.36],[.7,4.0,.36],[-1.9,2.8,.46],[-.6,2.6,.26],[2.4,2.4,.4],[-1.9,3.3,.46],[.7,2.8,.36]]){const wn=add(new THREE.PlaneGeometry(.15,.34),winMats[Math.abs(Math.round(x*10))&1],g,false);wn.position.set(x,y,z)}
 g.userData.castle=true}
}
// la cathédrale de Meshy remplace la porte et le château dessinés ; ceux-ci restent le décor de secours
/* la cathédrale est écrasée en profondeur (CZ) : sa position z est donc divisée par CZ pour qu'elle reste centrée contre le fond */
{const CZ=.55,ZC=-(FZ-1.15);
decorOr(()=>addDecor(root,'cathedrale',[['cathedrale',0,FLOOR,ZC/CZ,6.1,0]],{software,snow:.7,material:m=>{/* la neige (snow) pose son propre onBeforeCompile : on s'y accroche au lieu de le remplacer */let prev=null,key=null;const grey=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat cl=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(cl*1.9,cl*1.9,cl*2.05),.92);')};
 Object.defineProperty(m,'onBeforeCompile',{get:()=>(sh,r)=>{grey(sh);prev?.(sh,r)},set:f=>{prev=f}});Object.defineProperty(m,'customProgramCacheKey',{get:()=>()=>'forfalla-pierre-'+(key?key():''),set:f=>{key=f}})}}).then(g=>{g.scale.z=CZ}),buildGate)}

// ---------- 6. Lampadaires à la flamme chaude ----------
const pools=[];
function lamp(x,z,h=1.7){const g=new THREE.Group();g.position.set(x,FLOOR,z);root.add(g);
 const base=add(new THREE.CylinderGeometry(.1,.13,.22,8),ironM,g);base.position.y=.11;const p=add(new THREE.CylinderGeometry(.03,.045,h,6),ironM,g);p.position.y=h/2;
 const arm=add(new THREE.BoxGeometry(.2,.03,.03),ironM,g,false);arm.position.set(.1,h-.05,0);
 const lan=add(new THREE.BoxGeometry(.2,.26,.2),mat(0xffe2a0,{emissive:0xffc060,emissiveIntensity:1.5,roughness:.3}),g,false);lan.position.set(.2,h-.2,0);const lc=add(new THREE.ConeGeometry(.17,.14,4),ironM,g,false);lc.position.set(.2,h-.02,0);lc.rotation.y=Math.PI/4;
 const gl=glow(0xffc070,1.5,.65);gl.position.set(.2,h-.2,0);g.add(gl);
 const pool=new THREE.Mesh(new THREE.PlaneGeometry(3.2,3.2),new THREE.MeshBasicMaterial({map:dotTex,color:0xffc47a,transparent:true,opacity:.32,depthWrite:false,blending:THREE.AdditiveBlending}));pool.rotation.x=-Math.PI/2;pool.position.set(x+.2,FLOOR+.03,z);pool.userData.noBake=true;root.add(pool);pools.push({pool,p:rnd()*6})}
for(const z of[-3.2,.9,4.4])lamp(-4.85,z);
for(const z of[-2.6,2.9])lamp(4.85,z,1.5);
lamp(-2.6,BZ+1.45,1.3);lamp(2.9,BZ+1.45,1.3);
updates.push((t,l,moving)=>{const T=moving?t:0;winMats[0].emissiveIntensity=.9+.1*Math.sin(T*2.3);winMats[1].emissiveIntensity=.9+.1*Math.sin(T*1.7+2);for(const P of pools)P.pool.material.opacity=.3+.05*Math.sin(T*3.1+P.p)});

// ---------- 7. Muret bas devant, congères et petites choses ----------
{const wl=add(new THREE.BoxGeometry(FX*2-.5,.34,.26),stoneM[0],root);wl.position.set(0,FLOOR+.17,FZ-.3);const wc=add(new THREE.BoxGeometry(FX*2-.4,.08,.34),snowM,root);wc.position.set(0,FLOOR+.38,FZ-.3);
 const wr=add(new THREE.BoxGeometry(.26,.34,FZ-.3+.6),stoneM[0],root);wr.position.set(FX-.3,FLOOR+.17,(FZ-.3-.6)/2+.3);const wrc=add(new THREE.BoxGeometry(.34,.08,FZ-.3+.6),snowM,root);wrc.position.copy(wr.position).y=FLOOR+.38}
{const N=70,im=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,6),snowM,N);im.castShadow=false;im.receiveShadow=true;
 for(let i=0;i<N;i++){const side=i%3,x=side===0?-5.05+rnd()*.35:side===1?5.0+rnd()*.5:(rnd()*2-1)*(FX-.8),z=side===2?FZ-.7-rnd()*.5:(rnd()*2-1)*(FZ-1.2);dummy.position.set(x,FLOOR+.02,z);dummy.rotation.set(0,rnd()*3,0);dummy.scale.set(.3+rnd()*.35,.1+rnd()*.12,.3+rnd()*.35);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix)}
 dummy.scale.set(1,1,1);root.add(im)}
if(!software){
 const on=(n,x,z,h,ry,y=FLOOR)=>[n,x,y,z,h,ry];
 addDecor(root,'marche',[on('etal-a',6.1,BZ+1.35,1.15,-.5),on('etal-c',-6.1,BZ+1.35,1.15,.6),on('panier-grain',5.0,BZ+1.45,.4,0),on('caisses-pile',-5.0,BZ+1.4,.6,.4)],{material:m=>m.color.setRGB(1,1,1)}).catch(()=>{});
 addDecor(root,'tas-buches',[on('tas-buches',-4.95,2.8,.55,Math.PI/2),on('tas-buches',-4.95,-1.6,.5,Math.PI/2)],{}).catch(()=>{});
 addDecor(root,'tableau-avis',[on('tableau-avis',-4.8,-4.6,1.3,Math.PI/2)],{}).catch(()=>{});
 addDecor(root,'sacs',[on('sac-a',5.0,3.9,.4,.3),on('sac-b',5.2,4.2,.35,1.2),on('sac-c',-5.0,5.4,.38,2)],{}).catch(()=>{});
 addDecor(root,'roche-neige',[on('roche-neige',6.6,BZ+.4,.8,.5),on('roche-neige',-6.6,BZ+.3,.7,2)],{}).catch(()=>{});
}

// ---------- 8. Fumée des cheminées, neige qui tombe ----------
const smokeTex=canvasTex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(215,220,232,.9)');r.addColorStop(.6,'rgba(200,206,220,.4)');r.addColorStop(1,'rgba(200,206,220,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const puffs=[];for(const v of smokes)for(let k=0;k<(software?2:4);k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,transparent:true,opacity:0,depthWrite:false}));s.userData.noBake=true;root.add(s);puffs.push({s,v,k,p:k/(software?2:4)})}
const NS=software?70:240,sg=new THREE.BufferGeometry(),sp=new Float32Array(NS*3),sd=[];for(let i=0;i<NS;i++)sd.push({x:(rnd()*2-1)*(FX-.2),z:(rnd()*2-1)*(FZ-.2),y:rnd()*7,v:.45+rnd()*.5,p:rnd()*6});
sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
const flakes=new THREE.Points(sg,new THREE.PointsMaterial({map:dotTex,color:0xffffff,size:.13,transparent:true,opacity:.92,depthWrite:false}));flakes.userData.noBake=true;flakes.frustumCulled=false;root.add(flakes);
updates.push((t,l,moving)=>{const T=moving?t:0;
 for(let i=0;i<NS;i++){const d=sd[i],y=(((d.y-T*d.v)%7)+7)%7;sp[i*3]=d.x+Math.sin(T*.5+d.p)*.35;sp[i*3+1]=.08+y;sp[i*3+2]=d.z+Math.cos(T*.4+d.p)*.25}sg.attributes.position.needsUpdate=true;
 for(const P of puffs){const f=((T*.18+P.p)%1+1)%1;P.s.position.set(P.v.x+Math.sin(T+P.k)*.08+f*.3,P.v.y+f*1.5,P.v.z);P.s.scale.setScalar(.25+f*.8);P.s.material.opacity=Math.sin(f*Math.PI)*.42}});

return{root,update(t,light,moving){for(const u of updates)u(t,light,moving)}};
}
