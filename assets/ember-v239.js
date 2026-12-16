/* v239 — Terrain feu « Les Terres embrasées », entièrement repensé.
   Le damier est une arène de dalles de basalte bien nettes ; la lave ne passe plus dessous qu'en fins joints lumineux
   (c'est le quadrillage lui-même). Autour : douves de lave en mouvement, rive de roche cendrée, volcans fumants
   dans les coins arrière, aiguilles d'obsidienne, braseros de bronze, braises qui montent et cendres qui tombent.
   Les évents (cases bloquées) sont de vraies cheminées de magma : creuses, rougeoyantes, avec flammes et fumée.
   Coordonnées réelles des cases (root.scale.z = 1/ZS appliqué par clearing-v105.js). Règles : moteur du jeu. */
import * as THREE from 'three';
import { addDecor, decorOr, loadPack } from './decor-kit-v541.js?v=20270102-v544';
export function createEmberlands(world,vents=[],software=false,rows=10){
const root=new THREE.Group();world.add(root);root.visible=false;
let seed=9173;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const HZ=rows/2,BX=4.32,BZ=HZ+.32,TOP=.2,FX=7.2,FZ=HZ+2.45;// plateforme, haut des dalles, cadre
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const noise=(x,z)=>Math.sin(x*2.71+Math.sin(z*1.9))*Math.cos(z*2.31-x*.61)*.5+Math.sin(x*7.1+z*5.3)*.15;
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.9,...extra});
const add=(geo,material,parent=root,shadow=!software)=>{const m=new THREE.Mesh(geo,material);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m};
const canvasTex=(w,h,draw,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
const lava=t=>{const s=[[.05,0,0],[.35,.02,.004],[.85,.12,.01],[1,.36,.03],[1,.66,.16],[1,.93,.6]],v=clamp(t,0,.999)*(s.length-1),i=Math.floor(v),a=s[i],b=s[i+1],k=v-i;return[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]};
const updates=[],isVent=(x,y)=>vents.some(([a,b])=>a===x&&b===y),cellX=x=>x-3.5,cellZ=y=>y-(rows-1)/2;

// ---------- 1. Lave des douves : croûte sombre en plaques, fissures incandescentes (Worley tuilable) ----------
const lavaTex=canvasTex(256,256,(g,w,h)=>{const pts=Array.from({length:70},()=>[rnd()*w,rnd()*h]),img=g.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let f1=1e9,f2=1e9;for(const [px,py] of pts)for(let ox=-w;ox<=w;ox+=w)for(let oy=-h;oy<=h;oy+=h){const d=Math.hypot(x-px-ox,y-py-oy);if(d<f1){f2=f1;f1=d}else if(d<f2)f2=d}
  const edge=f2-f1,crack=1-smooth(.6,4.5,edge),halo=1-smooth(0,13,edge),grain=Math.sin(x*1.7+y*.9)*Math.sin(y*1.3-x*.4),heat=clamp(.12+halo*.3+crack*.55+grain*.03),c=lava(heat),i=(y*w+x)*4;
  img.data[i]=c[0]*255;img.data[i+1]=c[1]*255;img.data[i+2]=c[2]*255;img.data[i+3]=255}
 g.putImageData(img,0,0)});lavaTex.repeat.set(6,6*(rows+5)/15);
const lavaMat=new THREE.MeshBasicMaterial({map:lavaTex,color:0xffffff});
const lavaGeo=new THREE.PlaneGeometry(FX*2,FZ*2,software?1:60,software?1:60);lavaGeo.rotateX(-Math.PI/2);const lavaPlane=add(lavaGeo,lavaMat,root,false);lavaPlane.position.y=-.24;lavaPlane.renderOrder=-3;
const lavaPos=lavaGeo.attributes.position,lavaOrig=Float32Array.from(lavaPos.array);
updates.push((t,light,moving)=>{if(!moving)return;lavaTex.offset.set(t*.006,t*.011);lavaMat.color.setRGB(1,.9+Math.sin(t*.8)*.06,.85+Math.sin(t*.8)*.08);if(light||software)return;for(let i=0;i<lavaPos.count;i++){const x=lavaOrig[i*3],z=lavaOrig[i*3+2];lavaPos.setY(i,Math.sin(x*1.3+t*.6)*.012+Math.sin(z*1.7-t*.5)*.01)}lavaPos.needsUpdate=true});

// ---------- 2. Rive cendrée : remonte de la lave jusqu'au cadre, chaude près du bord ----------
const outside=(x,z)=>Math.max(Math.abs(x)-BX,Math.abs(z)-BZ);
function groundH(x,z){const d=outside(x,z);if(d<.82)return -.62;const r=smooth(.82,1.3,d);return mix(-.62,.02,r)+r*(Math.max(0,d-1.3)*.1+noise(x*.8,z*.8)*.09)}
const ashTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#958a84';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=rnd();g.fillStyle=v>.6?`rgba(150,138,128,${.08+rnd()*.14})`:`rgba(18,14,14,${.1+rnd()*.2})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2.2,1+rnd()*2.2)}g.strokeStyle='rgba(15,10,10,.55)';for(let i=0;i<40;i++){g.lineWidth=.6+rnd();g.beginPath();let x=rnd()*w,y=rnd()*h;g.moveTo(x,y);for(let k=0;k<5;k++){x+=(rnd()-.5)*30;y+=(rnd()-.5)*30;g.lineTo(x,y)}g.stroke()}});ashTex.repeat.set(5,5*(rows+5)/15);
const groundGeo=new THREE.PlaneGeometry(FX*2,FZ*2,software?36:96,software?40:110);groundGeo.rotateX(-Math.PI/2);{const p=groundGeo.attributes.position,c=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=groundH(x,z),d=outside(x,z);p.setY(i,y);const hot=1-smooth(.85,1.7,d),col=new THREE.Color(0xa49890).lerp(new THREE.Color(0x6a5f62),smooth(-.2,.3,noise(x*.6,z*.6))*.6).lerp(new THREE.Color(0xb0482a),hot*.55);c.push(col.r,col.g,col.b)}groundGeo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));groundGeo.computeVertexNormals()}
const groundMat=mat(0xffffff,{vertexColors:true,map:ashTex,bumpMap:ashTex,bumpScale:.04,roughness:.97});add(groundGeo,groundMat,root,false).renderOrder=-2;
/* v544 — la rive prend la texture du sol volcanique modélisé (basalte sombre fendu de lave), répétée en miroir ; la cendre dessinée reste en secours */
if(!software)loadPack('sol-lave-dalles').then(({material})=>{const im=material?.map?.image;if(!im?.width)return;const W=im.width*.42,cv=document.createElement('canvas');cv.width=cv.height=256;cv.getContext('2d').drawImage(im,0,0,W,W,0,0,256,256);
 const m=new THREE.CanvasTexture(cv);m.colorSpace=THREE.SRGBColorSpace;m.wrapS=m.wrapT=THREE.MirroredRepeatWrapping;m.repeat.set(9,9*(rows+5)/15);m.rotation=.5;m.anisotropy=4;
 const p=groundGeo.attributes.position,c=groundGeo.attributes.color;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=outside(x,z),hot=1-smooth(.85,1.7,d),col=new THREE.Color(1.25,1.2,1.18).lerp(new THREE.Color(.95,.88,.86),smooth(-.2,.3,noise(x*.6,z*.6))).lerp(new THREE.Color(1.5,.85,.6),hot*.6);c.setXYZ(i,col.r,col.g,col.b)}c.needsUpdate=true;
 groundMat.map=m;groundMat.bumpMap=m;groundMat.needsUpdate=true}).catch(()=>{});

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

