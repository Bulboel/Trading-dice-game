// Dassom, chapitre II : chaque zone est un modèle de Jo chargé seul, comme une grotte.
// Le sol de marche et les collisions sont tirés du modèle (échantillonnage des triangles puis remplissage depuis le point d'arrivée).
// monde.js ne fournit que son contexte : voir `initDassom(ctx)`.
const CELL=.5,BIN=.25,STEP=.2;
// ---- échantillonnage : chaque triangle est semé de points tous les 20 cm, classés dessus / mur / dessous ----
function sampleTris(root,S,cb){
  root.updateMatrixWorld(true);const a=[0,0,0],b=[0,0,0],c=[0,0,0];
  root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,P=g.attributes.position,I=g.index?g.index.array:null,n=I?I.length:P.count,e=o.matrixWorld.elements;
    const W=(i,o2)=>{const x=P.getX(i),y=P.getY(i),z=P.getZ(i);o2[0]=(e[0]*x+e[4]*y+e[8]*z+e[12])*S;o2[1]=(e[1]*x+e[5]*y+e[9]*z+e[13])*S;o2[2]=(e[2]*x+e[6]*y+e[10]*z+e[14])*S};
    for(let t=0;t<n;t+=3){W(I?I[t]:t,a);W(I?I[t+1]:t+1,b);W(I?I[t+2]:t+2,c);
      const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,nl=Math.hypot(nx,ny,nz);if(nl<1e-9)continue;
      const k=ny/nl,cls=k>.55?1:k<-.55?4:2,L=Math.max(Math.hypot(ux,uy,uz),Math.hypot(vx,vy,vz),Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])),m=Math.max(1,Math.ceil(L/STEP));
      for(let i=0;i<=m;i++)for(let j=0;j<=m-i;j++){const s=i/m,r=j/m;cb(a[0]+ux*s+vx*r,a[1]+uy*s+vy*r,a[2]+uz*s+vz*r,cls)}}});
}
export function initDassom(ctx){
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

  // ---- décor vivant : massifs de fleurs, buissons, arbres en pots, bannières le long des murs (seulement où le sol est dégagé) ----
  function decor(def,U,A,group,cell,gy){
    let r=def.decor;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
    const ex=(def.exits||[]).map(e=>[e.lx,e.lz]).concat([def.spawn]);
    const clear=(x,z,m)=>cell(x,z)&&cell(x+m,z)&&cell(x-m,z)&&cell(x,z+m)&&cell(x,z-m)&&U.camFree(x+U.ox,z+U.oz,.6)&&U.camFree(x+U.ox,z+U.oz,1.6)&&!ex.some(e=>Math.hypot(e[0]-x,e[1]-z)<6);
    const edgeD=(x,z)=>{for(let d=1;d<=3;d+=.5)for(let a=0;a<8;a++)if(!cell(x+Math.cos(a*.785)*d,z+Math.sin(a*.785)*d))return d;return 9};
    const wallDir=(x,z)=>{let best=9,ang=0;for(let a=0;a<16;a++){const q=a*Math.PI/8;for(let d=.5;d<best;d+=.5)if(!cell(x+Math.cos(q)*d,z+Math.sin(q)*d)){best=d;ang=q;break}}return [best,ang]};
    const bush=new T.Mesh(new T.IcosahedronGeometry(.55,1),new T.MeshLambertMaterial({color:0x3f7a34,flatShading:true}));
    const FL=[0xe8485a,0xffb83a,0xf070c0,0xf4f0e0,0x9a6ae8,0xff7a3a],fl=new T.Mesh(new T.IcosahedronGeometry(.13,0),new T.MeshLambertMaterial({color:0xffffff}));
    const pts=[];for(let x=-60;x<=60;x+=1.5)for(let z=-60;z<=60;z+=1.5){const X=x+(rnd()-.5)*.8,Z=z+(rnd()-.5)*.8;if(clear(X,Z,.6)&&edgeD(X,Z)<=3&&rnd()<.34)pts.push([X,Z])}
    const nB=pts.length,IB=new T.InstancedMesh(bush.geometry,bush.material,nB),IF=new T.InstancedMesh(fl.geometry,fl.material,nB*5),M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),Sc=new T.Vector3(),C=new T.Color();let k=0;
    pts.forEach(([x,z],i)=>{const y=gy(x,z)+A.ground,s=1+rnd()*.9;M.compose(V.set(x,y+.3*s,z),Q,Sc.set(s*1.1,s*.7,s*1.1));IB.setMatrixAt(i,M);
      for(let j=0;j<5;j++){const a=rnd()*6.28,d=rnd()*.5*s;M.compose(V.set(x+Math.cos(a)*d,y+.55*s+rnd()*.12,z+Math.sin(a)*d),Q,Sc.set(1,1,1));IF.setMatrixAt(k,M);IF.setColorAt(k,C.setHex(FL[(i+j)%FL.length]));k++}});
    IF.count=k;group.add(IB,IF);
    // pelouses : disques d'herbe au pied des murs
    const lw=[];for(let x=-60;x<=60;x+=3)for(let z=-60;z<=60;z+=3){const X=x+(rnd()-.5)*1.6,Z=z+(rnd()-.5)*1.6;if(clear(X,Z,1.4)&&[[1,0],[-1,0],[0,1],[0,-1]].every(d=>Math.abs(gy(X+d[0]*1.2,Z+d[1]*1.2)-gy(X,Z))<.12)&&edgeD(X,Z)<=3&&rnd()<.5)lw.push([X,Z,1.6+rnd()*1.4])}
    const IL=new T.InstancedMesh(new T.CircleGeometry(1,20),new T.MeshLambertMaterial({color:0x4a8a30}),lw.length);
    lw.forEach(([x,z,rr],i)=>{M.compose(V.set(x,gy(x,z)+A.ground+.04,z),Q.setFromEuler(new T.Euler(-Math.PI/2,0,0)),Sc.set(rr,rr,1));IL.setMatrixAt(i,M)});Q.identity();group.add(IL);
    // bannières : mât + étoffe, à 0,5 m des murs, étoffe parallèle au mur
    const bw=[];for(let x=-60;x<=60;x+=2)for(let z=-60;z<=60;z+=2){if(!cell(x,z)||!U.camFree(x+U.ox,z+U.oz,1.6))continue;const [d,a]=wallDir(x,z);if(d<=1.5&&d>=.9&&bw.every(b=>Math.hypot(b[0]-x,b[1]-z)>9)&&!ex.some(e=>Math.hypot(e[0]-x,e[1]-z)<5))bw.push([x,z,a])}
    const COL=[0xb3202e,0x2a4f9a,0xc79a2a],pole=new T.CylinderGeometry(.06,.06,4.6,6),pm=new T.MeshLambertMaterial({color:0x4a3a2a});
    bw.forEach(([x,z,a],i)=>{const y=gy(x,z)+A.ground,g=new T.Group(),m=new T.Mesh(pole,pm);m.position.y=2.3;g.add(m);
      const cl=new T.Mesh(new T.PlaneGeometry(1,2.6),new T.MeshLambertMaterial({color:COL[i%3],side:T.DoubleSide}));cl.position.set(0,3.2,0);g.add(cl);
      const tr=new T.Mesh(new T.PlaneGeometry(1,.16),new T.MeshLambertMaterial({color:0xe8c96a,side:T.DoubleSide}));tr.position.set(0,1.95,.01);g.add(tr);
      g.position.set(x,y,z);g.rotation.y=-a+Math.PI/2;group.add(g);U.solids.push([U.ox+x,U.oz+z,.25])});
    return nB+bw.length}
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
      const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,fog:false}));sp.scale.set(5,.95,1);sp.position.set(e.lx,y+3.6,e.lz);group.add(sp)}
    if(def.decor)decor(def,U,A,group,cell,gy);
    if(def.wall)ramparts(U,A,group,def.wall,(def.exits||[]).map(e=>[e.lx,e.lz,5]));
    INS[def.id]=U;U_all[def.id]=U;return U;
  }
  // libère une zone quittée : la mémoire du téléphone ne garde qu'une carte de Dassom à la fois
  function drop(id){const U=U_all[id];if(!U)return;U.group.traverse(o=>{if(o.isMesh){o.geometry?.dispose?.();const m=o.material;if(m){m.map?.dispose?.();m.dispose?.()}}});scene.remove(U.group);delete INS[id];delete U_all[id]}
  return {build,drop,get:id=>U_all[id]};
}

