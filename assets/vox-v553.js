/* v553 — Terrain « L'Académie de Vox ».
   La grande salle de marbre blanc de l'Académie, d'après l'illustration du chapitre XIV : sol clair à rosace dorée,
   escalier en spirale qui monte vers la tour de Tera, bibliothèques bleu nuit, vitraux étoilés, globe armillaire,
   bannières à l'étoile d'or, hortensias en vasques, poussières de lumière et sphères qui flottent.
   Foudre et Glace y sont favorisées (moteur du jeu). Les colonnes et les lanternes viennent des décors Meshy
   (decor-kit-v541.js) ; tout le reste est dessiné ici, donc la salle reste belle en rendu logiciel.
   Même organisation que les marais : rien de haut devant (côté joueurs), les grandes pièces au fond et sur les côtés.
   Coordonnées réelles des cases (root.scale.z = 1/ZS appliqué par clearing-v105.js). */
import * as THREE from 'three';
import { closeTerrain } from './terrain-box-v545.js?v=20270102-v586';
import { addDecor, decorOr } from './decor-kit-v541.js?v=20270102-v586';
export function createVox(world,software=false,rows=10,helpers={}){
const root=new THREE.Group();world.add(root);root.visible=false;
let seed=5531;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const HZ=rows/2,BX=4.3,BZ=HZ+.3,TOP=.2,FX=7.4,FZ=BZ+3,DEEP=-1.25,FLOOR=.02,BACK=-(FZ-.5);
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.5,...extra});
const add=(geo,material,parent=root,shadow=!software)=>{const m=new THREE.Mesh(geo,material);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m};
const canvasTex=(w,h,draw,wrap=THREE.ClampToEdgeWrapping)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=wrap;t.anisotropy=4;return t};
const updates=[],cellX=x=>x-3.5,cellZ=y=>y-(rows-1)/2,outside=(x,z)=>Math.max(Math.abs(x)-BX,Math.abs(z)-BZ),dummy=new THREE.Object3D();
const dotTex=canvasTex(32,32,g=>{const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32)});
const glow=(color,size,op=.7)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(size);return s};
const gold=mat(0xd6b155,{metalness:.35,roughness:.38,emissive:0x3b2a08}),navy=mat(0x26346f,{roughness:.55}),marble=mat(0xeeedf6,{roughness:.32}),marbleBlue=mat(0xc3cdee,{roughness:.35});

// ---------- 1. Le sol : marbre pâle et rosace d'or qui déborde autour du damier ----------
const floorTex=canvasTex(1024,Math.round(1024*FZ/FX),(g,w,h)=>{
 const u=w/(2*FX);
 g.fillStyle='#e8e8f2';g.fillRect(0,0,w,h);
 for(let i=0;i<140;i++){g.strokeStyle=`rgba(${120+rnd()*40},${130+rnd()*40},${190+rnd()*40},${.05+rnd()*.07})`;g.lineWidth=1+rnd()*2;g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);g.bezierCurveTo(x+rnd()*160-80,y+rnd()*160-80,x+rnd()*160-80,y+rnd()*160-80,x+rnd()*200-100,y+rnd()*200-100);g.stroke()}
 g.strokeStyle='rgba(110,120,175,.28)';g.lineWidth=2;for(let x=-FX;x<=FX+.01;x+=2){g.beginPath();g.moveTo((x+FX)*u,0);g.lineTo((x+FX)*u,h);g.stroke()}for(let z=-FZ;z<=FZ+.01;z+=2){g.beginPath();g.moveTo(0,(z+FZ)*u);g.lineTo(w,(z+FZ)*u);g.stroke()}
 g.save();g.translate(w/2,h/2);
 // bandeau bleu nuit semé d'étoiles, filets d'or de chaque côté
 g.fillStyle='#27356f';g.beginPath();g.arc(0,0,6.95*u,0,7);g.arc(0,0,6.1*u,0,7,true);g.fill();
 g.strokeStyle='#d6b155';for(const [r,lw] of [[7.05,4],[6.0,4],[5.7,2],[7.4,2]]){g.lineWidth=lw;g.beginPath();g.arc(0,0,r*u,0,7);g.stroke()}
 g.fillStyle='#f4dc8a';const star=(r,R,n,rot=0)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,rr=i%2?r:R;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill()};
 for(let i=0;i<16;i++){const a=i*Math.PI/8;g.save();g.translate(Math.cos(a)*6.52*u,Math.sin(a)*6.52*u);star(.07*u,.21*u,i%2?4:8,a);g.restore()}
 // rose des vents : quatre grandes pointes dorées, quatre petites
 for(let i=0;i<8;i++){const a=i*Math.PI/4,L=(i%2?4.6:8.8)*u,Wd=(i%2?.3:.5)*u;g.save();g.rotate(a);g.fillStyle=i%2?'#aeb9e2':'#d6b155';g.beginPath();g.moveTo(1.2*u,-Wd*.5);g.lineTo(L,0);g.lineTo(1.2*u,Wd*.5);g.closePath();g.fill();g.restore()}
 g.restore()});
{const geo=new THREE.PlaneGeometry(FX*2,FZ*2);geo.rotateX(-Math.PI/2);const f=add(geo,mat(0xffffff,{map:floorTex,roughness:.3}),root,false);f.position.y=FLOOR}

