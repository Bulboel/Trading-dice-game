// Dassom, chapitre II : chaque zone est un modèle de Jo chargé seul, comme une grotte.
// Le sol de marche et les collisions sont tirés du modèle (échantillonnage des triangles puis remplissage depuis le point d'arrivée).
// monde.js ne fournit que son contexte : voir `initDassom(ctx)`.
const CELL=.5,BIN=.25,STEP=.2;
// ---- échantillonnage : chaque triangle est semé de points tous les 20 cm, classés dessus / mur / dessous ----
function sampleTris(root,S,cb){
  root.updateMatrixWorld(true);const a=[0,0,0],b=[0,0,0],c=[0,0,0];
  root.traverse(o=>{if(!o.isMesh||o.userData.skipScan)return;const g=o.geometry,P=g.attributes.position,I=g.index?g.index.array:null,n=I?I.length:P.count,e=o.matrixWorld.elements;
    const W=(i,o2)=>{const x=P.getX(i),y=P.getY(i),z=P.getZ(i);o2[0]=(e[0]*x+e[4]*y+e[8]*z+e[12])*S;o2[1]=(e[1]*x+e[5]*y+e[9]*z+e[13])*S;o2[2]=(e[2]*x+e[6]*y+e[10]*z+e[14])*S};
    for(let t=0;t<n;t+=3){W(I?I[t]:t,a);W(I?I[t+1]:t+1,b);W(I?I[t+2]:t+2,c);
      const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,nl=Math.hypot(nx,ny,nz);if(nl<1e-9)continue;
      const k=ny/nl,cls=k>.55?1:k<-.55?4:2,L=Math.max(Math.hypot(ux,uy,uz),Math.hypot(vx,vy,vz),Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])),m=Math.max(1,Math.ceil(L/STEP));
      for(let i=0;i<=m;i++)for(let j=0;j<=m-i;j++){const s=i/m,r=j/m;cb(a[0]+ux*s+vx*r,a[1]+uy*s+vy*r,a[2]+uz*s+vz*r,cls)}}});
}
export function initDassom(ctx){
  const tmpV=new ctx.T.Vector3();
  const {T,scene,INS,lib,load,getQ,fogOf}=ctx;
  const U_all={};
  function analyse(model,S,spawn,UP=2){
    const box=new T.Box3().setFromObject(model);const x0=box.min.x*S,z0=box.min.z*S,y0=box.min.y*S,nx=Math.ceil((box.max.x-box.min.x)*S/CELL)+2,nz=Math.ceil((box.max.z-box.min.z)*S/CELL)+2,nb=Math.ceil((box.max.y-box.min.y)*S/BIN)+3;
    const F=new Uint8Array(nx*nz*nb);const ci=(x,z)=>(Math.floor((z-z0)/CELL)+1)*nx+Math.floor((x-x0)/CELL)+1;
    sampleTris(model,S,(x,y,z,cls)=>{const i=Math.floor((x-x0)/CELL)+1,j=Math.floor((z-z0)/CELL)+1,b=Math.floor((y-y0)/BIN)+1;if(i<0||j<0||i>=nx||j>=nz||b<0||b>=nb)return;F[(j*nx+i)*nb+b]|=cls});
    // point de départ : la surface praticable la plus basse de la case d'arrivée
    let si=Math.floor((spawn[0]-x0)/CELL)+1,sj=Math.floor((spawn[1]-z0)/CELL)+1,sb=-1;
    for(let r=0;r<40&&sb<0;r++)for(let dj=-r;dj<=r&&sb<0;dj++)for(let di=-r;di<=r&&sb<0;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const c=(sj+dj)*nx+si+di;for(let b=0;b<nb;b++)if(F[c*nb+b]&1){sb=b;si+=di;sj+=dj;break}}
    if(sb<0)throw new Error('dassom : aucun sol près du point d’arrivée')
    const lvl=new Int16Array(nx*nz).fill(-1),q=[si+sj*nx];lvl[q[0]]=sb;
    const clear=(cell,b)=>{const o=cell*nb;for(let k=b+UP+1;k<=b+UP+5&&k<nb;k++)if(F[o+k])return false;return true};
    for(let h=0;h<q.length;h++){const cur=q[h],L=lvl[cur],ci2=cur%nx,cj=(cur-ci2)/nx;
      for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=ci2+di,nj=cj+dj;if(ni<1||nj<1||ni>=nx-1||nj>=nz-1)continue;const nc=nj*nx+ni;if(lvl[nc]>=0)continue;
        for(let b=Math.min(nb-1,L+UP);b>=Math.max(0,L-3);b--)if(F[nc*nb+b]&1&&clear(nc,b)){lvl[nc]=b;q.push(nc);break}}}
    // hauteur exacte : moyenne des points « dessus » de la couche retenue
    const hs=new Float32Array(nx*nz),hn=new Uint16Array(nx*nz);
    sampleTris(model,S,(x,y,z,cls)=>{if(cls!==1)return;const c=ci(x,z);const b=lvl[c];if(b<0)return;const bb=Math.floor((y-y0)/BIN)+1;if(Math.abs(bb-b)<=1){hs[c]+=y;hn[c]++}});
    let ground=1e9;for(let c=0;c<nx*nz;c++){if(lvl[c]>=0){hs[c]=hn[c]?hs[c]/hn[c]:y0+(lvl[c]-1)*BIN+BIN/2;ground=Math.min(ground,hs[c])}}
    return {x0,z0,nx,nz,nb,y0,F,lvl,hs,ground,count:q.length};
  }
  // texture éclaircie : murs et toits passent en teintes blanches (demande de l'auteur)
  function whiten(model,k){const done=new Set;model.traverse(o=>{if(!o.isMesh||!o.material?.map||done.has(o.material))return;done.add(o.material);const m=o.material.map,img=m.image;if(!img)return;
    const cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const g=cv.getContext('2d');g.drawImage(img,0,0);const id=g.getImageData(0,0,cv.width,cv.height),D=id.data;
    for(let i=0;i<D.length;i+=4){const l=(D[i]*.3+D[i+1]*.59+D[i+2]*.11),t=Math.max(0,Math.min(255,150+(l-70)*1.5)),w=[t*1.05,t*.95,t*.8];D[i]=D[i]+(w[0]-D[i])*k;D[i+1]=D[i+1]+(w[1]-D[i+1])*k;D[i+2]=D[i+2]+(w[2]-D[i+2])*k}
    g.putImageData(id,0,0);const t=new T.CanvasTexture(cv);t.flipY=m.flipY;t.colorSpace=m.colorSpace;t.wrapS=m.wrapS;t.wrapT=m.wrapT;t.anisotropy=4;o.material=o.material.clone();o.material.map=t;o.material.needsUpdate=true})}

  // ---- enceinte : des remparts ferment tout bord ouvert (vide, falaise) du plan de marche ; une brèche reste devant chaque sortie ----
  function ramparts(U,A,group,H,gaps){
    const src=lib.rempart?.scene;if(!src)return 0;src.updateMatrixWorld(true);const wb=new T.Box3().setFromObject(src),sc=H/(wb.max.y-wb.min.y),W=(wb.max.x-wb.min.x)*sc,cx=(wb.min.x+wb.max.x)/2,cz=(wb.min.z+wb.max.z)/2;
    const pts=[];
    for(let j=1;j<A.nz-1;j++)for(let i=1;i<A.nx-1;i++){const c=j*A.nx+i,L=A.lvl[c];if(L<0)continue;
      for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=c+dj*A.nx+di;if(A.lvl[n]>=0)continue;const o=n*A.nb;let blocked=false;for(let k=Math.max(0,L-2);k<=Math.min(A.nb-1,L+9);k++)if(A.F[o+k]){blocked=true;break}
        if(!blocked)pts.push([A.x0+(i-1)*CELL+CELL/2+di*CELL/2,A.z0+(j-1)*CELL+CELL/2+dj*CELL/2,di,dj,A.hs[c]])}}
    const placed=[],sp=W*.97;
    pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    for(const p of pts){if(gaps.some(g=>Math.hypot(g[0]-p[0],g[1]-p[1])<g[2]))continue;if(placed.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<sp))continue;
      let nx=0,nz=0;for(const q of pts)if(Math.abs(q[0]-p[0])<3&&Math.abs(q[1]-p[1])<3){nx+=q[2];nz+=q[3]}const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;
      placed.push([p[0]+nx*1.3,p[1]+nz*1.3,Math.atan2(nx,nz)+Math.PI,p[4]])}
    if(!placed.length)return 0;
    const d=new T.Object3D;src.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);g.translate(-cx,-wb.min.y,-cz);
      const im=new T.InstancedMesh(g,o.material,placed.length);im.frustumCulled=false;
      placed.forEach((q,k)=>{d.position.set(q[0],q[3]-.5,q[1]);d.rotation.set(0,q[2],0);d.scale.setScalar(sc);d.updateMatrix();im.setMatrixAt(k,d.matrix)});group.add(im)});
    // la caméra ne traverse pas non plus l'enceinte
    for(const q of placed)for(let t=-W/2;t<=W/2;t+=.25){const x=q[0]+Math.cos(q[2])*t,z=q[1]-Math.sin(q[2])*t,i=Math.floor((x-A.x0)/CELL)+1,j=Math.floor((z-A.z0)/CELL)+1;if(i<0||j<0||i>=A.nx||j>=A.nz)continue;const b0=Math.floor((q[3]-A.y0)/BIN);for(let b=Math.max(0,b0-1);b<Math.min(A.nb,b0+Math.ceil(H/BIN));b++)A.F[(j*A.nx+i)*A.nb+b]|=2}
    return placed.length}

  async function build(def){
    await Promise.all([...(def.extra||[]),...(def.wall?['rempart']:[])].map(load));
    let model,S;
    if(def.compose){await Promise.all(def.files.map(load));model=def.compose(T,lib);S=1}
    else{const g=await load(def.file);model=g.scene.clone(true);if(def.white)whiten(model,def.white);S=def.size/(()=>{const b=new T.Box3().setFromObject(model);return b.max.x-b.min.x})()}
    const A=analyse(model,S,def.spawn,def.up);
    const group=new T.Group();group.position.set(def.ox,-A.ground,def.oz);group.visible=false;scene.add(group);
    const m=model;m.scale.setScalar(S);m.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;o.frustumCulled=true}});group.add(m);
    const cell=(x,z)=>{const i=Math.floor((x-A.x0)/CELL)+1,j=Math.floor((z-A.z0)/CELL)+1;return i>=0&&j>=0&&i<A.nx&&j<A.nz&&A.lvl[j*A.nx+i]>=0};
    const gy=(x,z)=>{const i=Math.floor((x-A.x0)/CELL)+1,j=Math.floor((z-A.z0)/CELL)+1;if(i<0||j<0||i>=A.nx||j>=A.nz)return 0;let h=A.hs[j*A.nx+i];if(A.lvl[j*A.nx+i]<0){for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const c=(j+b)*A.nx+i+a;if(A.lvl[c]>=0){h=A.hs[c];break}}}return h-A.ground};
    const ox=def.ox,oz=def.oz;
    const U={id:def.id,name:def.name,ox,oz,y:0,H:80,day:true,group,solids:[],lights:[],flames:[],exits:def.exits||[],mapAt:def.mapAt,actors:[],amb:[],m:(x,z)=>[x,z],
      cell:(x,z)=>cell(x-ox,z-oz),ch:()=>80,gy:(x,z)=>gy(x-ox,z-oz),
      free(x,z){x-=ox;z-=oz;return cell(x,z)&&cell(x+.4,z)&&cell(x-.4,z)&&cell(x,z+.4)&&cell(x,z-.4)},
      // la caméra reste dehors des bâtiments : un point est libre s'il n'y a aucune matière du modèle à cette hauteur
      camFree(x,z,y){x-=ox;z-=oz;const i=Math.floor((x-A.x0)/CELL)+1,j=Math.floor((z-A.z0)/CELL)+1;if(i<0||j<0||i>=A.nx||j>=A.nz)return false;const b=Math.floor((y+A.ground-A.y0)/BIN)+1;if(b<0||b>=A.nb)return true;const o=(j*A.nx+i)*A.nb;return !(A.F[o+b]|A.F[o+Math.min(A.nb-1,b+1)])},
      spawn:def.spawn,hemiI:def.hemiI??1.4,sunI:def.sunI??1.8,A};
    // niveaux de détail : le modèle refait n'est montré que près du héros, sa version légère (-lod) au-delà (hystérésis de 3 m)
    {const LL=m.userData.lods;if(LL)U.lod=(wx,wz)=>{const lx=wx-ox,lz=wz-oz,k=[1.2,1,.75,.55][getQ?.()??1]; // les rayons rétrécissent quand l'appareil peine (paliers de qualité)
      for(const q of LL){const d=Math.hypot(q.x-lx,q.z-lz),R=q.R*k,on=q.on?d<R+1.5:d<R-1.5;if(on!==q.on){q.on=on;q.hi.visible=on;q.lo.visible=!on}}}}
    // plan pour la mini-carte
    {let i0=A.nx,i1=0,j0=A.nz,j1=0;for(let j=0;j<A.nz;j++)for(let i=0;i<A.nx;i++)if(A.lvl[j*A.nx+i]>=0){i0=Math.min(i0,i);i1=Math.max(i1,i);j0=Math.min(j0,j);j1=Math.max(j1,j)}
      i0-=2;j0-=2;i1+=2;j1+=2;const w=i1-i0+1,h=j1-j0+1,k=3,cv=document.createElement('canvas');cv.width=w*k;cv.height=h*k;const g2=cv.getContext('2d');g2.fillStyle='#0d1018';g2.fillRect(0,0,cv.width,cv.height);
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(A.lvl[j*A.nx+i]>=0){g2.fillStyle='#d9cdb0';g2.fillRect((i-i0)*k,(j-j0)*k,k,k)}
      U.planUrl=cv.toDataURL();U.frac=(lx,lz)=>[(lx-(A.x0+(i0-1)*CELL))/(w*CELL),(lz-(A.z0+(j0-1)*CELL))/(h*CELL)];U.asp=h/w}
    // arche et murs d'enceinte autour : rien ne doit laisser voir le vide derrière le décor
    for(const pr of def.props||[]){ // objets posés sur le sol de marche (statue du griffon…)
      let [px,pz]=pr.at;if(!cell(px,pz)){let best=1e9;for(let dz=-12;dz<=12;dz+=.5)for(let dx=-12;dx<=12;dx+=.5)if(cell(px+dx,pz+dz)&&Math.hypot(dx,dz)<best){best=Math.hypot(dx,dz);var bx=px+dx,bz=pz+dz}if(best<1e9){px=bx;pz=bz}}
      const o=lib[pr.file].scene.clone(true);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),sc=pr.h/(b.max.y-b.min.y),w=new T.Group(),c=b.getCenter(new T.Vector3());o.position.set(-c.x,-b.min.y,-c.z);w.scale.setScalar(sc);w.add(o);w.rotation.y=pr.rot||0;w.position.set(px,gy(px,pz)+A.ground,pz);group.add(w);
      U.solids.push([ox+px,oz+pz,pr.r||(b.max.x-b.min.x)*sc*.4])}
    for(const e of def.exits||[]){if(!e.nom)continue; // anneau et nom de chaque sortie : on sait toujours où l'on va
      const y=gy(e.lx,e.lz)+A.ground+.1,col=e.out&&e.out!=='dassom'?0x9be7ff:0xffd27a,ring=new T.Mesh(new T.RingGeometry(e.r*.7,e.r,32),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));
      ring.rotation.x=-Math.PI/2;ring.position.set(e.lx,y,e.lz);group.add(ring);
      const c=document.createElement('canvas');c.width=512;c.height=96;const g2=c.getContext('2d');g2.textAlign='center';g2.font='bold 52px Georgia,serif';g2.shadowColor='#000';g2.shadowBlur=12;g2.fillStyle='#fff';g2.fillText(e.nom,256,64);
      const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,fog:false}));sp.scale.set(3.6,.68,1);sp.position.set(e.lx,y+3.2,e.lz);sp.onBeforeRender=(r,sc,cam)=>{sp.material.opacity=Math.max(0,Math.min(1,(13-cam.position.distanceTo(sp.getWorldPosition(tmpV)))/5))};group.add(sp)}
    if(def.wall)ramparts(U,A,group,def.wall,(def.exits||[]).map(e=>[e.lx,e.lz,5]));
    if(def.fond){ // décor de fond : le modèle est ouvert sur le ciel de ce côté, on le ferme par un grand mur (façade tournée vers la salle)
      const f=def.fond,g=lib[f.file].scene.clone(true);g.updateMatrixWorld(true);let bb=new T.Box3().setFromObject(g);const k=f.w/(bb.max.x-bb.min.x);g.scale.setScalar(k);g.updateMatrixWorld(true);bb=new T.Box3().setFromObject(g);
      const w=new T.Group();g.position.set(-(bb.min.x+bb.max.x)/2,-bb.min.y,-bb.max.z);w.add(g);w.rotation.y=Math.PI;w.position.set(f.x||0,(f.y??gy(f.x||0,f.z-4)+A.ground)-.4,f.z);group.add(w)}
    INS[def.id]=U;U_all[def.id]=U;return U;
  }
  // libère une zone quittée : la mémoire du téléphone ne garde qu'une carte de Dassom à la fois
  function drop(id){const U=U_all[id];if(!U)return;U.group.traverse(o=>{if(o.isMesh){o.geometry?.dispose?.();const m=o.material;if(m){m.map?.dispose?.();m.dispose?.()}}});scene.remove(U.group);delete INS[id];delete U_all[id]}
  return {build,drop,get:id=>U_all[id]};
}