// ---------- 5. Volcans dans les coins arrière, coulées et panaches ----------
const streakPaths=[];const streakTex=canvasTex(256,128,(g,w,h)=>{g.clearRect(0,0,w,h);for(const u0 of[.08,.37,.62,.86]){let u=u0*w;const width=5+rnd()*5,path=[];streakPaths.push(path);for(let y=0;y<h;y++){u+=(rnd()-.5)*2.2+Math.sin(y*.12+u0*9)*.6;path.push(u/w);const k=y/h,fade=/* v364 : la traînée descend jusqu'au sol (avant : elle s'éteignait à mi-pente) */(y<h*.03?0:Math.min(1,(k-.03)*12))*(y>h*.86?Math.max(0,1-(k-.86)*7):1),wd=width*(.6+k*.7);const gr=g.createLinearGradient(u-wd,0,u+wd,0);gr.addColorStop(0,'rgba(255,60,10,0)');gr.addColorStop(.35,`rgba(255,110,25,${.85*fade})`);gr.addColorStop(.5,`rgba(255,170,60,${fade})`);gr.addColorStop(.65,`rgba(255,110,25,${.85*fade})`);gr.addColorStop(1,'rgba(255,60,10,0)');g.fillStyle=gr;g.fillRect(u-wd,y,wd*2,1.2)}}});streakTex.wrapT=THREE.ClampToEdgeWrapping;streakTex.flipY=false;
const volcanoFeet=[];function volcano(x,z,r,h){const prof=[];for(let i=0;i<=14;i++){const k=i/14,rad=mix(r,r*.24,Math.pow(k,.85)),y=mix(-.6,h,k);prof.push(new THREE.Vector2(rad*(1+(i%3?.03:-.03)),y))}prof.push(new THREE.Vector2(r*.16,h-.18));
 const geo=new THREE.LatheGeometry(prof,software?14:30);const p=geo.attributes.position,c=[];for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),n=noise(X*2.2+x,Z*2.2+Y);p.setX(i,X*(1+n*.07));p.setZ(i,Z*(1+n*.07));const col=new THREE.Color(0x857a7c).lerp(new THREE.Color(0xa89a92),smooth(-.4,.6,n)*.6).lerp(new THREE.Color(0x4a3e40),smooth(h*.55,h,Y)*.5);c.push(col.r,col.g,col.b)}geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));geo.computeVertexNormals();
 /* v544 — volcans modélisés (cratère et coulées qui ondulent) ; en secours, le cône dessiné d'avant */
 const flowRot=rnd()*6,big=r>1.15;
 decorOr(()=>addDecor(root,big?'volcan':'volcan-noir',[[big?'volcan-lave':'volcan-noir',x,-.08,z,h+.1,big?.4:-.6,{w:r*2.33}]],{software,flow:'lave'}),()=>{
 const cone=add(geo,mat(0xffffff,{vertexColors:true,map:ashTex,bumpMap:ashTex,bumpScale:.06}));cone.position.set(x,0,z);
 const crater=new THREE.Mesh(new THREE.CircleGeometry(r*.22,20),new THREE.MeshBasicMaterial({map:magmaTex}));crater.rotation.x=-Math.PI/2;crater.position.set(x,h-.12,z);root.add(crater);
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.8}));halo.position.set(x,h+.1,z);halo.scale.setScalar(r*1.3);root.add(halo);ventMats.push(halo);
 // Coulées : peintes sur un second habillage du cône (UV de révolution), elles épousent exactement la pente.
 const flow=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:streakTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));flow.position.copy(cone.position);flow.scale.setScalar(1.006);flow.rotation.y=flowRot;root.add(flow);ventMats.push({isLava:true,m:flow.material})});
 {const kg=clamp((groundH(x,z)+.6)/(h+.6)),rad=mix(r,r*.24,Math.pow(kg,.85))*.98,iy=Math.min(127,Math.round(kg*128));for(const path of streakPaths){const phi=path[iy]*Math.PI*2+flowRot;volcanoFeet.push({x:x+Math.sin(phi)*rad,z:z+Math.cos(phi)*rad,dx:Math.sin(phi),dz:Math.cos(phi)})}}
 flame(x,h-.15,z,.45+r*.2);smoke(x,h+.2,z,2.4+r,6)}
const VZ=-FZ+1.25;volcano(-FX+1.4,VZ,1.3,1.75);volcano(FX-1.3,VZ+.1,1,1.25);
updates.push((t,light,moving)=>{for(const v of ventMats)if(v.isLava){const k=moving?Math.sin(t*1.6)*.12:0;v.m.color.setRGB(1,.92+k*.5,.85+k)}});