// ---------- 2. Le damier : dalles d'ivoire et de bleu pervenche, filet d'or ----------
const slabTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let i=0;i<7;i++){g.strokeStyle=`rgba(120,130,190,${.08+rnd()*.1})`;g.lineWidth=1+rnd()*2;g.beginPath();g.moveTo(rnd()*w,0);g.bezierCurveTo(rnd()*w,h*.3,rnd()*w,h*.7,rnd()*w,h);g.stroke()}
 g.strokeStyle='rgba(214,177,85,.95)';g.lineWidth=5;g.strokeRect(3,3,w-6,h-6);g.strokeStyle='rgba(255,246,200,.5)';g.lineWidth=1;g.strokeRect(8,8,w-16,h-16)});
const dais=add(new THREE.BoxGeometry(BX*2+.6,.1,BZ*2+.6),marbleBlue);dais.position.y=.07;
const plinth=add(new THREE.BoxGeometry(BX*2,.4,BZ*2),marble);plinth.position.y=TOP-.26;
const slabs=new THREE.InstancedMesh(new THREE.BoxGeometry(.95,.1,.95).translate(0,-.05,0),mat(0xffffff,{map:slabTex,roughness:.3}),8*rows);let si=0;
for(let y=0;y<rows;y++)for(let x=0;x<8;x++){dummy.position.set(cellX(x),TOP,cellZ(y));dummy.rotation.set(0,0,0);dummy.updateMatrix();slabs.setMatrixAt(si,dummy.matrix);const c=new THREE.Color((x+y)%2?0xf7f3ea:0xaab6e2);c.offsetHSL((rnd()-.5)*.012,0,(rnd()-.5)*.03);slabs.setColorAt(si++,c)}
slabs.castShadow=false;slabs.receiveShadow=true;root.add(slabs);
for(const s of[-1,1]){const a=add(new THREE.BoxGeometry(BX*2+.26,.1,.1),gold);a.position.set(0,TOP-.03,s*(BZ+.06));const b=add(new THREE.BoxGeometry(.1,.1,BZ*2+.26),gold);b.position.set(s*(BX+.06),TOP-.03,0)}
for(const sx of[-1,1])for(const sz of[-1,1]){const p=add(new THREE.SphereGeometry(.13,12,8),gold);p.position.set(sx*(BX+.06),TOP+.02,sz*(BZ+.06))}

// ---------- 3. Le terrain fermé : tranche de marbre veiné d'or, socle bleu nuit ----------
closeTerrain(root,{FX,FZ,deep:DEEP,groundH:()=>FLOOR,bands:[[0,.06,'#f3f1fa'],[.06,.1,'#d6b155'],[.1,.4,'#dcdff0'],[.4,.45,'#b3bde3'],[.45,.5,'#d6b155'],[.5,1,'#6573b4']],top:'rgba(255,255,255,',roots:'rgba(110,120,185,.55)',specks:['#f2f2fa','#aab4dc','#8d99cf'],baseColor:0x1a2250,seed:5532});