// ---- niveaux de détail : chaque exemplaire lourd est doublé de sa version légère ; `lodReg` les enregistre, U.lod() (voir build) bascule ----
// R : rayon (m) en deçà duquel le modèle refait est montré. La collision se calcule sur la version légère (même emprise), pas sur le modèle lourd.
const lodReg=(root,hi,lo,x,z,R)=>{hi.traverse(o=>{if(o.isMesh)o.userData.skipScan=true});lo.visible=false;(root.userData.lods||(root.userData.lods=[])).push({hi,lo,x,z,R,on:true});root.add(hi);root.add(lo)};
// accessoire (lanterne, plante, banc) : le modèle détaillé près du héros, sa version simplifiée sans texture au-delà, qui emprunte la même matière
const litePair=(T,lib,root,file,opts,rot,place,R)=>{const f=fitObj(T,lib[file].scene,opts,rot),l=fitObj(T,lib[file+'-lod'].scene,opts,rot);let M=null;lib[file].scene.traverse(o=>{if(o.isMesh&&!M)M=o.material});l.g.traverse(o=>{if(o.isMesh)o.material=M});
  place(f.g);place(l.g);lodReg(root,f.g,l.g,f.g.position.x,f.g.position.z,R)};
// ---- l'entrée de Dassom : porte fortifiée de Jo, prolongée par des remparts, sur une route de terre ----
const noise=(T,w,base,amp,seed)=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,256);let r=seed;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
  for(let i=0;i<2600;i++){const v=Math.floor(rnd()*amp*2-amp);g.fillStyle=`rgba(${v>0?255:0},${v>0?240:0},${v>0?220:0},${Math.abs(v)/255*2.2})`;const s=1+rnd()*4;g.fillRect(rnd()*256,rnd()*256,s,s)}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.repeat.set(w,w*.4);return t};