// ---------- 6. Aiguilles d'obsidienne, rochers, braseros ----------
const obsidian=new THREE.MeshPhysicalMaterial({color:0x17121a,roughness:.18,metalness:.25,clearcoat:.8,clearcoatRoughness:.15,flatShading:true});
const shard=new THREE.ConeGeometry(1,1,5,1);shard.translate(0,.5,0);
function spire(x,z,s){const g=new THREE.Group();g.position.set(x,groundH(x,z)-.02,z);root.add(g);const n=3+Math.floor(rnd()*3);for(let i=0;i<n;i++){const m=add(shard,obsidian,g);const h=s*(.5+rnd()*.9)*(i?1:1.5),w=s*(.1+rnd()*.07);m.scale.set(w,h,w);m.position.set((rnd()-.5)*s*.5,0,(rnd()-.5)*s*.5);m.rotation.set((rnd()-.5)*.5,rnd()*6,(rnd()-.5)*.5)}}
const sideSpots=[];for(let i=0;i<(software?10:20);i++){const side=i%2?1:-1,x=side*(5.95+rnd()*.85),z=-FZ+2.6+rnd()*(FZ*2-3.4);sideSpots.push([x,z])}
/* v544 — plus d'aiguilles noires : des blocs de roche volcanique veinés de lave (modèles), moins nombreux ; en secours, les aiguilles d'obsidienne d'avant */
const SPOTS=[...sideSpots.map(([x,z])=>[x,z,.5+rnd()*.45]),...[[-2.4,-FZ+1.2],[2.2,-FZ+1.3],[-5.8,FZ-1.1],[5.9,FZ-1.2],[1.6,FZ-.9],[-2.9,FZ-1]].map(([x,z])=>[x,z,.38+rnd()*.25])];
decorOr(()=>addDecor(root,'pierres-volcaniques',SPOTS.filter((_,i)=>i%2===0).map(([x,z,sz],i)=>[i%3?'pierres-volcaniques':'roche-volcanique',x,groundH(x,z)-.04,z,i%3?sz*.55:sz*.8,rnd()*6]),{software,flow:'lave'}),()=>{for(const [x,z,sz] of SPOTS)spire(x,z,sz)});
const boulder=new THREE.IcosahedronGeometry(1,1);{const p=boulder.attributes.position;for(let i=0;i<p.count;i++){const n=noise(p.getX(i)*3,p.getZ(i)*3+p.getY(i));p.setXYZ(i,p.getX(i)*(1+n*.18),p.getY(i)*(1+n*.14),p.getZ(i)*(1+n*.18))}boulder.computeVertexNormals()}
const rockMat=mat(0x8a7f80,{map:ashTex,flatShading:true});for(let i=0;i<(software?16:34);i++){const side=rnd()>.5?1:-1,alongX=rnd()>.45;const x=alongX?side*(5.2+rnd()*1.7):(rnd()*2-1)*6.3,z=alongX?(rnd()*2-1)*(FZ-.8):side*(BZ+1.65+rnd()*.5);if(outside(x,z)<1.3)continue;const s=.12+Math.pow(rnd(),1.6)*.3,m=add(boulder,rockMat);m.position.set(x,groundH(x,z)+s*.25,z);m.scale.set(s,s*.65,s*(.7+rnd()*.4));m.rotation.y=rnd()*6}
// Braseros aux quatre coins de l'arène, posés sur la rive.
for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*(BX+1.75),z=sz*(BZ+.15);const y=groundH(x,z);const leg=add(new THREE.CylinderGeometry(.05,.08,.5,8),bronze);leg.position.set(x,y+.25,z);const bowl=add(new THREE.CylinderGeometry(.2,.08,.16,12),bronze);bowl.position.set(x,y+.56,z);const coals=new THREE.Mesh(new THREE.CircleGeometry(.17,12),new THREE.MeshBasicMaterial({color:0xff8a2a}));coals.rotation.x=-Math.PI/2;coals.position.set(x,y+.63,z);root.add(coals);flame(x,y+.6,z,.42)}

// ---------- 7. Cadre de basalte forgé ----------
const frameDark=mat(0x6a5450,{map:strataTex,roughness:.85}),edge=new THREE.MeshBasicMaterial({color:0xc2441c});
for(const s of[-1,1]){const zb=add(new THREE.BoxGeometry(FX*2+.6,1.5,.5),frameDark);zb.position.set(0,-.38,s*(FZ+.25));const zt=add(new THREE.BoxGeometry(FX*2+.7,.12,.6),bronze);zt.position.set(0,.42,s*(FZ+.25));const ze=add(new THREE.BoxGeometry(FX*2,.02,.03),edge,root,false);ze.position.set(0,.49,s*(FZ+.25));
 const xb=add(new THREE.BoxGeometry(.5,1.5,FZ*2+1),frameDark);xb.position.set(s*(FX+.25),-.38,0);const xt=add(new THREE.BoxGeometry(.6,.12,FZ*2+1.1),bronze);xt.position.set(s*(FX+.25),.42,0);const xe=add(new THREE.BoxGeometry(.03,.02,FZ*2),edge,root,false);xe.position.set(s*(FX+.25),.49,0)}
for(const sx of[-1,1])for(const sz of[-1,1]){const c=add(new THREE.BoxGeometry(.72,.2,.72),bronze);c.position.set(sx*(FX+.25),.46,sz*(FZ+.25));const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.13,0),new THREE.MeshBasicMaterial({color:0xffb45a}));gem.position.set(sx*(FX+.25),.66,sz*(FZ+.25));root.add(gem)}