// ---------- 4. Balustrade basse tout autour (rien de haut devant) ----------
{const bal=new THREE.CylinderGeometry(.045,.06,.36,8),posts=[],rail=(x0,z0,x1,z1)=>{const len=Math.hypot(x1-x0,z1-z0),n=Math.round(len/.3);for(let i=0;i<=n;i++)posts.push([x0+(x1-x0)*i/n,z0+(z1-z0)*i/n]);const r=add(new THREE.BoxGeometry(Math.abs(x1-x0)||.12,.07,Math.abs(z1-z0)||.12),marble);r.position.set((x0+x1)/2,FLOOR+.43,(z0+z1)/2);const b=add(new THREE.BoxGeometry(Math.abs(x1-x0)||.15,.05,Math.abs(z1-z0)||.15),marble);b.position.set((x0+x1)/2,FLOOR+.03,(z0+z1)/2)};
 const e=FX-.1,f=FZ-.1;rail(-e,f,e,f);rail(-e,-f,e,-f);rail(e,-f,e,f);rail(-e,-f,-e,f);
 const im=new THREE.InstancedMesh(bal,marble,posts.length);im.castShadow=!software;im.receiveShadow=true;posts.forEach(([x,z],i)=>{dummy.position.set(x,FLOOR+.22,z);dummy.rotation.set(0,0,0);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix)});root.add(im);
 for(const sx of[-1,1])for(const sz of[-1,1]){const p=add(new THREE.CylinderGeometry(.1,.12,.52,8),marble);p.position.set(sx*e,FLOOR+.27,sz*f);const c=add(new THREE.SphereGeometry(.11,10,8),gold);c.position.set(sx*e,FLOOR+.58,sz*f)}}

// ---------- 5. L'escalier en spirale : le coin du fond à droite, vers la tour de Tera ----------
function spiral(cx,cz,R=1.15,turns=2.3,steps=76,rise=.082){
 const g=new THREE.Group();g.position.set(cx,FLOOR,cz);root.add(g);const H=steps*rise;
 const col=add(new THREE.CylinderGeometry(.2,.26,H+.5,14),marble,g);col.position.y=(H+.5)/2;
 const ring=add(new THREE.TorusGeometry(.26,.04,8,18),gold,g);ring.rotation.x=Math.PI/2;ring.position.y=H+.2;
 const stepGeo=new THREE.BoxGeometry(R,.09,.46).translate(R/2+.12,-.045,0),im=new THREE.InstancedMesh(stepGeo,marble,steps);im.castShadow=!software;im.receiveShadow=true;
 const dth=Math.PI*2*turns/steps,rail=[];
 for(let i=0;i<steps;i++){const a=i*dth;dummy.position.set(0,.05+i*rise,0);dummy.rotation.set(0,-a,0);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);const c=new THREE.Color(i%2?0xf2f1f8:0xe2e5f4);im.setColorAt(i,c);rail.push(new THREE.Vector3(Math.cos(a)*(R+.12),.05+i*rise+.5,-Math.sin(a)*(R+.12)))}
 g.add(im);
 const tube=add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail),steps*2,.034,6,false),gold,g);
 const post=new THREE.CylinderGeometry(.022,.022,.5,5),pm=new THREE.InstancedMesh(post,marble,Math.ceil(steps/3));pm.castShadow=false;let k=0;
 for(let i=0;i<steps;i+=3){const a=i*dth;dummy.position.set(Math.cos(a)*(R+.12),.05+i*rise+.25,-Math.sin(a)*(R+.12));dummy.rotation.set(0,0,0);dummy.updateMatrix();pm.setMatrixAt(k++,dummy.matrix)}
 pm.count=k;g.add(pm);
 // lanterne dorée au pied, et lueur à mi-hauteur
 const l=add(new THREE.SphereGeometry(.09,10,8),mat(0xfff0c0,{emissive:0xffd98a,emissiveIntensity:1.4}),g,false);l.position.set(R+.12,.7,0);
 const gl=glow(0xffe2a0,.9,.7);gl.position.set(R+.12,.7,0);g.add(gl);
 return g}
spiral(5.55,-(BZ+1.45));