export function entreeCompose(T,lib){
  const root=new T.Group(),GS=40/1.903;
  // la porte refaite (195 000 triangles) à moins de 50 m, sa version légère au-delà ; même boîte, donc même emplacement
  const mkGate=f=>{const g=lib[f].scene.clone(true);g.scale.setScalar(GS);g.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(g);g.position.set(0,-bb.min.y,-bb.max.z);return {g,bb}}; // base à 0, façade à z = 0
  const G1=mkGate('entree-dassom'),G2=mkGate('entree-dassom-lod'),b=G1.bb;
  lodReg(root,G1.g,G2.g,0,-6,50);
  const zc=-(b.max.z-b.min.z)/2;
  const wall=lib['rempart'].scene;wall.updateMatrixWorld(true);const wb=new T.Box3().setFromObject(wall),WS=8.4/(wb.max.y-wb.min.y),ww=(wb.max.x-wb.min.x)*WS;
  for(const sd of [-1,1])for(let i=0;i<6;i++){const w=wall.clone(true);w.scale.setScalar(WS);w.position.set(sd*(20.6+ww*(i+.5)),-wb.min.y*WS-.3,zc);root.add(w)}
  // sol : terre battue sur les côtés, et devant la porte le même pavage net que sur la place (dalles de 8 m, version légère au loin)
  const ground=new T.Mesh(new T.PlaneGeometry(142,52),new T.MeshStandardMaterial({map:noise(T,45,'#5a4c3a',50,7),roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.set(0,-.3,19);root.add(ground);
  paveLight(T,lib,1.3,14,[1.08,.95,.8]);{const cl=[];for(let i=-3;i<=2;i++)for(let k=0;k<6;k++){const x=i*8+4;if(Math.abs(x)>13&&k>2)continue;cl.push([x,4.1+k*8])}paveTiles(T,lib,root,cl)}
  return root;
}

// ---- le quartier des primes : deux rangées de façades de Jo face à face autour d'une place pavée, la taverne du Griffon doré au fond ----
// (le modèle d'origine ne sert qu'en morceaux : une rangée de façades du quai, posée deux fois)
export const PRIMES_TAVERNE={x:-2,z:-19.7}; // porte de la taverne, en mètres depuis le centre de la zone
export function primesCompose(T,lib){
  const root=new T.Group(),S=120/1.899,Q=.512; // échelle d'origine du quartier, niveau du quai
  const row=(rot,tx,tz)=>{const g=lib['quartier-primes-griffon'].scene.clone(true),w=new T.Group();w.add(g);g.scale.setScalar(S);w.rotation.y=rot;w.position.set(tx,Q*S,tz);root.add(w)};
  // façades : maisons refaites alignées de chaque côté, façade à 9 m de l'axe, tournées vers la place
  {const W=[['auberge',11],['maison-tour-campagne-lod',10.5],['maison-simple-brumes',10],['auberge',11]],E=[['maison-simple-brumes',10],['auberge',11],['maison-tour-campagne-lod',10.5],['maison-simple-brumes',10]],ZS=[-9,2.3,13.6,25.2];
   [[W,-1],[E,1]].forEach(([L,sg])=>L.forEach(([file,w],k)=>{const f=fitObj(T,lib[file].scene,{w},-sg*Math.PI/2),X=sg*(9+f.sz/2);f.g.position.set(X,0,ZS[k]);
     if(file==='maison-simple-brumes'){const l=fitObj(T,lib['maison-simple-brumes-lod'].scene,{w},-sg*Math.PI/2);l.g.position.set(X,0,ZS[k]);lodReg(root,f.g,l.g,X,ZS[k],16)}else root.add(f.g)}))}
  const gd=lib['griffon-dore'].scene.clone(true);gd.updateMatrixWorld(true);const b=new T.Box3().setFromObject(gd),h=14,sc=h/(b.max.y-b.min.y),c=b.getCenter(new T.Vector3()),w=new T.Group();
  gd.position.set(-c.x,-b.min.y,-c.z);w.scale.setScalar(sc);w.add(gd);w.position.set(0,0,-24);root.add(w);
  paveLight(T,lib,1.6,30,[1.05,.97,.86]);{const cl=[];for(let i=-2;i<=1;i++)for(let j=-3;j<=4;j++)cl.push([i*8+4,j*8+4]);paveTiles(T,lib,root,cl)}
  // la place s'anime : deux étals d'épices et une forge (lots 9 et 11) : 3 modèles lourds au plus, pour le téléphone, posés sur le sol, hors du passage vers la taverne
  const put1=(file,h,x,z,rot)=>{const o=lib[file].scene.clone(true);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),sc=h/(b.max.y-b.min.y),c=b.getCenter(new T.Vector3()),w=new T.Group();
    o.position.set(-c.x,-b.min.y,-c.z);w.scale.setScalar(sc);w.add(o);w.rotation.y=rot;w.position.set(x,0,z);return w};
  const put=(file,h,x,z,rot)=>lodReg(root,put1(file,h,x,z,rot),put1(file+'-lod',h,x,z,rot),x,z,9); // étals : refaits à moins de 9 m, version légère au-delà
  put('etal-epices-bazar',3,-7.8,5.5,Math.PI/2); // plus petits et collés aux façades : leurs tentures ne passent plus devant la caméra
  {const pu=fitObj(T,lib['puits'].scene,{h:2.8},0);pu.g.position.set(0,0,7);root.add(pu.g)} // puits sur la place, bancs tournés vers lui
  for(const [x,z,r] of [[-3.6,7,Math.PI/2],[3.6,7,-Math.PI/2]])litePair(T,lib,root,'banc-quartier-noble',{w:1.9},0,g=>{g.position.set(x,0,z);g.rotation.y=r},9);
  for(const [x,z] of [[-5.5,-14.6],[5.5,-14.6]])litePair(T,lib,root,'plantes-lumineuses-brumes',{h:2.2},(x*7+z*3)%6,g=>g.position.set(x,0,z),9);
  return root;
}
// ---- le quartier marchand (sud-ouest) : la place de marché, déplacée du quartier des primes ----
export function marcheCompose(T,lib){
  const root=new T.Group(),S=120/1.899,Q=.512; // échelle d'origine du quartier, niveau du quai
  const row=(rot,tx,tz)=>{const g=lib['quartier-primes-griffon'].scene.clone(true),w=new T.Group();w.add(g);g.scale.setScalar(S);w.rotation.y=rot;w.position.set(tx,Q*S,tz);root.add(w)};
  // façades : maisons refaites alignées de chaque côté, façade à 9 m de l'axe, tournées vers la place
  {const W=[['auberge',11],['maison-tour-campagne-lod',10.5],['maison-simple-brumes',10],['auberge',11]],E=[['maison-simple-brumes',10],['auberge',11],['maison-tour-campagne-lod',10.5],['maison-simple-brumes',10]],ZS=[-9,2.3,13.6,25.2];
   [[W,-1],[E,1]].forEach(([L,sg])=>L.forEach(([file,w],k)=>{const f=fitObj(T,lib[file].scene,{w},-sg*Math.PI/2),X=sg*(9+f.sz/2);f.g.position.set(X,0,ZS[k]);
     if(file==='maison-simple-brumes'){const l=fitObj(T,lib['maison-simple-brumes-lod'].scene,{w},-sg*Math.PI/2);l.g.position.set(X,0,ZS[k]);lodReg(root,f.g,l.g,X,ZS[k],16)}else root.add(f.g)}))}
  {const mn=fitObj(T,lib['manoir'].scene,{w:15},0);mn.g.position.set(0,0,-24-mn.sz/2+4);root.add(mn.g)} // le fond de la place : le manoir de la guilde des marchands
  {const pu=fitObj(T,lib['puits'].scene,{h:2.8},0);pu.g.position.set(0,0,-8);root.add(pu.g)}
  paveLight(T,lib,1.6,30,[1.05,.97,.86]);{const cl=[];for(let i=-2;i<=1;i++)for(let j=-3;j<=4;j++)cl.push([i*8+4,j*8+4]);paveTiles(T,lib,root,cl)}
  // la place s'anime : deux étals d'épices et une forge (lots 9 et 11) : 3 modèles lourds au plus, pour le téléphone, posés sur le sol, hors du passage vers la taverne
  const put1=(file,h,x,z,rot)=>{const o=lib[file].scene.clone(true);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),sc=h/(b.max.y-b.min.y),c=b.getCenter(new T.Vector3()),w=new T.Group();
    o.position.set(-c.x,-b.min.y,-c.z);w.scale.setScalar(sc);w.add(o);w.rotation.y=rot;w.position.set(x,0,z);return w};
  const put=(file,h,x,z,rot)=>lodReg(root,put1(file,h,x,z,rot),put1(file+'-lod',h,x,z,rot),x,z,9); // étals : refaits à moins de 9 m, version légère au-delà
  put('etal-epices-bazar',3,-7.8,5.5,Math.PI/2);put('etal-epices-bazar',3,7.8,5.5,-Math.PI/2); // plus petits et collés aux façades : leurs tentures ne passent plus devant la caméra
  put('forgeron-marchand',3.6,6.8,-3,-Math.PI/2);
  // étal de fruits et légumes en face de la forge, et le tas de paniers de Jo posé devant l'étal d'épices ouest (un seul exemplaire : 44 000 triangles). Le centre de la place reste libre vers la taverne et la sortie.
  put('etal-fruits-legumes',3.2,-6.8,-3,Math.PI/2);
  {const mk=f=>{const o=lib[f].scene.clone(true);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),sc=4.2/(b.max.x-b.min.x),g=new T.Group();
   o.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.scale.setScalar(sc);g.add(o);g.rotation.y=Math.PI/2;g.position.set(-5.5,0,10.5);return g};
   lodReg(root,mk('ressources-marchand'),mk('ressources-marchand-lod'),-5.5,10.5,9)}
  return root;
}

