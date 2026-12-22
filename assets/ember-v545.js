/* v545 — Terrain feu « Les Terres embrasées », refait avec les modèles volcaniques.
   Un plateau de roche volcanique fermé (tranche de basalte sur socle), au sol de basalte fendu de lave (texture du sol volcanique modélisé),
   des mares de lave rougeoyante et des cercles de roche en fusion posés dans le sol, un grand volcan fumant dans le coin arrière gauche
   et un volcan noir dans le coin arrière droit, une chute de lave sur le côté droit, des blocs et des éboulis de roche volcanique,
   quelques arbres morts calcinés sur les côtés. Côté adversaire (derrière le damier) : rien de haut. Plus de squelettes.
   Le damier : dalles nettes de basalte, joints de lave = quadrillage. Évents (cases bloquées) : cheminées de magma.
   Braseros aux coins de l'arène ; braises qui montent, cendres qui tombent.
   Coordonnées réelles des cases (root.scale.z = 1/ZS appliqué par clearing-v105.js). Règles : moteur du jeu. */
import * as THREE from 'three';
import { addDecor, decorOr, loadPack } from './decor-kit-v541.js?v=20270102-v589';
import { closeTerrain } from './terrain-box-v545.js?v=20270102-v589';
export function createEmberlands(world,vents=[],software=false,rows=10){
const root=new THREE.Group();world.add(root);root.visible=false;
let seed=9173;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const HZ=rows/2,BX=4.32,BZ=HZ+.32,TOP=.2,FX=7.4,FZ=BZ+3,DEEP=-1.25;// plateau, haut des dalles, bord du terrain
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const noise=(x,z)=>Math.sin(x*2.71+Math.sin(z*1.9))*Math.cos(z*2.31-x*.61)*.5+Math.sin(x*7.1+z*5.3)*.15;
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.9,...extra});
const add=(geo,material,parent=root,shadow=!software)=>{const m=new THREE.Mesh(geo,material);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m};
const canvasTex=(w,h,draw,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
const lava=t=>{const s=[[.05,0,0],[.35,.02,.004],[.85,.12,.01],[1,.36,.03],[1,.66,.16],[1,.93,.6]],v=clamp(t,0,.999)*(s.length-1),i=Math.floor(v),a=s[i],b=s[i+1],k=v-i;return[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]};
const updates=[],isVent=(x,y)=>vents.some(([a,b])=>a===x&&b===y),cellX=x=>x-3.5,cellZ=y=>y-(rows-1)/2;


const outside=(x,z)=>Math.max(Math.abs(x)-BX,Math.abs(z)-BZ);
const fbm=(x,z)=>noise(x*.35,z*.35)*.6+noise(x*.9+5,z*.9-3)*.3+noise(x*2.1-2,z*2.1+7)*.12;

// ---------- 1. Sol de basalte : petites buttes, creux où dorment les mares de lave ----------
const POOLS=[{x:-6.1,z:-1.2,r:.85},{x:6.2,z:.9,r:.8},{x:-5.9,z:3.6,r:.7},{x:1.8,z:-BZ-1.6,r:.65},{x:-2.2,z:BZ+1.6,r:.6}];
const poolK=(x,z)=>{let k=0;for(const P of POOLS){const d=Math.hypot(x-P.x,z-P.z)/P.r;if(d<1.5)k=Math.max(k,1-smooth(.7,1.5,d))}return k};
function groundH(x,z){const d=outside(x,z);if(d<.15)return .02;const r=smooth(.15,1.4,d),e=smooth(.1,.8,Math.min(FX-Math.abs(x),FZ-Math.abs(z)));return .02+r*(.1+fbm(x,z)*.26)*e-poolK(x,z)*.2}
const ashTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#cfc6c0';g.fillRect(0,0,w,h);for(let i=0;i<7000;i++){const v=rnd();g.fillStyle=v>.6?`rgba(255,250,245,${.1+rnd()*.15})`:`rgba(30,22,22,${.1+rnd()*.2})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2.2,1+rnd()*2.2)}g.strokeStyle='rgba(20,12,12,.5)';for(let i=0;i<40;i++){g.lineWidth=.6+rnd();g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);for(let k=0;k<4;k++){x+=(rnd()-.5)*30;y+=(rnd()-.5)*30;g.lineTo(x,y)}g.stroke()}});
ashTex.repeat.set(5,5*FZ/FX);
const groundGeo=new THREE.PlaneGeometry(FX*2,FZ*2,software?50:150,Math.round((software?50:150)*FZ/FX));groundGeo.rotateX(-Math.PI/2);
{const p=groundGeo.attributes.position,c=[],col=new THREE.Color(),ashC=new THREE.Color(0xb8aca6),coal=new THREE.Color(0x5e5254),rust=new THREE.Color(0x7a3e2a),hot=new THREE.Color(0xb0482a);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=groundH(x,z);p.setY(i,y);const a=fbm(x*1.3+9,z*1.3-4),b=fbm(x*2.2-7,z*2.2+3);col.copy(ashC).lerp(coal,clamp(.25+a*1.4)*.7).lerp(rust,clamp(b*1.8)*.45).lerp(hot,poolK(x,z)*.8);c.push(col.r,col.g,col.b)}
 groundGeo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));groundGeo.computeVertexNormals()}