// ---------- 6. Bibliothèques bleu nuit, tout au long du côté gauche (fond) ----------
const bookM=[],bookC=[],BOOKCOL=['#2f4a9c','#5a78d0','#e9e2c8','#9b2f3f','#2d6a5a','#c9a64a','#6a4aa0','#f0ede0','#3c6ea8'];
function bookcase(cx,cz,ry,w=2.7,h=3.5,d=.55){
 const g=new THREE.Group();g.position.set(cx,FLOOR,cz);g.rotation.y=ry;root.add(g);
 const wood=mat(0x1f2a5e,{roughness:.6}),box=(sx,sy,sz,m,x,y,z)=>{const b=add(new THREE.BoxGeometry(sx,sy,sz),m,g);b.position.set(x,y,z);return b};
 box(w,h,.06,wood,0,h/2,-d/2+.03);box(.07,h,d,wood,-w/2+.035,h/2,0);box(.07,h,d,wood,w/2-.035,h/2,0);
 box(w+.14,.1,d+.1,gold,0,h+.05,0);box(w+.08,.2,d+.06,wood,0,.1,0);
 const n=6,gap=(h-.35)/n;for(let k=0;k<=n;k++)box(w-.1,.05,d-.04,wood,0,.2+k*gap,0);
 g.updateMatrix();
 for(let k=0;k<n;k++){let x=-w/2+.13;const y0=.225+k*gap;while(x<w/2-.14){const th=.05+rnd()*.07,bh=.22+rnd()*(gap-.32),dep=d*(.62+rnd()*.25);
   if(rnd()<.05){x+=.11+rnd()*.14;continue}
   dummy.position.set(x+th/2,y0+bh/2,-d/2+.06+dep/2);dummy.rotation.set(0,0,rnd()<.07?(rnd()-.5)*.3:0);dummy.scale.set(th,bh,dep);dummy.updateMatrix();
   bookM.push(g.matrix.clone().multiply(dummy.matrix));bookC.push(new THREE.Color(BOOKCOL[Math.floor(rnd()*BOOKCOL.length)]));x+=th+.004}}
 dummy.scale.set(1,1,1);
 return g}
/* travées entre les colonnes : z des colonnes puis centre et largeur libre de chaque travée */
const COLZ=[-.4,-3.75,-(FZ-.6)],BAY=[0,1].map(i=>[(COLZ[i]+COLZ[i+1])/2,Math.abs(COLZ[i]-COLZ[i+1])-.75]);
bookcase(-6.75,BAY[0][0],Math.PI/2,BAY[0][1]);bookcase(-6.75,BAY[1][0],Math.PI/2,BAY[1][1]);
bookcase(-1.0,-(FZ-.35),0,3.0,3.7);
{const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mat(0xffffff,{roughness:.7}),bookM.length);im.castShadow=false;im.receiveShadow=true;bookM.forEach((m,i)=>{im.setMatrixAt(i,m);im.setColorAt(i,bookC[i])});root.add(im)}

