/* v557 — Terrain « Les égouts de Forfalla » (repris en v558 : des égouts très bien entretenus).
   Les galeries du chapitre X, mais impeccables : une salle voûtée de briques propres et de pierre claire, deux canaux d'eau
   limpide où l'on voit le fond carrelé, tuyaux peints et cuivres astiqués, lanternes accrochées aux murs, bande de sécurité jaune
   sur les berges, grande herse de fer devant le tunnel du fond. Les rats sont rarissimes : un seul passe en courant, une fois
   toutes les quelques minutes.
   Eau et Glace y sont favorisées (moteur du jeu). Tout est dessiné ici en volume (aucun modèle 3D à charger) : les égouts
   restent donc beaux en rendu logiciel. Seuls les caisses et les sacs viennent des décors Meshy déjà présents (decor-kit-v541.js).
   Même organisation que les autres terrains : rien de haut devant (côté joueurs), les grandes pièces au fond et sur les côtés.
   Coordonnées réelles des cases (root.scale.z = 1/ZS appliqué par clearing-v105.js). */
import * as THREE from 'three';
import { closeTerrain } from './terrain-box-v545.js?v=20270102-v581';
import { addDecor } from './decor-kit-v541.js?v=20270102-v581';
export function createEgouts(world,software=false,rows=10,helpers={}){
const root=new THREE.Group();world.add(root);root.visible=false;
let seed=5571;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const HZ=rows/2,BX=4.3,BZ=HZ+.3,TOP=.2,FX=7.4,FZ=BZ+3,DEEP=-1.25,FLOOR=.02;
const WX=6.25,WH=2.7,WHR=.95,ZB=-(BZ+1.9),CX0=4.75,CX1=5.5,CC=(CX0+CX1)/2,CW=CX1-CX0,ZF=FZ-.3;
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
const brickTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#e6dfcf';g.fillRect(0,0,w,h);const n=8,bh=h/n;for(let r=0;r<n;r++){let x=-(r%2)*22;while(x<w){const bw=40+rnd()*12,l=rnd();g.fillStyle=`rgb(${190+l*26|0},${150+l*22|0},${118+l*18|0})`;g.fillRect(x+1.5,r*bh+1.5,bw-3,bh-3);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x+1.5,r*bh+1.5,bw-3,2);g.fillStyle='rgba(60,40,24,.16)';g.fillRect(x+1.5,r*bh+bh-5,bw-3,3.5);for(let k=0;k<5;k++){g.fillStyle=`rgba(${rnd()<.5?'255,255,255':'70,50,34'},${.03+rnd()*.07})`;g.fillRect(x+3+rnd()*(bw-8),r*bh+3+rnd()*(bh-7),1+rnd()*4,1+rnd()*2)}x+=bw}}},THREE.RepeatWrapping);
const flagTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7d8a92';g.fillRect(0,0,w,h);const s=128;for(let r=0;r<4;r++){let x=-(r%2)*s*.5;for(;x<w;x+=s){const l=156+rnd()*20;g.fillStyle=`rgb(${l},${l+8},${l+14})`;g.fillRect(x+2,r*s+2,s-4,s-4);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x+2,r*s+2,s-4,4);g.fillStyle='rgba(30,44,54,.18)';g.fillRect(x+2,r*s+s-6,s-4,4);for(let k=0;k<10;k++){g.fillStyle=`rgba(${rnd()<.5?'255,255,255':'40,56,66'},${.03+rnd()*.05})`;g.fillRect(x+4+rnd()*(s-12),r*s+4+rnd()*(s-12),1+rnd()*5,1+rnd()*3)}}}},THREE.RepeatWrapping);
/* eau limpide : presque transparente, de fins reflets qui glissent */
const waterTex=canvasTex(64,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='rgba(132,214,232,.3)';g.fillRect(0,0,w,h);for(let i=0;i<30;i++){const x=rnd()*w,y=rnd()*h,l=8+rnd()*28;g.strokeStyle=`rgba(${rnd()<.7?'240,252,255':'90,170,200'},${.1+rnd()*.2})`;g.lineWidth=.8+rnd()*1.4;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+4,y+l*.3,x-4,y+l*.7,x,y+l);g.stroke()}},THREE.RepeatWrapping);
const fallTex=canvasTex(32,128,(g,w,h)=>{g.fillStyle='rgba(150,225,240,.34)';g.fillRect(0,0,w,h);for(let i=0;i<22;i++){const x=rnd()*w;g.strokeStyle=`rgba(${rnd()<.7?'245,253,255':'110,190,215'},${.3+rnd()*.4})`;g.lineWidth=1+rnd()*2;g.beginPath();g.moveTo(x,0);g.lineTo(x+rnd()*2-1,h);g.stroke()}},THREE.RepeatWrapping);
const bedTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#6d8f9b';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<4;x++){const l=170+rnd()*22;g.fillStyle=`rgb(${l-30},${l},${l+8})`;g.fillRect(x*32+1.5,y*32+1.5,29,29);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x*32+1.5,y*32+1.5,29,3)}},THREE.RepeatWrapping);
const causticTex=canvasTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.lineWidth=1.3;for(let i=0;i<34;i++){const cx=rnd()*w,cy=rnd()*h,r=7+rnd()*9,a=.28+rnd()*.3;for(const ox of[-w,0,w])for(const oy of[-h,0,h]){g.strokeStyle=`rgba(255,255,255,${a})`;g.beginPath();for(let k=0;k<=6;k++){const an=k/6*Math.PI*2,rr=r*(.8+.4*Math.sin(k*2.3+i));g[k?'lineTo':'moveTo'](cx+ox+Math.cos(an)*rr,cy+oy+Math.sin(an)*rr)}g.stroke()}}},THREE.RepeatWrapping);
const brickM=[0xffffff,0xf4efe6,0xfaf0e6].map(c=>mat(c,{map:brickTex,roughness:.88}));
const stoneM=mat(0xc3cbd0,{roughness:.8}),curbM=mat(0x9aa5ab,{roughness:.75}),ironM=mat(0x2a3238,{roughness:.45,metalness:.6}),pipeM=mat(0x2f78b4,{roughness:.35,metalness:.3}),brassM=mat(0xd2ab4e,{roughness:.25,metalness:.75}),redM=mat(0xc63a30,{roughness:.4,metalness:.2}),woodM=mat(0x7b5a3a,{roughness:.7});
const waterM=new THREE.MeshStandardMaterial({map:waterTex,color:0xffffff,transparent:true,roughness:.04,metalness:.05,depthWrite:false});
const fallM=new THREE.MeshStandardMaterial({map:fallTex,color:0xffffff,transparent:true,roughness:.2,side:THREE.DoubleSide,depthWrite:false});
const lanM=mat(0xffe2a0,{emissive:0xffb050,emissiveIntensity:1.5,roughness:.3});