const groundMat=mat(0xffffff,{vertexColors:true,map:ashTex,roughness:.95,emissive:0xff5a1a,emissiveIntensity:0});
groundMat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#ifdef USE_MAP\n vec4 tA=texture2D(map,vMapUv),tB=texture2D(map,mat2(.8,-.6,.6,.8)*vMapUv*.41+vec2(.31,.17));\n diffuseColor*=mix(tA,tB,.5)*1.15;\n#endif')};groundMat.customProgramCacheKey=()=>'hk-ember-ground';
add(groundGeo,groundMat,root,false);
/* le sol est la surface de la dalle de lave modélisée, vue de dessus (basalte sombre, fissures de lave) : texture + masque des fissures qui rougeoient */
if(!software&&typeof document.createElementNS==='function'){const tl=new THREE.TextureLoader(),prep=(t,srgb)=>{if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.repeat.set(3,3*FZ/FX);t.anisotropy=4;return t};
 tl.load('assets/models-web/tex-sol-lave.webp',t=>{groundMat.map=prep(t,true);groundMat.onBeforeCompile=()=>{};groundMat.customProgramCacheKey=()=>'hk-ember-ground-2';
  const p=groundGeo.attributes.position,c=groundGeo.attributes.color,col=new THREE.Color();for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=fbm(x*1.3+9,z*1.3-4);col.setRGB(1.25,1.18,1.15).multiplyScalar(.9+a*.25).lerp(new THREE.Color(1.6,.9,.6),poolK(x,z)*.6);c.setXYZ(i,col.r,col.g,col.b)}c.needsUpdate=true;groundMat.needsUpdate=true});
 tl.load('assets/models-web/tex-sol-lave-glow.webp',t=>{groundMat.emissiveMap=prep(t,true);groundMat.emissive.set(0xffffff);groundMat.emissiveIntensity=1.1;groundMat.needsUpdate=true;updates.push((T,l,moving)=>{groundMat.emissiveIntensity=1.05+(moving?Math.sin(T*1.3)*.15:0)})})}
// Le bord du terrain : tranche de basalte en couches, veinée de rouge sombre, sur le socle
closeTerrain(root,{FX,FZ,deep:DEEP,groundH,seed:9173,top:'rgba(150,140,135,',roots:'rgba(255,90,30,.35)',specks:['#5a4a48','#6e5e58','#3a2e2e'],baseColor:0x1a1214,
 bands:[[0,.08,'#6e625e'],[.08,.16,'#3e3436'],[.16,.38,'#4c3f3e'],[.38,.43,'#7a3a26'],[.43,.66,'#352b2c'],[.66,.71,'#5c4a46'],[.71,1,'#241c1d']]});