// ---------- 7. Vitraux étoilés (côté droit) ----------
function glass(w,h){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(-w/2,h*.62);s.quadraticCurveTo(-w/2,h*.88,0,h);s.quadraticCurveTo(w/2,h*.88,w/2,h*.62);s.lineTo(w/2,0);s.closePath();return s}
function window3d(x,z,ry,w=1.9,h=4.2){
 const g=new THREE.Group();g.position.set(x,FLOOR,z);g.rotation.y=ry;root.add(g);
 const outer=glass(w+.34,h+.2);outer.holes.push(glass(w,h));/* cadre évidé : le vitrail se voit des deux côtés */
 const fr=new THREE.ExtrudeGeometry(outer,{depth:.2,bevelEnabled:false}).translate(0,-.12,0),f=add(fr,marble,g);f.position.z=-.2;
 const geo=new THREE.ShapeGeometry(glass(w,h),12),p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+w/2)/w,p.getY(i)/h);
 const tex=canvasTex(256,Math.round(256*h/w),(c,cw,ch)=>{
  c.fillStyle='#16215a';c.fillRect(0,0,cw,ch);
  const cols=['#2f66d8','#5aa9f0','#8fd0ff','#3b4ec0','#9ab8ff','#f2d27a'];
  for(let k=0;k<60;k++){const x=rnd()*cw,y=rnd()*ch,r=18+rnd()*34;c.fillStyle=cols[Math.floor(rnd()*cols.length)];c.globalAlpha=.55+rnd()*.35;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.7,y);c.lineTo(x,y+r);c.lineTo(x-r*.7,y);c.closePath();c.fill()}
  c.globalAlpha=1;c.strokeStyle='#10183f';c.lineWidth=3;for(let k=1;k<6;k++){c.beginPath();c.moveTo(k*cw/6,0);c.lineTo(k*cw/6,ch);c.stroke()}for(let k=1;k<10;k++){c.beginPath();c.moveTo(0,k*ch/10);c.lineTo(cw,k*ch/10);c.stroke()}
  c.save();c.translate(cw/2,ch*.52);c.fillStyle='#f6dc8c';c.strokeStyle='#8a6a1c';c.lineWidth=3;c.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8-Math.PI/2,r=k%2?cw*.07:cw*.3;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.stroke();c.restore()});
 const gm=new THREE.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.8,roughness:.4,side:THREE.DoubleSide}),gl=new THREE.Mesh(geo,gm);gl.position.z=-.06;g.add(gl);
 const sill=add(new THREE.BoxGeometry(w+.5,.22,.5),marble,g);sill.position.set(0,.11,-.05);
 return g}
window3d(7.05,BAY[0][0],-Math.PI/2,Math.min(1.9,BAY[0][1]-.5));

// ---------- 8. Globe armillaire (fond gauche) et petit globe (devant à droite) ----------
const rings=[];
function armillary(x,z,s=1){
 const g=new THREE.Group();g.position.set(x,FLOOR,z);g.scale.setScalar(s);root.add(g);
 const base=add(new THREE.CylinderGeometry(.34,.44,.5,10),navy,g);base.position.y=.25;const top=add(new THREE.CylinderGeometry(.3,.3,.07,10),gold,g);top.position.y=.53;
 const core=add(new THREE.SphereGeometry(.34,20,14),mat(0x2a4cc0,{emissive:0x2447b8,emissiveIntensity:.8,roughness:.25}),g,false);core.position.y=1.0;
 const pts=add(new THREE.IcosahedronGeometry(.345,1),new THREE.MeshBasicMaterial({color:0xffe9a8,wireframe:true,transparent:true,opacity:.55}),g,false);pts.position.y=1.0;
 const gl=glow(0x9ec0ff,1.5,.5);gl.position.y=1.0;g.add(gl);
 const R=[[.52,0,0],[.6,Math.PI/2,.5],[.68,Math.PI/3,-.9]];
 for(const [r,rx,rz] of R){const t=add(new THREE.TorusGeometry(r,.022,8,40),gold,g,false);t.position.y=1.0;t.rotation.set(rx,0,rz);rings.push({t,sp:.2+rnd()*.25,rx,rz})}
 return g}
armillary(-5.35,-(BZ+.95),1.15);armillary(5.7,BZ+1.05,.7);

// ---------- 9. Hortensias en vasques de marbre ----------
{const urns=[[-6.2,1.9],[-6.35,4.2],[6.3,2.0],[6.3,4.1],[-3.4,BZ+1.65],[3.3,BZ+1.7],[-6.4,-(BZ-.2)+.2]],NB=urns.length*30;
 const urnGeo=new THREE.LatheGeometry([[.12,0],[.3,.02],[.34,.16],[.26,.3],[.3,.38],[.36,.46]].map(([r,y])=>new THREE.Vector2(r,y)),12),ui=new THREE.InstancedMesh(urnGeo,marble,urns.length),
 leafG=new THREE.IcosahedronGeometry(.4,1).scale(1,.55,1),li=new THREE.InstancedMesh(leafG,mat(0x3c7a48,{roughness:.8}),urns.length),
 bi=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.085,0),mat(0xffffff,{roughness:.7}),NB);let b=0;
 const BL=[0x4a6ee0,0x7da0f2,0x9a8ae8,0xf2f4ff,0x5b86e8,0xb7c7f8];
 urns.forEach(([x,z],i)=>{dummy.position.set(x,FLOOR,z);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();ui.setMatrixAt(i,dummy.matrix);dummy.position.set(x,FLOOR+.52,z);dummy.updateMatrix();li.setMatrixAt(i,dummy.matrix);
  for(let k=0;k<30;k++){const a=rnd()*6.283,e=Math.acos(rnd()*.85+.1),r=.36;dummy.position.set(x+Math.sin(e)*Math.cos(a)*r,FLOOR+.55+Math.cos(e)*.26,z+Math.sin(e)*Math.sin(a)*r);dummy.scale.setScalar(.8+rnd()*.5);dummy.updateMatrix();bi.setMatrixAt(b,dummy.matrix);bi.setColorAt(b++,new THREE.Color(BL[Math.floor(rnd()*BL.length)]))}});
 dummy.scale.set(1,1,1);for(const m of[ui,li,bi]){m.castShadow=false;m.receiveShadow=true;root.add(m)}}

