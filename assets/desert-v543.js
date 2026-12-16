/* v543 — Terrain « Le désert d'Alisk » : un damier de grès posé au milieu des dunes, à l'est de Dassom.
   Derrière : la grande pyramide d'or et son allée d'obélisques. À gauche : une oasis (eau qui miroite, roseaux, nénuphars, puits).
   À droite : un campement de caravaniers (tentes, sacs, feu de camp). Partout : colonnes et murs ensablés, rochers, arbres morts,
   touffes d'herbe sèche qui ondulent et du sable qui vole. Feu et Vent y sont favorisés (moteur du jeu).
   Les modèles viennent de decor-kit-v541.js ; en rendu logiciel, des formes dessinées les remplacent.
   Coordonnées réelles des cases (root.scale.z = 1/ZS appliqué par clearing-v105.js). */
import * as THREE from 'three';
import { addDecor, decorOr } from './decor-kit-v541.js?v=20270102-v544';
export function createDesert(world,software=false,rows=10,helpers={}){
const root=new THREE.Group();world.add(root);root.visible=false;
let seed=9127;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const HZ=rows/2,BX=4.3,BZ=HZ+.3,TOP=.2;
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.9,...extra});
const add=(geo,material,parent=root,shadow=!software)=>{const m=new THREE.Mesh(geo,material);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m};
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
const updates=[],cellX=x=>x-3.5,cellZ=y=>y-(rows-1)/2,outside=(x,z)=>Math.max(Math.abs(x)-BX,Math.abs(z)-BZ),dummy=new THREE.Object3D();
const dotTex=canvasTex(32,32,g=>{const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32)});
const glow=(color,size,op=.7)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(size);return s};

// Lieux : oasis à gauche, campement à droite, pyramide au fond.
const OA={x:-BX-2.7,z:-1.6,rx:1.55,rz:2.1},CAMP={x:BX+1.85,z:-.9},PYR={x:-.6,z:-BZ-6.2};
const inOasis=(x,z,m=0)=>Math.hypot((x-OA.x)/(OA.rx+m),(z-OA.z)/(OA.rz+m))<1;
// ---------- 1. Les dunes ----------
// Plat autour du damier, de l'oasis (creusée), du campement et du pied de la pyramide ; ailleurs les dunes montent avec la distance.
const flats=[[OA.x,OA.z,3.2],[CAMP.x,CAMP.z,2.6],[PYR.x,PYR.z,4.2],[PYR.x,(PYR.z-BZ)/2,1.6]];
const dunes=(x,z)=>{const d=outside(x,z);return d<.5?0:Math.min(1,(d-.5)*.3)*(.55*Math.sin(x*.42+z*.21+1.2)+.4*Math.sin(z*.55-x*.17)+.22*Math.sin((x+z)*.9)+.5)+Math.max(0,d-2.4)*.22};
const P2={x:PYR.x-6.2,z:PYR.z-2.2},plateau=[[P2.x,P2.z,3,dunes(P2.x,P2.z)]];// la petite pyramide : un replat à mi-hauteur de dune
function groundH(x,z){const d=outside(x,z);if(d<.5)return 0;
 let h=dunes(x,z);
 for(const [fx,fz,r] of flats){const k=Math.hypot(x-fx,z-fz)/r;if(k<1)h*=k*k*(3-2*k)}
 for(const [fx,fz,r,l] of plateau){const k=Math.hypot(x-fx,z-fz)/r;if(k<1){const e=k*k*(3-2*k);h=l+(h-l)*e}}
 const o=Math.hypot((x-OA.x)/OA.rx,(z-OA.z)/OA.rz);if(o<1.35)h-=.16*(1-Math.max(0,o-1)/.35);
 return h}
const sandTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);
 for(let i=0;i<46;i++){const y=rnd()*h;g.strokeStyle=rnd()<.5?'rgba(196,150,92,.16)':'rgba(255,236,196,.3)';g.lineWidth=1.5+rnd()*2.5;g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*.03+i)*6);g.stroke()}
 for(let i=0;i<3000;i++){const v=rnd();g.fillStyle=v<.5?'rgba(170,120,70,.35)':'rgba(255,240,210,.45)';g.fillRect(rnd()*w,rnd()*h,1.5,1.5)}});