// ---------- 8. Braises qui montent, cendres qui tombent, bulles des douves ----------
const dotTex=canvasTex(32,32,(g)=>{const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32)});
function particles(n,color,size,blend){const geo=new THREE.BufferGeometry(),pos=new Float32Array(n*3);geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const pts=new THREE.Points(geo,new THREE.PointsMaterial({map:dotTex,color,size,sizeAttenuation:false,transparent:true,depthWrite:false,blending:blend,opacity:.95}));pts.frustumCulled=false;root.add(pts);return{pts,pos,seed:Array.from({length:n},()=>({x:0,z:0,p:rnd(),v:.5+rnd()*.7,w:rnd()*6}))}}
const moatSpot=()=>{for(;;){const x=(rnd()*2-1)*(BX+1),z=(rnd()*2-1)*(BZ+1);const d=outside(x,z);if(d>.12&&d<.72)return[x,z]}};
const embers=particles(software?40:150,0xffa040,software?3:4.5,THREE.AdditiveBlending);embers.seed.forEach((s,i)=>{const v=i%5===0&&vents.length?vents[i%vents.length]:null;if(v){s.x=cellX(v[0]);s.z=cellZ(v[1]);s.vent=true}else[s.x,s.z]=moatSpot()});
const ash=particles(software?0:110,0xb9aea6,3,THREE.NormalBlending);ash.pts.material.opacity=.55;ash.seed.forEach(s=>{s.x=(rnd()*2-1)*FX;s.z=(rnd()*2-1)*FZ});
const bubbleGeo=new THREE.SphereGeometry(1,8,6),bubbles=[];for(let i=0;i<(software?4:14);i++){const m=new THREE.Mesh(bubbleGeo,new THREE.MeshBasicMaterial({color:0xffc060,transparent:true}));const [x,z]=moatSpot();m.position.set(x,-.22,z);m.scale.setScalar(.01);root.add(m);bubbles.push({m,p:rnd(),x,z})}
updates.push((t,light,moving)=>{const T=moving?t:0;
 embers.seed.forEach((s,i)=>{const a=(T*.13*s.v+s.p)%1;embers.pos[i*3]=s.x+Math.sin(a*6+s.w)*.25*a;embers.pos[i*3+1]=(s.vent?TOP:-.2)+a*(s.vent?2:2.6);embers.pos[i*3+2]=s.z+Math.cos(a*5+s.w)*.2*a});embers.pts.geometry.attributes.position.needsUpdate=true;embers.pts.material.opacity=moving?.95:.6;
 ash.seed.forEach((s,i)=>{const a=(T*.035*s.v+s.p)%1;ash.pos[i*3]=s.x+Math.sin(T*.4+s.w)*.3;ash.pos[i*3+1]=3.6-a*3.9;ash.pos[i*3+2]=s.z+Math.cos(T*.3+s.w)*.3});ash.pts.geometry.attributes.position.needsUpdate=true;
 for(const b of bubbles){const a=(T*.3+b.p)%1,k=a<.8?a/.8:1-(a-.8)/.2;b.m.scale.set(.02+k*.07,.01+k*.05,.02+k*.07);b.m.material.opacity=a<.8?.9:1-(a-.8)*4;b.m.visible=moving}
 for(const f of flames){const k=moving?1+Math.sin(t*5.1+f.p)*.16+Math.sin(t*8.3+f.p)*.07:1;f.g.scale.set(f.s*(2-k),f.s*1.7*k,f.s);f.g.rotation.y=moving?Math.sin(t*1.8+f.p)*.2:0;f.m.opacity=.8+(moving?Math.sin(t*4+f.p)*.12:0)}
 for(const s of smokes){const a=moving?(t*.12+s.p)%1:s.p;s.s.position.set(s.x+Math.sin(a*4+s.p*9)*a*.25,s.y+a*1.5*Math.min(1.6,s.size*.6),s.z+Math.cos(a*3)*a*.2);s.s.scale.setScalar((.25+a*.75)*s.size*.55);s.s.material.opacity=Math.sin(a*Math.PI)*.42}});

// ---------- 9. v260 — Terres vivantes : coulées de lave naturelles, arbres calcinés noueux, squelettes, fumerolles ----------
const Y=new THREE.Vector3(0,1,0),V3=(x,y,z)=>new THREE.Vector3(x,y,z),rv=(k=1)=>V3((rnd()-.5)*k,(rnd()-.5)*k,(rnd()-.5)*k);
// Tube effilé (tronc, branche, os…) : anneaux successifs autour d'une courbe, rayon qui varie.
function taper(curve,r0,r1,seg,rad,material,parent=root,shadow=!software){const pos=[],idx=[];
 for(let i=0;i<=seg;i++){const t=i/seg,c=curve.getPoint(t),tan=curve.getTangent(t).normalize(),n=new THREE.Vector3().crossVectors(tan,Math.abs(tan.y)>.9?V3(1,0,0):Y).normalize(),b=new THREE.Vector3().crossVectors(tan,n),r=r0+(r1-r0)*t*(.85+.3*Math.sin(t*9+r0*40));
  for(let k=0;k<rad;k++){const a=k/rad*Math.PI*2,q=c.clone().addScaledVector(n,Math.cos(a)*r).addScaledVector(b,Math.sin(a)*r);pos.push(q.x,q.y,q.z)}}
 for(let i=0;i<seg;i++)for(let k=0;k<rad;k++){const a=i*rad+k,b=i*rad+(k+1)%rad,c=(i+1)*rad+k,d=(i+1)*rad+(k+1)%rad;idx.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,material);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m}
