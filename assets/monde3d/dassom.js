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
  function ramparts(U,A,group,H,gaps,wallFile){
    const src=(wallFile&&lib[wallFile]?.scene)||lib.rempart?.scene;if(!src)return 0;src.updateMatrixWorld(true);const wb=new T.Box3().setFromObject(src),sc=H/(wb.max.y-wb.min.y),W=(wb.max.x-wb.min.x)*sc,cx=(wb.min.x+wb.max.x)/2,cz=(wb.min.z+wb.max.z)/2;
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
    await Promise.all([...(def.extra||[]),...(def.wall?['rempart']:[]),...(def.wallFile?[def.wallFile]:[])].map(load));
    let model,S;
    if(def.compose){await Promise.all(def.files.map(load));model=def.compose(T,lib);S=1;(model.userData.exits||[]).forEach(e=>{if(!(def.exits||(def.exits=[])).some(x=>x.under===e.under))def.exits.push(e)})}
    else{const g=await load(def.file);model=g.scene.clone(true);if(def.white)whiten(model,def.white);if(def.tint)model.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.set(def.tint)}});S=def.size/(()=>{const b=new T.Box3().setFromObject(model);return b.max.x-b.min.x})()}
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
      spawn:def.spawn,hemiI:def.hemiI??1.4,sunI:def.sunI??1.8,night:def.night,fogC:def.fogC,fogN:def.fogN,fogF:def.fogF,ambC:def.ambC,ambI:def.ambI,A};
    if(m.userData.ceil){const cf=m.userData.ceil;U.ceil=(x,z)=>{const c=cf(x-ox,z-oz);return c==null?null:U.gy(x,z)+c}}
    // niveaux de détail : le modèle refait n'est montré que près du héros, sa version légère (-lod) au-delà (hystérésis de 3 m)
    {const LL=m.userData.lods;if(LL)U.lod=(wx,wz)=>{const lx=wx-ox,lz=wz-oz,k=[1.2,1,.75,.55][getQ?.()??1]; // les rayons rétrécissent quand l'appareil peine (paliers de qualité)
      const lourds=[];
      for(const q of LL){const d=Math.hypot(q.x-lx,q.z-lz),R=q.R*k;q.d=d;q.want=q.on?d<R+1.5:d<R-1.5;if(q.lourd&&q.want)lourds.push(q)}
      // maisons refaites de plus de 200 000 triangles : au plus 3 détaillées à la fois (2, puis 1 quand l'appareil peine), les plus proches
      if(lourds.length>1){lourds.sort((a,b)=>a.d-b.d);for(const q of lourds.slice([3,3,2,1][getQ?.()??1]))q.want=false}
      for(const q of LL){if(q.want!==q.on){q.on=q.want;q.hi.visible=q.want;q.lo.visible=!q.want}}}}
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
      const y=gy(e.lx,e.lz)+A.ground+.1,col=e.out&&e.out!=='dassom'?0x9be7ff:0xffd27a,ring=new T.Mesh(new T.RingGeometry(e.r*.72,e.r*.82,40),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));
      ring.rotation.x=-Math.PI/2;ring.position.set(e.lx,y,e.lz);group.add(ring);
      const c=document.createElement('canvas');c.width=512;c.height=96;const g2=c.getContext('2d');g2.textAlign='center';let fs=52;for(;fs>22;fs-=2){g2.font='bold '+fs+'px Georgia,serif';if(g2.measureText(e.nom).width<440)break}g2.shadowColor='#000';g2.shadowBlur=12;g2.fillStyle='#fff';g2.fillText(e.nom,256,48+fs*.38);
      const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,fog:false,sizeAttenuation:false}));sp.scale.set(.27,.05,1);sp.position.set(e.lx,y+4.4,e.lz);sp.onBeforeRender=(r,sc,cam)=>{sp.material.opacity=Math.max(0,Math.min(1,(20-cam.position.distanceTo(sp.getWorldPosition(tmpV)))/8))};group.add(sp)}
    if(def.wall)ramparts(U,A,group,def.wallFile?(def.wallH||4.4):def.wall,(def.exits||[]).map(e=>[e.lx,e.lz,e.gapR||5]),def.wallFile);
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
const lodReg=(root,hi,lo,x,z,R,lourd)=>{hi.traverse(o=>{if(o.isMesh)o.userData.skipScan=true});lo.visible=false;(root.userData.lods||(root.userData.lods=[])).push({hi,lo,x,z,R,on:true,lourd});root.add(hi);root.add(lo)};
// accessoire (lanterne, plante, banc) : le modèle détaillé près du héros, sa version simplifiée sans texture au-delà, qui emprunte la même matière
const plantLodMat=new Map;const litePair=(T,lib,root,file,opts,rot,place,R)=>{const f=fitObj(T,lib[file].scene,opts,rot),l=fitObj(T,lib[file+'-lod'].scene,opts,rot);let M=null;lib[file].scene.traverse(o=>{if(o.isMesh&&!M)M=o.material});
  if(file.startsWith('plantes-lumineuses')){ // la version lointaine n'a ni texture ni couleurs : tiges vert sombre en bas, gousses rose-orangé en haut
    let PM=plantLodMat.get(T);if(!PM)plantLodMat.set(T,PM=new T.MeshLambertMaterial({vertexColors:true}));l.g.traverse(o=>{if(!o.isMesh)return;const g=o.geometry;if(!g.attributes.color){g.computeBoundingBox();const b=g.boundingBox,P=g.attributes.position,C=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const t=Math.max(0,Math.min(1,(P.getY(i)-b.min.y)/(b.max.y-b.min.y))),k=Math.max(0,(t-.35)/.4),m=Math.min(1,k);C[i*3]=.2+.62*m;C[i*3+1]=.3+.18*m;C[i*3+2]=.14+.22*m}g.setAttribute('color',new T.BufferAttribute(C,3))}o.material=PM})}
  else l.g.traverse(o=>{if(o.isMesh)o.material=M});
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
const RUE_X=6.6; // les façades sont à 6,6 m de l'axe (13 m de rue) : les rues larges de 18 m paraissaient vides
export const PRIMES_TAVERNE={x:-2,z:-19.7}; // porte de la taverne, en mètres depuis le centre de la zone
export function primesCompose(T,lib){
  const root=new T.Group(),S=120/1.899,Q=.512; // échelle d'origine du quartier, niveau du quai
  const row=(rot,tx,tz)=>{const g=lib['quartier-primes-griffon'].scene.clone(true),w=new T.Group();w.add(g);g.scale.setScalar(S);w.rotation.y=rot;w.position.set(tx,Q*S,tz);root.add(w)};
  // façades : maisons refaites alignées de chaque côté, façade à 9 m de l'axe, tournées vers la place
  {const W=[['auberge',11],['maison-tour-campagne-lod',10.5],['maison-simple-brumes',10],['auberge',11]],E=[['maison-simple-brumes',10],['auberge',11],['maison-tour-campagne-lod',10.5],['maison-simple-brumes',10]],ZS=[-9,2.3,13.6,25.2];
   [[W,-1],[E,1]].forEach(([L,sg])=>L.forEach(([file,w],k)=>{const f=fitObj(T,lib[file].scene,{w},-sg*Math.PI/2),X=sg*(RUE_X+f.sz/2);f.g.position.set(X,0,ZS[k]);
     if(file==='maison-simple-brumes'){const l=fitObj(T,lib['maison-simple-brumes-lod'].scene,{w},-sg*Math.PI/2);l.g.position.set(X,0,ZS[k]);lodReg(root,f.g,l.g,X,ZS[k],16)}else root.add(f.g)}))}
  const gd=lib['griffon-dore'].scene.clone(true);gd.updateMatrixWorld(true);const b=new T.Box3().setFromObject(gd),h=14,sc=h/(b.max.y-b.min.y),c=b.getCenter(new T.Vector3()),w=new T.Group();
  gd.position.set(-c.x,-b.min.y,-c.z);w.scale.setScalar(sc);w.add(gd);w.position.set(0,0,-24);root.add(w);
  paveLight(T,lib,1.9,44,[1.0,1.0,.9]);{const cl=[];for(let i=-2;i<=1;i++)for(let j=-3;j<=4;j++)cl.push([i*8+4,j*8+4]);paveTiles(T,lib,root,cl)}
  // la place s'anime : deux étals d'épices et une forge (lots 9 et 11) : 3 modèles lourds au plus, pour le téléphone, posés sur le sol, hors du passage vers la taverne
  const put1=(file,h,x,z,rot)=>{const o=lib[file].scene.clone(true);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),sc=h/(b.max.y-b.min.y),c=b.getCenter(new T.Vector3()),w=new T.Group();
    o.position.set(-c.x,-b.min.y,-c.z);w.scale.setScalar(sc);w.add(o);w.rotation.y=rot;w.position.set(x,0,z);return w};
  const put=(file,h,x,z,rot)=>lodReg(root,put1(file,h,x,z,rot),put1(file+'-lod',h,x,z,rot),x,z,9); // étals : refaits à moins de 9 m, version légère au-delà
  put('etal-epices-bazar',3,-5.4,5.5,Math.PI/2); // plus petits et collés aux façades : leurs tentures ne passent plus devant la caméra
  {const pu=fitObj(T,lib['puits'].scene,{h:2.8},0);pu.g.position.set(0,0,7);root.add(pu.g)} // puits sur la place, bancs tournés vers lui
  for(const [x,z,r] of [[-3.6,7,Math.PI/2],[3.6,7,-Math.PI/2]])litePair(T,lib,root,'banc-quartier-noble',{w:1.9},0,g=>{g.position.set(x,0,z);g.rotation.y=r},9);
  for(const [x,z] of [[-5.5,-14.6],[5.5,-14.6]])litePair(T,lib,root,'plantes-lumineuses-brumes',{h:2.2},(x*7+z*3)%6,g=>g.position.set(x,0,z),9);
  rueDecor(T,lib,root,{z0:-10,z1:29,pas:8,xp:3.2,xf:5.5,couleurs:[0xe0393e,0xf4b32a,0xf07f1c,0xfff0c8],eviter:[[-5.4,5.5,3],[0,7,3],[-3.6,7,1.5],[3.6,7,1.5],[-5.5,-14.6,1.5],[5.5,-14.6,1.5]]});
  return root;
}
// ---- le quartier marchand (sud-ouest) : la place de marché, déplacée du quartier des primes ----
export function marcheCompose(T,lib){
  const root=new T.Group(),S=120/1.899,Q=.512; // échelle d'origine du quartier, niveau du quai
  const row=(rot,tx,tz)=>{const g=lib['quartier-primes-griffon'].scene.clone(true),w=new T.Group();w.add(g);g.scale.setScalar(S);w.rotation.y=rot;w.position.set(tx,Q*S,tz);root.add(w)};
  // façades : maisons refaites alignées de chaque côté, façade à 9 m de l'axe, tournées vers la place
  {const W=[['auberge',11],['maison-tour-campagne-lod',10.5],['maison-simple-brumes',10],['auberge',11]],E=[['maison-simple-brumes',10],['auberge',11],['maison-tour-campagne-lod',10.5],['maison-simple-brumes',10]],ZS=[-9,2.3,13.6,25.2];
   [[W,-1],[E,1]].forEach(([L,sg])=>L.forEach(([file,w],k)=>{const f=fitObj(T,lib[file].scene,{w},-sg*Math.PI/2),X=sg*(RUE_X+f.sz/2);f.g.position.set(X,0,ZS[k]);
     if(file==='maison-simple-brumes'){const l=fitObj(T,lib['maison-simple-brumes-lod'].scene,{w},-sg*Math.PI/2);l.g.position.set(X,0,ZS[k]);lodReg(root,f.g,l.g,X,ZS[k],16)}else root.add(f.g)}))}
  {const mn=fitObj(T,lib['manoir'].scene,{w:15},0);mn.g.position.set(0,0,-24-mn.sz/2+4);root.add(mn.g)} // le fond de la place : le manoir de la guilde des marchands
  {const pu=fitObj(T,lib['puits'].scene,{h:2.8},0);pu.g.position.set(0,0,-8);root.add(pu.g)}
  paveLight(T,lib,1.5,22,[1.12,.97,.8]);{const cl=[];for(let i=-2;i<=1;i++)for(let j=-3;j<=4;j++)cl.push([i*8+4,j*8+4]);paveTiles(T,lib,root,cl)}
  // la place s'anime : deux étals d'épices et une forge (lots 9 et 11) : 3 modèles lourds au plus, pour le téléphone, posés sur le sol, hors du passage vers la taverne
  const put1=(file,h,x,z,rot)=>{const o=lib[file].scene.clone(true);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),sc=h/(b.max.y-b.min.y),c=b.getCenter(new T.Vector3()),w=new T.Group();
    o.position.set(-c.x,-b.min.y,-c.z);w.scale.setScalar(sc);w.add(o);w.rotation.y=rot;w.position.set(x,0,z);return w};
  const put=(file,h,x,z,rot)=>lodReg(root,put1(file,h,x,z,rot),put1(file+'-lod',h,x,z,rot),x,z,9); // étals : refaits à moins de 9 m, version légère au-delà
  put('etal-epices-bazar',3,-5.4,5.5,Math.PI/2);put('etal-epices-bazar',3,5.4,5.5,-Math.PI/2); // plus petits et collés aux façades : leurs tentures ne passent plus devant la caméra
  put('forgeron-marchand',3.6,4.6,-3,-Math.PI/2);
  // étal de fruits et légumes en face de la forge, et le tas de paniers de Jo posé devant l'étal d'épices ouest (un seul exemplaire : 44 000 triangles). Le centre de la place reste libre vers la taverne et la sortie.
  put('etal-fruits-legumes',3.2,-4.6,-3,Math.PI/2);
  {const mk=f=>{const o=lib[f].scene.clone(true);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),sc=4.2/(b.max.x-b.min.x),g=new T.Group();
   o.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.scale.setScalar(sc);g.add(o);g.rotation.y=Math.PI/2;g.position.set(-5.5,0,10.5);return g};
   lodReg(root,mk('ressources-marchand'),mk('ressources-marchand-lod'),-5.5,10.5,9)}
  rueDecor(T,lib,root,{z0:-10,z1:29,pas:8,xp:3.2,xf:5.5,couleurs:[0x2fb36b,0xf0c030,0xe8506a,0x35a7e0,0xf08a24],eviter:[[-5.4,5.5,3.2],[5.4,5.5,3.2],[4.6,-3,3.2],[-4.6,-3,3.2],[-3.9,10.5,3.4],[0,-8,2.5]]});
  return root;
}