// ---------- 10. Bannières bleu nuit à l'étoile d'or, accrochées aux colonnes du fond ----------
const bannerTex=canvasTex(128,320,(g,w,h)=>{g.fillStyle='#3a57c8';g.fillRect(0,0,w,h);g.strokeStyle='#e8c65f';g.lineWidth=8;g.strokeRect(6,6,w-12,h-12);g.beginPath();g.moveTo(6,h-6);g.lineTo(w/2,h-52);g.lineTo(w-6,h-6);g.stroke();
 g.save();g.translate(w/2,h*.42);g.fillStyle='#f4dc8a';g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2,r=i%2?9:40;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.restore()});
const banners=[];
function banner(x,y,z,ry){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;root.add(g);
 const bar=add(new THREE.CylinderGeometry(.025,.025,.72,6),gold,g,false);bar.rotation.z=Math.PI/2;
 const geo=new THREE.PlaneGeometry(.6,1.5,1,6).translate(0,-.78,0),m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:bannerTex,roughness:.85,side:THREE.DoubleSide}));m.castShadow=false;m.receiveShadow=true;g.add(m);
 banners.push({m,base:Array.from(geo.attributes.position.array),p:rnd()*6})}
for(const z of COLZ.slice(0,2)){banner(-6.72,3.45,z,Math.PI/2);banner(6.72,3.45,z,-Math.PI/2)}
updates.push((t,l,moving)=>{const T=moving?t:0;for(const B of banners){const p=B.m.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=B.base[i*3+1],k=-y/1.5;p.setZ(i,Math.sin(T*1.1+B.p+y*2.2)*.05*k)}p.needsUpdate=true}});

// ---------- 11. Colonnes de marbre à chapiteau d'or, enlacées de lierre ----------
{const COLS=[...COLZ.map(z=>[-7.1,z]),...COLZ.slice(0,2).map(z=>[7.1,z])],H=3.9,ivy=[],ivyG=new THREE.IcosahedronGeometry(.075,0).scale(1.5,.65,1);
 for(const [x,z] of COLS){const g=new THREE.Group();g.position.set(x,FLOOR,z);root.add(g);
  const b=add(new THREE.CylinderGeometry(.36,.4,.22,16),marble,g);b.position.y=.11;const b2=add(new THREE.CylinderGeometry(.3,.34,.1,16),gold,g);b2.position.y=.27;
  const s=add(new THREE.CylinderGeometry(.24,.27,H-.7,20),marble,g);s.position.y=H/2;
  const c=add(new THREE.CylinderGeometry(.4,.26,.3,16),gold,g);c.position.y=H-.15;const c2=add(new THREE.BoxGeometry(.9,.12,.9),marble,g);c2.position.y=H+.06;
  for(let k=0;k<22;k++){const a=k*.95+rnd(),y=.4+k*.11+rnd()*.05;dummy.position.set(x+Math.cos(a)*.28,FLOOR+y,z+Math.sin(a)*.28);dummy.rotation.set(rnd()*3,rnd()*3,rnd()*3);dummy.scale.setScalar(.8+rnd()*.7);dummy.updateMatrix();ivy.push(dummy.matrix.clone())}}
 dummy.scale.set(1,1,1);const im=new THREE.InstancedMesh(ivyG,mat(0x4b8a4c,{roughness:.8}),ivy.length);im.castShadow=false;ivy.forEach((m,i)=>im.setMatrixAt(i,m));root.add(im)}