// Coulées de lave : elles descendent la pente de la rive en serpentant, de la crête vers les douves, et s'élargissent à l'arrivée.
const flowTex=canvasTex(64,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#2a0a03');gr.addColorStop(.2,'#b8290a');gr.addColorStop(.5,'#ffb232');gr.addColorStop(.8,'#b8290a');gr.addColorStop(1,'#2a0a03');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<50;i++){const y=rnd()*h,x=10+rnd()*(w-20);g.fillStyle=`rgba(255,${200+rnd()*55},${80+rnd()*80},${.3+rnd()*.4})`;g.beginPath();g.ellipse(x,y,2+rnd()*5,6+rnd()*18,0,0,7);g.fill()}for(let i=0;i<26;i++){g.fillStyle='rgba(35,7,2,.6)';g.beginPath();g.ellipse(6+rnd()*(w-12),rnd()*h,2+rnd()*4,5+rnd()*10,0,0,7);g.fill()}});
flowTex.repeat.set(1,3);
const flowMat=new THREE.MeshBasicMaterial({map:flowTex,side:THREE.DoubleSide}),crustMat=new THREE.MeshBasicMaterial({color:0x1f0b06,side:THREE.DoubleSide});
const lavaGlows=[];
/* v364 — coulées refaites : elles partent du pied des traînées des volcans ou d'une fissure, descendent la rive en serpentant
   et se jettent dans les douves (le bout de la coulée plonge sous la lave). Plus de coulée qui s'arrête au milieu de la pente. */
const flowPts=[],nearFlow=(x,z,m=.35)=>flowPts.some(([fx,fz,w])=>Math.hypot(fx-x,fz-z)<w*.9+m);
function downhill(x0,z0,ph,init=null){const pts=[[x0,z0]];let x=x0,z=z0;for(let k=0;k<140;k++){const e=.1,gx=(groundH(x+e,z)-groundH(x-e,z))/(2*e),gz=(groundH(x,z+e)-groundH(x,z-e))/(2*e);
  const cx=Math.max(-BX,Math.min(BX,x)),cz=Math.max(-BZ,Math.min(BZ,z)),ax=cx-x,az=cz-z,al=Math.hypot(ax,az)||1;
  let dx=-gx*1.6+ax/al,dz=-gz*1.6+az/al;if(init&&k<6){const w=1-k/6;dx=dx*(1-w)+init[0]*w*1.4;dz=dz*(1-w)+init[1]*w*1.4}
  let L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;const m=Math.sin(ph)*.42*smooth(.9,1.6,outside(x,z));ph+=.5;x+=(dx-dz*m)*.2;z+=(dz+dx*m)*.2;
  x=clamp(x,-FX+.35,FX-.35);z=clamp(z,-FZ+.35,FZ-.35);pts.push([x,z]);if(outside(x,z)<.78)break}return pts}
function lavaFlow(x0,z0,width,phase=0,init=null){const raw=downhill(x0,z0,phase,init);if(raw.length<4)return;for(const [x,z] of raw)flowPts.push([x,z,width]);
 const curve=new THREE.CatmullRomCurve3(raw.map(([x,z])=>V3(x,0,z)),false,'catmullrom',.5),N=Math.max(30,raw.length*3),CS=4,
 build=(wMul,dy,material,order)=>{const pos=[],uv=[],idx=[];let len=0,prev=curve.getPoint(0);
  for(let i=0;i<=N;i++){const k=i/N,c=curve.getPoint(k),tan=curve.getTangent(k),nx=-tan.z,nz=tan.x,w=width*wMul*(.45+.35*smooth(0,.25,k)+.15*Math.sin(k*13+phase)+.75*Math.pow(k,4));len+=c.distanceTo(prev);prev=c;
   for(let j=0;j<=CS;j++){const sd=j/CS-.5,x=c.x+nx*w*sd,z=c.z+nz*w*sd,e=.08,sl=Math.hypot(groundH(x+e,z)-groundH(x-e,z),groundH(x,z+e)-groundH(x,z-e))/(2*e);pos.push(x,Math.max(groundH(x,z),-.55)+dy+Math.min(.06,sl*.035)+(1-4*sd*sd)*.012,z);uv.push(j/CS,len*.3)}}
  for(let i=0;i<N;i++)for(let j=0;j<CS;j++){const a=i*(CS+1)+j,b=a+CS+1;idx.push(a,b,a+1,a+1,b,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);const m=new THREE.Mesh(g,material);m.renderOrder=order;root.add(m)};
 build(1.5,.03,crustMat,-2);build(1,.045,flowMat,-1);// croûte sombre sur les bords, cœur incandescent
 const g=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.7}));g.position.set(x0,groundH(x0,z0)+.18,z0);g.scale.setScalar(init?1:1.5);root.add(g);lavaGlows.push(g)}
// Fissure d'où jaillit une coulée : lèvres de roche sombre, magma au fond.
function fissure(x,z,ry){const g=new THREE.Group();g.position.set(x,groundH(x,z)+.01,z);g.rotation.y=ry;root.add(g);for(const sd of[-1,1]){const lip=add(new THREE.CapsuleGeometry(.05,.34,3,6),mat(0x2a1d1b,{roughness:1}),g,false);lip.rotation.z=Math.PI/2;lip.scale.set(.45,1,1);lip.position.set(0,.012,sd*.07)}const core=new THREE.Mesh(new THREE.PlaneGeometry(.42,.1),new THREE.MeshBasicMaterial({map:magmaTex}));core.rotation.x=-Math.PI/2;core.position.y=.025;g.add(core);smoke(x,groundH(x,z)+.25,z,.7,software?1:3)}
// 1) au pied des traînées des volcans tournées vers le damier ; les autres forment une petite mare de lave au pied du cône
for(const f of volcanoFeet){const cx=Math.max(-BX,Math.min(BX,f.x)),cz=Math.max(-BZ,Math.min(BZ,f.z)),tx=cx-f.x,tz=cz-f.z,tl=Math.hypot(tx,tz)||1;
 if((f.dx*tx+f.dz*tz)/tl>-.15&&Math.abs(f.x)<FX-.4&&Math.abs(f.z)<FZ-.4)lavaFlow(f.x,f.z,.42,f.x*3,[f.dx,f.dz]);
 else{const pool=new THREE.Mesh(new THREE.CircleGeometry(.26,16),flowMat);pool.rotation.x=-Math.PI/2;pool.scale.set(1.3,.8,1);pool.position.set(f.x,groundH(f.x,f.z)+.04,f.z);pool.renderOrder=-1;root.add(pool)}}
