// Chapitre II — lieux de Dassom : taverne du Griffon doré (intérieur), quartiers des brumes et des myconides,
// maison de la fée Pachié, maisons-tours du marché. Tout est ici ; monde.js ne fait qu'appeler lieux(C).
// Les modèles du chapitre II ne se chargent qu'au moment où l'on y entre (voir monde.js, setWorld).
export const FICHIERS=['deco-salon-fee-pachie','etagere-potions','lanterne-champignon','plantes-lumineuses-brumes','taverne-pieces','cheminee-taverne','paroi-taverne','maison-arbre-brumes','maison-arbre-brumes-b','maison-arbre-myconides','maison-fee-pachie','maison-tour','tour-astronomie-brumes','boutique-magique-brumes','maison-simple-brumes','champignon-brumes-myconides','maison-champignon-myconides-a','maison-champignon-myconides-b','champignon-myconides','siege-trone-fee-pachie','table-fee-pachie','meuble-salon-fee-pachie','lampe-flottante-fee-pachie','fiole-poussiere-fee'];
// Clairières (u, v en pixels de la carte, rayon en mètres) : on n'y plante pas d'arbres.
export const LIEUX_DISQUES=[[590,872,22],[862,935,22],[166,456,15]];
const DM=(x,z)=>[725+x/.124,870+z/.166]; // mètres depuis la fontaine de Dassom → pixels de la carte

