// Chapitre II — lieux de Dassom : taverne du Griffon doré (intérieur), quartiers des brumes et des myconides,
// maison de la fée Pachié, maisons-tours du marché. Tout est ici ; monde.js ne fait qu'appeler lieux(C).
// Les modèles du chapitre II ne se chargent qu'au moment où l'on y entre (voir monde.js, setWorld).
import {caverneMyconides,FICHIERS_MYCO} from './myconides.js';
const FICHIERS_BASE=['lanterne-champignon-lod','plantes-lumineuses-brumes-lod','paroi-taverne','deco-salon-fee-pachie','etagere-potions','lanterne-champignon','plantes-lumineuses-brumes','taverne-pieces','maison-fee-pachie','maison-fee-pachie-lod','maison-arbre-brumes','maison-arbre-brumes-lod','maison-arbre-brumes-b','maison-arbre-brumes-b-lod','maison-arbre-myconides','maison-arbre-myconides-lod','tour-astronomie-brumes','boutique-magique-brumes','maison-champignon-myconides-b','maison-champignon-myconides-b-lod','champignon-myconides','siege-trone-fee-pachie','table-fee-pachie','meuble-salon-fee-pachie','lampe-flottante-fee-pachie','fiole-poussiere-fee'];
export const FICHIERS=[...new Set([...FICHIERS_BASE,...FICHIERS_MYCO])];
// Clairières (u, v en pixels de la carte, rayon en mètres) : on n'y plante pas d'arbres.
export const LIEUX_DISQUES=[[590,845,30],[862,915,22]];
const DM=(x,z)=>[725+x/.124,870+z/.166]; // mètres depuis la fontaine de Dassom → pixels de la carte

