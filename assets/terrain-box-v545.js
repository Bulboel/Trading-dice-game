/* v545 — Terrain fermé : tranche de sol en couches sur un socle sombre cerclé de bronze (comme le Bois tendre et Dassom).
   Le haut de la tranche suit exactement le relief du sol (groundH), le bas est plat. Les couches sont dessinées sur un canevas :
   bands = [[début, fin, couleur], …] de haut (0) en bas (1) ; top = couleur des brindilles/racines du liseré ; specks = couleurs des petits cailloux. */
import * as THREE from 'three';
export function closeTerrain(root,{FX,FZ,deep=-1.25,groundH,bands,top='rgba(120,150,60,',roots='rgba(80,55,30,.75)',specks=['#77705e'],baseColor=0x231b14,seed=4242}){
 let sd=seed;const rnd=()=>(sd=(Math.imul(sd,1664525)+1013904223)>>>0)/4294967296;
 const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),w=512,h=256;
 g.fillStyle=bands[bands.length-1][2];g.fillRect(0,0,w,h);
 for(const [a,b,col] of bands){g.fillStyle=col;g.beginPath();g.moveTo(0,a*h);for(let x=0;x<=w;x+=16)g.lineTo(x,a*h+Math.sin(x*.05+a*20)*3);for(let x=w;x>=0;x-=16)g.lineTo(x,b*h+Math.sin(x*.04+b*17)*3);g.fill()}
 for(let i=0;i<900;i++){const y=rnd()*h;g.fillStyle=y<h*.1?top+(.2+rnd()*.3)+')':rnd()<.5?`rgba(15,10,6,${.18+rnd()*.2})`:`rgba(150,130,100,${.1+rnd()*.15})`;g.fillRect(rnd()*w,y,1+rnd()*4,1+rnd()*2)}
 g.lineCap='round';for(let i=0;i<34;i++){let x=rnd()*w,y=h*(.05+rnd()*.25);g.strokeStyle=roots;g.lineWidth=1+rnd()*2.5;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=(rnd()-.5)*18;y+=6+rnd()*14;g.lineTo(x,y)}g.stroke()}
 for(let i=0;i<26;i++){g.fillStyle=specks[i%specks.length];g.beginPath();g.ellipse(rnd()*w,h*(.45+rnd()*.5),3+rnd()*7,2+rnd()*4,rnd()*3,0,7);g.fill()}
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=THREE.RepeatWrapping;tex.wrapT=THREE.ClampToEdgeWrapping;tex.anisotropy=4;
 const wallMat=new THREE.MeshStandardMaterial({color:0xffffff,map:tex,roughness:1});
 const side=(ax,az,bx,bz,len)=>{const n=Math.max(8,Math.round(len*6)),pos=[],uv=[],idx=[];for(let i=0;i<=n;i++){const t=i/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;pos.push(x,groundH(x,z),z,x,deep,z);uv.push(t*len/3,1,t*len/3,0);if(i<n){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();const m=new THREE.Mesh(geo,wallMat);m.receiveShadow=true;root.add(m);return m};
 side(-FX,FZ,FX,FZ,FX*2);side(FX,-FZ,-FX,-FZ,FX*2);side(FX,FZ,FX,-FZ,FZ*2);side(-FX,-FZ,-FX,FZ,FZ*2);
 const base=new THREE.MeshStandardMaterial({color:baseColor,roughness:.8}),bronze=new THREE.MeshStandardMaterial({color:0x8f7d4e,metalness:.6,roughness:.45});
 const box=(sx,sy,sz,m,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);b.position.set(x,y,z);b.receiveShadow=true;root.add(b);return b};
 box(FX*2+.3,.32,FZ*2+.3,base,0,deep-.1,0);
 for(const s of[-1,1]){box(FX*2+.32,.03,.03,bronze,0,deep+.02,s*(FZ+.15));box(.03,.03,FZ*2+.32,bronze,s*(FX+.15),deep+.02,0)}
 return {wallMat,tex};
}