// 2) fissures sur la rive, au fond et sur les côtés (jamais devant la caméra)
const fis=[[-FX+.75,-2.2,.55,1.1],[-FX+.8,.6,.5,2.3],[-FX+.7,HZ-1.2,.45,3.4],[FX-.75,-2.9,.55,4.2],[FX-.8,.2,.5,5.1],[FX-.75,HZ-1.6,.42,6],[-2.6,-FZ+.65,.5,6.8],[1.4,-FZ+.7,.46,7.7]].filter((f,i)=>!software||i%2===0);
for(const [x,z,w,ph] of fis){fissure(x,z,Math.abs(x)>FX-1.2?Math.PI/2:0);lavaFlow(x,z,w,ph)}
updates.push((t,light,moving)=>{if(moving)flowTex.offset.y=-t*.17;for(const g of lavaGlows)g.material.opacity=.55+(moving?Math.sin(t*2.1+g.position.x)*.15:0)});
// Arbres calcinés : tronc noueux et tordu, grosses branches arquées, brindilles, racines qui agrippent la cendre, braises dans les fissures.
const barkTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#17110f';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){const x=rnd()*w;g.strokeStyle=`rgba(${60+rnd()*40},${45+rnd()*25},${40+rnd()*20},${.35+rnd()*.4})`;g.lineWidth=.6+rnd()*1.6;g.beginPath();g.moveTo(x,0);for(let y=0;y<=h;y+=12)g.lineTo(x+(rnd()-.5)*7,y);g.stroke()}for(let i=0;i<10;i++){g.strokeStyle=`rgba(255,${80+rnd()*60},20,${.5+rnd()*.4})`;g.lineWidth=.8+rnd();const x=rnd()*w,y0=rnd()*h;g.beginPath();g.moveTo(x,y0);g.lineTo(x+(rnd()-.5)*8,y0+8+rnd()*18);g.stroke()}});
const charMat=mat(0xffffff,{map:barkTex,roughness:1,emissive:0x6a1d06,emissiveMap:barkTex,emissiveIntensity:.35}),emberTwig=new THREE.MeshBasicMaterial({color:0xff6a22});
function gnarl(parent,base,dir,len,r,depth){const pts=[base.clone()];let p=base.clone(),d=dir.clone();for(let i=0;i<4;i++){d.add(rv(.6)).normalize();if(depth<2)d.y+=.08;p=p.clone().addScaledVector(d,len/4);pts.push(p)}
 const curve=new THREE.CatmullRomCurve3(pts);taper(curve,r,r*(depth?.35:.25),9,5,charMat,parent);
 if(depth>0){const n=depth>1?3:2+(rnd()<.5?1:0);for(let i=0;i<n;i++){const t=.35+rnd()*.55,o=curve.getPoint(t),tan=curve.getTangent(t),nd=tan.clone().add(V3((rnd()-.5)*1.7,.15+rnd()*.5,(rnd()-.5)*1.7)).normalize();gnarl(parent,o,nd,len*(.45+rnd()*.25),r*.55,depth-1)}}
 else if(rnd()<.4){const e=new THREE.Mesh(new THREE.SphereGeometry(r*1.2,5,4),emberTwig);e.position.copy(pts[pts.length-1]);parent.add(e)}}
function deadTree(x,z,h){const g=new THREE.Group();g.position.set(x,groundH(x,z)-.05,z);g.rotation.y=rnd()*6.3;root.add(g);
 const lean=V3((rnd()-.5)*.35,1,(rnd()-.5)*.35).normalize();gnarl(g,V3(0,0,0),lean,h,h*.085,software?1:2);
 for(let i=0;i<(software?2:4);i++){const a=i/4*Math.PI*2+rnd(),o=V3(Math.cos(a)*.04,.08+rnd()*.1,Math.sin(a)*.04),c=new THREE.CatmullRomCurve3([o,V3(Math.cos(a)*h*.14,.05,Math.sin(a)*h*.14),V3(Math.cos(a)*h*.28,-.04,Math.sin(a)*h*.28)]);taper(c,h*.045,h*.012,5,5,charMat,g,false)}
 return g}
/* v545 — côté adversaire (derrière le damier) et côté joueur : pas d'arbre ; seulement sur les côtés */
for(let i=0;i<(software?4:7);i++){let x,z,k=0;do{x=(rnd()*2-1)*(FX-.6);z=(rnd()*2-1)*(FZ-.6);k++}while((outside(x,z)<1.55||Math.abs(x)<BX+.9||Math.abs(x)>FX-.55||Math.abs(z)>FZ-.5||groundH(x,z)<-.1||nearFlow(x,z,.4)||(x>1.6&&z>1)||(x>0&&z>HZ-.5))&&k<150);if(k<150)deadTree(x,z,.8+rnd()*.6)}
// Squelettes : crâne (mâchoire entrouverte, dents, orbites), colonne, côtes en arcs, bassin, os longs articulés.
const boneMat=mat(0xe8dcc0,{roughness:.8}),dark=new THREE.MeshBasicMaterial({color:0x0e0908});
function longBone(parent,a,b,r=.016){r*=1.8;const d=b.clone().sub(a),len=d.length(),m=add(new THREE.CylinderGeometry(r,r*.8,len,6),boneMat,parent,false);m.position.copy(a.clone().add(b).multiplyScalar(.5));m.quaternion.setFromUnitVectors(Y,d.normalize());for(const e of[a,b]){for(const o of[-1,1]){const k=add(new THREE.SphereGeometry(r*1.6,6,5),boneMat,parent,false);k.position.copy(e).addScaledVector(d,0);k.position.x+=o*r*.5;k.position.z+=o*r*.4}}return m}
function skull(parent,s=1){const g=new THREE.Group();parent.add(g);const cr=add(new THREE.SphereGeometry(.1*s,12,9),boneMat,g,false);cr.scale.set(1.05,.95,1.12);cr.position.y=.1*s;
 const face=add(new THREE.BoxGeometry(.1*s,.07*s,.075*s),boneMat,g,false);face.position.set(0,.045*s,.075*s);
 for(const sx of[-1,1]){const ch=add(new THREE.SphereGeometry(.026*s,6,5),boneMat,g,false);ch.position.set(sx*.058*s,.065*s,.07*s);const eye=new THREE.Mesh(new THREE.SphereGeometry(.03*s,8,6),dark);eye.scale.set(1,1.1,.6);eye.position.set(sx*.04*s,.095*s,.1*s);g.add(eye)}
 const nose=new THREE.Mesh(new THREE.ConeGeometry(.012*s,.032*s,3),dark);nose.rotation.x=Math.PI;nose.position.set(0,.065*s,.115*s);g.add(nose);
 const jaw=new THREE.Group();jaw.position.set(0,.03*s,.03*s);jaw.rotation.x=.4;g.add(jaw);const jb=add(new THREE.BoxGeometry(.088*s,.02*s,.09*s),boneMat,jaw,false);jb.position.set(0,-.01*s,.04*s);
 for(let t=0;t<7;t++){for(const [parentG,y,zz] of[[g,.018,.112],[jaw,.002,.082]]){const tooth=add(new THREE.BoxGeometry(.008*s,.014*s,.006*s),boneMat,parentG,false);tooth.position.set((t-3)*.0115*s,y*s-(parentG===jaw?.0:.0),zz*s*(parentG===jaw?1:1))}}
 return g}