sandTex.repeat.set(14,14);
{const S=96,seg=software?64:150,geo=new THREE.PlaneGeometry(S,S,seg,seg);geo.rotateX(-Math.PI/2);const p=geo.attributes.position,col=[],c=new THREE.Color(),green=new THREE.Color(0x7fa457),shade=new THREE.Color(0xc79a62);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=groundH(x,z);p.setY(i,y);c.set(0xffffff);
  const o=Math.hypot((x-OA.x)/(OA.rx+1.1),(z-OA.z)/(OA.rz+1.1));if(o<1)c.lerp(green,Math.min(1,(1-o)*2.2)*.75);
  col.push(c.r,c.g,c.b)}
 geo.computeVertexNormals();
 // Ombrage des dunes peint dans les couleurs : versants au soleil dorés, versants à l'ombre ocre (le relief se lit même de haut).
 const nrm=geo.attributes.normal,base=new THREE.Color(0xe2bd80),lit=new THREE.Color(0xf6dcaa),dark=new THREE.Color(0xb98447),L=new THREE.Vector3(-.55,.62,-.56).normalize(),n=new THREE.Vector3();
 for(let i=0;i<p.count;i++){n.fromBufferAttribute(nrm,i);const k=(n.dot(L)-.62)*3.2;c.setRGB(col[i*3],col[i*3+1],col[i*3+2]);const b=base.clone().lerp(k>0?lit:dark,Math.min(1,Math.abs(k)));col[i*3]=c.r*b.r;col[i*3+1]=c.g*b.g;col[i*3+2]=c.b*b.b}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 const sand=add(geo,mat(0xffffff,{map:sandTex,vertexColors:true,roughness:1}),root,false);sand.position.y=-.002}

// ---------- 2. Le damier de grès, cerclé d'une frise sombre incrustée de turquoise ----------
const slabTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let i=0;i<220;i++){g.fillStyle=`rgba(${150+rnd()*60},${110+rnd()*50},${70+rnd()*40},.18)`;g.fillRect(rnd()*w,rnd()*h,2+rnd()*5,1+rnd()*2)}
 for(let i=0;i<4;i++){g.strokeStyle='rgba(150,105,60,.22)';g.lineWidth=1;g.beginPath();const y=rnd()*h;g.moveTo(0,y);g.lineTo(w,y+(rnd()-.5)*30);g.stroke()}
 g.strokeStyle='rgba(120,80,40,.5)';g.lineWidth=5;g.strokeRect(3,3,w-6,h-6);g.strokeStyle='rgba(255,245,220,.5)';g.lineWidth=2;g.strokeRect(9,9,w-18,h-18)});
const plinth=add(new THREE.BoxGeometry(BX*2,.5,BZ*2),mat(0xd2ac74));plinth.position.y=TOP-.31;
const slabs=new THREE.InstancedMesh(new THREE.BoxGeometry(.95,.1,.95).translate(0,-.05,0),mat(0xffffff,{map:slabTex,roughness:.8}),8*rows);let si=0;
for(let y=0;y<rows;y++)for(let x=0;x<8;x++){dummy.position.set(cellX(x),TOP,cellZ(y));dummy.rotation.set(0,0,0);dummy.updateMatrix();slabs.setMatrixAt(si,dummy.matrix);const c=new THREE.Color((x+y)%2?0xf3dcae:0xd8ae74);c.offsetHSL((rnd()-.5)*.015,0,(rnd()-.5)*.03);slabs.setColorAt(si++,c)}
slabs.castShadow=false;slabs.receiveShadow=true;root.add(slabs);
const frieze=mat(0x8c5a32,{roughness:.85}),inlay=mat(0x36b5ad,{roughness:.35,metalness:.2}),goldM=mat(0xe2b45a,{metalness:.7,roughness:.32});
for(const s of[-1,1]){const a=add(new THREE.BoxGeometry(BX*2+.24,.14,.14),frieze);a.position.set(0,TOP-.03,s*(BZ+.05));const b=add(new THREE.BoxGeometry(.14,.14,BZ*2+.24),frieze);b.position.set(s*(BX+.05),TOP-.03,0);
 const ia=add(new THREE.BoxGeometry(BX*2+.1,.02,.05),inlay,root,false);ia.position.set(0,TOP+.045,s*(BZ+.05));const ib=add(new THREE.BoxGeometry(.05,.02,BZ*2+.1),inlay,root,false);ib.position.set(s*(BX+.05),TOP+.045,0)}