// ---- la place du quartier noble : composée de modèles individuels (façades continues, pavage net, fontaine au centre) ----
const fitObj=(T,src,{w,h,d},rot,flat)=>{const o=src.clone(true);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),sz=b.getSize(new T.Vector3()),sc=h?h/sz.y:w?w/sz.x:d/sz.z,g=new T.Group();
  o.position.set(-(b.min.x+b.max.x)/2,flat?-b.max.y:-b.min.y,-(b.min.z+b.max.z)/2);g.scale.setScalar(sc);g.add(o);const w2=new T.Group();w2.add(g);w2.rotation.y=rot;return {g:w2,sx:sz.x*sc,sy:sz.y*sc,sz:sz.z*sc}};

// pavage net : la texture de la dalle teintable est éclaircie (une fois) puis teintée ; chaque dalle de 8 m est un clone du même modèle
const paveLight=(T,lib,gain,add,rgb)=>{const src=lib['sol-quartier-teintable'].scene;const done=new Set;
  src.traverse(o=>{if(!o.isMesh||!(o.userData._img0||o.material?.map?.image)||done.has(o.material))return;done.add(o.material);const img=o.userData._img0||(o.userData._img0=o.material.map.image),cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const g=cv.getContext('2d');g.drawImage(img,0,0);const id=g.getImageData(0,0,cv.width,cv.height),D=id.data;
    for(let i=0;i<D.length;i+=4){for(let c=0;c<3;c++)D[i+c]=Math.min(255,D[i+c]*gain*rgb[c]+add)}g.putImageData(id,0,0);const t=new T.CanvasTexture(cv),m=o.material.map;t.flipY=m.flipY;t.colorSpace=m.colorSpace;t.wrapS=m.wrapS;t.wrapT=m.wrapT;t.anisotropy=4;o.material=o.material.clone();o.material.map=t;o.material.color.setRGB(1,1,1)})};