// ---- l'entrée de Dassom : porte fortifiée de Jo, prolongée par des remparts, sur une route de terre ----
const noise=(T,w,base,amp,seed)=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,256);let r=seed;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
  for(let i=0;i<2600;i++){const v=Math.floor(rnd()*amp*2-amp);g.fillStyle=`rgba(${v>0?255:0},${v>0?240:0},${v>0?220:0},${Math.abs(v)/255*2.2})`;const s=1+rnd()*4;g.fillRect(rnd()*256,rnd()*256,s,s)}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.repeat.set(w,w*.4);return t};
export function entreeCompose(T,lib){
  const root=new T.Group(),gate=lib['entree-dassom'].scene.clone(true),GS=40/1.903;
  gate.scale.setScalar(GS);gate.updateMatrixWorld(true);let b=new T.Box3().setFromObject(gate);gate.position.set(0,-b.min.y,-b.max.z);root.add(gate); // base à 0, façade à z = 0
  const zc=-(b.max.z-b.min.z)/2;
  const wall=lib['rempart'].scene;wall.updateMatrixWorld(true);const wb=new T.Box3().setFromObject(wall),WS=8.4/(wb.max.y-wb.min.y),ww=(wb.max.x-wb.min.x)*WS;
  for(const sd of [-1,1])for(let i=0;i<6;i++){const w=wall.clone(true);w.scale.setScalar(WS);w.position.set(sd*(20.6+ww*(i+.5)),-wb.min.y*WS-.3,zc);root.add(w)}
  // route de terre battue, pavée devant la porte
  const ground=new T.Mesh(new T.PlaneGeometry(142,52),new T.MeshStandardMaterial({map:noise(T,45,'#8a7c63',60,7),roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.set(0,0,19);root.add(ground);
  const road=new T.Mesh(new T.PlaneGeometry(11,52),new T.MeshStandardMaterial({map:noise(T,5,'#a8a091',45,11),roughness:1}));road.rotation.x=-Math.PI/2;road.position.set(0,.04,19);root.add(road);
  return root;
}

// ---- le quartier des primes : deux rangées de façades de Jo face à face autour d'une place pavée, la taverne du Griffon doré au fond ----
// (le modèle d'origine ne sert qu'en morceaux : une rangée de façades du quai, posée deux fois)
export const PRIMES_TAVERNE={x:-2,z:-19.7}; // porte de la taverne, en mètres depuis le centre de la zone
export function primesCompose(T,lib){
  const root=new T.Group(),S=120/1.899,Q=.512; // échelle d'origine du quartier, niveau du quai
  const row=(rot,tx,tz)=>{const g=lib['quartier-primes-griffon'].scene.clone(true),w=new T.Group();w.add(g);g.scale.setScalar(S);w.rotation.y=rot;w.position.set(tx,Q*S,tz);root.add(w)};
  row(0,.375*S-16,-.59*S);                  // rangée ouest, façades tournées vers l'est
  row(Math.PI,16-.375*S,.59*S*1+4-0);      // rangée est : la même, tournée d'un demi-tour
  const gd=lib['griffon-dore'].scene.clone(true);gd.updateMatrixWorld(true);const b=new T.Box3().setFromObject(gd),h=14,sc=h/(b.max.y-b.min.y),c=b.getCenter(new T.Vector3()),w=new T.Group();
  gd.position.set(-c.x,-b.min.y,-c.z);w.scale.setScalar(sc);w.add(gd);w.position.set(0,0,-24);root.add(w);
  const ground=new T.Mesh(new T.PlaneGeometry(48,60),new T.MeshStandardMaterial({map:noise(T,14,'#cdbf9f',55,23),roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.set(0,0,4);root.add(ground);
  // la place s'anime : deux étals d'épices et une forge (lots 9 et 11) : 3 modèles lourds au plus, pour le téléphone, posés sur le sol, hors du passage vers la taverne
  const put=(file,h,x,z,rot)=>{const o=lib[file].scene.clone(true);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),sc=h/(b.max.y-b.min.y),c=b.getCenter(new T.Vector3()),w=new T.Group();
    o.position.set(-c.x,-b.min.y,-c.z);w.scale.setScalar(sc);w.add(o);w.rotation.y=rot;w.position.set(x,0,z);root.add(w)};
  put('etal-epices-bazar',3.2,-14,4,Math.PI/2);put('etal-epices-bazar',3.2,14,4,-Math.PI/2);
  put('forgeron-marchand',3.6,15,-8,-Math.PI/2);
  // étal de fruits et légumes en face de la forge, et le tas de paniers de Jo posé devant l'étal d'épices ouest (un seul exemplaire : 44 000 triangles). Le centre de la place reste libre vers la taverne et la sortie.
  put('etal-fruits-legumes',3.2,-15,-8,Math.PI/2);
  {const o=lib['ressources-marchand'].scene.clone(true);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),sc=4.2/(b.max.x-b.min.x),g=new T.Group();
   o.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.scale.setScalar(sc);g.add(o);g.rotation.y=Math.PI/2;g.position.set(-11,0,4);root.add(g)}
  // carrefours pavés de Jo : un grand au centre de la place, deux plus petits devant la taverne et vers la sortie (sol plat, même gris que l'entrée de Dassom)
  for(const [x,z,w,rot] of [[0,6,16,0],[0,-9,11,Math.PI/4],[0,21,11,0]]){const o=lib['carrefour-pave'].scene.clone(true);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),sc=w/(b.max.x-b.min.x),g=new T.Group();
    o.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.scale.setScalar(sc);g.add(o);g.rotation.y=rot;g.position.set(x,.03,z);root.add(g)}
  
  return root;
}