// ---------- 12. Sphères et lanternes qui flottent ----------
const orbs=[];
for(const [x,y,z] of [[-5.9,3.0,-1.0],[5.2,3.7,-3.6],[-4.2,2.5,-(BZ+1.5)],[3.1,3.0,-(BZ+1.3)]]){const g=new THREE.Group();g.position.set(x,y,z);root.add(g);
 const core=add(new THREE.SphereGeometry(.16,14,10),mat(0xcfe0ff,{emissive:0x7aa4ff,emissiveIntensity:1.6,roughness:.2}),g,false);
 const r1=add(new THREE.TorusGeometry(.27,.014,6,28),gold,g,false);r1.rotation.x=1.1;const r2=add(new THREE.TorusGeometry(.33,.014,6,28),gold,g,false);r2.rotation.set(.3,0,1.2);
 const gl=glow(0x9cc0ff,1.4,.55);g.add(gl);orbs.push({g,y,r1,r2,p:rnd()*6})}
updates.push((t,l,moving)=>{const T=moving?t:0;for(const O of orbs){O.g.position.y=O.y+Math.sin(T*.9+O.p)*.12;O.r1.rotation.z=T*.6+O.p;O.r2.rotation.y=T*.45+O.p}
 for(const A of rings){A.t.rotation.y=T*A.sp;}});

// ---------- 12b. Livres volants : ils battent des couvertures et tournent lentement dans la salle ----------
{const covers=[0x7a2330,0x26346f,0x2f6b48,0x6b4a2a,0x4a2f6e],flyers=[],pg=mat(0xf3ead2,{roughness:.8});
 const routes=[[-5.0,3.0,-2.2,1.1,2.2,.34],[5.2,3.5,-3.2,1.0,1.8,-.3],[0,3.7,-(FZ-2.0),3.4,.8,.28],[-3.0,3.2,-(BZ+1.3),1.7,.7,-.32],[-6.0,2.4,2.8,.6,1.5,.3],[6.0,2.7,2.2,.6,1.6,-.28],[1.8,2.6,-(BZ+1.0),1.2,.6,.3]];
 routes.forEach(([cx,cy,cz,rx,rz,sp],i)=>{const g=new THREE.Group(),cm=mat(covers[i%covers.length],{roughness:.6}),wings=[];g.scale.setScalar(2);root.add(g);
  for(const sd of [-1,1]){const w=new THREE.Group();g.add(w);const c=add(new THREE.BoxGeometry(.24,.025,.32),cm,w,false);c.position.x=sd*.12;const pa=add(new THREE.BoxGeometry(.21,.035,.28),pg,w,false);pa.position.set(sd*.12,.03,0);wings.push({w,sd})}
  const sp1=add(new THREE.BoxGeometry(.03,.07,.32),gold,g,false);sp1.position.y=.02;
  flyers.push({g,wings,cx,cy,cz,rx,rz,sp,p:rnd()*6.283,fl:5+rnd()*2})});
 updates.push((t,l,moving)=>{const T=moving?t:0;for(const F of flyers){const a=F.p+T*F.sp,vx=-Math.sin(a)*F.rx*Math.sign(F.sp),vz=Math.cos(a)*F.rz*Math.sign(F.sp);
   F.g.position.set(F.cx+Math.cos(a)*F.rx,F.cy+Math.sin(T*.8+F.p)*.18,F.cz+Math.sin(a)*F.rz);F.g.rotation.set(0,Math.atan2(vx,vz),Math.sin(T*.6+F.p)*.12);
   const flap=.5+.45*Math.sin(T*F.fl+F.p);for(const W of F.wings)W.w.rotation.z=W.sd*flap}})}