const paveTiles=(T,lib,root,cells)=>{let M=null;lib['sol-quartier-teintable'].scene.traverse(o=>{if(o.isMesh)M=o.material}); // la dalle légère (2 700 triangles, sans texture) emprunte la matière éclaircie de la dalle détaillée
  for(const [x,z] of cells){const f=fitObj(T,lib['sol-quartier-teintable'].scene,{w:8.2},0,true),l=fitObj(T,lib['sol-quartier-teintable-lod'].scene,{w:8.2},0,true);f.g.position.set(x,0,z);l.g.position.set(x,0,z);l.g.traverse(o=>{if(o.isMesh)o.material=M});lodReg(root,f.g,l.g,x,z,12)}};
// ---- décor de rue : lampadaires alignés de part et d'autre de l'axe, guirlandes de fanions d'un trottoir à l'autre et massifs fleuris au pied des façades ----
// Les grandes rues pavées des quartiers étaient vides ; ce décor suit les façades (mêmes pas des deux côtés) et reste léger : 2 formes instanciées, 1 géométrie de fanions par rue.
// o : z0,z1,pas (m) ; xp : axe des lampadaires ; xf : axe des massifs ; couleurs : fanions ; fleurs : pièces du lot 14 ; eviter : [x,z,r] à laisser libres
const rueDecor=(T,lib,root,o)=>{
  const {z0,z1,pas=8,xp=5,xf=7.6,couleurs,eviter=[],haut=3.5}=o,libre=(x,z,r)=>!eviter.some(e=>Math.hypot(e[0]-x,e[1]-z)<e[2]+r);
  const zs=[];for(let z=z0;z<=z1+.01;z+=pas)zs.push(z);
  // lampadaires : pied, fût de fer, lanterne et halo chaud
  const fer=new T.MeshStandardMaterial({color:0x2b2833,roughness:.55,metalness:.45}),D=new T.Object3D;
  const lamp=[];for(const z of zs)for(const sg of [-1,1])if(libre(sg*xp,z,.7))lamp.push([sg*xp,z]);
  if(lamp.length){
    const fut=new T.CylinderGeometry(.055,.085,haut,6);fut.translate(0,haut/2,0);
    const pied=new T.CylinderGeometry(.2,.27,.45,8);pied.translate(0,.225,0);
    const coupe=new T.CylinderGeometry(.2,.1,.14,8);coupe.translate(0,haut-.3,0);
    for(const g of [fut,pied,coupe]){const im=new T.InstancedMesh(g,fer,lamp.length);lamp.forEach(([x,z],i)=>{D.position.set(x,0,z);D.rotation.set(0,0,0);D.scale.setScalar(1);D.updateMatrix();im.setMatrixAt(i,D.matrix)});im.frustumCulled=false;root.add(im)}
    const gl=document.createElement('canvas');gl.width=gl.height=64;{const g=gl.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,214,130,.6)');gr.addColorStop(.35,'rgba(255,170,70,.22)');gr.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}
    const gm=new T.SpriteMaterial({map:new T.CanvasTexture(gl),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});
    for(const [x,z] of lamp){litePair(T,lib,root,'lanterne-champignon',{h:.8},0,g=>g.position.set(x,haut-.1,z),9);const sp=new T.Sprite(gm);sp.scale.set(1.5,1.5,1);sp.position.set(x,haut+.3,z);root.add(sp)}}
  // guirlandes : une corde en chaînette entre les deux lampadaires d'une même rangée, fanions triangulaires de couleurs vives
  {const P=[],C=[],L=[],col=couleurs.map(c=>new T.Color(c)),H=haut+.1;
   zs.forEach((z,k)=>{if(!(libre(-xp,z,.7)&&libre(xp,z,.7)))return;const N=16,sag=1.1,pt=t=>[-xp+2*xp*t,H-sag*4*t*(1-t),z];
    for(let i=0;i<N;i++){const a=pt(i/N),b=pt((i+1)/N);L.push(...a,...b);if(i%2)continue;const m=pt((i+.9)/N),c=col[(i/2+k)%col.length|0];
     P.push(a[0],a[1],a[2],m[0],m[1],m[2],(a[0]+m[0])/2,Math.min(a[1],m[1])-.62,z+.02);for(let v=0;v<3;v++)C.push(c.r,c.g,c.b)}});
   if(P.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();
    const f=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));f.userData.skipScan=true;f.frustumCulled=false;root.add(f);
    const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(L,3));const ln=new T.LineSegments(lg,new T.LineBasicMaterial({color:0x3a2c22}));ln.userData.skipScan=true;ln.frustumCulled=false;root.add(ln)}}
  // jardinières fleuries au pied des façades, alignées sur les deux côtés : bac de pierre, feuillage vert vif, fleurs de la couleur des fanions
  {const pl=[];for(const z of zs.map(v=>v+pas/2))for(const sg of [-1,1])if(libre(sg*xf,z,1.5))pl.push([sg*xf,z]);
   if(pl.length){const bac=new T.InstancedMesh(new T.BoxGeometry(.75,.6,2.3),new T.MeshStandardMaterial({color:0xcdb998,roughness:.95}),pl.length),
      feu=new T.InstancedMesh(new T.OctahedronGeometry(1,1),new T.MeshStandardMaterial({color:0x3fae3f,roughness:.9}),pl.length),NF=14,
      fl=new T.InstancedMesh(new T.IcosahedronGeometry(.13,0),new T.MeshStandardMaterial({roughness:.7}),pl.length*NF),col=couleurs.map(c=>new T.Color(c));
    let r=17;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
    pl.forEach(([x,z],i)=>{D.rotation.set(0,0,0);D.scale.setScalar(1);D.position.set(x,.3,z);D.updateMatrix();bac.setMatrixAt(i,D.matrix);
      D.position.set(x,.72,z);D.scale.set(.36,.24,1.05);D.updateMatrix();feu.setMatrixAt(i,D.matrix);
      for(let k=0;k<NF;k++){D.position.set(x+(rnd()-.5)*.5,.86+rnd()*.14,z+(k/(NF-1)-.5)*2+(rnd()-.5)*.1);D.scale.setScalar(.8+rnd()*.5);D.updateMatrix();fl.setMatrixAt(i*NF+k,D.matrix);fl.setColorAt(i*NF+k,col[(k+i)%col.length])}});
    for(const im of [bac,feu,fl]){im.frustumCulled=false;root.add(im)}}}
};
export const NOBLE_L=13; // demi-côté de la place
export function nobleCompose(T,lib){return plaza(T,lib,{})}
// la place de la citadelle : la même composition, tournée de 45° pour que ses quatre ruelles regardent NE, NO, SE, SO ; la tour du nord et celle du sud portent les portes de la citadelle et des Portes de Dassom
export function placeCompose(T,lib){const o=new T.Group(),r=plaza(T,lib,{hub:1});r.rotation.y=Math.PI/4;o.add(r);
  // la citadelle : le palais des sages domine le nord de la place, hors du plan de marche (arrière-plan seulement)
  if(lib['palais-des-sages-lod']){const c=fitObj(T,lib['palais-des-sages-lod'].scene,{w:80},0);c.g.position.set(0,-6,-72);c.g.traverse(m=>{if(m.isMesh)m.userData.skipScan=true});o.add(c.g)}
  return o}