// ---- la place du quartier noble : composée de modèles individuels (façades continues, pavage net, fontaine au centre) ----
const fitObj=(T,src,{w,h,d},rot,flat)=>{const o=src.clone(true);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),sz=b.getSize(new T.Vector3()),sc=h?h/sz.y:w?w/sz.x:d/sz.z,g=new T.Group();
  o.position.set(-(b.min.x+b.max.x)/2,flat?-b.max.y:-b.min.y,-(b.min.z+b.max.z)/2);g.scale.setScalar(sc);g.add(o);const w2=new T.Group();w2.add(g);w2.rotation.y=rot;return {g:w2,sx:sz.x*sc,sy:sz.y*sc,sz:sz.z*sc}};

// pavage net : la texture de la dalle teintable est éclaircie (une fois) puis teintée ; chaque dalle de 8 m est un clone du même modèle
const paveLight=(T,lib,gain,add,rgb)=>{const src=lib['sol-quartier-teintable'].scene;const key='_pl'+gain+add+rgb;if(src.userData[key])return;src.userData[key]=1;const done=new Set;
  src.traverse(o=>{if(!o.isMesh||!o.material?.map?.image||done.has(o.material))return;done.add(o.material);const img=o.material.map.image,cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const g=cv.getContext('2d');g.drawImage(img,0,0);const id=g.getImageData(0,0,cv.width,cv.height),D=id.data;
    for(let i=0;i<D.length;i+=4){for(let c=0;c<3;c++)D[i+c]=Math.min(255,D[i+c]*gain*rgb[c]+add)}g.putImageData(id,0,0);const t=new T.CanvasTexture(cv),m=o.material.map;t.flipY=m.flipY;t.colorSpace=m.colorSpace;t.wrapS=m.wrapS;t.wrapT=m.wrapT;t.anisotropy=4;o.material=o.material.clone();o.material.map=t;o.material.color.setRGB(1,1,1)})};