// ---------- 13. Livres et pupitre (modèles Meshy) ----------
if(!software){
 const on=(n,x,z,h,ry,y=FLOOR+.5)=>[n,x,y,z,h,ry];
 for(const [x,z] of [[-5.6,3.1],[5.5,3.5]]){const p=add(new THREE.BoxGeometry(.7,.5,.55),marbleBlue);p.position.set(x,FLOOR+.25,z);const t=add(new THREE.BoxGeometry(.78,.06,.62),gold);t.position.set(x,FLOOR+.53,z)}
 addDecor(root,'village',[on('livre-ouvert',-5.6,3.1,.18,.4,FLOOR+.56),on('livres',5.5,3.5,.3,2.2,FLOOR+.56),on('parchemin',5.35,3.2,.14,.8,FLOOR+.86)],{material:m=>m.color.setRGB(1,.97,.9)}).catch(()=>{});
 // cristaux bleus : deux grappes basses devant, une plus haute au pied des bibliothèques
 addDecor(root,'cristaux-bleus',[on('cb-02',-6.4,BZ+.95,.8,.4,FLOOR-.01),on('cb-05',6.35,BZ+1.0,.7,2.1,FLOOR-.01),on('cb-09',-5.5,-.7,1.1,1.2,FLOOR-.01),on('cb-12',4.6,-(BZ+.8),1.0,3,FLOOR-.01)],{material:m=>m.color.setRGB(1,1,1)}).catch(()=>{});
}

// ---------- 14. Rayons de lumière, poussières d'or et étoiles ----------
const shaftTex=canvasTex(64,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.6,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);const hg=g.createLinearGradient(0,0,w,0);hg.addColorStop(0,'rgba(0,0,0,1)');hg.addColorStop(.5,'rgba(0,0,0,0)');hg.addColorStop(1,'rgba(0,0,0,1)');g.globalCompositeOperation='destination-out';g.fillStyle=hg;g.fillRect(0,0,w,h)});
const shafts=[];
function shaft(from,to,w,color,op){const dir=new THREE.Vector3().subVectors(to,from),L=dir.length();dir.normalize();const g=new THREE.Group();g.position.copy(from).add(to).multiplyScalar(.5);g.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),dir.clone().negate());
 for(let k=0;k<2;k++){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,L),new THREE.MeshBasicMaterial({map:shaftTex,color,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.rotation.y=k*Math.PI/2;m.userData.noBake=true;g.add(m)}
 g.userData.noBake=true;root.add(g);shafts.push({g,op,p:rnd()*6})}
if(!software){shaft(new THREE.Vector3(7.1,3.8,-2.05),new THREE.Vector3(3.6,.08,-1.0),1.5,0xdfe9ff,.17);shaft(new THREE.Vector3(7.1,3.4,-2.4),new THREE.Vector3(4.6,.08,-3.8),1.0,0xfff0c8,.12);shaft(new THREE.Vector3(7.1,3.9,-1.6),new THREE.Vector3(5.2,.08,1.4),.9,0xdfe9ff,.1)}
const NM=software?14:60,mg=new THREE.BufferGeometry(),mp=new Float32Array(NM*3),md=[];for(let i=0;i<NM;i++){md.push({x:(rnd()*2-1)*(FX-.6),z:(rnd()*2-1)*(FZ-.6),y:rnd()*3.4,v:.05+rnd()*.12,p:rnd()*6})}
mg.setAttribute('position',new THREE.BufferAttribute(mp,3));
const motes=new THREE.Points(mg,new THREE.PointsMaterial({map:dotTex,color:0xffeab0,size:.1,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending}));motes.userData.noBake=true;motes.frustumCulled=false;root.add(motes);
updates.push((t,l,moving)=>{const T=moving?t:0;
 for(let i=0;i<NM;i++){const d=md[i],y=(d.y+T*d.v)%3.6;mp[i*3]=d.x+Math.sin(T*.35+d.p)*.25;mp[i*3+1]=.1+y;mp[i*3+2]=d.z+Math.cos(T*.3+d.p)*.25}mg.attributes.position.needsUpdate=true;
 motes.material.opacity=.55+Math.sin(T*1.7)*.2;
 for(const S of shafts)S.g.children.forEach(m=>m.material.opacity=S.op*(.8+Math.sin(T*.5+S.p)*.2))});

return{root,update(t,light,moving){for(const u of updates)u(t,light,moving)}};
}