/* v364 — cage thoracique anatomique : colonne du cou au bassin, 6 paires de côtes qui s'enroulent de la colonne vers le sternum
   (squelette couché sur le dos), plus petites en haut et en bas, inclinées vers le bassin. */
function ribcage(parent,s=1,n=6){const g=new THREE.Group();parent.add(g);
 const spine=new THREE.CatmullRomCurve3([V3(-.38*s,.03*s,0),V3(-.1*s,.042*s,.006*s),V3(.25*s,.04*s,-.006*s),V3(.6*s,.032*s,0)]);taper(spine,.022*s,.018*s,18,6,boneMat,g,false);
 for(let k=0;k<9;k++){const v=add(new THREE.CylinderGeometry(.022*s,.022*s,.022*s,7),boneMat,g,false);v.rotation.z=Math.PI/2;v.position.set((-.34+k*.115)*s,.036*s,0)}
 const x0=-.02,dx=.07;for(let i=0;i<n;i++){const x=(x0+i*dx)*s,t=i/(n-1),f=.72+.28*Math.sin(Math.PI*(.25+t*.75)),H=.11*s*f,W=.14*s*f;
  for(const sz of[-1,1]){const pts=[];for(let k=0;k<=8;k++){const a=k/8*Math.PI*.93;pts.push(V3(x+Math.sin(a)*.045*s,.04*s+H*(1-Math.cos(a)),sz*W*Math.sin(a)*(k===8?.9:1)))}taper(new THREE.CatmullRomCurve3(pts),.01*s,.0075*s,12,5,boneMat,g,false)}}
 const st=add(new THREE.BoxGeometry((n-1)*dx*s*.9,.012*s,.022*s),boneMat,g,false);st.position.set((x0+(n-1)*dx*.45+.04)*s,.04*s+.22*s*.97,0);
 // clavicules
 for(const sz of[-1,1])longBone(g,V3(-.06*s,.12*s,sz*.02*s),V3(-.05*s,.09*s,sz*.13*s),.008*s);
 return g}
function pelvis(parent,s=1){const g=new THREE.Group();parent.add(g);for(const sz of[-1,1]){const w=add(new THREE.TorusGeometry(.065*s,.014*s,5,10,Math.PI*1.1),boneMat,g,false);w.rotation.set(Math.PI/2*.9,0,sz*.5);w.position.set(0,.05*s,sz*.055*s);w.scale.set(1,.9,.6)}const sac=add(new THREE.SphereGeometry(.03*s,6,5),boneMat,g,false);sac.position.set(-.03*s,.045*s,0);sac.scale.set(1,.6,1.3);return g}
function skeleton(x,z,ry,s=1,pose=0){const g=new THREE.Group();g.position.set(x,groundH(x,z)+.005,z);g.rotation.y=ry;root.add(g);
 const sk=skull(g,s*1.15);sk.position.set(-.44*s,0,0);sk.rotation.set(0,Math.PI/2+(rnd()-.5)*.5,(rnd()-.5)*.3);
 const rc=ribcage(g,s,pose===2?5:6);rc.position.x=0;if(pose===1)rc.rotation.x=.15;
 const pv=pelvis(g,s);pv.position.set(.62*s,0,0);pv.rotation.y=Math.PI/2;
 for(const sz of[-1,1]){const hip=V3(.62*s,.05*s,sz*.055*s),knee=V3(hip.x+(.3+rnd()*.12)*s,.04*s,sz*(.08+rnd()*.12)*s),foot=V3(knee.x+(.26+rnd()*.15)*s,.025*s,sz*(.1+rnd()*.25)*s);longBone(g,hip,knee,.017*s);longBone(g,knee,foot,.014*s)
  const sh=V3(-.02*s,.08*s,sz*.13*s),el=V3(sh.x+(.08+rnd()*.1)*s,.03*s,sz*(.2+rnd()*.1)*s),hand=V3(el.x+(rnd()-.2)*.2*s,.02*s,sz*(.22+rnd()*.15)*s);longBone(g,sh,el,.012*s);longBone(g,el,hand,.01*s)}
 if(pose===1){const sw=new THREE.Group();g.add(sw);const bl=add(new THREE.BoxGeometry(.5*s,.012*s,.04*s),mat(0x6b4a30,{metalness:.5,roughness:.6}),sw,false);bl.position.set(.1*s,.02*s,.25*s);const gd=add(new THREE.BoxGeometry(.03*s,.012*s,.14*s),mat(0x8a5a30,{metalness:.5}),sw,false);gd.position.set(-.16*s,.02*s,.25*s)}
 return g}
