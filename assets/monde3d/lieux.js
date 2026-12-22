// Chapitre II — lieux de Dassom : taverne du Griffon doré (intérieur), quartiers des brumes et des myconides,
// maison de la fée Pachié, maisons-tours du marché. Tout est ici ; monde.js ne fait qu'appeler lieux(C).
// Les modèles du chapitre II ne se chargent qu'au moment où l'on y entre (voir monde.js, setWorld).
export const FICHIERS=['deco-salon-fee-pachie','etagere-potions','lanterne-champignon','plantes-lumineuses-brumes','taverne-pieces','cheminee-taverne','paroi-taverne','maison-arbre-brumes','maison-arbre-brumes-b','maison-arbre-myconides','maison-fee-pachie','maison-tour','tour-astronomie-brumes','boutique-magique-brumes','maison-simple-brumes','champignon-brumes-myconides','maison-champignon-myconides-a','maison-champignon-myconides-b','champignon-myconides','siege-trone-fee-pachie','table-fee-pachie','meuble-salon-fee-pachie','lampe-flottante-fee-pachie','fiole-poussiere-fee'];
// Clairières (u, v en pixels de la carte, rayon en mètres) : on n'y plante pas d'arbres.
export const LIEUX_DISQUES=[[590,845,30],[862,935,22]];
const DM=(x,z)=>[725+x/.124,870+z/.166]; // mètres depuis la fontaine de Dassom → pixels de la carte