function plaza(T,lib,cfg){
  const root=new T.Group(),L=NOBLE_L;
  paveLight(T,lib,cfg.hub?1.55:1.6,cfg.hub?26:30,cfg.hub?[1.08,.98,.82]:[1.06,1.0,.88]);const cl=[];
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
  // lanternes chaudes accrochées aux façades de part et d'autre de chaque ruelle, avec un halo
  {const gl=document.createElement('canvas');gl.width=gl.height=64;const g=gl.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,214,130,.55)');gr.addColorStop(.35,'rgba(255,170,70,.2)');gr.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
   const gt=new T.CanvasTexture(gl),gm=new T.SpriteMaterial({map:gt,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});
   for(const [x,z,r] of [[-2.9,12.6,0],[2.9,12.6,0],[-2.9,-12.6,0],[2.9,-12.6,0],[12.6,-2.9,0],[12.6,2.9,0],[-12.6,-2.9,0],[-12.6,2.9,0]]){litePair(T,lib,root,'lanterne-champignon',{h:.7},r,g=>g.position.set(x,2.9,z),9);const sp=new T.Sprite(gm);sp.scale.set(1.3,1.3,1);sp.position.set(x,3.1,z);root.add(sp)}}
  // plantes lumineuses (dépôt, déjà chez Pachié) au pied des façades et aux angles
  for(const [x,z] of [[-3.5,12.4],[3.5,12.4],[-3.5,-12.4],[3.5,-12.4],[12.4,-3.5],[12.4,3.5],[-12.4,-3.5],[-12.4,3.5]])litePair(T,lib,root,'plantes-lumineuses-brumes',{h:2.2},(x*7+z*3)%6,g=>g.position.set(x,0,z),9)
  // fontaine au centre
  const fo=fitObj(T,lib['fontaine-majestueuse'].scene,{w:6.6},0);fo.g.position.set(0,0,0);root.add(fo.g);
  // bancs tournés vers la fontaine
  for(let a=0;a<4;a++){const t=(cfg.hub?Math.PI/8:Math.PI/4)+a*Math.PI/2,R=6;litePair(T,lib,root,'banc-quartier-noble',{w:1.9},0,g=>{g.position.set(Math.sin(t)*R,0,Math.cos(t)*R);g.rotation.y=t+Math.PI},9)}
  // massifs de fleurs du lot 14 (hors axes des entrées)
  {const P=cfg.hub?[[8.5,8.5],[-8.5,-8.5]]:[[8.2,8.2],[-8.2,-8.2],[8.2,-8.2],[-8.2,8.2]];['piece-021','piece-023','piece-012','piece-026'].forEach((nm,i)=>{if(i<P.length)scatter(T,lib,root,'pack-jardin-fantaisie',nm,{w:3.6},[[P[i][0],0,P[i][1],i*1.3,1]],true)})}
  root.userData.fronts=fronts;
  return root}


// ---- pièces découpées des packs du lot 14 (nœuds piece-NNN) : instanciées, posées au sol, centrées ----
const pieceMesh=(lib,file,name)=>{const n=lib[file]?.scene.getObjectByName(name);let m=null;n?.traverse(o=>{if(o.isMesh&&!m)m=o});return m};
// places : [x,y,z,rot,k] ; size : {w}|{h} (taille de la pièce avant le facteur k) ; scan=false : décor, hors plan de marche
const scatter=(T,lib,root,file,name,size,places,scan)=>{const m=pieceMesh(lib,file,name);if(!m||!places.length)return null;const g=m.geometry.clone();g.computeBoundingBox();const b=g.boundingBox,c=b.getCenter(new T.Vector3());
  g.translate(-c.x,-b.min.y,-c.z);const sc=size.w?size.w/(b.max.x-b.min.x):size.h?size.h/(b.max.y-b.min.y):1;
  const im=new T.InstancedMesh(g,m.material,places.length),D=new T.Object3D;places.forEach(([x,y,z,r,k],i)=>{D.position.set(x,y,z);D.rotation.set(0,r||0,0);D.scale.setScalar(sc*(k||1));D.updateMatrix();im.setMatrixAt(i,D.matrix)});
  im.frustumCulled=false;if(scan===false)im.userData.skipScan=true;root.add(im);return im};
// ---- le grand escalier du quartier noble vers les myconides : 56 marches entre deux murs de briques crénelés, pelouses et arbres sur les flancs, les myconides en contrebas ----
const stoneTex=(T,base,seed)=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=`rgb(${base})`;g.fillRect(0,0,256,256);let r=seed;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
  const rows=[0,92,170,256];for(let k=0;k<3;k++){let x=-rnd()*60;while(x<256){const w=70+rnd()*60,v=(rnd()-.5)*26;g.fillStyle=`rgb(${base.map(b=>Math.max(0,Math.min(255,b+v)))})`;g.fillRect(x+2,rows[k]+2,w-4,rows[k+1]-rows[k]-4);x+=w}}
  for(let i=0;i<900;i++){g.fillStyle=`rgba(${rnd()<.5?'60,50,40':'255,245,225'},${.03+rnd()*.05})`;g.fillRect(rnd()*256,rnd()*256,2+rnd()*8,2+rnd()*4)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const flagTex=(T,base,seed)=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='rgb('+base.map(v=>v*.55|0)+')';g.fillRect(0,0,512,512);let r=seed;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
  let y=0;while(y<512){const h=70+rnd()*70|0;let x=-rnd()*100;while(x<512){const w=90+rnd()*110,v=(rnd()-.5)*22;g.fillStyle='rgb('+base.map(b=>Math.max(0,Math.min(255,b+v))|0)+')';g.fillRect(x+3,y+3,w-6,h-6);x+=w}y+=h}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const brickTex=(T,base,seed)=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#6b6152';g.fillRect(0,0,512,512);let r=seed;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
  const rows=8,rh=512/rows;for(let j=0;j<rows;j++){let x=-(j%2)*32-rnd()*20;while(x<512){const w=52+rnd()*40,v=Math.floor(rnd()*34-17);g.fillStyle=`rgb(${base[0]+v},${base[1]+v},${base[2]+v})`;g.fillRect(x+2,j*rh+2,w-4,rh-4);g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x+2,j*rh+2,w-4,4);x+=w}}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