// ---------- 3. L'arène : socle de basalte strié, dalles nettes, joints de lave = quadrillage ----------
const strataTex=canvasTex(512,64,(g,w,h)=>{g.fillStyle='#2c2527';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=3+rnd()*5){g.fillStyle=`rgba(${70+rnd()*30},${58+rnd()*20},${55+rnd()*20},${.35+rnd()*.3})`;g.fillRect(0,y,w,1+rnd()*2.5)}for(let i=0;i<500;i++){g.fillStyle=`rgba(0,0,0,${rnd()*.35})`;g.fillRect(rnd()*w,rnd()*h,2+rnd()*8,1)}});
const seamTex=canvasTex(512,64,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let i=0;i<7;i++){const y=10+rnd()*44;g.strokeStyle=`rgba(255,${90+rnd()*80},20,${.6+rnd()*.4})`;g.lineWidth=.8+rnd()*1.4;g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*.05+i)*3+(rnd()-.5)*2);g.stroke()}});
strataTex.repeat.set(3,1);seamTex.repeat.set(3,1);
const plinthMat=mat(0xffffff,{map:strataTex,emissive:0xff6a2a,emissiveMap:seamTex,emissiveIntensity:1.1,roughness:.92});
const plinth=add(new THREE.BoxGeometry(BX*2,.86,BZ*2),[plinthMat,plinthMat,mat(0x2a2224),mat(0x1c1718),plinthMat,plinthMat]);plinth.position.y=TOP-.5;
// Lueur sous les dalles : visible seulement dans les joints, elle dessine le damier.
const glowMat=new THREE.MeshBasicMaterial({color:0xff5a18});const under=add(new THREE.PlaneGeometry(8.04,rows+.04),glowMat,root,false);under.rotation.x=-Math.PI/2;under.position.y=TOP-.075;
updates.push((t,light,moving)=>{const k=moving?.5+.5*Math.sin(t*1.1):.6;glowMat.color.setRGB(1,.3+k*.12,.06+k*.03);plinthMat.emissiveIntensity=.9+k*.4});
// Dalles : pierre volcanique claire en damier très doux, biseau sombre, quelques fines fêlures.
const slabTex=canvasTex(128,128,(g,w,h)=>{const img=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=Math.min(x,y,w-1-x,h-1-y),bevel=smooth(0,9,e),n=noise(x*.06,y*.06)*.5+noise(x*.21+3,y*.19)*.25,v=clamp(.62+n*.16+(rnd()-.5)*.08)*(.55+.45*bevel),i=(y*w+x)*4;img.data[i]=v*255;img.data[i+1]=v*248;img.data[i+2]=v*240;img.data[i+3]=255}g.putImageData(img,0,0);g.strokeStyle='rgba(20,12,10,.45)';g.lineWidth=1;for(let k=0;k<2;k++){g.beginPath();let x=20+rnd()*88,y=20+rnd()*88;g.moveTo(x,y);for(let s=0;s<4;s++){x+=(rnd()-.5)*34;y+=(rnd()-.5)*34;g.lineTo(clamp(x,8,120),clamp(y,8,120))}g.stroke()}});
const slabGeo=new THREE.BoxGeometry(.93,.12,.93);slabGeo.translate(0,-.06,0);
const slabs=new THREE.InstancedMesh(slabGeo,mat(0xffffff,{map:slabTex,bumpMap:slabTex,bumpScale:.03,roughness:.86}),8*rows),dummy=new THREE.Object3D();let si=0;
for(let y=0;y<rows;y++)for(let x=0;x<8;x++){if(isVent(x,y))continue;dummy.position.set(cellX(x),TOP-.002+(rnd()-.5)*.006,cellZ(y));dummy.rotation.set(0,(rnd()-.5)*.03,0);dummy.updateMatrix();slabs.setMatrixAt(si,dummy.matrix);const base=new THREE.Color((x+y)%2?0x8c7b70:0x6f6058);base.offsetHSL(0,0,(rnd()-.5)*.035);slabs.setColorAt(si,base);si++}
slabs.count=si;slabs.castShadow=false;slabs.receiveShadow=true;root.add(slabs);
// Bordure de l'arène : margelle de basalte et filet de bronze.
const rimMat=mat(0x3a3033,{map:strataTex,roughness:.9}),bronze=mat(0xa8784a,{metalness:.6,roughness:.42});
for(const s of[-1,1]){const a=add(new THREE.BoxGeometry(BX*2+.06,.16,.3),rimMat);a.position.set(0,TOP-.03,s*(BZ-.15));const b=add(new THREE.BoxGeometry(.3,.16,BZ*2-.6),rimMat);b.position.set(s*(BX-.15),TOP-.03,0);
 const c=add(new THREE.BoxGeometry(BX*2+.1,.035,.04),bronze);c.position.set(0,TOP+.06,s*(BZ-.02));const d=add(new THREE.BoxGeometry(.04,.035,BZ*2),bronze);d.position.set(s*(BX-.02),TOP+.06,0)}

