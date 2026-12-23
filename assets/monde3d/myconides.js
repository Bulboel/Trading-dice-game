// Chapitre II — la caverne des myconides : un lieu intérieur séparé (comme la mine), sous le quartier des brumes de Dassom.
// On y entre par le tunnel du grand escalier. Petite et riche : une placette autour d'un grand champignon-arbre luminescent,
// quatre habitations tournées vers un chemin de pierre, lanternes, plantes lumineuses et stalagmites bleues.
// Les parois sont de vraies parois de roche modélisées (paroi-caverne-myconides), de la hauteur du plafond, sur tout le pourtour.
export const FICHIERS_MYCO=['paroi-caverne-myconides','maison-champignon-myconides-a','maison-champignon-myconides-b-lod','maison-arbre-myconides-lod','champignon-myconides','lanterne-champignon','lanterne-champignon-lod','plantes-lumineuses-brumes-lod','plantes-lumineuses-brumes','stalagmite-bleue','champignon-lumineux','champignon-geant','champignon-corail','mousse-verte','mousse-verte-hi','sol-moussu','pilier-roche-volcanique'];

export function caverneMyconides(C){
  const {T,makeUnder,rockMap,Q}=C;
  const H=9,ox=700,oz=1100,TREE=[0,20];
  // ---- le chemin : segments et anneau autour de l'arbre ----
  const TREE_R=5.2,SEG=[[0,-4,0,13],[0,13,-5.6,11.2],[0,13,5.6,10.4],[-4.4,22.5,-6.4,24],[4.4,22.5,6,25],[0,25,0,31]];
  const segD=(x,z,[a,b,c,d])=>{const e=c-a,f=d-b,t=Math.max(0,Math.min(1,((x-a)*e+(z-b)*f)/(e*e+f*f||1)));return Math.hypot(x-a-e*t,z-b-f*t)};
  const pathD=(x,z)=>Math.min(Math.abs(Math.hypot(x-TREE[0],z-TREE[1])-TREE_R),...SEG.map(s=>segD(x,z,s)));
  // ---- matières : le sol est la vraie texture de sol-moussu (modèle de Jo) ; le chemin est un ruban de dalles aux bords nets ----
  const rnd=(n=>()=>(n=n*16807%2147483647)/2147483647)(41);
  const dalles=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#2b2a27';g.fillRect(0,0,512,512);
    for(let j=0;j<4;j++){let x=-(j%2)*60;while(x<512){const w=104+rnd()*50,l=40+rnd()*10;g.fillStyle=`hsl(${38+rnd()*10},${10+rnd()*10}%,${l}%)`;g.beginPath();g.roundRect(x+4,j*128+4,w-8,120,10);g.fill();
        g.fillStyle='rgba(255,255,255,.13)';g.fillRect(x+9,j*128+8,w-18,5);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x+9,j*128+112,w-18,6);
        for(let k=0;k<26;k++){g.fillStyle=`rgba(40,36,30,${.05+rnd()*.1})`;g.fillRect(x+8+rnd()*(w-16),j*128+8+rnd()*108,2+rnd()*5,2+rnd()*4)}x+=w}}
    const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})();
  const mousse=new T.Color(0x93bda4),tmp=new T.Color();
  // ---- la forme : tunnel d'entrée, grande salle ronde, deux alcôves, fond ----
  const caps=[[0,-5,0,2,2.1],[0,16,0,16,13.5],[-13,21,-13,21,5.5],[13.5,17,13.5,17,5],[0,31,0,31,6.2]];
  const SOL=rockMap('sol-moussu');SOL.repeat.set(2.6,2.6);
  const U=makeUnder({id:'myco',name:'La caverne des myconides',ox,oz,H,flat:true,jit:.35,wob:1.1,rock:0x66b8a2,ceil:0x2c4a42,floor:0xffffff,map:SOL,
    wallTex:{map:rockMap('paroi-caverne-myconides'),u:7,v:7,emi:0},
    tint:(x,z)=>tmp.copy(mousse).multiplyScalar(.9+.1*Math.abs(Math.sin(Math.floor(x/3)*7.3+Math.floor(z/3)*4.1))),
    caps,exits:[{lx:0,lz:-4.6,r:1.8,to:'descalier',tx:0,tz:-31,dir:0}],m:(x,y)=>[x,y],mapAt:[0,0]});
  U.ambC=0xb8ffe0;U.ambI=1.15;U.fogC=0x07150f;U.fogN=8;U.fogF=62;
  const P=U.P,glow=U.glow,light=U.light,inside=(x,z)=>U.cell(ox+x,oz+z);
  // ---- vraies parois : tout le pourtour, de la hauteur du plafond ; seules les plus proches du héros sont montrées ----
  const rockMat=new Map,teinte=o=>{o.traverse(m=>{if(m.isMesh){if(!rockMat.has(m.material)){const c=m.material.clone();c.color.setRGB(.36,.78,.66);c.side=T.DoubleSide;if(c.emissive){c.emissive.setRGB(.06,.17,.13);c.emissiveMap=c.map;c.emissiveIntensity=1}rockMat.set(m.material,c)}m.material=rockMat.get(m.material)}});return o};
  const panneaux=[];
  {const pts=[];
   for(let z=-8;z<=40;z+=.5)for(let x=-22;x<=22;x+=.5){if(!inside(x,z))continue;
     for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let d=0;while(d<3&&inside(x+dx*d,z+dz*d))d+=.25;if(d>=3||d<.5)continue;
       if(!inside(x-dx*.5,z-dz*.5)&&false)continue;pts.push([x+dx*(d-.1),z+dz*(d-.1),dx,dz])}}
   const sp=3.9,placed=[];pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
   for(const p of pts){const spp=p[1]<3.5&&Math.abs(p[0])<3?2.7:sp; // dans le tunnel d'entrée les panneaux sont plus serrés : plus de pan de mur lisse entre deux
    if(placed.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<spp))continue;placed.push(p)}
   for(const [x,z,dx,dz] of placed){const o=teinte(P('paroi-caverne-myconides',H+.7,x-dx*.45,z-dz*.45,{rot:Math.atan2(-dx,-dz)+PANNEAU_ROT,y:-.1}));panneaux.push([o,x,z])}
  }
  // ---- le chemin : rubans de dalles (segments + anneau), posés à plat, bords nets ----
  {const P3=[],UV=[],tri=(a,b,c)=>{if((b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])<0)[b,c]=[c,b];for(const q of [a,b,c]){P3.push(q[0],.05,q[1]);UV.push(q[0]/2.6,q[1]/2.6)}},HW=1.25;
   const ribbon=([a,b,c,d])=>{const L=Math.hypot(c-a,d-b),ux=(c-a)/L,uz=(d-b)/L,px=-uz*HW,pz=ux*HW;const A=[a+px,b+pz],B=[a-px,b-pz],Cc=[c-px,d-pz],D=[c+px,d+pz];tri(A,B,Cc);tri(A,Cc,D)};
   for(const sg of SEG)ribbon(sg);
   const N=72,r0=TREE_R-HW,r1=TREE_R+HW;for(let i=0;i<N;i++){const a0=i/N*6.2832,a1=(i+1)/N*6.2832,q=(r,a)=>[TREE[0]+Math.sin(a)*r,TREE[1]+Math.cos(a)*r];tri(q(r0,a0),q(r1,a0),q(r1,a1));tri(q(r0,a0),q(r1,a1),q(r0,a1))}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P3,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setAttribute('normal',new T.Float32BufferAttribute(P3.map((v,i)=>i%3===1?1:0),3));
   const m=new T.Mesh(g,new T.MeshStandardMaterial({map:dalles,color:0x8a8f88,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide}));U.group.add(m)}
  const grosses=[],G=(f,h,x,z,o)=>{const m=P(f,h,x,z,o);m.traverse(q=>{if(q.isMesh&&q.material){q.material=q.material.clone();const k=q.material;if(k.map){k.emissive=new T.Color(0x8fb5a0);k.emissiveMap=k.map;k.emissiveIntensity=.5}}});grosses.push([m,x,z]);return m};
  // ---- l'arbre-champignon luminescent au centre ----
  G('champignon-myconides',8.2,TREE[0],TREE[1],{r:2.1,rot:.5});
  glow(TREE[0],6.2,TREE[1],0x7fffe0,16,.5);glow(TREE[0],1.2,TREE[1],0x6fe8ff,9,.55);
  light(TREE[0],4,TREE[1]-2.5,0x7fffe0,125);light(TREE[0]-3,3,TREE[1]+3,0x9a7cff,70);
  // ---- les maisons, portes tournées vers le chemin ----
  const face=(x,z,tx,tz)=>Math.atan2(tx-x,tz-z)+MAISON_ROT;
  G('maison-champignon-myconides-a',7,-8.8,10.6,{rot:face(-8.8,10.6,-5.6,11.2),r:3.0});
  G('maison-arbre-myconides-lod',8,9.4,9.4,{rot:face(9.4,9.4,5.6,10.4),r:3.2});
  G('maison-champignon-myconides-b-lod',8.6,-9.4,25.4,{rot:face(-9.4,25.4,-6.4,24),r:3.4});
  G('maison-champignon-myconides-a',7,9,26.6,{rot:face(9,26.6,6,25),r:3.0});
  for(const [x,z,c] of [[-6.4,12.6,0xffcf8a],[6.4,11.7,0xffcf8a],[-6.8,25.4,0xffcf8a],[6.6,26.2,0xffcf8a]]){glow(x,2.2,z,c,2.6,.6);light(x,2.2,z,c,45)}
  // ---- lanternes le long du chemin, de part et d'autre, face à face ----
  let LANT=null;C.node('lanterne-champignon').traverse(o=>{if(o.isMesh&&!LANT)LANT=o.material});
  const lan=(x,z,sg)=>{const l=P('lanterne-champignon-lod',1.5,x,z,{rot:sg>0?-Math.PI/2:Math.PI/2});l.traverse(m=>{if(m.isMesh)m.material=LANT});const f=glow(x,1.4,z,0x5fd8b4,1.7,.65);U.flames.push([f,Math.random()*6])};
  for(const z of [1,5,9])for(const sg of [-1,1])lan(sg*1.9,z);
  for(let k=0;k<6;k++){const a=k/6*Math.PI*2+.3,x=TREE[0]+Math.sin(a)*6.5,z=TREE[1]+Math.cos(a)*6.5;if(inside(x,z))lan(x,z,x>0?1:-1)}
  for(const z of [27,30])for(const sg of [-1,1])lan(sg*1.9,z,sg);
  light(0,2,3,0x7dffd0,55);light(1.4,2.4,5.5,0x9dffe0,22);light(0,2,8,0x7dffd0,55);light(0,2,27,0x7dffd0,34);
  // ---- plantes lumineuses, alignées sur les murs de roche ----
  for(const [x,z] of [[-3.4,3],[3.4,3],[-3.6,7],[3.6,7]])P('plantes-lumineuses-brumes-lod',1.9,x,z,{rot:x*3+z});
  // ---- champignons lumineux et coralliens, jamais sur le chemin ----
  {const R=(n=>()=>(n=n*16807%2147483647)/2147483647)(97);let n=0;
   for(let i=0;i<220&&n<30;i++){const a=R()*6.283,d=4+R()*14,x=TREE[0]+Math.sin(a)*d*1.1,z=TREE[1]+Math.cos(a)*d*.9;if(!inside(x,z)||pathD(x,z)<2.2||U.solids.some(q=>Math.hypot(q[0]-ox-x,q[1]-oz-z)<q[2]+1))continue;
     const k=n%3,f=['champignon-lumineux','champignon-geant','champignon-corail'][k];P(f,[1.1,1.7,1.0][k]*(.8+R()*.5),x,z,{rot:R()*6});
     if(k<2){glow(x,.7,z,k?0xffa0e8:0x7dffd0,1.6,.45)}n++}}
  // ---- stalagmites bleues dans les alcôves ----
  for(const [x,z,h] of [[-15.5,21,2.6],[-14,24.4,2],[16,16,2.4],[15,19.6,2.8],[-3.5,33.5,2.2],[3.8,34,2.6]])if(inside(x,z))P('stalagmite-bleue',h,x,z,{rot:x*2,r:.8});
  // ---- monticules de mousse (modèle de Jo) : posés en bordure et sous les alcôves, jamais sur le chemin ----
  const monts=[];
  {const R=(n=>()=>(n=n*16807%2147483647)/2147483647)(11);let n=0;
   for(let i=0;i<300&&n<9;i++){const a=R()*6.283,d=7+R()*8,x=TREE[0]+Math.sin(a)*d*1.2,z=TREE[1]+Math.cos(a)*d;if(!inside(x,z)||!inside(x+2.5,z)||!inside(x-2.5,z)||!inside(x,z+2)||!inside(x,z-2)||pathD(x,z)<3.6||monts.some(q=>Math.hypot(q[1]-x,q[2]-z)<6))continue;
     const h=.9+R()*.2,rot=R()*6,k=1+R()*.5,o=P('mousse-verte-hi',h,x,z,{rot,y:-.12}),l=P('mousse-verte',h,x,z,{rot,y:-.12});o.scale.multiplyScalar(k);l.scale.multiplyScalar(k);monts.push([o,x,z,l]);n++}}
  // ---- stalactites et colonnes de roche (modèle de Jo) : pilier retourné au plafond, pilier debout dans les alcôves ----
  const roche=new Map,teinteR=o=>{o.traverse(m=>{if(m.isMesh){if(!roche.has(m.material)){const c=m.material.clone();c.color.setRGB(.5,.75,.72);roche.set(m.material,c)}m.material=roche.get(m.material)}});return o};
  {const R=(n=>()=>(n=n*16807%2147483647)/2147483647)(23);let n=0;
   for(let i=0;i<260&&n<12;i++){const x=-20+R()*40,z=-1+R()*38;if(!inside(x,z)||!inside(x+1,z)||!inside(x-1,z)||!inside(x,z+1)||!inside(x,z-1))continue;
     const o=teinteR(P('pilier-roche-volcanique',2.2+R()*1.6,x,z,{rot:R()*6}));o.rotation.x=Math.PI;o.position.y=H+.1;n++}
   for(const [x,z,h] of [[-12.5,18,4.2],[-14.5,24.5,3.6],[15.5,14.5,4],[12,20.5,3.4]])if(inside(x,z))teinteR(P('pilier-roche-volcanique',h,x,z,{rot:x,r:.7}))}
  // ---- niveaux de détail : parois proches seulement (le plus lourd), maisons lourdes cachées au loin ----
  U.lod=(x,z)=>{const R=[14,11,9,0][Q()],dist=panneaux.map(([o,px,pz])=>[Math.hypot(ox+px-x,oz+pz-z),o]).sort((a,b)=>a[0]-b[0]),N=[10,6,4,0][Q()];
    dist.forEach(([d,o],i)=>{o.visible=d<R&&i<N});for(const [o,gx,gz] of grosses)o.visible=Math.hypot(ox+gx-x,oz+gz-z)<[60,26,21,16][Q()];const md=monts.map(m=>[Math.hypot(ox+m[1]-x,oz+m[2]-z),m]).sort((a,b)=>a[0]-b[0]);md.forEach(([d,[o,,,l]],i)=>{const hi=i<[4,3,2,0][Q()]&&d<12,vis=d<[22,17,13,0][Q()];o.visible=hi;l.visible=vis&&!hi})};
  return U;
}
const PANNEAU_ROT=0,MAISON_ROT=0;