export function escalierCompose(T,lib){
  const root=new T.Group(),N=56,RISE=.22,RUN=.5,W=6,top=0,z0=0,WH=3.2,TOT=N+18;
  const stepM=new T.MeshLambertMaterial({map:brickTex(T,[200,184,152],11),vertexColors:true}),wallM=new T.MeshLambertMaterial({map:brickTex(T,[168,150,122],23),side:T.DoubleSide}),capM=new T.MeshLambertMaterial({color:0xcbbd9d});
  const Hn=n=>top-Math.max(0,Math.min(N,n))*RISE,Hz=z=>Hn((z0-z)/RUN); // surface lisse en fonction de z
  const M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),S=new T.Vector3();
  const sg0=new T.BoxGeometry(W,1,RUN+.01);{const P=sg0.attributes.position,U2=sg0.attributes.uv,Nn=sg0.attributes.normal;for(let i=0;i<P.count;i++){if(Math.abs(Nn.getY(i))>.5)U2.setXY(i,P.getX(i)/3,P.getZ(i)/3);else U2.setXY(i,(Math.abs(Nn.getX(i))>.5?P.getZ(i):P.getX(i))*0+.2,.2)}const C=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const v=Nn.getY(i)>.5?1:Math.abs(Nn.getZ(i))>.5?.55:.7;C[i*3]=C[i*3+1]=C[i*3+2]=v}sg0.setAttribute('color',new T.BufferAttribute(C,3))}
  const stepsAll=new T.InstancedMesh(sg0,stepM,TOT);let k=0;
  for(let n=0;n<N+10;n++){const y=Hn(n),zc=z0-n*RUN,depth=y+16;M.compose(V.set(0,y-depth/2,zc),Q,S.set(1,depth,1));stepsAll.setMatrixAt(k,M);stepsAll.setColorAt(k,new T.Color(0xffffff));k++}
  stepsAll.userData.skipScan=true;root.add(stepsAll);
  // surface de marche : les marches sont des instances (non lues par l'analyse) ; une pente lisse invisible, tangente aux nez de marche, porte le héros et la caméra
  {const P=[],zs=z0+10,ze=z0-(N+10)*RUN;for(let z=zs;z>ze+.01;z-=1){const z2=Math.max(ze,z-1),y1=Hz(z),y2=Hz(z2),hw=W/2;P.push(-hw,y1,z,hw,y1,z,hw,y2,z2,-hw,y1,z,hw,y2,z2,-hw,y2,z2)}
   const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.computeVertexNormals();const rp=new T.Mesh(G,new T.MeshBasicMaterial({visible:false}));rp.visible=false;root.add(rp)}
  // murs : surface continue en pente, UV en mètres (pas d'étirement) ; deux faces, un chaperon et des créneaux
  const zA=z0,zB=z0-(N+10)*RUN,seg=TOT;
  for(const sg of [-1,1]){const P=[],UV=[],xi=sg*W/2,xo=sg*(W/2+.9);const quad=(a,b,c,d,ua,ub,uc,ud)=>{P.push(...a,...b,...c,...a,...c,...d);UV.push(...ua,...ub,...uc,...ua,...uc,...ud)};
    for(let n=0;n<seg;n++){const za=zA+(zB-zA)*n/seg,zb=zA+(zB-zA)*(n+1)/seg,ya=Hz(za),yb=Hz(zb),ta=ya+WH,tb=yb+WH,ba=ya-8,bb=yb-8,u0=-za/3,u1=-zb/3;
      quad([xi,ba,za],[xi,bb,zb],[xi,tb,zb],[xi,ta,za],[u0,ba/3],[u1,bb/3],[u1,tb/3],[u0,ta/3]);
      quad([xo,ba,za],[xo,bb,zb],[xo,tb,zb],[xo,ta,za],[u0,ba/3],[u1,bb/3],[u1,tb/3],[u0,ta/3]);
      quad([xi,ta,za],[xi,tb,zb],[xo,tb,zb],[xo,ta,za],[0,u0],[0,u1],[.9/3,u1],[.9/3,u0])}
    const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(UV,2));G.computeVertexNormals();root.add(new T.Mesh(G,wallM));
    // créneaux : un bloc de brique tous les 1,3 m sur le chaperon
    {const nb=Math.floor((zA-zB)/1.3),CR=new T.InstancedMesh(new T.BoxGeometry(.8,.8,.75),stepM,nb);for(let b=0;b<nb;b++){const z=zA-b*1.3;M.compose(V.set(sg*(W/2+.45),Hz(z)+WH+.4,z),Q,S.set(1,1,1));CR.setMatrixAt(b,M)}root.add(CR)}
  }

  // cour d'arrivée : dalles du quartier noble au niveau du palier, enceinte de murs hauts (posée par ramparts), verdure du lot 14 au pied
  {paveLight(T,lib,1.6,30,[1.06,1.0,.88]);const cl=[];for(const x of [-12,-4,4,12])for(const z of [4,12])cl.push([x,z]);paveTiles(T,lib,root,cl);
   let r=17;const rnd=()=>(r=(r*16807)%2147483647)/2147483647,B=['piece-013','piece-045','piece-013'],G={};
   for(const sg of [-1,1])for(let z=1.8;z<15;z+=2.6){const nm=B[(Math.floor(z)+(sg>0?1:0))%3];(G[nm]||(G[nm]=[])).push([sg*(14.6-rnd()*.5),0,z,rnd()*6.28,.9+rnd()*.4])}
   for(let x=-13;x<=13;x+=2.8){if(Math.abs(x)<5)continue;const nm=B[Math.floor(x+20)%3];(G[nm]||(G[nm]=[])).push([x,0,14.4-rnd()*.4,rnd()*6.28,.9+rnd()*.4])}
   for(const nm of B)scatter(T,lib,root,'pack-jardin-fantaisie',nm,{w:nm==='piece-013'?3.8:2.8},G[nm]||[],false);
   // enceinte de la cour : panneaux de mur (12 m de large à 6 m de haut), tous en place à la main pour que le passage de la porte reste libre
   if(lib['mur-panneau'])for(const [x,z,rot] of [[-17.6,6,Math.PI/2],[-17.6,18,Math.PI/2],[17.6,6,-Math.PI/2],[17.6,18,-Math.PI/2],[-12.6,17.6,Math.PI],[12.6,17.6,Math.PI],[-10.8,-1.2,0],[10.8,-1.2,0]]){const f=fitObj(T,lib['mur-panneau'].scene,{h:6},rot);f.g.position.set(x,-.4,z);root.add(f.g)}
   // porte du quartier noble : deux piliers, linteau, et la lumière du jour derrière
   {const sm=new T.MeshLambertMaterial({map:brickTex(T,[190,174,146],41)});for(const sg of [-1,1]){const pl=new T.Mesh(new T.BoxGeometry(1.5,6.4,1.5),sm);pl.position.set(sg*6.4,3.2,16.2);root.add(pl)}
    const li=new T.Mesh(new T.BoxGeometry(14,1.2,1.5),sm);li.position.set(0,6.9,16.2);root.add(li);
    const gc=document.createElement('canvas');gc.width=8;gc.height=64;{const g=gc.getContext('2d'),gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,'#bfe0f2');gr.addColorStop(1,'#f4dfae');g.fillStyle=gr;g.fillRect(0,0,8,64)}
    const gl=new T.Mesh(new T.PlaneGeometry(12.8,6.4),new T.MeshBasicMaterial({map:new T.CanvasTexture(gc),color:0x8a9a9a,fog:false}));gl.position.set(0,3.2,17.4);gl.rotation.y=Math.PI;gl.userData.skipScan=true;root.add(gl)}
   // terre sombre autour de la faille
   const ep=new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshLambertMaterial({color:0x5f8f45}));ep.rotation.x=-Math.PI/2;ep.position.set(0,Hn(N)-1.2,-60);ep.userData.skipScan=true;root.add(ep)}
  // arche de pierre en haut de l'escalier, bancs de pierre sur le palier
  scatter(T,lib,root,'pack-pierres-desert-alisk','piece-053',{w:1.7},[[-2.1,0,z0+4.4,Math.PI/2,1],[2.1,0,z0+4.4,-Math.PI/2,1]],true);
  // flancs : pelouses en pente de chaque côté, arbres de ville, plantes lumineuses sur les murs
  const gt=noise(T,6,'#5f8f3e',40,57),gm=new T.MeshLambertMaterial({map:gt,side:T.DoubleSide});
  for(const sg of [-1,1]){const P=[],UV=[];for(let n=0;n<Math.floor(TOT*.3);n++){const za=zA+(zB-zA)*n/TOT,zb=zA+(zB-zA)*(n+1)/TOT,ya=Hz(za)+WH-.3,yb=Hz(zb)+WH-.3,x0=sg*(W/2+.9),x1=sg*(W/2+34);
      P.push(x0,ya,za,x1,ya,za,x1,yb,zb,x0,ya,za,x1,yb,zb,x0,yb,zb);UV.push(0,za/8,4,za/8,4,zb/8,0,za/8,4,zb/8,0,zb/8)}
    const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(UV,2));G.computeVertexNormals();const m=new T.Mesh(G,gm);m.userData.skipScan=true;root.add(m);
}
  // lanternes sur les murs, halos doux
  const gl=document.createElement('canvas');gl.width=gl.height=64;{const g=gl.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,214,130,.55)');gr.addColorStop(.35,'rgba(255,170,70,.2)');gr.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}
  const hm=new T.SpriteMaterial({map:new T.CanvasTexture(gl),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});
  for(let n=3;n<N;n+=10)for(const sg of [-1,1]){const z=z0-n*RUN,y=Hz(z)+2.1;litePair(T,lib,root,'lanterne-champignon',{h:1.1},sg>0?Math.PI/2:-Math.PI/2,g=>g.position.set(sg*(W/2-.15),y,z),9);const sp=new T.Sprite(hm);sp.scale.set(1.1,1.1,1);sp.position.set(sg*(W/2-.5),y+.3,z);root.add(sp)}
  for(const [x,zn] of [[-2.4,-3],[2.4,-3],[-2.4,N+7],[2.4,N+7]])litePair(T,lib,root,'plantes-lumineuses-brumes',{h:2.2},(x*7+zn*3)%6,g=>g.position.set(x,Hn(zn),z0-zn*RUN),9);
  // en contrebas : le quartier des myconides est SOUTERRAIN, c'est un lieu à part. L'escalier devient un long passage couvert (portique de pierre en haut, tunnel de roche, porte de pierre au bout)
  const zEnd=zB,xo=W/2+.9,HH=6.2,n0=9;
  let rk=null;lib['paroi-roche-mine'].scene.traverse(o=>{if(o.isMesh&&o.material.map&&!rk)rk=o.material.map});
  const rt=(rx,ry)=>{const im=rk.image,c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.drawImage(im,0,0,512,512);g.globalCompositeOperation='lighter';g.drawImage(c,0,0);g.drawImage(c,0,0);const t=new T.CanvasTexture(c);t.flipY=rk.flipY;t.colorSpace=rk.colorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t};
  const tint=new T.Color(.78,.8,.9),tunMat=new T.MeshLambertMaterial({map:rt(1,1),vertexColors:true,emissive:0x4a4a5c});
  const addQ=(P,UV,C,a,b,c,d,ua,ub,uc,ud,want,ca,cb)=>{const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],nx=e1[1]*e2[2]-e1[2]*e2[1],ny=e1[2]*e2[0]-e1[0]*e2[2],nz=e1[0]*e2[1]-e1[1]*e2[0];
    if(nx*want[0]+ny*want[1]+nz*want[2]<0){[b,d]=[d,b];[ub,ud]=[ud,ub]}P.push(...a,...b,...c,...a,...c,...d);UV.push(...ua,...ub,...uc,...ua,...uc,...ud);for(let k=0;k<6;k++)C.push(...(k===0||k===3||k===1&&b===d?ca:cb))};
  // teinte du tunnel : claire à l'entrée, de plus en plus verte-violette vers la porte
  const shade=z=>{const t=Math.min(1,Math.max(0,((z0-z)/RUN-n0)/46));return [.95-.4*t,.88-.25*t,.9-.3*t]};
  {const P=[],UV=[],C=[];
   for(let z=z0-n0*RUN;z>zEnd;z-=1){const z2=Math.max(z-1,zEnd),yA=Hz(z),yB=Hz(z2),c1=shade(z),c2=shade(z2);
     for(const sg of [-1,1]){const x=sg*xo;addQ(P,UV,C,[x,yA-1,z],[x,yB-1,z2],[x,yB+HH,z2],[x,yA+HH,z],[-z/5,0],[-z2/5,0],[-z2/5,1.6],[-z/5,1.6],[-sg,0,0],c1,c2)}
     addQ(P,UV,C,[-xo,yA+HH,z],[xo,yA+HH,z],[xo,yB+HH,z2],[-xo,yB+HH,z2],[0,-z/5],[2,-z/5],[2,-z2/5],[0,-z2/5],[0,-1,0],c1,c2)}
   const yE=Hz(zEnd),cE=shade(zEnd);addQ(P,UV,C,[-xo,yE-1,zEnd],[xo,yE-1,zEnd],[xo,yE+HH,zEnd],[-xo,yE+HH,zEnd],[0,0],[2,0],[2,1.6],[0,1.6],[0,0,1],cE,cE);
   const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(UV,2));G.setAttribute('color',new T.Float32BufferAttribute(C,3));G.computeVertexNormals();const tm=new T.Mesh(G,tunMat);tm.userData.skipScan=true;root.add(tm)}
  root.userData.ceil=(lx,lz)=>(lz<z0-n0*RUN+.8&&lz>zEnd-.5&&Math.abs(lx)<xo)?HH-.6:null; // la caméra reste sous la voûte
  // portique de pierre à l'entrée : deux piliers, linteau crénelé
  {const zp=z0-n0*RUN+.6,yp=Hz(zp),lo=new T.Group;const arch=lib['arche-pierre-moussue']?fitObj(T,lib['arche-pierre-moussue'].scene,{w:13},0):null;if(arch){arch.g.position.set(0,yp-3.6,zp-.8)}
   for(const sg of [-1,1]){const pl=new T.Mesh(new T.BoxGeometry(1.5,HH+.2,1.5),stepM);pl.position.set(sg*(xo+.45),yp+HH/2-1,zp);lo.add(pl)}
   const lin=new T.Mesh(new T.BoxGeometry(W+3.6,1.4,1.7),stepM);lin.position.set(0,yp+HH-.3,zp);lo.add(lin);for(let k=-3;k<=3;k++){const cr=new T.Mesh(new T.BoxGeometry(.8,.7,1.2),stepM);cr.position.set(k*1.35,yp+HH+.75,zp);lo.add(cr)}
   if(arch){arch.g.traverse(o=>{if(o.isMesh)o.userData.skipScan=true});lo.traverse(o=>{if(o.isMesh)o.userData.skipScan=true});lodReg(root,arch.g,lo,0,zp,24)}else root.add(lo)}
  // vraies parois de roche (mine) le long du tunnel, visibles seulement près du héros
  if(lib['paroi-roche-mine']){const none=()=>new T.Group;for(let n=n0+4;n<N+8;n+=7)for(const sg of [-1,1]){const z=z0-n*RUN,f=fitObj(T,lib['paroi-roche-mine'].scene,{w:3.9},0);f.g.position.set(sg*(xo-.08),Hz(z)-1.2,z);f.g.rotation.y=-sg*Math.PI/2;f.g.traverse(o=>{if(o.isMesh)o.material=o.material.clone(),o.material.color.copy(tint)});lodReg(root,f.g,none(),sg*xo,z,15)}}
  // la porte de pierre au bout : arche, battants et lueur verte
  {const yE=Hz(zEnd),zz=zEnd+.35,sm=new T.MeshLambertMaterial({map:brickTex(T,[150,142,150],37)});
   for(const sg of [-1,1]){const pl=new T.Mesh(new T.BoxGeometry(1.3,5.2,.8),sm);pl.position.set(sg*2.3,yE+2.6,zz);root.add(pl)}
   const ar=new T.Mesh(new T.BoxGeometry(5.5,1.1,.9),sm);ar.position.set(0,yE+5.6,zz);root.add(ar);for(let k=-2;k<=2;k++){const cr=new T.Mesh(new T.BoxGeometry(.7,.6,.7),sm);cr.position.set(k*1.1,yE+6.45,zz);root.add(cr)}
   const gc=document.createElement('canvas');gc.width=gc.height=64;{const g=gc.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(130,255,200,.9)');gr.addColorStop(.6,'rgba(60,200,150,.5)');gr.addColorStop(1,'rgba(30,150,120,.1)');g.fillStyle=gr;g.fillRect(0,0,64,64)}
   const gl=new T.Mesh(new T.PlaneGeometry(3.6,5.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(gc),fog:false}));gl.position.set(0,yE+2.55,zEnd+.05);root.add(gl);
   for(const sg of [-1,1])litePair(T,lib,root,'lanterne-champignon',{h:1.3},0,g=>g.position.set(sg*3,yE,zz+1.2),9)}
  return root}