// ---------- 1. Le sol : grandes dalles claires, propres et sèches ----------
const floorTex=flagTex.clone();floorTex.needsUpdate=true;floorTex.repeat.set(FX*2/4,FZ*2/4);
{const geo=new THREE.PlaneGeometry(FX*2,FZ*2);geo.rotateX(-Math.PI/2);const f=add(geo,mat(0xffffff,{map:floorTex,roughness:.6}),root,false);f.position.y=FLOOR}

// ---------- 2. Le damier : dalles de pierre claire ----------
const slabTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=`rgba(${rnd()<.5?'30,50,44':'255,255,255'},${.04+rnd()*.1})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*5,1+rnd()*3)}
 g.fillStyle='rgba(255,255,255,.4)';g.fillRect(0,0,w,5);g.fillRect(0,0,5,h);g.fillStyle='rgba(10,20,18,.45)';g.fillRect(0,h-6,w,6);g.fillRect(w-6,0,6,h);g.strokeStyle='rgba(8,16,14,.55)';g.lineWidth=2;g.strokeRect(1,1,w-2,h-2);
 for(let i=0;i<5;i++){const x=rnd()<.5?rnd()*30:w-rnd()*30,y=rnd()<.5?rnd()*30:h-rnd()*30,gr=g.createRadialGradient(x,y,0,x,y,26);gr.addColorStop(0,'rgba(255,255,255,.3)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x-26,y-26,52,52)}});
const dais=add(new THREE.BoxGeometry(BX*2+.6,.1,BZ*2+.6),mat(0x8a959b,{roughness:.8}));dais.position.y=.07;
const plinth=add(new THREE.BoxGeometry(BX*2,.4,BZ*2),mat(0xa1acb2,{roughness:.8}));plinth.position.y=TOP-.26;
const slabs=new THREE.InstancedMesh(new THREE.BoxGeometry(.95,.1,.95).translate(0,-.05,0),mat(0xffffff,{map:slabTex,roughness:.8}),8*rows);let si=0;
for(let y=0;y<rows;y++)for(let x=0;x<8;x++){dummy.position.set(cellX(x),TOP,cellZ(y));dummy.rotation.set(0,0,0);dummy.updateMatrix();slabs.setMatrixAt(si,dummy.matrix);const c=new THREE.Color((x+y)%2?0xe9eef1:0x8f9ba6);c.offsetHSL((rnd()-.5)*.02,0,(rnd()-.5)*.05);slabs.setColorAt(si++,c)}
slabs.castShadow=false;slabs.receiveShadow=true;root.add(slabs);
for(const s of[-1,1]){const a=add(new THREE.BoxGeometry(BX*2+.34,.07,.13),curbM);a.position.set(0,TOP-.01,s*(BZ+.07));const b=add(new THREE.BoxGeometry(.13,.07,BZ*2+.34),curbM);b.position.set(s*(BX+.07),TOP-.01,0)}

// ---------- 3. Le terrain fermé : pierre, brique, béton ----------
closeTerrain(root,{FX,FZ,deep:DEEP,groundH:()=>FLOOR,bands:[[0,.07,'#c9d2d6'],[.07,.14,'#8d989e'],[.14,.45,'#7a7468'],[.45,.52,'#55524b'],[.52,1,'#2c3033']],top:'rgba(200,212,216,',roots:'rgba(90,96,96,.3)',specks:['#9aa4a8','#6f7a7e','#b7c0c3'],baseColor:0x1a1e21,seed:5572});

// ---------- 4. Les canaux : eau limpide, fond carrelé visible, reflets de lumière ----------
const CZ0=ZB+.05,CZ1=ZF-.2,CL=CZ1-CZ0;
waterTex.repeat.set(1,CL/2.2);fallTex.repeat.set(1,1);bedTex.repeat.set(CW/.9,CL/.9);causticTex.repeat.set(CW/1.4,CL/1.4);
const causticM=new THREE.MeshBasicMaterial({map:causticTex,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending,color:0xbfeaff});
for(const s of[-1,1]){
 const bed=add(new THREE.BoxGeometry(CW+.3,.05,CL),mat(0xffffff,{map:bedTex,roughness:.5}),root,false);bed.position.set(s*CC,FLOOR+.005,(CZ0+CZ1)/2);
 const cg=new THREE.PlaneGeometry(CW,CL);cg.rotateX(-Math.PI/2);const ca=new THREE.Mesh(cg,causticM);ca.position.set(s*CC,FLOOR+.036,(CZ0+CZ1)/2);ca.userData.noBake=true;root.add(ca);
 const geo=new THREE.PlaneGeometry(CW,CL);geo.rotateX(-Math.PI/2);const w=add(geo,waterM,root,false);w.position.set(s*CC,FLOOR+.085,(CZ0+CZ1)/2);w.renderOrder=2;
 for(const ex of[CX0-.07,CX1+.07]){const cb=add(new THREE.BoxGeometry(.14,.16,CL),curbM);cb.position.set(s*ex,FLOOR+.07,(CZ0+CZ1)/2)}}
updates.push((t,l,moving)=>{const T=moving?t:0;waterTex.offset.y=T*.1;fallTex.offset.y=-T*.9;causticTex.offset.set(T*.02,T*.035)});

// ---------- 5. Murs de briques propres, pilastres, niches et corniche ----------
const WZ0=ZB-.3,WZ1=BZ+1.2;
/* le mur du côté droit (celui de la caméra) reste bas : le canal et la berge restent visibles ; le mur de gauche porte tuyaux, niches et lanternes */
for(const s of[-1,1]){
 const hh=s<0?WH:WHR,L=WZ1-WZ0,wall=add(boxUV(new THREE.BoxGeometry(.8,hh,L),.8,hh,L,1.1,1.1),brickM[s<0?0:1]);wall.position.set(s*(WX+.4),FLOOR+hh/2,(WZ0+WZ1)/2);
 const cap=add(new THREE.BoxGeometry(1.0,.13,L+.1),stoneM);cap.position.set(s*(WX+.35),FLOOR+hh+.06,(WZ0+WZ1)/2);
 const plint=add(new THREE.BoxGeometry(.2,.3,L),stoneM,root,false);plint.position.set(s*(WX-.1),FLOOR+.15,(WZ0+WZ1)/2);
 const band=add(new THREE.BoxGeometry(.03,.07,L),curbM,root,false);band.position.set(s*(WX-.01),FLOOR+hh*.62,(WZ0+WZ1)/2);
 const n=Math.max(3,Math.round(L/2.5)),step=L/n;
 for(let i=0;i<n;i++){const z=WZ0+step*(i+.5),px=add(boxUV(new THREE.BoxGeometry(.3,hh-.1,.34),.3,hh,.34,1,1),brickM[2]);px.position.set(s*(WX-.12),FLOOR+(hh-.1)/2,WZ0+step*i);
  const pc=add(new THREE.BoxGeometry(.4,.1,.44),stoneM);pc.position.set(s*(WX-.14),FLOOR+hh-.05,WZ0+step*i);
  if(s>0)continue;
  // niche voûtée entre deux pilastres
  const sh=new THREE.Shape(),hw=Math.min(.7,step*.3);sh.moveTo(-hw,0);sh.lineTo(hw,0);sh.lineTo(hw,1.05);sh.absarc(0,1.05,hw,0,Math.PI,false);sh.lineTo(-hw,0);
  const ni=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:0x34454f}));ni.rotation.y=-s*Math.PI/2;ni.position.set(s*(WX-.012),FLOOR+.3,z);ni.userData.noBake=true;root.add(ni);
  const arc=add(new THREE.TorusGeometry(hw+.05,.06,6,16,Math.PI),stoneM,root,false);arc.rotation.y=-s*Math.PI/2;arc.position.set(s*(WX-.02),FLOOR+1.35,z);
  const sill=add(new THREE.BoxGeometry(.14,.07,hw*2+.2),stoneM,root,false);sill.position.set(s*(WX-.07),FLOOR+.3,z);
  const pq=add(new THREE.BoxGeometry(.02,.09,.22),brassM,root,false);pq.position.set(s*(WX-.03),FLOOR+.95,z);const nl=glow(0xcfe8ff,1.1,.16);nl.position.set(s*(WX-.2),FLOOR+.9,z);root.add(nl)}
}
// tuyaux peints et cuivres astiqués le long du mur de gauche, brides et pattes de fixation
for(const s of[-1]){const L=WZ1-WZ0-.4,p=add(new THREE.CylinderGeometry(.15,.15,L,12),pipeM);p.rotation.x=Math.PI/2;p.position.set(s*(WX-.26),FLOOR+2.05,(WZ0+WZ1)/2);
 const p2=add(new THREE.CylinderGeometry(.07,.07,L,8),brassM,root,false);p2.rotation.x=Math.PI/2;p2.position.set(s*(WX-.2),FLOOR+1.72,(WZ0+WZ1)/2);
 for(let z=WZ0+.7;z<WZ1-.4;z+=1.7){const fl=add(new THREE.CylinderGeometry(.2,.2,.1,12),ironM,root,false);fl.rotation.x=Math.PI/2;fl.position.set(s*(WX-.26),FLOOR+2.05,z);const br=add(new THREE.BoxGeometry(.2,.06,.1),ironM,root,false);br.position.set(s*(WX-.12),FLOOR+2.05,z)}}
// robinets qui laissent couler un filet dans les canaux, avec gouttes et ronds dans l'eau
const drips=[];
for(const [s,z] of[[-1,-3.9],[1,-1.1],[-1,2.9],[1,4.1]]){const y=s<0?1.15:.66,sp=add(new THREE.CylinderGeometry(.075,.075,WX-CC,8),brassM,root,false);sp.rotation.z=Math.PI/2;sp.position.set(s*((WX+CC)/2),FLOOR+y,z);
 if(s<0){const vr=add(new THREE.CylinderGeometry(.06,.06,.9,8),brassM,root,false);vr.position.set(s*(WX-.26),FLOOR+1.6,z);
  const wheel=add(new THREE.TorusGeometry(.13,.025,6,12),redM,root,false);wheel.position.set(s*(WX-.3),FLOOR+1.25,z);wheel.rotation.y=Math.PI/2}
 const d=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:0xe4faff,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending}));d.scale.set(.07,.14,1);d.userData.noBake=true;root.add(d);
 const rg=new THREE.Mesh(new THREE.RingGeometry(.05,.075,16),new THREE.MeshBasicMaterial({color:0xf0fcff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));rg.rotation.x=-Math.PI/2;rg.position.set(s*CC,FLOOR+.07,z);rg.userData.noBake=true;root.add(rg);
 drips.push({d,rg,x:s*CC,z,y,p:rnd()*2})}
updates.push((t,l,moving)=>{const T=moving?t:0;for(const D of drips){const f=((T*.9+D.p)%2+2)%2;if(f<1){const k=f*f;D.d.visible=true;D.d.position.set(D.x,FLOOR+D.y-.03-k*(D.y-.1),D.z);D.rg.material.opacity=0}else{D.d.visible=false;const r=f-1;D.rg.scale.setScalar(1+r*4);D.rg.material.opacity=(1-r)*.55;D.rg.position.set(D.x,FLOOR+.075,D.z)}}});

// ---------- 6. Le fond : grand tunnel à grille, bouches des canaux ----------
{const g=new THREE.Group();g.position.set(0,FLOOR,ZB);root.add(g);
 const R=1.5,SP=1.15,sh=new THREE.Shape();sh.moveTo(-FX,0);sh.lineTo(FX,0);sh.lineTo(FX,3.5);sh.lineTo(-FX,3.5);sh.closePath();
 const hole=new THREE.Path();hole.moveTo(-R,0);hole.lineTo(R,0);hole.lineTo(R,SP);hole.absarc(0,SP,R,0,Math.PI,false);hole.lineTo(-R,0);sh.holes.push(hole);
 const wall=add(new THREE.ExtrudeGeometry(sh,{depth:1.0,bevelEnabled:false}).translate(0,0,-1),brickM[0],g);
 const cap=add(new THREE.BoxGeometry(FX*2,.14,1.1),stoneM,g);cap.position.set(0,3.57,-.5);
 // anneau de pierre autour de l'ouverture + nervures dans le tunnel
 const ring=add(new THREE.TorusGeometry(R+.1,.12,8,24,Math.PI),stoneM,g);ring.position.set(0,SP,.02);
 for(const sx of[-1,1]){const jb=add(new THREE.BoxGeometry(.24,SP,.2),stoneM,g);jb.position.set(sx*(R+.1),SP/2,0)}
 for(const [k,z] of[[.88,-.3],[.74,-.58],[.6,-.84]]){const rb=add(new THREE.TorusGeometry(R*k,.05,6,20,Math.PI),mat(0x9aa5ab,{roughness:.8}),g,false);rb.position.set(0,SP,z)}
 const mist=new THREE.Mesh(new THREE.PlaneGeometry(R*2+.2,SP+R+.2),new THREE.MeshBasicMaterial({map:canvasTex(64,64,(c,w,h)=>{const r=c.createRadialGradient(w/2,h*.45,0,w/2,h*.45,w*.6);r.addColorStop(0,'#d6f0ff');r.addColorStop(.35,'#6b98b4');r.addColorStop(1,'#17232c');c.fillStyle=r;c.fillRect(0,0,w,h)})}));mist.position.set(0,(SP+R)/2,-.92);mist.userData.noBake=true;g.add(mist);
 const gl=glow(0xcfeaff,3.4,.28);gl.position.set(0,SP+.2,-.4);g.add(gl);
 // herse de fer
 for(let k=-4;k<=4;k++){const x=k*.33,h=SP+Math.sqrt(Math.max(0,R*R-x*x))-.04;const b=add(new THREE.CylinderGeometry(.025,.025,h,6),ironM,g,false);b.position.set(x,h/2,.1)}
 for(const y of[.35,.85,1.45]){const hh=y<SP?R:Math.sqrt(Math.max(0,R*R-(y-SP)**2));const b=add(new THREE.BoxGeometry(hh*2,.04,.04),ironM,g,false);b.position.set(0,y,.1)}
 // bouches de tuyaux au-dessus des canaux, d'où l'eau tombe
 for(const s of[-1,1]){const pm=add(new THREE.CylinderGeometry(.3,.3,.7,14),pipeM,g);pm.rotation.x=Math.PI/2;pm.position.set(s*CC,1.55,.3);const ph=add(new THREE.TorusGeometry(.3,.05,6,14),brassM,g,false);ph.position.set(s*CC,1.55,.66);
  const fall=new THREE.Mesh(new THREE.PlaneGeometry(.42,1.45),fallM);fall.position.set(s*CC,.82,.6);fall.userData.noBake=true;g.add(fall);
  const foam=glow(0xeaf9ff,.9,.4);foam.position.set(s*CC,.16,.62);g.add(foam)}
 g.userData.tunnel=true}

// ---------- 7. Lanternes et lueurs ----------
const pools=[],lights=[];
function lantern(s,z,y=1.35){const post=s>0,g=new THREE.Group();g.position.set(post?WX-.38:s*(WX-.1),FLOOR+(post?1.45:y),z);root.add(g);
 if(post){const pl=add(new THREE.CylinderGeometry(.03,.045,1.5,6),ironM,g,false);pl.position.set(-s*.32,-.75,0);const pb=add(new THREE.CylinderGeometry(.1,.12,.2,8),ironM,g,false);pb.position.set(-s*.32,-1.35,0);const ar=add(new THREE.BoxGeometry(.04,.04,.04),ironM,g,false);ar.position.set(-s*.32,.2,0)}
 else{const arm=add(new THREE.BoxGeometry(.3,.04,.04),ironM,g,false);arm.position.set(-s*.15,.18,0);const arm2=add(new THREE.BoxGeometry(.04,.3,.04),ironM,g,false);arm2.position.set(-s*.3,.04,0)}
 const lan=add(new THREE.BoxGeometry(.2,.26,.2),lanM,g,false);lan.position.set(-s*.32,-.1,0);const lc=add(new THREE.ConeGeometry(.17,.14,4),ironM,g,false);lc.position.set(-s*.32,.08,0);lc.rotation.y=Math.PI/4;
 const gl=glow(0xffc070,1.5,.65);gl.position.set(-s*.32,-.1,0);g.add(gl);lights.push(gl);
 const pool=new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.4),new THREE.MeshBasicMaterial({map:dotTex,color:0xffc47a,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending}));pool.rotation.x=-Math.PI/2;pool.position.set(s*(WX-.9),FLOOR+.1,z);pool.userData.noBake=true;root.add(pool);pools.push({pool,p:rnd()*6})}
for(const z of[-3.9,-.3,3.3])lantern(-1,z);
for(const z of[-2.5,1.3,3.7])lantern(1,z);
updates.push((t,l,moving)=>{const T=moving?t:0;lanM.emissiveIntensity=1.35+.18*Math.sin(T*7.1)+.1*Math.sin(T*11.3);for(const P of pools)P.pool.material.opacity=.27+.05*Math.sin(T*3.1+P.p);});

// ---------- 8. Passerelles, matériel bien rangé, bandes de sécurité, grilles et front de scène ----------
for(const [s,z] of[[-1,-1.9],[1,2.5]]){const g=new THREE.Group();g.position.set(s*CC,FLOOR,z);root.add(g);
 const dk=add(new THREE.BoxGeometry(CW+.7,.12,.95),stoneM,g);dk.position.y=.2;
 for(const zz of[-.45,.45]){const pr=add(new THREE.BoxGeometry(CW+.7,.16,.08),curbM,g);pr.position.set(0,.34,zz);for(const xx of[-1,1]){const pp=add(new THREE.BoxGeometry(.12,.26,.12),curbM,g);pp.position.set(xx*(CW/2+.3),.3,zz)}}
 const arch=add(new THREE.TorusGeometry(CW/2+.12,.07,6,14,Math.PI),stoneM,g,false);arch.rotation.z=Math.PI;arch.position.y=.14}
const paintM=[0x2f78b4,0xc63a30,0x3a8a56].map(c=>mat(c,{roughness:.4,metalness:.2})),hoseM=mat(0xe0b020,{roughness:.55});
function drum(x,z,k=0,s=1){const g=new THREE.Group();g.position.set(x,FLOOR,z);root.add(g);const b=add(new THREE.CylinderGeometry(.2*s,.2*s,.46*s,14),paintM[k%3],g);b.position.y=.23*s;for(const y of[.12,.34]){const r=add(new THREE.CylinderGeometry(.205*s,.205*s,.025*s,14),stoneM,g,false);r.position.y=y*s}const t=add(new THREE.CylinderGeometry(.17*s,.17*s,.02*s,14),stoneM,g,false);t.position.y=.46*s}
function hose(x,z,ry=0){const g=new THREE.Group();g.position.set(x,FLOOR,z);g.rotation.y=ry;root.add(g);for(let k=0;k<3;k++){const t=add(new THREE.TorusGeometry(.2-k*.01,.04,8,18),hoseM,g,false);t.rotation.x=Math.PI/2;t.position.y=.05+k*.075}const br=add(new THREE.CylinderGeometry(.02,.02,.1,6),brassM,g,false);br.position.set(.22,.1,0)}
drum(-5.95,-3.1,0);drum(-5.95,-2.55,0,.9);drum(5.95,-5.2,1,1.1);drum(5.95,4.5,2);drum(-5.95,5.3,1,.85);hose(-5.9,-.2);hose(5.9,.2,1.1);
/* bande de sécurité jaune le long des berges */
for(const s of[-1,1]){const st=add(new THREE.PlaneGeometry(.06,CL),mat(0xf0c020,{roughness:.6}),root,false);st.geometry.rotateX(-Math.PI/2);st.position.set(s*5.76,FLOOR+.012,(CZ0+CZ1)/2)}
function grate(x,z){const g=new THREE.Group();g.position.set(x,FLOOR,z);root.add(g);const d=add(new THREE.CylinderGeometry(.5,.5,.04,16),ironM,g,false);d.position.y=.02;for(let k=-2;k<=2;k++){const b=add(new THREE.BoxGeometry(.9,.03,.05),mat(0x3d454c,{roughness:.5,metalness:.5}),g,false);b.position.set(0,.05,k*.17);b.scale.x=Math.sqrt(Math.max(.1,1-(k*.17/.5)**2))}}
grate(-3.1,BZ+1.35);grate(3.5,BZ+1.4);
// muret bas devant (jamais plus haut que le damier vu de face)
{const wl=add(boxUV(new THREE.BoxGeometry(FX*2-.5,.4,.3),FX*2-.5,.4,.3,1,.5),brickM[0],root);wl.position.set(0,FLOOR+.2,ZF);const wc=add(new THREE.BoxGeometry(FX*2-.4,.07,.4),stoneM,root);wc.position.set(0,FLOOR+.43,ZF);
 const wr=add(boxUV(new THREE.BoxGeometry(.3,.4,ZF-WZ1+.3),.3,.4,ZF-WZ1,1,.5),brickM[1],root);wr.position.set(FX-.3,FLOOR+.2,(ZF+WZ1)/2);const wrc=add(new THREE.BoxGeometry(.4,.07,ZF-WZ1+.3),stoneM,root);wrc.position.set(FX-.3,FLOOR+.43,(ZF+WZ1)/2);
 const wl2=wr.clone();wl2.position.x=-(FX-.3);root.add(wl2);const wlc=wrc.clone();wlc.position.x=-(FX-.3);root.add(wlc)}
if(!software){
 const on=(n,x,z,h,ry,y=FLOOR)=>[n,x,y,z,h,ry];
 addDecor(root,'marche',[on('caisses-pile',-5.98,-4.3,.7,.5),on('caisses-pile',5.98,2.3,.65,-.4),on('panier-grain',5.98,-2.7,.4,0)],{}).catch(()=>{});
 addDecor(root,'sacs',[on('sac-a',-5.98,3.6,.4,.3),on('sac-b',-5.9,3.9,.35,1.2),on('sac-c',5.98,-3.7,.38,2)],{}).catch(()=>{});
}

// ---------- 9. Un rat de Forfalla (très rare), poussière en suspension ----------
const ratBody=new THREE.SphereGeometry(1,10,8),ratM=mat(0x6d6a66,{roughness:.9}),pinkM=mat(0xd9a4a0,{roughness:.8}),eyeM=new THREE.MeshBasicMaterial({color:0xff4a4a});
const ratG=new THREE.Group();ratG.userData.noBake=true;ratG.visible=false;root.add(ratG);
{const s=1,b=new THREE.Mesh(ratBody,ratM);b.scale.set(.07*s,.06*s,.13*s);b.position.y=.08*s;ratG.add(b);
 const h=new THREE.Mesh(ratBody,ratM);h.scale.set(.05*s,.045*s,.07*s);h.position.set(0,.09*s,.14*s);ratG.add(h);
 const nz=new THREE.Mesh(ratBody,pinkM);nz.scale.setScalar(.014*s);nz.position.set(0,.085*s,.205*s);ratG.add(nz);
 for(const sx of[-1,1]){const e=new THREE.Mesh(ratBody,pinkM);e.scale.set(.025*s,.03*s,.01*s);e.position.set(sx*.035*s,.14*s,.11*s);ratG.add(e);const ey=new THREE.Mesh(ratBody,eyeM);ey.scale.setScalar(.008*s);ey.position.set(sx*.025*s,.105*s,.17*s);ratG.add(ey)}
 const tl=new THREE.Mesh(new THREE.CylinderGeometry(.004*s,.012*s,.22*s,5),pinkM);tl.rotation.x=Math.PI/2.4;tl.position.set(0,.06*s,-.2*s);ratG.add(tl)}
/* il traverse la berge de gauche en une dizaine de secondes, une seule fois toutes les quatre minutes (jamais à l'arrêt) */
const RAT_EVERY=240,RAT_FIRST=95,RAT_RUN=9;
updates.push((t,l,moving)=>{const c=moving?((t-RAT_FIRST)%RAT_EVERY+RAT_EVERY)%RAT_EVERY:RAT_EVERY;ratG.visible=c<RAT_RUN&&t>=RAT_FIRST;if(!ratG.visible)return;const u=c/RAT_RUN;ratG.position.set(-5.72+Math.sin(u*40)*.03,FLOOR+Math.abs(Math.sin(t*12))*.012,-5+u*10.5);ratG.rotation.y=0});
const NS=software?24:70,sg=new THREE.BufferGeometry(),sp=new Float32Array(NS*3),sd=[];for(let i=0;i<NS;i++)sd.push({x:(rnd()*2-1)*(FX-.8),z:(rnd()*2-1)*(FZ-1.4),y:rnd()*3,v:.03+rnd()*.06,p:rnd()*6});
sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
const motes=new THREE.Points(sg,new THREE.PointsMaterial({map:dotTex,color:0xfff2d8,size:.07,transparent:true,opacity:.4,depthWrite:false,blending:THREE.AdditiveBlending}));motes.userData.noBake=true;motes.frustumCulled=false;root.add(motes);
updates.push((t,l,moving)=>{const T=moving?t:0;
 for(let i=0;i<NS;i++){const d=sd[i],y=(((d.y+T*d.v)%3)+3)%3;sp[i*3]=d.x+Math.sin(T*.3+d.p)*.25;sp[i*3+1]=.2+y;sp[i*3+2]=d.z+Math.cos(T*.27+d.p)*.2}sg.attributes.position.needsUpdate=true});

return{root,update(t,light,moving){for(const u of updates)u(t,light,moving)}};
}