// ---------- 4. Évents : cheminées de magma creusées dans l'arène (cases impraticables) ----------
const magmaTex=canvasTex(128,128,(g,w,h)=>{const img=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=(x-64)/64,Y=(y-64)/64,r=Math.hypot(X,Y),a=Math.atan2(Y,X),sw=Math.sin(a*4+r*11)*.5+.5,heat=clamp(1-r*.75+sw*.18-.1),c=lava(.3+heat*.7),i=(y*w+x)*4;img.data[i]=c[0]*255;img.data[i+1]=c[1]*255;img.data[i+2]=c[2]*255;img.data[i+3]=r<1?255:0}g.putImageData(img,0,0)});
const glowTex=canvasTex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,220,140,1)');r.addColorStop(.35,'rgba(255,120,30,.55)');r.addColorStop(1,'rgba(255,60,10,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
const flameTex=canvasTex(128,128,(g)=>{const fg=g.createRadialGradient(64,99,2,64,75,59);fg.addColorStop(0,'rgba(255,251,193,1)');fg.addColorStop(.18,'rgba(255,213,80,.95)');fg.addColorStop(.43,'rgba(255,112,20,.72)');fg.addColorStop(.72,'rgba(205,31,10,.17)');fg.addColorStop(1,'rgba(170,15,5,0)');g.fillStyle=fg;g.beginPath();g.moveTo(30,123);g.bezierCurveTo(12,93,52,72,57,12);g.bezierCurveTo(89,48,75,60,98,84);g.bezierCurveTo(113,113,85,129,30,123);g.fill()});
const smokeTex=canvasTex(128,128,(g)=>{const r=g.createRadialGradient(64,64,5,64,64,62);r.addColorStop(0,'rgba(120,108,110,.55)');r.addColorStop(.5,'rgba(90,82,88,.22)');r.addColorStop(1,'rgba(70,64,72,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const flameGeo=new THREE.PlaneGeometry(1,1);flameGeo.translate(0,.5,0);
const flames=[],smokes=[];
function flame(x,y,z,s,parent=root){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);const m=new THREE.MeshBasicMaterial({map:flameTex,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});for(let k=0;k<2;k++){const o=new THREE.Mesh(flameGeo,m);o.rotation.y=k*Math.PI/2+.6;g.add(o)}g.scale.setScalar(s);flames.push({g,m,s,p:rnd()*6});return g}
function smoke(x,y,z,size,n=4,parent=root){for(let i=0;i<n;i++){const m=new THREE.SpriteMaterial({map:smokeTex,transparent:true,depthWrite:false,opacity:0});const s=new THREE.Sprite(m);parent.add(s);smokes.push({s,x,y,z,size,p:i/n+rnd()*.1})}}
const lipGeo=new THREE.TorusGeometry(.37,.06,7,22);lipGeo.rotateX(Math.PI/2);{const p=lipGeo.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)*(.9+noise(p.getX(i)*6,p.getZ(i)*6)*.5))}lipGeo.computeVertexNormals();
const ventMats=[];for(const [vx,vy] of vents){const x=cellX(vx),z=cellZ(vy);
 const well=add(new THREE.CylinderGeometry(.42,.36,.3,20,1,true),mat(0x1d1617,{side:THREE.DoubleSide}),root,false);well.position.set(x,TOP-.16,z);
 const floor=add(new THREE.BoxGeometry(.93,.04,.93),mat(0x231b1c,{roughness:1}),root,false);floor.position.set(x,TOP-.09,z);
 const pool=new THREE.Mesh(new THREE.CircleGeometry(.36,28),new THREE.MeshBasicMaterial({map:magmaTex}));pool.rotation.x=-Math.PI/2;pool.position.set(x,TOP-.035,z);root.add(pool);ventMats.push(pool);
 const lip=add(lipGeo,mat(0x3b2f30,{roughness:.95}));lip.position.set(x,TOP+.01,z);
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.7}));halo.position.set(x,TOP+.12,z);halo.scale.setScalar(1.3);root.add(halo);ventMats.push(halo);
 // Liseré d'avertissement autour de la case.
 const warn=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(.88,.88).rotateX(-Math.PI/2)),new THREE.LineBasicMaterial({color:0xff7a3a,transparent:true,opacity:.9}));warn.position.set(x,TOP+.012,z);root.add(warn);
 for(let k=0;k<3;k++){const a=k/3*Math.PI*2+vx;flame(x+Math.cos(a)*.13,TOP-.04,z+Math.sin(a)*.13,.17+rnd()*.06)}flame(x,TOP-.04,z,.24);smoke(x,TOP+.2,z,.9,4)}