for(const sx of[-1,1])for(const sz of[-1,1]){const k=add(new THREE.BoxGeometry(.3,.26,.3),frieze);k.position.set(sx*(BX+.05),TOP+.02,sz*(BZ+.05));const cap=add(new THREE.ConeGeometry(.17,.2,4),goldM);cap.rotation.y=Math.PI/4;cap.position.set(sx*(BX+.05),TOP+.25,sz*(BZ+.05))}

// ---------- 3. Ciel brûlant : bleu profond en haut, or pâle à l'horizon, soleil voilé ----------
{const R=48,geo=new THREE.SphereGeometry(R,32,20),P=geo.attributes.position,col=[],c=new THREE.Color(),
  stops=[[-1,0xf0d4a2],[-.05,0xf0d4a2],[.08,0xf3e6c8],[.3,0x9cc6ec],[1,0x3f7fd2]];
 for(let i=0;i<P.count;i++){const t=P.getY(i)/R;let k=0;while(k<stops.length-2&&t>stops[k+1][0])k++;const [a,ca]=stops[k],[b,cb]=stops[k+1];c.set(ca).lerp(new THREE.Color(cb),Math.min(1,Math.max(0,(t-a)/(b-a))));col.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 const dome=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));dome.renderOrder=-10;dome.userData.noBake=true;root.add(dome);
 const sunG=glow(0xfff1c8,9,.75);sunG.material.fog=false;sunG.position.set(-14,13,-34);root.add(sunG);const sunC=glow(0xffffff,3.2,1);sunC.material.fog=false;sunC.position.copy(sunG.position);root.add(sunC)}

// ---------- 4. L'oasis : eau qui miroite (deux couches qui glissent), berge verte ----------
const waterTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#3fa6b4';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.strokeStyle=rnd()<.5?'rgba(120,215,220,.45)':'rgba(30,120,140,.4)';g.lineWidth=2+rnd()*3;g.beginPath();const x=rnd()*w,y=rnd()*h,r=8+rnd()*26;g.arc(x,y,r,rnd()*3,rnd()*3+2);g.stroke()}});
const glintTex=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<120;i++){g.strokeStyle=`rgba(255,255,255,${.25+rnd()*.55})`;g.lineWidth=1+rnd()*1.6;g.beginPath();const x=rnd()*w,y=rnd()*h;g.moveTo(x,y);g.quadraticCurveTo(x+6+rnd()*8,y-3,x+14+rnd()*12,y);g.stroke()}});
waterTex.repeat.set(2,2.6);glintTex.repeat.set(2.4,3);
{const shape=new THREE.Shape(),N=48;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,r=1+Math.sin(a*3+.7)*.06+Math.sin(a*5)*.04,x=Math.cos(a)*OA.rx*r,z=Math.sin(a)*OA.rz*r;i?shape.lineTo(x,z):shape.moveTo(x,z)}
 const geo=new THREE.ShapeGeometry(shape,8);geo.rotateX(Math.PI/2);
 const water=add(geo,new THREE.MeshStandardMaterial({color:0xffffff,map:waterTex,roughness:.12,metalness:.1,transparent:true,opacity:.92,side:THREE.DoubleSide}),root,false);water.position.set(OA.x,-.07,OA.z);
 const glint=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:glintTex,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));glint.position.set(OA.x,-.06,OA.z);root.add(glint);
 updates.push((t,l,moving)=>{if(moving){waterTex.offset.set(t*.012,t*.02);glintTex.offset.set(-t*.035,t*.018);glint.material.opacity=.45+Math.sin(t*1.3)*.12}})}