// Une main qui sort de la cendre.
function reachingHand(x,z){const g=new THREE.Group();g.position.set(x,groundH(x,z)-.02,z);g.rotation.y=rnd()*6;root.add(g);longBone(g,V3(0,0,0),V3(.05,.28,.03),.016);longBone(g,V3(.05,.28,.03),V3(.12,.42,.02),.012);for(let f=0;f<4;f++){const a=(f-1.5)*.26;longBone(g,V3(.12,.42,.02),V3(.12+Math.sin(a)*.08+.04,.5+Math.cos(a)*.05,.02+Math.sin(a)*.1),.006)}longBone(g,V3(.12,.42,.02),V3(.2,.46,-.03),.006)}
const bonePlaces=[[-5.9,-3.6,1],[5.8,-2.4,0],[-6.2,3.0,2],[2.9,-FZ+.9,0],[-2.4,FZ-.8,1],[6.0,3.8,0]];
bonePlaces.forEach(([x,z,pose])=>{for(let k=0;k<12&&nearFlow(x,z,.55);k++){x+=Math.sign(x||1)*.0+(rnd()-.5)*.9;z+=(rnd()-.5)*.9}if(outside(x,z)>1.2&&!nearFlow(x,z,.4))skeleton(x,z,rnd()*6.3,.95+rnd()*.3,pose)});
for(const [x,z] of[[-5.2,-1.6],[5.4,1.4]])if(!nearFlow(x,z,.3))reachingHand(x,z);
// Côte géante d'un dragon planté dans la cendre (au fond, à gauche).
{const g=new THREE.Group();g.position.set(-FX+.7,groundH(-FX+.7,-FZ+.8)-.05,-FZ+.8);g.rotation.y=.12;root.add(g);
 taper(new THREE.CatmullRomCurve3([V3(-.3,.05,0),V3(.6,.15,.05),V3(1.4,.1,-.05),V3(2.2,.06,0)]),.09,.06,16,6,boneMat,g,false);
 for(let i=0;i<5;i++){const x=i*.4,f=1-Math.abs(i-2)*.12;for(const side of[1]){const pts=[];for(let k=0;k<=7;k++){const a=k/7*Math.PI*.9;pts.push(V3(x+k*.01,Math.sin(a)*.95*f+.08,-Math.sin(a*.5)*.12))}taper(new THREE.CatmullRomCurve3(pts),.06,.03,12,5,boneMat,g,false)}}
}
// Fumerolles : petits cratères qui sifflent de la vapeur, lueur rouge au fond des fissures.
const fumarole=[];
function vent2(x,z,s=1){const y=groundH(x,z);const cone=add(new THREE.ConeGeometry(.26*s,.2*s,9,1,true),mat(0x4a3d3a,{flatShading:true,side:THREE.DoubleSide}),root,false);cone.position.set(x,y+.08*s,z);const crack=new THREE.Mesh(new THREE.CircleGeometry(.1*s,10),new THREE.MeshBasicMaterial({color:0xff5a1a}));crack.rotation.x=-Math.PI/2;crack.position.set(x,y+.16*s,z);root.add(crack);
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.55}));halo.position.set(x,y+.2*s,z);halo.scale.setScalar(.9*s);root.add(halo);fumarole.push(halo);smoke(x,y+.22*s,z,.75*s,software?2:4)}
for(let i=0;i<(software?5:12);i++){let x,z,k=0;do{x=(rnd()*2-1)*(FX-.5);z=(rnd()*2-1)*(FZ-.5);k++}while((outside(x,z)<1.45||groundH(x,z)<-.1)&&k<60);if(k<60)vent2(x,z,.7+rnd()*.7)}
updates.push((t,light,moving)=>{for(const h of fumarole)h.material.opacity=.4+(moving?Math.sin(t*3.1+h.position.x*2)*.18+Math.sin(t*9+h.position.z)*.06:0)});
/* v541 — reliques des terres brûlées modélisées (decor-kit) : obsidienne, cristaux de feu qui rougeoient, crânes et ossements,
   troncs morts calcinés. Ajoutés au décor dessiné ; posés seulement sur la rive, loin des coulées. */
{const pick=[],tryAt=(n,h,pack,ry)=>{let x,z,k=0;do{x=(rnd()*2-1)*(FX-.6);z=(rnd()*2-1)*(FZ-.6);k++}while((outside(x,z)<1.3||(h>.6&&Math.abs(x)<BX+.9)||groundH(x,z)<-.05||nearFlow(x,z,.4)||pick.some(p=>Math.hypot(p[1]-x,p[3]-z)<.7))&&k<60);if(k<60)pick.push([n,x,groundH(x,z)-.02,z,h,ry,{pack}])};
 for(let i=0;i<3;i++)tryAt('obsidienne',.26+rnd()*.1,'reliques');tryAt('crane',.2,'reliques');tryAt('os-a',.1,'reliques');tryAt('crane-pierres',.26,'sous-bois');tryAt('os-pierres',.22,'sous-bois');
 for(let i=0;i<3;i++)tryAt('arbre-mort',1.3+rnd()*.5,'coniferes');for(let i=0;i<4;i++)tryAt(i%2?'pierres-volcaniques':'roche-volcanique',.3+rnd()*.25,'pierres-volcaniques');/* v543 — roches de lave dont les veines ondulent */
 const by=k=>pick.filter(p=>p[6].pack===k);
 if(!software){addDecor(root,'village',by('village'),{size:2,material:m=>{m.emissiveMap=m.map;m.emissive.set(0xffffff);m.emissiveIntensity=.7}}).catch(()=>{});
  addDecor(root,'reliques',by('reliques'),{size:2,material:m=>m.color.setScalar(.7)}).catch(()=>{});addDecor(root,'sous-bois',by('sous-bois'),{size:2,material:m=>m.color.setScalar(.6)}).catch(()=>{});
  addDecor(root,'pierres-volcaniques',by('pierres-volcaniques'),{flow:'lave'}).catch(()=>{});
  /* v544 — chute de lave au fond entre les deux volcans, mares de roche en fusion sur les rives */
  addDecor(root,'coulee-lave',[['coulee-lave',FX-.75,groundH(FX-.75,1.4)-.1,1.4,1,-Math.PI/2]],{flow:'lave'})/* v545 — plus derrière le damier : sur le côté droit, plus basse */.catch(()=>{});
  addDecor(root,'sol-fusion',[[-6.05,.6],[6.1,-2.6],[-6.1,FZ-2.6]].filter(([x,z])=>!nearFlow(x,z,.3)).map(([x,z])=>['sol-fusion',x,groundH(x,z)-.06,z,.2,rnd()*6,{w:1.15}]),{flow:'lave'}).catch(()=>{});
  addDecor(root,'coniferes',by('coniferes'),{size:2,material:m=>m.color.setRGB(.32,.26,.24)}).catch(()=>{})}}
// Une seule lumière chaude, près du grand volcan (aucune en mode léger).
if(!software){const heat=new THREE.PointLight(0xff6a25,3.2,9,1.6);heat.position.set(-FX+1.5,2.2,VZ+.6);root.add(heat);updates.push((t,l,moving)=>{heat.intensity=3.2+(moving?Math.sin(t*1.7)*.5:0)})}
return{root,update(t,light,moving){for(const u of updates)u(t,light,moving)}};
}