// ---- le quartier des brumes (nord-ouest) : maisons-arbres, boutique magique, tour d'astronomie et maison de Pachié autour d'une place pavée ----
// ---- La salle de la balance (chapitre III, partie 6) : une salle sombre, la balance monumentale au centre ----
export function balanceCompose(T,lib){
  const root=new T.Group(),c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){g.fillStyle=(i+j)%2?'#3f3470':'#4a3d82';g.fillRect(i*64,j*64,64,64)}g.strokeStyle='#9d8bdc';g.lineWidth=2;g.strokeRect(1,1,254,254);
  const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(20,20);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
  const fl=new T.Mesh(new T.BoxGeometry(40,.4,40),new T.MeshLambertMaterial({map:tx}));fl.position.set(0,-.2,0);root.add(fl);
  const b=lib['balance-monumentale'].scene.clone(true);root.add(b);
  // la lueur des deux plateaux éclaire le sol : deux halos additifs
  for(const x of [-4.5,4.5]){const h=new T.Mesh(new T.CircleGeometry(3.2,32),new T.MeshBasicMaterial({color:x<0?0x6fa8ff:0xffd27a,transparent:true,opacity:.28,blending:T.AdditiveBlending,depthWrite:false}));h.rotation.x=-Math.PI/2;h.position.set(x,.02,0);h.userData.skipScan=true;root.add(h)}
  return root;
}
// ---- Le labyrinthe des miroirs (chapitre III) : grille de 7×7 salles de 4 m, murs-miroirs en instances, collisions par blocs invisibles ----
export const LABY_N=7,LABY_C=4;
export function labyCompose(T,lib){
  const root=new T.Group(),N=LABY_N,C=LABY_C,H=(N-1)/2;let seed=20270102;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  // labyrinthe parfait par parcours en profondeur : chaque salle est atteignable
  const open=new Set,vis=new Set,key=(a,b,c,d2)=>a+','+b+'|'+c+','+d2,link=(a,b,c,d2)=>{open.add(key(a,b,c,d2));open.add(key(c,d2,a,b))};
  const st=[[0,N-1]];vis.add('0,'+(N-1));const deg={};
  while(st.length){const [x,y]=st[st.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a,y+b]).filter(([a,b])=>a>=0&&b>=0&&a<N&&b<N&&!vis.has(a+','+b));
    if(!nb.length){st.pop();continue}const [a,b]=nb[Math.floor(rnd()*nb.length)];link(x,y,a,b);deg[x+','+y]=(deg[x+','+y]||0)+1;deg[a+','+b]=(deg[a+','+b]||0)+1;vis.add(a+','+b);st.push([a,b])}
  // segments de mur : [centre x, centre z, horizontal ?]
  const segs=[];
  for(let j=0;j<=N;j++)for(let i=0;i<N;i++){ // murs « horizontaux » (le long de x), ligne j entre les salles j-1 et j
    if(j===N&&i===0)continue; // brèche : la sortie, sous la salle de départ
    if(j>0&&j<N&&open.has(key(i,j-1,i,j)))continue;segs.push([(i-H)*C,(j-N/2)*C,1])}
  for(let i=0;i<=N;i++)for(let j=0;j<N;j++){
    if(i>0&&i<N&&open.has(key(i-1,j,i,j)))continue;segs.push([(i-N/2)*C,(j-H)*C,0])}
  // pièces : les meshes de chaque modèle sont regroupés par matériau puis instanciés
  const parts=(file)=>{const s=lib[file].scene;s.updateMatrixWorld(true);const by=new Map;s.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(g)});return by};
  const merged=(by)=>[...by].map(([m,gs])=>{let n=0;for(const g of gs)n+=g.attributes.position.count;const P=new Float32Array(n*3),Nn=new Float32Array(n*3),I=[];let o=0;
    for(const g of gs){P.set(g.attributes.position.array,o*3);Nn.set(g.attributes.normal.array,o*3);const ix=g.index?g.index.array:[...Array(g.attributes.position.count).keys()];for(const k of ix)I.push(k+o);o+=g.attributes.position.count}
    const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(Nn,3));G.setIndex(I);return [G,m]});
  const inst=(list,mats)=>{for(const [G,m] of mats){const im=new T.InstancedMesh(G,m,list.length||1);im.frustumCulled=false;const D=new T.Object3D;list.forEach((q,k)=>{D.position.set(q[0],0,q[1]);D.rotation.set(0,q[2],0);D.updateMatrix();im.setMatrixAt(k,D.matrix)});im.count=list.length;im.userData.skipScan=true;root.add(im)}};
  const dr=[];
  for(const [x,z,h] of segs){ // deux pièces dos à dos : un miroir de chaque côté du mur
    const th=h?0:Math.PI/2,f=[-Math.sin(th),-Math.cos(th)],e=.1;
    dr.push([x+f[0]*e,z+f[1]*e,th]);dr.push([x-f[0]*e,z-f[1]*e,th+Math.PI])}
  inst(dr,merged(parts('mur-miroir-droit')));
  // culs-de-sac : un grand miroir contre le fond de chaque salle fermée de trois côtés
  const im=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(deg[i+','+j]!==1||(i===0&&j===N-1))continue;
    const cx=(i-H)*C,cz=(j-H)*C;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ni=i+a,nj=j+b;if(ni<0||nj<0||ni>=N||nj>=N||!open.has(key(i,j,ni,nj))){ // mur du fond : celui qui fait face à la seule ouverture
      const oa=[[1,0],[-1,0],[0,1],[0,-1]].find(([p,q])=>open.has(key(i,j,i+p,j+q)));if(a===-oa[0]&&b===-oa[1]){im.push([cx+a*(C/2-.45),cz+b*(C/2-.45),Math.atan2(a,b)])}}}}
  if(im.length)inst(im,merged(parts('mur-miroir-impasse')));
  // piliers aux nœuds de la grille
  const pil=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)pil.push([(i-N/2)*C,(j-N/2)*C,0]);
  const pg=new T.BoxGeometry(.55,3.5,.55);pg.translate(0,1.75,0);const pm=new T.MeshLambertMaterial({color:0x6b46a3}),pim=new T.InstancedMesh(pg,pm,pil.length),D=new T.Object3D;pil.forEach((q,k)=>{D.position.set(q[0],0,q[1]);D.updateMatrix();pim.setMatrixAt(k,D.matrix)});pim.frustumCulled=false;pim.userData.skipScan=true;root.add(pim);
  const cg=new T.BoxGeometry(.65,.14,.65);cg.translate(0,3.55,0);const cim=new T.InstancedMesh(cg,new T.MeshLambertMaterial({color:0xf2b94a}),pil.length);pil.forEach((q,k)=>{D.position.set(q[0],0,q[1]);D.updateMatrix();cim.setMatrixAt(k,D.matrix)});cim.frustumCulled=false;cim.userData.skipScan=true;root.add(cim);
  // collisions : un bloc invisible par mur (lu par l'analyse, jamais dessiné)
  {const P=[];const box=(x,z,w,dp)=>{const x0=x-w/2,x1=x+w/2,z0=z-dp/2,z1=z+dp/2,y0=0,y1=3.4;const q=(a,b,c,e)=>P.push(...a,...b,...c,...a,...c,...e);
      q([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]);q([x1,y0,z1],[x0,y0,z1],[x0,y1,z1],[x1,y1,z1]);q([x0,y0,z1],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1]);q([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0])};
    for(const [x,z,h] of segs)h?box(x,z,C+.4,.5):box(x,z,.5,C+.4);
    const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.computeVertexNormals();const col=new T.Mesh(G,new T.MeshBasicMaterial({visible:false}));col.visible=false;root.add(col)}
  // sol : dalles lilas, un peu plus large que la grille (la sortie ouvre au sud)
  {const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');for(let j=0;j<4;j++)for(let i=0;i<4;i++){g.fillStyle=(i+j)%2?'#5a4a8c':'#6c5aa3';g.fillRect(i*64,j*64,64,64)}g.strokeStyle='#c9b6ff';g.lineWidth=2;g.strokeRect(1,1,254,254);
    const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(N*2+4,N*2+4);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
    const fl=new T.Mesh(new T.BoxGeometry(N*C+8,.4,N*C+8),new T.MeshLambertMaterial({map:tx}));fl.position.set(0,-.2,0);root.add(fl)}
  return root;
}