updates.push((t,light,moving)=>{for(const m of ventMats){if(m.isLava)continue;if(m.isSprite){m.material.opacity=.55+(moving?Math.sin(t*2.3+m.position.x)*.18:0);m.scale.setScalar(1+(moving?Math.sin(t*1.7+m.position.z)*.08:0))}else m.rotation.z=moving?t*.25:0}});


// ---------- 5. Volcans, mares de lave, roches et arbres morts (modèles) ----------
const deco=new THREE.Group();deco.userData.noBake=true;root.add(deco);
const at=(n,x,z,h,ry,o)=>[n,x,groundH(x,z)-.04,z,h,ry??rnd()*6,o];
// Grand volcan fumant (coin arrière gauche) et volcan noir (coin arrière droit) ; secours : cônes dessinés.
const V1={x:-5.75,z:-6.8,h:1.8},V2={x:5.9,z:-7.15,h:1.1};
function drawnVolcano(x,z,r,h,c){const prof=[];for(let i=0;i<=12;i++){const k=i/12;prof.push(new THREE.Vector2(mix(r,r*.24,Math.pow(k,.85)),mix(-.3,h,k)))}const cone=add(new THREE.LatheGeometry(prof,software?12:24),mat(c,{map:ashTex,flatShading:true}));cone.position.set(x,0,z);const crater=new THREE.Mesh(new THREE.CircleGeometry(r*.22,18),new THREE.MeshBasicMaterial({map:magmaTex}));crater.rotation.x=-Math.PI/2;crater.position.set(x,h-.02,z);root.add(crater)}
decorOr(()=>Promise.all([addDecor(deco,'volcan',[['volcan-lave',V1.x,-.06,V1.z,V1.h,.4]],{software,flow:'lave'}),addDecor(deco,'volcan-noir',[['volcan-noir',V2.x,-.06,V2.z,V2.h,-.6]],{software,flow:'lave'})]),
 ()=>{drawnVolcano(V1.x,V1.z,1.5,V1.h,0x6a5c5a);drawnVolcano(V2.x,V2.z,.95,V2.h,0x3a3234)});
flame(V1.x,V1.h-.15,V1.z,.5);smoke(V1.x,V1.h+.2,V1.z,3.2,software?3:7);smoke(V2.x,V2.h+.1,V2.z,1.8,software?2:4);
{const h=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.75}));h.position.set(V1.x,V1.h+.1,V1.z);h.scale.setScalar(1.6);root.add(h);ventMats.push(h)}
// Panache de fumée modélisé au-dessus du grand cratère, qui monte et tourne lentement
if(!software){const plume=new THREE.Group();plume.position.set(V1.x,V1.h+.15,V1.z);root.add(plume);
 addDecor(plume,'volcan',[['fumee',0,0,0,1.5,0]],{shadow:false,material:m=>{m.color.setRGB(.42,.38,.4);m.transparent=true;m.opacity=.55;m.depthWrite=false}}).catch(()=>{});
 updates.push((t,l,moving)=>{if(moving){plume.rotation.y=t*.08;plume.position.y=V1.h+.15+Math.sin(t*.5)*.06;plume.scale.setScalar(1+Math.sin(t*.7)*.04)}})}
// Mares de lave rougeoyante dans les creux, et dalles de lave / cercles de roche en fusion posés dans le sol
const poolGlow=[];for(const P of POOLS){const lavaM=new THREE.MeshBasicMaterial({map:magmaTex});const disc=new THREE.Mesh(new THREE.CircleGeometry(P.r*.9,24),lavaM);disc.rotation.x=-Math.PI/2;disc.position.set(P.x,groundH(P.x,P.z)+.03,P.z);root.add(disc);
 const h=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.55}));h.position.set(P.x,disc.position.y+.15,P.z);h.scale.setScalar(P.r*2.4);root.add(h);poolGlow.push({h,disc,p:rnd()*6})}