// ---------- 5. Touffes d'herbe sèche (dessinées) qui ondulent au vent ----------
const tufts=[];{const blade=[];for(let k=0;k<9;k++){const a=k/9*Math.PI*2+rnd()*.4,lean=.18+rnd()*.2,h=.32+rnd()*.22,g=new THREE.ConeGeometry(.022,h,3,1,true);g.translate(0,h/2,0);g.rotateZ(-lean);g.rotateY(a);g.translate(Math.cos(a)*.05,0,-Math.sin(a)*.05);blade.push(g)}
 const geo=mergeGeos(blade),M=software?18:64,inst=new THREE.InstancedMesh(geo,mat(0xd9b46a,{roughness:1,side:THREE.DoubleSide}),M);
 for(let i=0;i<M;i++){let x,z,k=0;do{x=(rnd()*2-1)*11;z=(rnd()*2-1)*11.5;k++}while((outside(x,z)<.5||inOasis(x,z,.3)||Math.hypot(x-CAMP.x,z-CAMP.z)<1.6||Math.hypot(x-PYR.x,z-PYR.z)<3.4)&&k<40);
  const s=.7+rnd()*.7,c=new THREE.Color(0xd9b46a).lerp(new THREE.Color(rnd()<.5?0xb98d4c:0xefd59a),rnd()*.6);tufts.push({x,z,y:groundH(x,z)-.02,s,p:rnd()*6,r:rnd()*6});inst.setColorAt(i,c)}
 const setT=t=>{tufts.forEach((T,i)=>{dummy.position.set(T.x,T.y,T.z);dummy.rotation.set(Math.sin(t*1.7+T.p)*.09,T.r,Math.sin(t*1.3+T.p)*.12+.04);dummy.scale.setScalar(T.s);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix)});inst.instanceMatrix.needsUpdate=true};
 setT(0);inst.castShadow=false;inst.receiveShadow=true;inst.userData.noBake=true;root.add(inst);
 updates.push((t,l,moving)=>{if(moving)setT(t)})}
function mergeGeos(list){let nv=0,ni=0;for(const g of list){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
 const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),idx=[];let v=0;for(const g of list){pos.set(g.attributes.position.array,v*3);nor.set(g.attributes.normal.array,v*3);const I=g.index;if(I)for(let k=0;k<I.count;k++)idx.push(I.getX(k)+v);v+=g.attributes.position.count}
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(pos,3));out.setAttribute('normal',new THREE.BufferAttribute(nor,3));out.setIndex(idx);return out}

// ---------- 6. Les modèles : pyramide, obélisques, oasis, campement, ruines ensablées ----------
const deco=new THREE.Group();deco.userData.noBake=true;root.add(deco);
const on=(n,x,z,h,ry,o)=>[n,x,groundH(x,z)-.03,z,h,ry,o];
// Gros objets sur une pente : posés sur le point le plus bas de leur emprise (rien ne flotte), le reste s'enfonce dans le sable.
// v544 — Rochers : posés à plat sur la pente (inclinés comme le sable sous eux), à peine enfoncés : rien ne flotte, rien ne disparaît.
const rock=(n,x,z,h,ry=rnd()*6.28)=>{const e=.25,gx=(groundH(x+e,z)-groundH(x-e,z))/(2*e),gz=(groundH(x,z+e)-groundH(x,z-e))/(2*e),N=new THREE.Vector3(-gx,1,-gz).normalize(),c=Math.cos(-ry),s2=Math.sin(-ry),lx=N.x*c+N.z*s2,lz=-N.x*s2+N.z*c,b=-Math.asin(Math.max(-.5,Math.min(.5,lx))),a=Math.asin(Math.max(-.5,Math.min(.5,lz/Math.cos(b))));return[n,x,groundH(x,z)-.015-h*.04,z,h,ry,{tilt:[a,b]}]};
const low=(n,x,z,h,ry,o,r=1)=>{let y=Infinity;for(let a=0;a<8;a++)y=Math.min(y,groundH(x+Math.cos(a*.785)*r,z+Math.sin(a*.785)*r));return[n,x,Math.min(y,groundH(x,z))-.04,z,h,ry,o]};
const SAND=0xf2cf94,PALE=0xf4e2c0;
// Pyramide (et une petite sœur plus lointaine, d'un grès plus pâle), avec secours dessiné.
const drawnPyr=(x,z,h,c)=>{const p=add(new THREE.ConeGeometry(h*.82,h,4),mat(c,{flatShading:true}),root,!software);p.rotation.y=Math.PI/4;p.position.set(x,groundH(x,z)+h/2-.05,z)};
decorOr(()=>addDecor(deco,'pyramide',[on('pyramide',PYR.x,PYR.z,4.6,0),on('pyramide',P2.x,P2.z,2.6,.3,{tint:PALE})],{software}),()=>{drawnPyr(PYR.x,PYR.z,4.6,0xe2a450);drawnPyr(P2.x,P2.z,2.6,0xe8cf9c)});
// Allée dallée qui mène du damier à la porte de la pyramide, bordée d'obélisques.
{const dm=mat(0xe7cc98,{roughness:.85}),z0=-BZ-.35,z1=PYR.z+2.1;for(let z=z0,i=0;z>z1;z-=.62,i++){const d=add(new THREE.BoxGeometry(1.1+(i%2)*.08,.06,.56),dm,root,false);d.position.set(PYR.x+(rnd()-.5)*.05,groundH(PYR.x,z)+.01,z);d.rotation.y=(rnd()-.5)*.06}}
decorOr(()=>addDecor(deco,'obelisque',[on('obelisque',PYR.x-1.15,-BZ-1.2,1.9,0),on('obelisque',PYR.x+1.15,-BZ-1.2,1.9,0),on('obelisque',PYR.x-1.15,PYR.z+2.6,1.5,0),on('obelisque',PYR.x+1.15,PYR.z+2.6,1.5,0)],{software}),
 ()=>{for(const [x,z,h] of[[PYR.x-1.15,-BZ-1.2,1.9],[PYR.x+1.15,-BZ-1.2,1.9]]){const o=add(new THREE.CylinderGeometry(.08,.17,h,4),mat(0xd99a4e,{flatShading:true}));o.position.set(x,h/2,z);o.rotation.y=Math.PI/4}});