export function lieux(C){
  const {T,scene,cityGroup,fit,node,toX,toZ,ground,makeUnder,TRIGS,solids,tglow,Q,WATER}=C;
  const R=[],tickers=[];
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

  // Quartier des brumes féeriques : clairière à l'ouest des remparts (partie 6), quatre maisons-arbres en rond.
  {const [u,v]=[590,872],cx=toX(u),cz=toZ(v);
   const vert=0xc9d9a8,pos=rondeau(cx,cz,4,8.2,.5); // la maison dorée est tirée vers le vert de la seconde pour les accorder
   pos.forEach(([X,Z,a],i)=>maison(i%2?'maison-arbre-brumes-b':'maison-arbre-brumes',i%2?10:9,X,Z,-a+Math.PI/2,{tint:i%2?undefined:vert,r:2.2,ctr:[cx,cz]}));
   // la tour d'astronomie en repère, la boutique magique et une maison simple derrière le cercle ; un champignon rose près du point d'histoire
   maison('tour-astronomie-brumes',17,cx-12.5,cz-9.5,.6,{r:2.8,sink:.2,far:110,ctr:[cx,cz]});
   maison('boutique-magique-brumes',8,cx+12,cz-7.5,-.5,{r:2.6,sink:.2,ctr:[cx,cz]});
   maison('maison-simple-brumes',6,cx+2,cz+13.5,Math.PI,{r:2.4,sink:.2,ctr:[cx,cz]});
   maison('champignon-brumes-myconides',4.6,cx-4.4,cz+4.4,1,{r:1.2,sink:.3,ctr:[cx,cz]});
   for(const [dx,dz] of [[-6.5,-1.2],[5.8,5.5],[1.5,-9]])lueur('lanterne-champignon',3.2,cx+dx,cz+dz,dx,0xffe9b0,.72);
   for(const [dx,dz] of [[-3,-4.5],[4.2,-3.2],[-5.2,2.4]])lueur('plantes-lumineuses-brumes',2.2,cx+dx,cz+dz,dz,0xff9a6a,.8);
   brume(cx,cz,7,8,0xd9efe6)}

  // Quartier des myconides : au bord du lac, au sud-est (partie 7), quatre habitations basses de racines.
  {const [u,v]=[862,935],cx=toX(u),cz=toZ(v);
   rondeau(cx,cz,6,9,-.2).forEach(([X,Z,a],i)=>i===1||i===4?maison(i===1?'maison-champignon-myconides-a':'maison-champignon-myconides-b',i===1?7:9,X,Z,-a+Math.PI/2,{r:2.8,sink:.2,ctr:[cx,cz]}):maison('maison-arbre-myconides',7.2+(i%2)*.8,X,Z,-a+Math.PI/2,{r:2.8,sink:3.2,ctr:[cx,cz]}));
   for(const [dx,dz,f,h] of [[-13,-6,'champignon-myconides',8],[-3,14.5,'champignon-brumes-myconides',4.6]])maison(f,h,cx+dx,cz+dz,dx,{r:1.4,sink:.3,ctr:[cx,cz]});
   for(const [dx,dz] of [[-5.5,2.5],[5.6,-3.4],[0,7]])lueur('lanterne-champignon',3.2,cx+dx,cz+dz,dx,0xffe9b0,.72);
   for(const [dx,dz] of [[3,4.5],[-3.4,-4.4]])lueur('plantes-lumineuses-brumes',2.2,cx+dx,cz+dz,dz,0xff9a6a,.8);
   brume(cx,cz,5,7,0xbfe0c8)}

  // Maison de la fée Pachié : seule, très colorée, au fond d'une clairière isolée (partie 12).
  maison('maison-fee-pachie',14,toX(166),toZ(456)-6,0,{r:3.3,sink:.5,far:90});

  // Maisons-tours : le long du marché de Dassom, entre l'herboriste et les remparts.
  for(const [x,z,rot] of [[10.4,-.4,Math.PI/2],[-10.6,-.6,-Math.PI/2],[9.2,7.6,2.2]])maison('maison-tour',8.6,CX+x,CZ+z,rot,{r:2,sink:.3,far:70});

  tickers.push((h,IN)=>{const lim=Q()>=3?.6:1;for(const m of maisons)m.o.visible=!IN&&Math.hypot(m.X-h.x,m.Z-h.z)<m.far*lim});

  // ---------- Taverne du Griffon doré : intérieur boisé, entrée à côté de l'auberge de Dassom ----------
  {const W=14,D=11,H=3.7,ox=700,oz=900;
   const plank=new T.Color(),base=new T.Color(0x8a5a36);
   const U=makeUnder({id:'taverne',name:'La taverne du Griffon doré',ox,oz,H,flat:true,jit:0,wob:0,rock:0x7c3a3c,floor:0x8a5a36,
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
   // murs : panneaux de lambris bordeaux (4 m chacun)
   const PW=2.3;
   for(const x of [-4.1,4.1])teinte(P('paroi-taverne',PW,x,D-.12,{rot:Math.PI}),0xd2b8aa);
   for(const z of [2.2,6.2,10])P('paroi-taverne',PW,-W/2+.12,z-.4*(z>9?1:0),{rot:Math.PI/2*3});
   for(const z of [2.2,6.2,10])P('paroi-taverne',PW,W/2-.12,z-.4*(z>9?1:0),{rot:Math.PI/2});
   for(const x of [-4.6,4.6])P('paroi-taverne',PW,x,.12,{rot:0});
   // grande cheminée au fond, feu animé
   teinte(P('cheminee-taverne',3.4,0,D-1.55,{rot:Math.PI,r:1.7}),0xb4a698);
   {const f=U.glow(0,.8,D-2.2,0xff8a2c,2.6,.9);U.flames.push([f,0]);U.light(0,1.2,D-2.6,0xff8a3c,80);U.light(-4.5,2.3,3,0xffb870,70);U.light(4.5,2.3,3,0xffb870,70)}
   // bar à l'est, avec étagère, fourneau et tonneaux derrière
   PP('comptoir',1.25,5.1,4.6,{rot:-Math.PI/2,r:1.9});
   PP('etagere',2.3,W/2-.55,3.6,{rot:-Math.PI/2});
   PP('fourneau',1.6,W/2-.9,7.6,{rot:-Math.PI/2,r:.9});
   PP('tonneaux',1.15,W/2-.8,1.5,{rot:-Math.PI/2,r:.9});
   PP('table-longue',1.0,W/2-1.2,9.4,{rot:-Math.PI/2,r:1.1});
   // escalier vers l'étage (fermé) dans l'angle nord-ouest
   PP('escalier',2.9,-W/2+1.4,8.4,{rot:Math.PI/2,r:1.2});
   // tables rondes et tabourets
   const SET=[[-3.6,3.2],[-3.6,6.6],[2.9,3.2],[2.9,7.2]];
   SET.forEach(([x,z],i)=>{PP('table-haute',1.05,x,z,{rot:i,r:.75});
     for(let k=0;k<3;k++){const a=k/3*Math.PI*2+i,s='tabouret-'+'abcd'[(i+k)%4];PP(s,.55,x+Math.cos(a)*1.15,z+Math.sin(a)*1.15,{r:.3,rot:a})}});
   U.glow(-3.6,1.3,3.2,0xffc97a,1.1,.7);U.glow(-3.6,1.3,6.6,0xffc97a,1.1,.7);U.glow(2.9,1.3,3.2,0xffc97a,1.1,.7);U.glow(2.9,1.3,7.2,0xffc97a,1.1,.7);
   // L'entrée est dans la zone « dprimes » (monde.js) : porte du bâtiment au fond de la place
   R.push(U)}


  // ---------- Maison de la fée Pachié (intérieur) : grande salle-jardin, haute de plafond, trône sur une estrade au fond ----------
  {const W=22,D=24,H=9,ox=700,oz=960;
   const base=new T.Color(0x6d7a3a),mus=new T.Color(0x4f7a3a),tmp=new T.Color();
   const U=makeUnder({id:'pachie',name:'La maison de Pachié',ox,oz,H,flat:true,jit:0,wob:0,rock:0x7c9a58,floor:0x7a6a3c,
     tint:(x,z)=>{const k=.9+.14*Math.abs(Math.sin(Math.floor(x*.9)*9.1+Math.floor(z*.9)*5.3)),m=Math.max(0,Math.sin(x*.35)*Math.cos(z*.3));return tmp.copy(base).lerp(mus,m*.6).multiplyScalar(k)},
     caps:[],rects:[[-W/2,0,W/2,D],[-1.4,-1.2,1.4,0]],
     exits:[{lx:0,lz:-.1,r:1.6,out:'pachie'}],m:(x,y)=>[x,y],mapAt:[0,0]});
   const g=U.group,P=U.P,dark=wood(0x4a3418);
   // porte
   {const d=new T.Mesh(new T.BoxGeometry(1.9,2.6,.16),wood(0x5a4020));d.position.set(0,1.3,-1.15);g.add(d);const f=new T.Mesh(new T.BoxGeometry(2.3,2.9,.12),dark);f.position.set(0,1.45,-1.22);g.add(f)}
   // colonnes-racines, de part et d'autre de la nef, et grandes poutres courbes
   for(const z of [5,10,15])for(const sd of [-1,1]){const x=sd*6.2,c=new T.Mesh(new T.CylinderGeometry(.55,.95,H,10),dark);c.position.set(x,H/2,z);g.add(c);U.solids.push([ox+x,oz+z,.9]);
     const cap=new T.Mesh(new T.ConeGeometry(2.1,2.2,10,1,true),wood(0x5b7a38));cap.position.set(x,H-1.1,z);cap.rotation.x=Math.PI;g.add(cap)}
   for(const z of [5,10,15]){const b=new T.Mesh(new T.BoxGeometry(12.4,.36,.36),dark);b.position.set(0,H-.4,z);g.add(b)}
   // estrade à trois marches et trône mis en valeur
   const dais=[[4.6,.32],[3.7,.64],[2.8,.96]],mt=new T.MeshStandardMaterial({color:0xcdbf8a,roughness:.8}),tz=D-4.2;
   dais.forEach(([r,y])=>{const c=new T.Mesh(new T.CylinderGeometry(r,r+.12,.34,28),mt);c.position.set(0,y-.17,tz);g.add(c)});
   U.solids.push([ox,oz+tz,2.5]);
   P('siege-trone-fee-pachie',3,0,tz,{rot:Math.PI,y:.96});
   {const halo=U.glow(0,4.2,D-1.2,0xffd6f0,12,.35);halo.material.depthWrite=false;U.glow(0,2.4,tz+1.2,0xfff0c0,3.2,.35)}
   // salon : table, lampe et fiole au centre, buffets le long des parois
   P('table-fee-pachie',1.3,0,8.8,{r:1.1});P('fiole-poussiere-fee',.5,.45,8.8,{y:1.3});
   const lamp=P('lampe-flottante-fee-pachie',1.1,0,8.8,{y:2.6});
   P('meuble-salon-fee-pachie',2.6,W/2-.8,9,{rot:-Math.PI/2,r:1.3});P('meuble-salon-fee-pachie',2.6,-W/2+.8,9,{rot:Math.PI/2,r:1.3});
   // étagères à potions contre les parois, lanternes-champignons aux pieds de l'estrade, plantes lumineuses dans les angles
   for(const sd of [-1,1])P('etagere-potions',3.4,sd*(W/2-.35),17,{rot:sd>0?-Math.PI/2:Math.PI/2,r:.9});
   for(const sd of [-1,1]){const L=P('lanterne-champignon',3.6,sd*6.6,tz-2.2,{r:.4});U.glow(sd*6.6,2.7,tz-2.2,0xffe6b0,2.6,.5);U.light(sd*6.6,2.8,tz-2.2,0xffe0a0,28);
     const Pl=P('plantes-lumineuses-brumes',2.6,sd*(W/2-1.1),2.6,{rot:sd*.8});U.glow(sd*(W/2-1.1),2.1,2.6,0xff9a6a,2,.45)}
   // coin salon : estrade ronde sous l'arche de branches, dans l'angle ouest, hors de la nef
   P('deco-salon-fee-pachie',2.8,-W/2+2.6,12.5,{rot:Math.PI/2,r:1.5});U.glow(-W/2+2.6,1.5,12.5,0xffd6f0,3,.3);U.light(-W/2+3.2,2.6,12.5,0xffd8f0,40);
   // verdure : fougères, feuillages, lierre et lianes tombant du plafond
   let sd0=3;const rnd=()=>(sd0=sd0*16807%2147483647)/2147483647;
   for(let i=0;i<26;i++){const side=i%2?1:-1,z=2.5+rnd()*(D-4),x=side*(W/2-.9-rnd()*1.2);P('sousbois',1+rnd()*.8,x,z,{name:rnd()<.5?'fougere':'feuilles-vertes',rot:rnd()*6})}
   for(let i=0;i<10;i++){const side=i%2?1:-1;P('sousbois',H*.75,side*(W/2-.5),2+i*2.1,{name:'liane',y:H*.25,rot:side>0?-Math.PI/2:Math.PI/2})}
   for(const [x,z] of [[-2.2,2.6],[2.2,2.6],[-8.4,7.5],[8,12],[-3.4,D-1.5],[3.4,D-1.5]])P('village',1.5,x,z,{name:'buis-pot',r:.5});
   // fleurs : massifs roses, blancs et violets (trois maillages instanciés, quelques centaines de corolles)
   {const col=[0xff7ab8,0xfff1f4,0xb78cff],N=420,st=new T.InstancedMesh(new T.CylinderGeometry(.018,.025,1,5),new T.MeshStandardMaterial({color:0x3f7a35}),N),
     fl=col.map(c=>new T.InstancedMesh(new T.SphereGeometry(.16,8,6),new T.MeshStandardMaterial({color:c,roughness:.6,emissive:c,emissiveIntensity:.18}),N/3|0)),M4=new T.Matrix4,q=new T.Quaternion,v=new T.Vector3,sc=new T.Vector3,cnt=[0,0,0];let n=0;
     const bed=(cx,cz,rx,rz,k)=>{for(let i=0;i<k&&n<N;i++){const a=rnd()*6.283,r=Math.sqrt(rnd()),x=cx+Math.cos(a)*rx*r,z=cz+Math.sin(a)*rz*r,h=.35+rnd()*.5,t=n%3;
        if(!U.cell(ox+x,oz+z)||Math.hypot(x,z-8.8)<1.6)continue;
        st.setMatrixAt(n,M4.compose(v.set(x,h/2,z),q.identity(),sc.set(1,h,1)));
        if(cnt[t]<fl[t].count)fl[t].setMatrixAt(cnt[t]++,M4.compose(v.set(x,h+.04,z),q.identity(),sc.set(1,.7,1)));n++}};
     for(let z=3;z<D-2;z+=3.2)for(const sd of [-1,1])bed(sd*(W/2-2.2),z,1.1,1.4,9);
     for(let z=4;z<16;z+=3.4)for(const sd of [-1,1])bed(sd*3.3,z,.8,1.1,5);
     for(const a of [-.9,-.45,.45,.9])bed(Math.sin(a)*5.2,tz-Math.cos(a)*5.2+.4,1.1,1,10);
     st.count=n;g.add(st);fl.forEach((m,i)=>{m.count=cnt[i];g.add(m)})}
   // lumières douces : la lampe ne domine plus, le trône est éclairé chaudement
   {U.glow(0,1.6,8.8,0xb07cff,1.1,.22);U.light(0,3,8.8,0xcdb0ff,26);U.light(0,4.5,D-3,0xffe0a0,80);U.light(0,4,3,0xfff0d0,42);U.light(-7,3,14,0xffd8f0,30);U.light(7,3,14,0xffd8f0,30)}
   tickers.push((h,IN)=>{if(IN===U)lamp.position.y=2.6+Math.sin(performance.now()/700)*.08});
   TRIGS.push({k:'pachie',u:166,v:443.2,r:1.4,to:'pachie',lx:0,lz:1.8,dir:0,out:{u:166,v:443.2,dx:0,dz:3.4,dir:Math.PI}});
   R.push(U)}

  return {tick:(h,IN)=>tickers.forEach(f=>f(h,IN))};
}