updates.push((t,l,moving)=>{for(const g of poolGlow){g.h.material.opacity=.45+(moving?Math.sin(t*1.9+g.p)*.12:0);g.disc.rotation.z=moving?t*.05+g.p:g.p}});
if(!software){
 // chaque mare est cerclée de roche en fusion (modèle), plus deux petits cercles isolés
 addDecor(deco,'sol-fusion',[...POOLS.map(P=>[P.x,P.z,P.r*2.25]),[6.4,4.3,1],[-6.35,-4.4,.9]].map(([x,z,w],i)=>['sol-fusion',x,groundH(x,z)+.02,z,0,i*2.1,{w}]),{shadow:false,flow:'lave'}).catch(()=>{});
 addDecor(deco,'sol-lave-dalles',[[5.9,-3.9,1.3],[-5.2,6.4,1.1],[3.6,BZ+2.2,1]].map(([x,z,w],i)=>['sol-lave-dalles',x,groundH(x,z)-.12,z,0,i*1.7,{w}]),{flow:'lave'}).catch(()=>{});
 addDecor(deco,'sol-volcanique',[[-1.4,-BZ-1.9,1.2],[6.3,6.6,1.1],[-6.4,.9,.9]].map(([x,z,w],i)=>['sol-volcanique',x,groundH(x,z)-.15,z,0,i*2.4,{w}]),{flow:'lave'}).catch(()=>{});
 // Chute de lave sur le côté droit (dans la moitié arrière)
 addDecor(deco,'coulee-lave',[at('coulee-lave',6.55,-1.7,1.5,-Math.PI/2)],{flow:'lave'}).catch(()=>{});
 // Blocs et éboulis de roche volcanique : les gros sur les côtés, devant seulement des éboulis bas
 addDecor(deco,'pierres-volcaniques',[at('roche-volcanique',-6.4,-2.9,1.15,.4),at('roche-volcanique',6.5,2.4,.95,2),at('roche-volcanique',-3.9,-7.5,.8,1),at('roche-volcanique',3.4,-7.6,.75,3),at('roche-volcanique',-6.5,5.6,.8,5),
  at('pierres-volcaniques',-5.3,1.9,.5),at('pierres-volcaniques',5.3,-5.5,.55),at('pierres-volcaniques',-.6,-BZ-1.3,.4),at('pierres-volcaniques',1.2,-BZ-2.4,.45),at('pierres-volcaniques',4.9,BZ+1.4,.4),at('pierres-volcaniques',-5.5,BZ+1.1,.42),at('pierres-volcaniques',.9,BZ+2.5,.36),at('pierres-volcaniques',6.6,BZ+.4,.45),at('pierres-volcaniques',-2.8,-BZ-2.6,.4)],{flow:'lave'}).catch(()=>{});
 // Arbres morts calcinés, seulement sur les côtés
 addDecor(deco,'arbre-braises',[at('arbre-braises',4.9,-6.7,1.7,-.5)],{}).catch(()=>{});
 addDecor(deco,'coniferes',[at('arbre-mort',-6.6,-5,1.7,.5),at('arbre-mort',6.7,-3.1,1.4,2.2),at('arbre-mort',-6.7,2.4,1.2,4),at('arbre-mort',6.6,5.3,1,1)],{size:2,material:m=>m.color.setRGB(.32,.26,.24)}).catch(()=>{});
 // Éclats d'obsidienne au pied des volcans
 addDecor(deco,'reliques',[at('obsidienne',-4.1,-5.9,.28),at('obsidienne',4.7,-6.3,.24),at('obsidienne',-6.6,6.6,.26)],{size:2,material:m=>m.color.setScalar(.7)}).catch(()=>{});
}
// Braseros aux quatre coins de l'arène.
for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*(BX+.8),z=sz*(BZ+.35);const y=groundH(x,z);const leg=add(new THREE.CylinderGeometry(.05,.08,.5,8),bronze);leg.position.set(x,y+.25,z);const bowl=add(new THREE.CylinderGeometry(.2,.08,.16,12),bronze);bowl.position.set(x,y+.56,z);const coals=new THREE.Mesh(new THREE.CircleGeometry(.17,12),new THREE.MeshBasicMaterial({color:0xff8a2a}));coals.rotation.x=-Math.PI/2;coals.position.set(x,y+.63,z);root.add(coals);flame(x,y+.6,z,.42)}