export function lieux(C){
  const {T,scene,cityGroup,fit,node,toX,toZ,toU,toV,ground,makeUnder,TRIGS,solids,tglow,Q,WATER}=C;
  const R=[],tickers=[];let PACHIE_PORTE=null;
  const CX=toX(725),CZ=toZ(870); // fontaine de Dassom
  const teinte=(o,c)=>{o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.set(c)}});return o};
  const wood=(c)=>new T.MeshStandardMaterial({color:c,roughness:.9});

  // ---------- Maisons-arbres, tour et château de fée : posées à même le sol, masquées quand le joueur est loin ----------
  const maisons=[];
  function maison(file,h,X,Z,rot,{tint,r=0,sink=.25,far=62,name,ctr}={}){
    if(ctr){for(let i=0;i<8&&ground(X,Z)<WATER+.5&&Math.hypot(X-ctr[0],Z-ctr[1])>6.8;i++){X=ctr[0]+(X-ctr[0])*.9;Z=ctr[1]+(Z-ctr[1])*.9}
      if(ground(X,Z)<WATER+.5)return null} // jamais les pieds dans l'eau, et le centre reste libre pour le point d'histoire
    const o=fit(node(file,name),h,false);
    if(tint)o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.set(tint)}});
    o.position.set(X,ground(X,Z)-sink,Z);o.rotation.y=rot;cityGroup.add(o);o.updateMatrixWorld(true);o.traverse(q=>q.matrixAutoUpdate=false);
    if(r){const q=[X,Z,r];q.city=true;solids.push(q)}
    maisons.push({o,X,Z,far});return o;
  }
  // lanternes-champignons et plantes lumineuses : lueur douce (sprite additif), masquées avec les maisons
  function lueur(file,h,X,Z,rot,col,gy,{far=48}={}){
    const o=maison(file,h,X,Z,rot,{r:.35,sink:.1,far});if(!o)return;
    const gl=new T.Sprite(new T.SpriteMaterial({map:tglow,color:col,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,fog:false}));
    gl.scale.setScalar(h*.9);gl.position.set(X,ground(X,Z)+h*gy,Z);cityGroup.add(gl);maisons.push({o:gl,X,Z,far});
  }
  const rondeau=(cx,cz,n,rad,a0)=>Array.from({length:n},(_,i)=>{const a=a0+i/n*Math.PI*2;return[cx+Math.cos(a)*rad,cz+Math.sin(a)*rad,a]});
  const brume=(cx,cz,n,rad,col)=>{ // voile de brume au ras du sol, sans coût : quelques sprites translucides
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.6,X=cx+Math.cos(a)*rad*(.5+.5*((i*7)%5)/4),Z=cz+Math.sin(a)*rad*(.5+.5*((i*3)%4)/3);
      const s=new T.Sprite(new T.SpriteMaterial({map:tglow,color:col,transparent:true,opacity:.2,depthWrite:false}));s.scale.set(11,3.4,1);s.position.set(X,ground(X,Z)+1.1,Z);cityGroup.add(s)}};

  // Tous les modèles ont leur façade côté +z : on les tourne pour qu'elle regarde vers (tx, tz).
  const vers=(X,Z,tx,tz)=>Math.atan2(tx-X,tz-Z);
  const dEn=(cx,cz,a,r)=>[cx+Math.cos(a)*r,cz+Math.sin(a)*r];

  // Quartier des brumes féeriques (clairière à l'ouest des remparts) : la maison de Pachié, grande et majestueuse, au fond ;
  // deux maisons-arbres, la boutique magique et la tour d'astronomie autour d'une placette où l'on arrive.
  {const cx=toX(590),cz=toZ(872),vert=0xc9d9a8,ctr=[cx,cz];
   const fee=maison('maison-fee-pachie',14,cx,cz-16,0,{r:3.3,sink:.5,far:95});
   if(fee){const dz=3.9;// la porte est au pied de la façade
     const X=cx,Z=cz-16+dz;PACHIE_PORTE=[X,Z]}
   const at=(a,r,f,h,o={})=>{const [X,Z]=dEn(cx,cz,a,r);return maison(f,h,X,Z,vers(X,Z,cx,cz),{sink:.2,ctr,...o})};
   at(Math.PI*1.05,11,'maison-arbre-brumes',9,{tint:vert,r:2.2});          // ouest
   at(Math.PI*1.95,11,'maison-arbre-brumes-b',10,{r:2.2});                  // est
   at(Math.PI*.35,12,'boutique-magique-brumes',8,{r:2.6});                  // sud-est
   maison('tour-astronomie-brumes',17,cx-14,cz-10,vers(cx-14,cz-10,cx,cz),{r:2.8,sink:.2,far:110,ctr});
   for(const [dx,dz] of [[-5.5,-7],[5.5,-7],[0,6.5]])lueur('lanterne-champignon',3.2,cx+dx,cz+dz,0,0xffe9b0,.72);
   brume(cx,cz,5,9,0xd9efe6)}

  // Quartier des myconides : au bord du lac, au sud-est ; quatre habitations tournées vers la placette.
  {const cx=toX(862),cz=toZ(935),ctr=[cx,cz];
   const at=(a,r,f,h,o={})=>{const [X,Z]=dEn(cx,cz,a,r);return maison(f,h,X,Z,vers(X,Z,cx,cz),{sink:.2,ctr,...o})};
   at(-2.7,10,'maison-champignon-myconides-a',7,{r:2.8});
   at(-.4,10,'maison-champignon-myconides-b',9,{r:2.8});
   at(-1.55,13,'champignon-myconides',8,{r:1.6,sink:.3});
   for(const [dx,dz] of [[-5,-4],[5,-3.5]])lueur('lanterne-champignon',3.2,cx+dx,cz+dz,0,0xffe9b0,.72);
   brume(cx,cz,4,7,0xbfe0c8)}

  // Maisons-tours : le long du marché de Dassom, entre l'herboriste et les remparts.
  // (les maisons-tours du marché sont dans les zones de Dassom : l'ancienne ville du bois tendre n'existe plus)

  tickers.push((h,IN)=>{const lim=Q()>=3?.6:1;for(const m of maisons)m.o.visible=!IN&&Math.hypot(m.X-h.x,m.Z-h.z)<m.far*lim});

  // ---------- Taverne du Griffon doré : intérieur boisé, entrée à côté de l'auberge de Dassom ----------
  {const W=14,D=11.8,H=3.7,ox=700,oz=900;
   const plank=new T.Color(),base=new T.Color(0xa86a3c);
   const U=makeUnder({id:'taverne',name:'La taverne du Griffon doré',ox,oz,H,flat:true,jit:0,wob:0,rock:0x8c3a40,floor:0xa86a3c,
     tint:(x,z)=>{const k=.88+.16*Math.abs(Math.sin(Math.floor(x*1.6)*12.9+Math.floor(z/2.2)*7.7)),b=.95+.05*Math.sin(z*6+Math.floor(x*1.6)*3);return plank.copy(base).multiplyScalar(k*b)},
     caps:[],rects:[[-W/2,0,W/2,D],[-1.6,-1.2,1.6,0]],
     exits:[{lx:0,lz:-.1,r:1.7,to:'dprimes',tx:-2,tz:-14.6,dir:0}],m:(x,y)=>[x,y],mapAt:[0,0]});
   const g=U.group,P=U.P,PP=(name,h,x,z,o={})=>P('taverne-pieces',h,x,z,{...o,name});
   // poutres, porte, lambris
   const dark=wood(0x3a2418);
   for(let z=1.5;z<D;z+=2.75){const b=new T.Mesh(new T.BoxGeometry(W,.32,.34),dark);b.position.set(0,H-.18,z);g.add(b)}
   for(let x=-W/2+.2;x<=W/2;x+=W/2-.2){const b=new T.Mesh(new T.BoxGeometry(.4,H,.4),dark);b.position.set(x,H/2,.2);g.add(b)}
   {const d=new T.Mesh(new T.BoxGeometry(2.1,2.7,.16),wood(0x4a2c1a));d.position.set(0,1.35,-1.15);g.add(d);
    const f=new T.Mesh(new T.BoxGeometry(2.5,3,.12),dark);f.position.set(0,1.5,-1.22);g.add(f)}
   // Tous les meubles ont leur face avant côté +z : rot 0 regarde le fond de la salle, π la porte, π/2 l'est, -π/2 l'ouest.
   // murs : lambris bordeaux, face vers la salle
   const PW=2.3;
   for(const x of [-4.6,4.6])teinte(P('paroi-taverne',PW,x,.12,{rot:0}),0xd2b8aa);       // mur de la porte
   teinte(P('paroi-taverne',PW,4.7,D-.12,{rot:Math.PI}),0xd2b8aa);                         // fond, à droite de la cheminée
   for(const z of [2,5.9,9.8]){P('paroi-taverne',PW,-W/2+.12,z,{rot:Math.PI/2});P('paroi-taverne',PW,W/2-.12,z,{rot:-Math.PI/2})}
   // grande cheminée au fond, feu animé
   teinte(P('cheminee-taverne',3.4,0,D-1.55,{rot:Math.PI,r:1.7}),0xb4a698);
   {const f=U.glow(0,.8,D-2.2,0xff8a2c,2.6,.9);U.flames.push([f,0]);U.light(0,1.2,D-2.6,0xff8a3c,80);U.light(-4.5,2.3,3,0xffb870,70);U.light(4.5,2.3,3,0xffb870,70)}
   // le bar, le long du mur est : comptoir face à la salle, étagère, fourneau et tonneaux dos au mur
   PP('comptoir',1.25,4.9,4.9,{rot:-Math.PI/2,r:1.9});
   PP('etagere',2.3,W/2-.45,4.9,{rot:-Math.PI/2});
   PP('fourneau',1.6,W/2-.9,8.3,{rot:-Math.PI/2,r:.9});
   PP('tonneaux',1.15,W/2-.8,1.6,{rot:-Math.PI/2,r:.9});
   // escalier de l'étage (fermé), le long du fond, qui monte vers l'angle ouest
   PP('escalier',2.9,-5.2,D-.95,{rot:Math.PI,r:1.2});
   // trois tables alignées sur les murs, un tabouret de chaque côté, tournés vers la table
   for(const [x,z] of [[-3.8,3.6],[-3.8,7.4],[1.9,4.4]]){PP('table-haute',1.05,x,z,{rot:0,r:.75});
     [[-1.05,0,'a',Math.PI/2],[1.05,0,'b',-Math.PI/2]].forEach(([dx,dz,k,rr])=>PP('tabouret-'+k,.55,x+dx,z+dz,{r:.3,rot:rr}));
     U.glow(x,1.3,z,0xffc97a,1.1,.7)}
   // L'entrée est dans la zone « dprimes » (monde.js) : porte du bâtiment au fond de la place
   R.push(U)}


  // ---------- Maison de la fée Pachié (intérieur) : grande salle-jardin, haute de plafond, trône sur une estrade au fond ----------
  {const W=22,D=24,H=9,ox=700,oz=960;
   const base=new T.Color(0x93a55a),mus=new T.Color(0x6fb04a),tmp=new T.Color();
   const U=makeUnder({id:'pachie',name:'La maison de Pachié',ox,oz,H,flat:true,jit:0,wob:0,rock:0x9fcb6a,floor:0x93a55a,
     tint:(x,z)=>{const k=.9+.14*Math.abs(Math.sin(Math.floor(x*.9)*9.1+Math.floor(z*.9)*5.3)),m=Math.max(0,Math.sin(x*.35)*Math.cos(z*.3));return tmp.copy(base).lerp(mus,m*.6).multiplyScalar(k)},
     caps:[],rects:[[-W/2,0,W/2,D],[-1.4,-1.2,1.4,0]],
     exits:[{lx:0,lz:-.1,r:1.6,out:'pachie'}],m:(x,y)=>[x,y],mapAt:[0,0]});
   const g=U.group,P=U.P,dark=wood(0x4a3418);
   // porte
   {const d=new T.Mesh(new T.BoxGeometry(1.9,2.6,.16),wood(0x5a4020));d.position.set(0,1.3,-1.15);g.add(d);const f=new T.Mesh(new T.BoxGeometry(2.3,2.9,.12),dark);f.position.set(0,1.45,-1.22);g.add(f)}
   // grands arbres vivants de part et d'autre de la nef (vrais modèles), qui portent la voûte
   for(const z of [6,13])for(const sd of [-1,1])P('arbres',H*.95,sd*6.8,z,{name:'arbre-vert',r:1,rot:z+sd});
   // le trône : le coin salon (estrade ronde sous l'arche en cœur) agrandi sert d'écrin, le trône est posé sur son estrade
   const tz=D-3.6;
   P('deco-salon-fee-pachie',5.4,0,tz,{rot:Math.PI,r:3});
   P('siege-trone-fee-pachie',2.5,0,tz-.5,{rot:Math.PI,y:.55});
   {const halo=U.glow(0,3.8,D-1.4,0xffd6f0,11,.3);halo.material.depthWrite=false}
   // salon : table, lampe et fiole au centre, buffets le long des parois
   P('table-fee-pachie',1.3,0,8.8,{r:1.1});P('fiole-poussiere-fee',.5,.45,8.8,{y:1.3});
   const lamp=P('lampe-flottante-fee-pachie',1.1,0,8.8,{y:2.6});
   P('meuble-salon-fee-pachie',2.6,W/2-.8,9,{rot:-Math.PI/2,r:1.3});P('meuble-salon-fee-pachie',2.6,-W/2+.8,9,{rot:Math.PI/2,r:1.3});
   // étagères à potions contre les parois, lanternes-champignons aux pieds de l'estrade, plantes lumineuses dans les angles
   for(const sd of [-1,1])P('etagere-potions',3.4,sd*(W/2-.35),17,{rot:sd>0?-Math.PI/2:Math.PI/2,r:.9});
   for(const sd of [-1,1]){const L=P('lanterne-champignon',3.6,sd*6.6,tz-2.2,{r:.4});U.glow(sd*6.6,2.7,tz-2.2,0xffe6b0,2.6,.5);U.light(sd*6.6,2.8,tz-2.2,0xffe0a0,28);
     const Pl=P('plantes-lumineuses-brumes',2.6,sd*(W/2-1.1),2.6,{rot:sd*.8});U.glow(sd*(W/2-1.1),2.1,2.6,0xff9a6a,2,.45)}
   // verdure et fleurs : vraies jardinières, plantes en pot et fougères le long des parois
   for(const z of [3.5,8.5,13.5,19])for(const sd of [-1,1])P('village',1.1,sd*(W/2-1.2),z+1.2*sd,{name:'jardiniere',rot:sd>0?-Math.PI/2:Math.PI/2,r:.6});
   for(const [x,z,n] of [[-2.6,2.6,'plante-pot-a'],[2.6,2.6,'plante-pot-b'],[-4.2,tz+2,'plante-pot-b'],[4.2,tz+2,'plante-pot-a']])P('village',1.5,x,z,{name:n,r:.4});
   {let sd0=3;const rnd=()=>(sd0=sd0*16807%2147483647)/2147483647;
    for(let i=0;i<10;i++){const side=i%2?1:-1,z=2+rnd()*(D-5);P('sousbois',1.2+rnd()*.6,side*(W/2-.7),z,{name:rnd()<.5?'fougere':'feuilles-vertes',rot:rnd()*6})}}
   // lumières douces : la lampe ne domine plus, le trône est éclairé chaudement
   {U.glow(0,1.6,8.8,0xb07cff,1.1,.22);U.light(0,3,8.8,0xcdb0ff,26);U.light(0,4.5,D-3,0xffe0a0,130);U.light(0,4,3,0xfff0d0,42);U.light(-7,3,14,0xffd8f0,30);U.light(7,3,14,0xffd8f0,30)}
   tickers.push((h,IN)=>{if(IN===U)lamp.position.y=2.6+Math.sin(performance.now()/700)*.08});
   if(PACHIE_PORTE){const u=toU(PACHIE_PORTE[0]),v=toV(PACHIE_PORTE[1]);TRIGS.push({k:'pachie',u,v,r:1.5,to:'pachie',lx:0,lz:1.8,dir:0,out:{u,v,dx:0,dz:3.4,dir:Math.PI}})}
   R.push(U)}

  return {tick:(h,IN)=>tickers.forEach(f=>f(h,IN))};
}