const paveTiles=(T,lib,root,cells)=>{let M=null;lib['sol-quartier-teintable'].scene.traverse(o=>{if(o.isMesh)M=o.material}); // la dalle légère (2 700 triangles, sans texture) emprunte la matière éclaircie de la dalle détaillée
  for(const [x,z] of cells){const f=fitObj(T,lib['sol-quartier-teintable'].scene,{w:8.2},0,true),l=fitObj(T,lib['sol-quartier-teintable-lod'].scene,{w:8.2},0,true);f.g.position.set(x,0,z);l.g.position.set(x,0,z);l.g.traverse(o=>{if(o.isMesh)o.material=M});lodReg(root,f.g,l.g,x,z,7)}};
export const NOBLE_L=13; // demi-côté de la place
export function nobleCompose(T,lib){return plaza(T,lib,{})}
// la place de la citadelle : la même composition, tournée de 45° pour que ses quatre ruelles regardent NE, NO, SE, SO ; la tour du nord et celle du sud portent les portes de la citadelle et des Portes de Dassom
export function placeCompose(T,lib){const o=new T.Group(),r=plaza(T,lib,{hub:1});r.rotation.y=Math.PI/4;o.add(r);return o}
function plaza(T,lib,cfg){
  const root=new T.Group(),L=NOBLE_L;
  paveLight(T,lib,1.3,14,[1.08,.95,.8]);const cl=[];
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){if(Math.abs(i)>2||Math.abs(j)>2||(Math.abs(i)===2&&Math.abs(j)===2))continue;cl.push([i*8,j*8])}
  paveTiles(T,lib,root,cl);
  // façades : de chaque côté, deux bâtiments de part et d'autre d'une ruelle de 6 m ; façade alignée sur le bord de la place
  const sides=[ // [normale vers la place (rot), axe]
    {rot:0,at:(t,dep)=>[t,-L-dep/2]},{rot:Math.PI,at:(t,dep)=>[t,L+dep/2]},
    {rot:-Math.PI/2,at:(t,dep)=>[L+dep/2,t]},{rot:Math.PI/2,at:(t,dep)=>[-L-dep/2,t]}];
  const B=cfg.hub?[ // la place de la citadelle : auberges et maisons-tours, les deux exemplaires lourds face au joueur qui arrive du sud
    [['auberge',11],['maison-tour-campagne-lod',10]],
    [['maison-tour-campagne-lod',10],['manoir',11.5]],
    [['manoir',11.5],['maison-tour-campagne',10]],
    [['maison-tour-campagne',10],['auberge',11]]]:[ // côté, [fichier, largeur de façade] à gauche et à droite de la ruelle (5 m)
    [['manoir',11.5],['maison-tour-campagne',10]],            // exemplaires lourds : nord, et sud-est près de l'entrée
    [['maison-tour-campagne-lod',10],['auberge',11]],
    [['auberge',11],['maison-tour-campagne',10]],
    [['maison-tour-campagne-lod',10],['manoir',11.5]]];
  const fronts=[];
  sides.forEach((sd,k)=>B[k].forEach(([file,w],n)=>{
    const f=fitObj(T,lib[file].scene,{w},sd.rot);
    const t=(n?1:-1)*(2.6+w/2);
    const dep=f.sz;const [px,pz]=sd.at(t,dep);f.g.position.set(px,0,pz);f.g.userData.bat={n:[[0,1],[0,-1],[-1,0],[1,0]][k],axis:(k<2?'x':'z'),edge:[-L,L,L,-L][k]};
    if(file==='maison-tour-campagne'){const l=fitObj(T,lib['maison-tour-campagne-lod'].scene,{w},sd.rot);l.g.position.set(px,0,pz);lodReg(root,f.g,l.g,px,pz,16)}else root.add(f.g);fronts.push({k,n,w,file,sy:f.sy})}));
  // tours de pierre aux quatre coins : elles ferment les angles entre les façades
  for(const [x,z] of [[-12.6,-12.6],[12.6,-12.6],[-12.6,12.6],[12.6,12.6]]){const a=fitObj(T,lib['tour'].scene,{w:5.6},0);a.g.position.set(x,0,z);root.add(a.g)}
  // bannières accrochées aux façades : un rayon horizontal trouve le mur, l'étoffe est posée dessus, orientée selon sa normale
  {const RC=new T.Raycaster(),targets=[],COL=[0xb3202e,0x2a4f9a,0xc79a2a];root.updateMatrixWorld(true);root.children.forEach(c=>{if(c.userData.bat)targets.push(c)});let ci=0;
   for(const c of targets){const bb=new T.Box3().setFromObject(c),mid=(bb.min.x+bb.max.x)/2,mz=(bb.min.z+bb.max.z)/2,sd=c.userData.bat,nrm=sd.n;
     for(const off of [-.3,.3]){const span=(sd.axis==='x'?bb.max.x-bb.min.x:bb.max.z-bb.min.z)*off,
       o=new T.Vector3(sd.axis==='x'?mid+span:mz*0+sd.edge,4.6,sd.axis==='x'?sd.edge:mz+span).addScaledVector(new T.Vector3(nrm[0],0,nrm[1]),3);
       RC.set(o,new T.Vector3(-nrm[0],0,-nrm[1]));const h=RC.intersectObject(c,true)[0];if(!h||h.distance>9)continue;
       const n=h.face.normal.clone().transformDirection(h.object.matrixWorld);if(Math.abs(n.y)>.25||n.x*nrm[0]+n.z*nrm[1]<.6)continue;
       const m=new T.Mesh(new T.PlaneGeometry(1.1,2.8),new T.MeshLambertMaterial({color:COL[ci++%3],side:T.DoubleSide}));
       m.position.copy(h.point).addScaledVector(n,.06);m.position.y=5.4;m.lookAt(m.position.clone().add(n));root.add(m);
       const t=new T.Mesh(new T.PlaneGeometry(1.1,.16),new T.MeshLambertMaterial({color:0xe8c96a,side:T.DoubleSide}));t.position.copy(m.position);t.position.y+=1.3;t.quaternion.copy(m.quaternion);t.translateZ(.01);root.add(t)}}}
  // lanternes chaudes accrochées aux façades de part et d'autre de chaque ruelle, avec un halo
  {const gl=document.createElement('canvas');gl.width=gl.height=64;const g=gl.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,214,130,.95)');gr.addColorStop(.35,'rgba(255,170,70,.45)');gr.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
   const gt=new T.CanvasTexture(gl),gm=new T.SpriteMaterial({map:gt,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});
   for(const [x,z,r] of [[-2.9,12.6,0],[2.9,12.6,0],[-2.9,-12.6,0],[2.9,-12.6,0],[12.6,-2.9,0],[12.6,2.9,0],[-12.6,-2.9,0],[-12.6,2.9,0]]){litePair(T,lib,root,'lanterne-champignon',{h:.7},r,g=>g.position.set(x,2.9,z),9);const sp=new T.Sprite(gm);sp.scale.set(2.2,2.2,1);sp.position.set(x,3.1,z);root.add(sp)}}
  // plantes lumineuses (dépôt, déjà chez Pachié) au pied des façades et aux angles
  for(const [x,z] of [[-3.5,12.4],[3.5,12.4],[-3.5,-12.4],[3.5,-12.4],[12.4,-3.5],[12.4,3.5],[-12.4,-3.5],[-12.4,3.5]])litePair(T,lib,root,'plantes-lumineuses-brumes',{h:2.2},(x*7+z*3)%6,g=>g.position.set(x,0,z),9)
  // fontaine au centre
  const fo=fitObj(T,lib['fontaine-majestueuse'].scene,{w:6.6},0);fo.g.position.set(0,0,0);root.add(fo.g);
  // bancs tournés vers la fontaine
  for(let a=0;a<4;a++){const t=Math.PI/4+a*Math.PI/2,R=6;litePair(T,lib,root,'banc-quartier-noble',{w:1.9},0,g=>{g.position.set(Math.sin(t)*R,0,Math.cos(t)*R);g.rotation.y=t+Math.PI},9)}
  root.userData.fronts=fronts;
  return root}