// Tentes du campement (secours : cônes de toile).
decorOr(()=>addDecor(deco,'divers',[on('tente-a',CAMP.x+.5,CAMP.z-1.4,1.25,-.5),on('tente-b',CAMP.x+1.3,CAMP.z+.6,1.05,-1.9),on('bache',CAMP.x-.4,CAMP.z+1.7,.8,-.2)],{software}),
 ()=>{for(const [x,z] of[[CAMP.x+.5,CAMP.z-1.4],[CAMP.x+1.3,CAMP.z+.6]]){const t=add(new THREE.ConeGeometry(.7,1.1,4),mat(0xead6b0,{flatShading:true}));t.position.set(x,.55,z)}});
if(!software){
 const opt=a=>a.filter(it=>outside(it[1],it[3])>.45);
 // Oasis : puits couvert, roseaux, feuillages, nénuphars et deux arbres
 addDecor(deco,'puits',[on('puits-couvert',OA.x+.4,OA.z-OA.rz-1,1.25,.5)]).catch(()=>{});
 // v544 — de vrais palmiers autour de l'oasis
 addDecor(deco,'palmier',opt([on('palmier',OA.x-1.25,OA.z+.3,3,1),on('palmier',OA.x-.9,OA.z-1.5,2.5,2.4),on('palmier',OA.x+1.2,OA.z+OA.rz+.15,2.3,4),on('palmier',OA.x-1.6,OA.z+2,2,.3)])).catch(()=>{});
 addDecor(deco,'nenuphars',[[ 'nenuphars',OA.x-.3,-.06,OA.z+.5,0,.4,{w:1.1}],['nenuphar',OA.x+.5,-.06,OA.z-.7,0,1.2,{w:.42}],['nenuphars',OA.x+.2,-.06,OA.z+1.3,0,2.2,{w:.8}]],{shadow:false}).catch(()=>{});
 const ring=(n,list)=>{const out=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2+rnd()*.4,r=1.04+rnd()*.12,x=OA.x+Math.cos(a)*OA.rx*r,z=OA.z+Math.sin(a)*OA.rz*r;if(outside(x,z)>.5)out.push(on(list[i%list.length],x,z,.32+rnd()*.25))}return out};
 addDecor(deco,'feuillage-marais',ring(13,['herbe-marais-a','feuillage-a','herbe-marais-c','pousse-marais','herbe-marais-e','feuillage-d','herbe-marais-b']),{material:m=>m.color.setRGB(.8,.95,.72)}).catch(()=>{});
 addDecor(deco,'marais',ring(5,['roseaux-a','roseaux-b']).map(it=>(it[4]=.55,it)),{material:m=>m.color.setRGB(.78,.88,.62)}).catch(()=>{});
 // Campement : sacs, caisses, tonneaux, feu de camp (flammes qui dansent)
 addDecor(deco,'tas-sacs',[on('tas-sacs',CAMP.x+1.6,CAMP.z-.5,.55,.8)]).catch(()=>{});
 addDecor(deco,'sacs',[on('sac-a',CAMP.x-.1,CAMP.z-1.5,.32,.3),on('sac-c',CAMP.x+.15,CAMP.z-1.75,.28,2)]).catch(()=>{});
 addDecor(deco,'divers',[on('caisse-d',CAMP.x-.5,CAMP.z+.9,.36,.4)]).catch(()=>{});
 addDecor(deco,'village',[on('tonneau',CAMP.x+.6,CAMP.z+1.5,.42,0),on('jarre-rouge',CAMP.x-.7,CAMP.z-.9,.3,0),on('jarre',CAMP.x-.55,CAMP.z-.6,.26,0)]).catch(()=>{});
 addDecor(deco,'feu-camp',[on('feu-camp',CAMP.x-.1,CAMP.z,.42,0)]).catch(()=>{});
 // Ruines ensablées : colonnes, murs et stèles du grès local
 addDecor(deco,'sanctuaire',opt([on('colonne-a',-BX-1.3,-BZ+.3,1.9,0),on('colonne-brisee',-BX-1.1,BZ-1.4,.9,.6),on('colonne-b',BX+1.2,-BZ-.6,1.4,0),on('colonne-brisee',BX+.95,BZ-3.2,.75,2.3),rock('rochers-sable',BX+2.6,BZ-.8,.55,1),rock('rochers-sable',-BX-3.6,BZ+.3,.5,2.4)]),{material:m=>m.color.setHex(SAND)}).catch(()=>{});
 addDecor(deco,'divers',opt([on('mur-ruine-c',-BX-1.4,-BZ-1.3,1.1,.4),on('mur-ruine-a',BX+2.3,-BZ-1.6,.85,-.5),on('menhir',-BX-4.4,-BZ-.8,1.1,.8),on('dalles-blanches',BX+1.1,BZ-1.6,.22,.4),on('mur-ruine-b',-BX-1.2,BZ+.6,.6,2.6)]),{material:m=>m.color.setHex(SAND)}).catch(()=>{});
 // Rochers ensablés et arbres morts, plus loin dans les dunes
 const rocks=[[ 'roche-sable-b',-2.1,0,BZ+2.6,.8,.4],['dalle-sable',2.6,0,BZ+3.4,.35,1.2],['roche-sable-c',-4.9,0,BZ+1.4,.6,2]].map(([n,x,,z,h,r])=>rock(n,x,z,h,r)),ROCK=['roche-sable-a','roche-sable-b','roche-sable-c','dalle-sable'];
 for(let i=0;i<14;i++){let x,z,k=0;do{const a=rnd()*Math.PI*2,r=6.2+rnd()*5;x=Math.cos(a)*r*1.05;z=Math.sin(a)*r-1;k++}while((outside(x,z)<1.2||inOasis(x,z,1)||Math.hypot(x-CAMP.x,z-CAMP.z)<2.4||Math.hypot(x-PYR.x,z-PYR.z)<3.6||Math.abs(x-PYR.x)<1.6&&z<-BZ&&z>PYR.z)&&k<50);if(k<50)rocks.push(rock(ROCK[i%4],x,z,i%4===3?.3:.45+rnd()*.65))}
 addDecor(deco,'roches-sable',rocks,{material:m=>m.color.setRGB(1.02,.94,.82)}).catch(()=>{});
 // Au premier plan : une colonne couchée à moitié ensablée et des ossements blanchis
 addDecor(deco,'sanctuaire',[on('colonne-brisee',-.6,BZ+1.9,.55,1.4,{tilt:[0,1.45]})],{material:m=>m.color.setHex(SAND)}).catch(()=>{});
 // Au premier plan à droite : l'ancienne porte de la cité ensevelie (deux colonnes, un pan de mur, un linteau tombé)
 addDecor(deco,'sanctuaire',[low('colonne-a',3.3,BZ+3.3,2.1,0,undefined,.3),low('colonne-b',5.1,BZ+2.5,1.7,0,undefined,.3),low('muret-angle-c',4.4,BZ+4.6,.55,2.6,undefined,.5)],{material:m=>m.color.setHex(SAND)}).catch(()=>{});
 addDecor(deco,'divers',[on('mur-ruine-d',-3.6,BZ+4.4,.9,.9),on('menhir',-1.9,BZ+5.4,.8,2.1)],{material:m=>m.color.setHex(SAND)}).catch(()=>{});
 // Plus bas dans les dunes : un éperon rocheux, un arbre mort et un squelette de bête
 addDecor(deco,'roches-sable',[rock('roche-sable-b',.6,BZ+6.4,1.2,.8),rock('roche-sable-a',1.7,BZ+6.9,.7,2),rock('roche-sable-c',-.3,BZ+7.2,.55,3)],{material:m=>m.color.setRGB(1.02,.94,.82)}).catch(()=>{});
 addDecor(deco,'divers',[low('arbre-sec-c',2.3,BZ+5.8,1.5,.3,undefined,.2)],{material:m=>m.color.setRGB(1.05,.98,.9)}).catch(()=>{});
 addDecor(deco,'reliques',[on('os-a',-.9,BZ+6,.07,.2),on('crane',-1.2,BZ+5.7,.15,1.1)],{size:2}).catch(()=>{});
 addDecor(deco,'reliques',[on('crane',.9,BZ+2.3,.16,-.6),on('os-a',1.3,BZ+2.1,.06,.9),on('branches',-3.2,BZ+2.9,.12,.4)],{size:2}).catch(()=>{});
 const dead=[[-BX-1.6,BZ+2.2],[-BX-2.2,BZ-3.4],[BX+4.2,-BZ+.2],[-BX-5.8,-BZ-2.2],[BX+1.6,BZ+2.8]].filter(([x,z])=>!(x>1.5&&z>BZ-1.2)).map(([x,z],i)=>on('arbre-sec-'+'abcdef'[i],x,z,1.3+rnd()*.5));
 addDecor(deco,'divers',dead,{material:m=>m.color.setRGB(1.05,.98,.9)}).catch(()=>{});
}
// Lueur du feu de camp
const fire=glow(0xff9a3c,1.1,.75);fire.position.set(CAMP.x-.1,.45,CAMP.z);root.add(fire);
if(!software){const fl=new THREE.PointLight(0xff9a50,1.2,4,1.6);fl.position.set(CAMP.x-.1,.7,CAMP.z);root.add(fl);updates.push((t,l,moving)=>{if(moving){const f=.85+Math.sin(t*9)*.08+Math.sin(t*23)*.06;fl.intensity=1.2*f;fire.material.opacity=.65*f;fire.scale.setScalar(1.05+Math.sin(t*7)*.08)}})}