export function lieux(C){
  const {T,scene,cityGroup,fit,node,toX,toZ,toU,toV,ground,makeUnder,TRIGS,solids,tglow,Q,WATER}=C;
  const R=[],tickers=[];let PACHIE_PORTE=null;
  const CX=toX(725),CZ=toZ(870); // fontaine de Dassom
  const teinte=(o,c)=>{o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.set(c)}});return o};

  // Matières peintes à l'exécution (carrelables) : plancher de bois chaud pour la taverne, mousse et feuillage pour la maison de Pachié.
  const toile=(f)=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');f(g);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
  const hasard=(n)=>()=>(n=n*16807%2147483647)/2147483647;
  const boisTex=()=>toile(g=>{const r=hasard(11);for(let i=0;i<8;i++){const x=i*64,l=38+r()*14;g.fillStyle=`hsl(${22+r()*8},${52+r()*10}%,${l}%)`;g.fillRect(x,0,64,512);
      for(let k=0;k<26;k++){g.strokeStyle=`hsla(${20+r()*8},45%,${l-10-r()*8}%,.55)`;g.lineWidth=1+r()*1.5;const gx=x+4+r()*56;g.beginPath();g.moveTo(gx,0);g.bezierCurveTo(gx+r()*6-3,170,gx+r()*6-3,340,gx+r()*4-2,512);g.stroke()}
      g.fillStyle='rgba(20,10,4,.65)';g.fillRect(x,0,2,512);g.fillStyle='rgba(255,220,170,.18)';g.fillRect(x+2,0,2,512);
      for(let y=60+r()*120;y<512;y+=210+r()*100){g.fillStyle='rgba(30,16,8,.8)';g.beginPath();g.arc(x+9,y,2.2,0,6.3);g.arc(x+55,y,2.2,0,6.3);g.fill()}}});
  const moussTex=()=>toile(g=>{const r=hasard(5);g.fillStyle='#7aa84a';g.fillRect(0,0,512,512);
    const blob=(x,y,rx,ry,a,col)=>{for(const dx of [-512,0,512])for(const dy of [-512,0,512]){g.fillStyle=col;g.beginPath();g.ellipse(x+dx,y+dy,rx,ry,a,0,6.3);g.fill()}};
    for(let i=0;i<260;i++)blob(r()*512,r()*512,10+r()*26,6+r()*14,r()*6,`hsla(${85+r()*40},${45+r()*25}%,${32+r()*26}%,.55)`);
    for(let i=0;i<70;i++){const x=r()*512,y=r()*512,a=r()*6;blob(x,y,9+r()*8,3.5,a,'hsl(105,55%,34%)');blob(x+Math.cos(a)*12,y+Math.sin(a)*12,8,3,a,'hsl(95,60%,50%)')}
    for(let i=0;i<46;i++){const x=r()*512,y=r()*512,c=['#ff8fc4','#fff3f6','#c9a2ff','#ffd978'][i%4];for(let k=0;k<5;k++)blob(x+Math.cos(k*1.26)*3.2,y+Math.sin(k*1.26)*3.2,2.8,2.8,0,c);blob(x,y,2,2,0,'#ffe27a')}});
  const parquetTex=()=>toile(g=>{const r=hasard(21);g.fillStyle='#a88a62';g.fillRect(0,0,512,512);
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){const l=50+r()*9;g.fillStyle=`hsl(${32+r()*8},${34+r()*10}%,${l}%)`;g.fillRect(i*64+2,j*64+2,60,60);g.strokeStyle='rgba(120,90,60,.22)';g.lineWidth=1;for(let k=0;k<4;k++){g.beginPath();g.moveTo(i*64+4,j*64+10+k*14+r()*4);g.lineTo(i*64+60,j*64+10+k*14+r()*4);g.stroke()}}
    g.strokeStyle='rgba(90,64,40,.55)';g.lineWidth=2;for(let k=0;k<=8;k++){g.beginPath();g.moveTo(k*64,0);g.lineTo(k*64,512);g.moveTo(0,k*64);g.lineTo(512,k*64);g.stroke()}});
  const ecorceTex=()=>toile(g=>{const r=hasard(8);for(let i=0;i<10;i++){const x=i*51.2;g.fillStyle=`hsl(${22+r()*8},${30+r()*10}%,${30+r()*9}%)`;g.fillRect(x,0,52,512);
      for(let k=0;k<18;k++){g.strokeStyle=`hsla(20,30%,${18+r()*10}%,.6)`;g.lineWidth=1+r()*2;const gx=x+r()*50;g.beginPath();g.moveTo(gx,0);g.bezierCurveTo(gx+r()*8-4,170,gx+r()*8-4,340,gx+r()*6-3,512);g.stroke()}
      g.fillStyle='rgba(15,8,4,.55)';g.fillRect(x,0,2,512)}
    const feuille=(x,y,a,c)=>{for(const dx of [-512,0,512]){g.save();g.translate(x+dx,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.ellipse(0,0,13,5.5,0,0,6.3);g.fill();g.restore()}};
    for(let v=0;v<5;v++){const bx=40+v*104+r()*20;g.strokeStyle='#4f8a3a';g.lineWidth=4;g.beginPath();let x=bx;g.moveTo(x,0);for(let y=0;y<=512;y+=32){x=bx+Math.sin(y*.03+v)*18;g.lineTo(x,y)}g.stroke();
      for(let y=10;y<512;y+=22){const xx=bx+Math.sin(y*.03+v)*18;feuille(xx+(y%44?12:-12),y,y%44?-.5:.5+3.1,`hsl(${95+r()*25},${55+r()*15}%,${36+r()*14}%)`)}
      for(let y=40+r()*60;y<512;y+=110+r()*60){const xx=bx+Math.sin(y*.03+v)*18,c=['#ff8fc4','#fff3f6','#ffb347','#e6b8ff'][(v+((y/10)|0))%4];for(let k=0;k<5;k++){g.fillStyle=c;g.beginPath();g.arc(xx+Math.cos(k*1.26)*5,y+Math.sin(k*1.26)*5,4.2,0,6.3);g.fill()}g.fillStyle='#ffe27a';g.beginPath();g.arc(xx,y,2.6,0,6.3);g.fill()}}});
  const wood=(c)=>new T.MeshStandardMaterial({color:c,roughness:.9});

  // ---------- Maisons-arbres, tour et château de fée : posées à même le sol, masquées quand le joueur est loin ----------
  const maisons=[];
  function maison(file,h,X,Z,rot,{tint,r=0,sink=.25,far=62,name,ctr,lod,lodGeo,lodD=17,lourd}={}){
    if(ctr){for(let i=0;i<8&&ground(X,Z)<WATER+.5&&Math.hypot(X-ctr[0],Z-ctr[1])>6.8;i++){X=ctr[0]+(X-ctr[0])*.9;Z=ctr[1]+(Z-ctr[1])*.9}
      if(ground(X,Z)<WATER+.5)return null} // jamais les pieds dans l'eau, et le centre reste libre pour le point d'histoire
    const o=fit(node(file,name),h,false);
    if(tint)o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.set(tint)}});
    o.position.set(X,ground(X,Z)-sink,Z);o.rotation.y=rot;cityGroup.add(o);o.updateMatrixWorld(true);o.traverse(q=>q.matrixAutoUpdate=false);
    if(r){const q=[X,Z,r];q.city=true;solids.push(q)}
    let lo=null;if(lod||lodGeo){lo=fit(node(lod||lodGeo),h,false); // lodGeo : version légère sans texture, qui emprunte la matière du modèle détaillé
      if(lodGeo){let M=null;o.traverse(q=>{if(q.isMesh&&!M)M=q.material});lo.traverse(q=>{if(q.isMesh)q.material=M})}
      lo.position.copy(o.position);lo.rotation.y=rot;cityGroup.add(lo);lo.updateMatrixWorld(true);lo.traverse(q=>q.matrixAutoUpdate=false)}
    maisons.push({o,X,Z,far,lo,lodD,hi:true,lourd,prio:lourd>1?lourd:0});return o;
  }
  // lanternes-champignons et plantes lumineuses : lueur douce (sprite additif), masquées avec les maisons
  function lueur(file,h,X,Z,rot,col,gy,{far=48}={}){
    const o=maison(file,h,X,Z,rot,{r:.35,sink:.1,far,lodGeo:file+'-lod',lodD:11});if(!o)return;
    const gl=new T.Sprite(new T.SpriteMaterial({map:tglow,color:col,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,fog:false}));
    gl.scale.setScalar(h*.9);gl.position.set(X,ground(X,Z)+h*gy,Z);cityGroup.add(gl);maisons.push({o:gl,X,Z,far});
  }
  const P_jard=(X,Z)=>maison('village',1.1,X,Z,0,{name:'jardiniere',sink:.05,far:50});
  const rondeau=(cx,cz,n,rad,a0)=>Array.from({length:n},(_,i)=>{const a=a0+i/n*Math.PI*2;return[cx+Math.cos(a)*rad,cz+Math.sin(a)*rad,a]});
  const brume=(cx,cz,n,rad,col)=>{ // voile de brume au ras du sol, sans coût : quelques sprites translucides
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.6,X=cx+Math.cos(a)*rad*(.5+.5*((i*7)%5)/4),Z=cz+Math.sin(a)*rad*(.5+.5*((i*3)%4)/3);
      const s=new T.Sprite(new T.SpriteMaterial({map:tglow,color:col,transparent:true,opacity:.34,depthWrite:false}));s.scale.set(12,3.6,1);s.position.set(X,ground(X,Z)+1.1,Z);cityGroup.add(s)}};

  // Tous les modèles ont leur façade côté +z : on les tourne pour qu'elle regarde vers (tx, tz).
  const vers=(X,Z,tx,tz)=>Math.atan2(tx-X,tz-Z);
  const dEn=(cx,cz,a,r)=>[cx+Math.cos(a)*r,cz+Math.sin(a)*r];

  // Quartier des brumes féeriques (clairière à l'ouest des remparts) : la maison de Pachié, grande et majestueuse, au fond ;
  // deux maisons-arbres, la boutique magique et la tour d'astronomie autour d'une placette où l'on arrive.
  {const cx=toX(590),cz=toZ(872),ctr=[cx,cz];
   const fee=maison('maison-fee-pachie',14,cx,cz-14,0,{r:3.3,sink:.5,far:95,lod:'maison-fee-pachie-lod',lodD:19,lourd:6});
   if(fee)PACHIE_PORTE=[cx,cz-14+3.9];
   const at=(a,r,f,h,o={})=>{const [X,Z]=dEn(cx,cz,a,r);return maison(f,h,X,Z,vers(X,Z,cx,cz),{sink:.2,ctr,...o})};
   // les deux maisons-arbres refaites depuis les originaux : ouest (π·1,05) et est (π·1,95), tournées vers la placette
   at(Math.PI*1.05,10,'maison-arbre-brumes',8.5,{r:2.2,lod:'maison-arbre-brumes-lod',lodD:12,lourd:1});
   at(Math.PI*1.95,10,'maison-arbre-brumes-b',8.5,{r:2.1,lod:'maison-arbre-brumes-b-lod',lodD:12,lourd:1});
   at(Math.PI*.38,9.5,'boutique-magique-brumes',8,{r:2.6});
   maison('tour-astronomie-brumes',17,cx-12.5,cz-9,vers(cx-12.5,cz-9,cx,cz),{r:2.8,sink:.2,far:110,ctr});
   // chemin de pas japonais : du passage à la porte de Pachié, puis un tour de placette
   {const pts=[[-5,0],[-3.5,-1.6],[-2,-3.3],[-.8,-5],[0,-6.8],[0,-8.6],[0,-10.4],[0,-12],[3.2,1.4],[4.6,3.2]];
    pts.forEach(([dx,dz],i)=>maison('sousbois',.22,cx+dx+((i*7)%3-1)*.12,cz+dz,i*1.7,{name:'dalles',sink:.05,far:55}))}
   for(const [dx,dz] of [[-4,-5],[4,-5],[-6.5,2]])lueur('lanterne-champignon',3.2,cx+dx,cz+dz,0,0xffe9b0,.72);
   for(const [dx,dz] of [[-2.5,-8.5],[2.5,-8.5]])P_jard(cx+dx,cz+dz);
   brume(cx,cz,12,8,0xb7a6ff)}

  // Quartier des myconides : au bord du lac, au sud-est ; quatre habitations tournées vers la placette.
  {const cx=toX(862),cz=toZ(915),ctr=[cx,cz];
   const at=(a,r,f,h,o={})=>{const [X,Z]=dEn(cx,cz,a,r);return maison(f,h,X,Z,vers(X,Z,cx,cz),{sink:.2,ctr,...o})};
   at(-2.7,10,'maison-arbre-myconides',8,{r:2.4,lod:'maison-arbre-myconides-lod',lodD:12,lourd:1});
   at(-.4,10,'maison-champignon-myconides-b',9,{r:2.8,lod:'maison-champignon-myconides-b-lod',lodD:10});
   at(-1.55,13,'champignon-myconides',8,{r:1.6,sink:.3});
   for(const [dx,dz] of [[-5,-4],[5,-3.5]])lueur('lanterne-champignon',3.2,cx+dx,cz+dz,0,0xffe9b0,.72);
   brume(cx,cz,4,7,0xbfe0c8)}

  // Maisons-tours : le long du marché de Dassom, entre l'herboriste et les remparts.
  // (les maisons-tours du marché sont dans les zones de Dassom : l'ancienne ville du bois tendre n'existe plus)

  // maisons refaites (plus de 200 000 triangles) : le modèle détaillé près du héros, la version légère au-delà ; rayons réduits sur les paliers de qualité bas,
  // et jamais plus de deux maisons lourdes détaillées à la fois (téléphone)
  tickers.push((h,IN)=>{const lim=Q()>=3?.6:1,qf=[1.2,1,.75,.55][Q()],cand=[];
    for(const m of maisons){const d=Math.hypot(m.X-h.x,m.Z-h.z),ok=!IN&&d<m.far*lim;m.d=d;m.ok=ok;
      if(m.lo){const R=m.lodD*(m.lourd?qf:1);m.hi=m.hi?d<R+1.5:d<R-1.5;if(m.lourd&&m.hi&&ok)cand.push(m)}else m.o.visible=ok}
    cand.sort((a,b)=>(a.d-(a.prio||0))-(b.d-(b.prio||0)));for(const m of cand.slice(2))m.hi=false;
    for(const m of maisons)if(m.lo){m.o.visible=m.ok&&m.hi;m.lo.visible=m.ok&&!m.hi}});

  // ---------- Taverne du Griffon doré : plancher et murs de bois chaud, poutres, plafond bas ----------
  {const W=14,D=11.8,H=3,ox=700,oz=900,wt=boisTex();
   const plank=new T.Color(),base=new T.Color(0xffd9b0);
   const U=makeUnder({id:'taverne',name:'La taverne du Griffon doré',ox,oz,H,flat:true,jit:0,wob:0,rock:0xd9a878,floor:0xffd9b0,map:wt,
     tint:(x,z)=>{const k=.92+.1*Math.abs(Math.sin(Math.floor(x*1.6)*12.9+Math.floor(z/2.2)*7.7));return plank.copy(base).multiplyScalar(k)},
     caps:[],rects:[[-W/2,0,W/2,D],[-1.6,-1.2,1.6,0]],
     exits:[{lx:0,lz:-.1,r:1.7,to:'dprimes',tx:-2,tz:-14.6,dir:0}],m:(x,y)=>[x,y],mapAt:[0,0]});
   const g=U.group,P=U.P,PP=(name,h,x,z,o={})=>P('taverne-pieces',h,x,z,{...o,name});
   const dark=wood(0x3a2214),rail=wood(0x5a3820),bx=(w,h,d,x,y,z,m=dark)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);g.add(b);return b};
   // poutres du plafond, poteaux d'angle, lambris : plinthe et main courante continues le long des quatre murs
   for(let z=1.5;z<D;z+=2.75)bx(W,.3,.32,0,H-.16,z);
   for(const x of [-W/2+.2,W/2-.2])for(const z of [.2,D-.2])bx(.4,H,.4,x,H/2,z);
   for(const sd of [-1,1]){bx(.1,.28,D,sd*(W/2-.05),.14,D/2,rail);bx(.12,.14,D,sd*(W/2-.06),1.1,D/2,rail);bx(.1,.16,D,sd*(W/2-.05),H-.5,D/2,dark)}
   bx(W,.28,.1,0,.14,D-.05,rail);bx(W,.14,.12,0,1.1,D-.06,rail);bx(W,.16,.1,0,H-.5,D-.05,dark);
   for(const sg of [-1,1]){bx(W/2-1.9,.28,.1,sg*(W/4+.8),.14,.05,rail);bx(W/2-1.9,.14,.12,sg*(W/4+.8),1.1,.06,rail)}
   {bx(2.1,2.5,.16,0,1.25,-1.15,wood(0x4a2c1a));bx(2.5,2.8,.12,0,1.4,-1.22)}
   // arcades de lambris posées contre les murs de bois, face vers la salle
   for(const x of [-4.6,4.6])P('paroi-taverne',2.2,x,.1,{rot:0});
   P('paroi-taverne',2.2,4.7,D-.1,{rot:Math.PI});
   for(const z of [2,5.9,9.8]){P('paroi-taverne',2.2,-W/2+.1,z,{rot:Math.PI/2});P('paroi-taverne',2.2,W/2-.1,z,{rot:-Math.PI/2})}
   // la cheminée au fond, feu animé ; le comptoir et le bar le long du mur est
   PP('cheminee',2.7,0,D-.95,{rot:Math.PI,r:1.5});
   {const f=U.glow(0,.65,D-1.5,0xff8a2c,2,.6);U.flames.push([f,0]);U.light(0,1.1,D-2.2,0xff8a3c,42);U.light(-4.5,2.2,3,0xffb870,55);U.light(4.5,2.2,3,0xffb870,55)}
   PP('comptoir',1.2,4.9,4.9,{rot:-Math.PI/2,r:1.9});
   PP('etagere',2.1,W/2-.45,4.9,{rot:-Math.PI/2});
   PP('fourneau',1.5,W/2-.9,8.3,{rot:-Math.PI/2,r:.9});
   PP('tonneaux',1.1,W/2-.8,1.6,{rot:-Math.PI/2,r:.9});
   PP('escalier',2.6,-5.2,D-.95,{rot:Math.PI,r:1.2});
   // trois tables alignées sur les murs, un tabouret de chaque côté, tournés vers la table
   for(const [x,z] of [[-3.8,1.4],[-3.8,3.8],[-3.8,6.2],[-3.8,8.6],[1.9,3.2],[1.9,6.4]]){PP('table-haute',1,x,z,{rot:0,r:.75});
     [[-1,0,'a',Math.PI/2],[1,0,'b',-Math.PI/2]].forEach(([dx,dz,k,rr])=>PP('tabouret-'+k,.52,x+dx,z+dz,{r:.3,rot:rr}));
     U.glow(x,1.25,z,0xffc97a,1.1,.7)}
   R.push(U)}

  // ---------- Maison de la fée Pachié (intérieur) : parquet clair et tapis de mousse, murs d'écorce à lianes fleuries, voûte de branches ----------
  {const W=14,D=16,H=5.2,ox=700,oz=960,tz=D-3.4;
   const tmp=new T.Color(),sol=new T.Color(0xe8cfa8),mousse=new T.Color(0x86b85a);
   const U=makeUnder({id:'pachie',name:'La maison de Pachié',ox,oz,H,flat:true,jit:0,wob:0,rock:0xffe2cc,ceil:0xb89078,ceilWall:true,floor:0xe8cfa8,map:parquetTex(),wallTex:{map:ecorceTex(),u:6,v:6,emi:0},
     tint:(x,z)=>{const t=Math.abs(x)<2?1:0;return tmp.copy(sol).lerp(mousse,t*.9).multiplyScalar(.95+.07*Math.abs(Math.sin(Math.floor(x)*5.1+Math.floor(z)*3.7)))},
     caps:[],rects:[[-W/2,0,W/2,D],[-1.4,-1.2,1.4,0]],
     exits:[{lx:0,lz:-.1,r:1.6,to:'dbrumes',tx:0,tz:-18.3,dir:0}],m:(x,y)=>[x,y],mapAt:[0,0]});
   const g=U.group,P=U.P,dark=wood(0x4a3418);
   {const d=new T.Mesh(new T.BoxGeometry(1.9,2.6,.16),wood(0x5a4020));d.position.set(0,1.3,-1.15);g.add(d);const f=new T.Mesh(new T.BoxGeometry(2.3,2.9,.12),dark);f.position.set(0,1.45,-1.22);g.add(f)}
   // tapis de mousse : touffes de feuillage le long du tapis
   for(const z of [2.6,6.8])P('sousbois',.16,0,z,{name:'tapis-feuilles',rot:z});
   // l'arche en cœur est le fond de la salle ; le trône est posé sur son estrade
   P('deco-salon-fee-pachie',4.3,0,tz,{rot:Math.PI,r:2.4});
   P('siege-trone-fee-pachie',2.2,0,tz-.35,{rot:Math.PI,y:.5});
   {const halo=U.glow(0,3.2,D-1.2,0xffd6b0,9,.28);halo.material.depthWrite=false}
   // de part et d'autre de l'arche : lanternes, plantes lumineuses, jardinières, rangées sur une même ligne
   for(const sd of [-1,1]){P('lanterne-champignon',2.9,sd*3.6,tz-2.3,{r:.35});U.glow(sd*3.6,2.15,tz-2.3,0xffd9a0,1.6,.28);U.light(sd*3.6,2.3,tz-2.3,0xffd9a0,16);
     P('plantes-lumineuses-brumes',2.4,sd*(W/2-1),tz+.4,{rot:sd>0?-Math.PI/2:Math.PI/2});U.glow(sd*(W/2-1.3),1.9,tz+.4,0xff9a6a,1.4,.35);
     P('village',1.1,sd*4.1,tz+2.3,{name:'jardiniere',rot:0,r:.6})}
   // meubles plaqués aux parois, de face, dos au mur : buffet à l'ouest, étagère à potions à l'est, au même alignement
   P('meuble-salon-fee-pachie',2.4,-W/2+.33,8.4,{rot:Math.PI/2,r:1.1});
   P('etagere-potions',2.8,W/2-.22,8.4,{rot:-Math.PI/2,r:.8});
   // table au centre, fiole posée dessus
   P('table-fee-pachie',1.2,0,5.4,{r:1});P('fiole-poussiere-fee',.45,.35,5.4,{y:1.2});
   // entrée : deux plantes en pot et deux jardinières, sans rien d'autre
   for(const [x,z,n] of [[-1.5,1.8,'plante-pot-a'],[1.5,1.8,'plante-pot-b']])P('village',1.4,x,z,{name:n,r:.4});
   for(const sd of [-1,1])P('village',1.1,sd*(W/2-.6),2.6,{name:'jardiniere',rot:sd>0?-Math.PI/2:Math.PI/2,r:.6});
   // lumière rose et dorée
   {U.glow(0,1.4,5.4,0xffc0d8,1.2,.2);U.light(0,3,5.4,0xffd0b0,40);U.light(0,3.4,D-2.6,0xffd9a0,90);U.light(-4.5,3,9,0xffb8d8,40);U.light(4.5,3,9,0xffb8d8,40)}
   if(PACHIE_PORTE){const u=toU(PACHIE_PORTE[0]),v=toV(PACHIE_PORTE[1]);TRIGS.push({k:'pachie',u,v,r:1.5,to:'pachie',lx:0,lz:1.8,dir:0,out:{u,v,dx:0,dz:3.4,dir:Math.PI}})}
   R.push(U)}

  // ---------- Caverne des myconides (sous le quartier des brumes) ----------
  R.push(caverneMyconides(C));

  return {tick:(h,IN)=>tickers.forEach(f=>f(h,IN))};
}