// ---- le grand escalier du quartier noble vers les myconides : 56 marches entre deux hauts murs, lanternes tous les 7 m ----
export function escalierCompose(T,lib){
  const root=new T.Group(),N=56,RISE=.22,RUN=.5,W=6,top=0,z0=0;
  const stone=noise(T,3,'#b8a07a',46,31),wallT=noise(T,3,'#8f7f68',40,47);
  const stepM=new T.MeshLambertMaterial({map:stone}),wallM=new T.MeshLambertMaterial({map:wallT});
  const M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),S=new T.Vector3();
  const H=n=>top-Math.max(0,Math.min(N,n))*RISE; // hauteur de la surface de la marche n (paliers haut et bas inclus)
  const total=N+18;let k=0;
  const stepsAll=new T.InstancedMesh(new T.BoxGeometry(W,1,RUN+.01),stepM,total),wallsAll=new T.InstancedMesh(new T.BoxGeometry(.9,1,RUN+.01),wallM,total*2);
  for(let n=-8;n<N+10;n++){const y=H(n),zc=z0-n*RUN,depth=y+16;
    M.compose(V.set(0,y-depth/2,zc),Q,S.set(1,depth,1));stepsAll.setMatrixAt(k,M);stepsAll.setColorAt(k,new T.Color(k%2?0xffffff:0xd9cfbd));
    for(const sg of [-1,1]){const hh=3.4,yb=y-16;M.compose(V.set(sg*(W/2+.45),(yb+y+hh)/2,zc),Q,S.set(1,y+hh-yb,1));wallsAll.setMatrixAt(k*2+(sg>0?1:0),M)}
    k++}
  root.add(stepsAll,wallsAll);
  // lanternes et halos sur les murs, plantes lumineuses sur les paliers
  const gl=document.createElement('canvas');gl.width=gl.height=64;{const g=gl.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,214,130,.95)');gr.addColorStop(.35,'rgba(255,170,70,.45)');gr.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}
  const gm=new T.SpriteMaterial({map:new T.CanvasTexture(gl),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});
  for(let n=2;n<N;n+=14)for(const sg of [-1,1]){const y=H(n)+2.4,z=z0-n*RUN;litePair(T,lib,root,'lanterne-champignon',{h:1.2},sg>0?Math.PI/2:-Math.PI/2,g=>g.position.set(sg*(W/2-.15),y,z),9);const sp=new T.Sprite(gm);sp.scale.set(1.8,1.8,1);sp.position.set(sg*(W/2-.5),y+.3,z);root.add(sp)}
  for(const [x,z] of [[-2.3,5],[2.3,5],[-2.3,z0-(N+6)*RUN],[2.3,z0-(N+6)*RUN]])litePair(T,lib,root,'plantes-lumineuses-brumes',{h:2.2},(x*7+z*3)%6,g=>g.position.set(x,H(z<0?N+6:-4),z),9);
  return root}