export function brumesCompose(T,lib){
  const root=new T.Group();
  // sol : les grandes dalles claires des jumeaux, teintées vert-lilas pour les brumes ; dalle détaillée près du héros, simple plan teinté au loin
  {const tint=new T.Color(.6,.76,.7),mats=new Map;lib['sol-grotte-jumeaux'].scene.traverse(o=>{if(o.isMesh)o.material=mats.get(o.material)||(mats.set(o.material,o.material.clone()),mats.get(o.material))});
   let base=null;lib['sol-grotte-jumeaux'].scene.traverse(o=>{if(o.isMesh){o.material.color.copy(tint);base=o.material}});
   const pm=new T.MeshStandardMaterial({map:flagTex(T,[134,154,144],83),roughness:1});
   for(let i=-2;i<=1;i++)for(let k=-5;k<=4;k++){const x=i*8+4,z=k*8+4,f=fitObj(T,lib['sol-grotte-jumeaux'].scene,{w:8.2},0,true);f.g.position.set(x,0,z);
    const l=new T.Mesh(new T.PlaneGeometry(8.2,8.2),pm);l.rotation.x=-Math.PI/2;l.position.set(x,0,z);const lg=new T.Group;lg.add(l);lg.position.set(0,0,0);lodReg(root,f.g,lg,x,z,20)}}
  const hp=(file,w,rot,x,z)=>{const f=fitObj(T,lib[file].scene,{w},rot);f.g.position.set(x,0,z);if(lib[file+'-lod']){const l=fitObj(T,lib[file+'-lod'].scene,{w},rot);l.g.position.set(x,0,z);lodReg(root,f.g,l.g,x,z,11,/arbre|pachie/.test(file))}else root.add(f.g);return f};
  {const Wl=[['maison-arbre-brumes',9],['boutique-magique-brumes',8],['maison-simple-brumes',9],['maison-arbre-brumes-b',9]],El=[['maison-arbre-brumes-b',9],['maison-simple-brumes',9],['tour-astronomie-brumes',6.5],['maison-arbre-brumes',9]],ZS=[-9,2.3,13.6,25.2];
   [[Wl,-1],[El,1]].forEach(([L,sg])=>L.forEach(([file,w],k)=>{const f=fitObj(T,lib[file].scene,{w},-sg*Math.PI/2);hp(file,w,-sg*Math.PI/2,sg*(RUE_X+f.sz/2),ZS[k])}))}
  {const fee=hp('maison-fee-pachie',14,0,0,-29); // au fond de la place : la maison de Pachié ; sa porte mène à l'intérieur
   root.userData.exits=[{lx:0,lz:-29+fee.sz/2+.4,r:1.6,nom:'Maison de Pachié',under:'pachie',ulx:0,ulz:1.8,udir:0}]}
  {const c=fitObj(T,lib['champignon-brumes-myconides'].scene,{h:5.5},.6);c.g.position.set(0,0,5);root.add(c.g)}
  for(const [x,z,r] of [[-3,4,Math.PI/2],[3,4,-Math.PI/2]])litePair(T,lib,root,'banc-quartier-noble',{w:1.9},0,g=>{g.position.set(x,0,z);g.rotation.y=r},9);
  for(const [x,z] of [[-4.4,-12],[4.4,-12],[-4.4,17],[4.4,17],[-4.4,8],[4.4,8]])litePair(T,lib,root,'plantes-lumineuses-brumes',{h:2.4},(x*7+z*3)%6,g=>g.position.set(x,0,z),9);
  rueDecor(T,lib,root,{z0:-12,z1:30,pas:8,xp:3.2,xf:5.5,couleurs:[0x9a5cf0,0x2fd0c0,0xf06ab4,0xf4d35a],eviter:[[0,5,3.2],[-3,4,1.5],[3,4,1.5],[-4.4,-12,1.6],[4.4,-12,1.6],[-4.4,17,1.6],[4.4,17,1.6],[-4.4,8,1.6],[4.4,8,1.6]]});
  return root}