// ---------- 6. Braises qui montent des mares et des évents, cendres qui tombent ----------
const dotTex=canvasTex(32,32,(g)=>{const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32)});
function particles(n,color,size,blend){const geo=new THREE.BufferGeometry(),pos=new Float32Array(n*3);geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const pts=new THREE.Points(geo,new THREE.PointsMaterial({map:dotTex,color,size,sizeAttenuation:false,transparent:true,depthWrite:false,blending:blend,opacity:.95}));pts.frustumCulled=false;root.add(pts);return{pts,pos,seed:Array.from({length:n},()=>({x:0,z:0,p:rnd(),v:.5+rnd()*.7,w:rnd()*6}))}}
const moatSpot=()=>{const P=POOLS[Math.floor(rnd()*POOLS.length)],a=rnd()*6.3,r=rnd()*P.r*.8;return[P.x+Math.cos(a)*r,P.z+Math.sin(a)*r]};
const embers=particles(software?40:150,0xffa040,software?3:4.5,THREE.AdditiveBlending);embers.seed.forEach((s,i)=>{const v=i%5===0&&vents.length?vents[i%vents.length]:null;if(v){s.x=cellX(v[0]);s.z=cellZ(v[1]);s.vent=true}else[s.x,s.z]=moatSpot()});
const ash=particles(software?0:110,0xb9aea6,3,THREE.NormalBlending);ash.pts.material.opacity=.55;ash.seed.forEach(s=>{s.x=(rnd()*2-1)*FX;s.z=(rnd()*2-1)*FZ});
updates.push((t,light,moving)=>{const T=moving?t:0;
 embers.seed.forEach((s,i)=>{const a=(T*.13*s.v+s.p)%1;embers.pos[i*3]=s.x+Math.sin(a*6+s.w)*.25*a;embers.pos[i*3+1]=(s.vent?TOP:groundH(s.x,s.z))+a*(s.vent?2:2.6);embers.pos[i*3+2]=s.z+Math.cos(a*5+s.w)*.2*a});embers.pts.geometry.attributes.position.needsUpdate=true;embers.pts.material.opacity=moving?.95:.6;
 ash.seed.forEach((s,i)=>{const a=(T*.035*s.v+s.p)%1;ash.pos[i*3]=s.x+Math.sin(T*.4+s.w)*.3;ash.pos[i*3+1]=3.6-a*3.9;ash.pos[i*3+2]=s.z+Math.cos(T*.3+s.w)*.3});ash.pts.geometry.attributes.position.needsUpdate=true;
 for(const f of flames){const k=moving?1+Math.sin(t*5.1+f.p)*.16+Math.sin(t*8.3+f.p)*.07:1;f.g.scale.set(f.s*(2-k),f.s*1.7*k,f.s);f.g.rotation.y=moving?Math.sin(t*1.8+f.p)*.2:0;f.m.opacity=.8+(moving?Math.sin(t*4+f.p)*.12:0)}
 for(const s of smokes){const a=moving?(t*.12+s.p)%1:s.p;s.s.position.set(s.x+Math.sin(a*4+s.p*9)*a*.25,s.y+a*1.5*Math.min(1.6,s.size*.6),s.z+Math.cos(a*3)*a*.2);s.s.scale.setScalar((.25+a*.75)*s.size*.55);s.s.material.opacity=Math.sin(a*Math.PI)*.42}});

// Une seule lumière chaude, près du grand volcan (aucune en mode léger).
if(!software){const heat=new THREE.PointLight(0xff6a25,3,9,1.6);heat.position.set(V1.x+.6,2.2,V1.z+1.2);root.add(heat);updates.push((t,l,moving)=>{heat.intensity=3+(moving?Math.sin(t*1.7)*.5:0)})}
return{root,update(t,light,moving){for(const u of updates)u(t,light,moving)}};
}