// ---------- 7. Sable qui vole au ras des dunes ----------
const NM=software?30:110,sgeo=new THREE.BufferGeometry(),sp=new Float32Array(NM*3),sd=[];for(let i=0;i<NM;i++)sd.push({x:(rnd()*2-1)*13,z:(rnd()*2-1)*11-1,y:.1+rnd()*1.1,v:1.2+rnd()*1.6,p:rnd()*6});
sgeo.setAttribute('position',new THREE.BufferAttribute(sp,3));
const grains=new THREE.Points(sgeo,new THREE.PointsMaterial({map:dotTex,color:0xf6deb0,size:.07,transparent:true,opacity:.75,depthWrite:false}));grains.userData.noBake=true;root.add(grains);
let lastT=0;updates.push((t,l,moving)=>{const dt=Math.min(.1,Math.max(0,t-lastT));lastT=t;for(let i=0;i<NM;i++){const d=sd[i];if(moving){d.x+=d.v*dt;if(d.x>13)d.x=-13}sp[i*3]=d.x;sp[i*3+1]=d.y+groundH(d.x,d.z)+Math.sin((moving?t:0)*2+d.p)*.06;sp[i*3+2]=d.z+Math.sin(d.x*.4+d.p)*.3}sgeo.attributes.position.needsUpdate=true});

return{root,update(t,light,moving){for(const u of updates)u(t,light,moving)}};
}
