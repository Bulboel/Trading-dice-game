// Le relief et les couleurs du monde, calés sur la carte peinte « region-bois-tendre » (1536 × 1024).
// (u,v) = pixels de la carte peinte ; (x,z) = mètres dans le monde 3D.
import * as T from 'three';
export const SX=.124,SZ=.166;
export const toX=u=>(u-768)*SX,toZ=v=>(v-512)*SZ,toU=x=>x/SX+768,toV=z=>z/SZ+512;
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;
export const WATER=.35;
const ROADS=[[[722,765],[740,735],[715,690],[672,650],[668,610],[700,560],[770,535],[830,505],[802,466]],[[607,436],[680,450],[770,466],[930,466],[1060,472],[1150,462],[1240,452],[1335,424]],[[700,560],[640,548],[592,508],[618,472],[640,446]],[[607,436],[612,405]],[[772,262],[800,238],[860,228],[985,218]],[[725,800],[725,935]]];
const RIVER=[[-250,690],[0,700],[80,745],[150,815],[300,890],[430,930],[520,972],[640,985],[800,985],[950,972],[1060,955],[1200,925],[1330,885],[1420,855],[1536,820],[1800,790]];
// entrées : une falaise derrière chaque porte, sur une plate-forme plane (u,v : pixels de la carte ; o : direction vers l’extérieur)
export const ENT=[{k:'mine',u:1354,v:408,ox:0,oz:1,w:11,d:13,h:0},{k:'caveS',u:612,v:399,ox:0,oz:1,w:13,d:13,h:13},{k:'caveN',u:778,v:230,ox:1,oz:0,w:10,d:10,h:11}];
let skipE=false;
const MESAS=[[1500,420,4],[1420,535,3.5],[1335,590,3],[1490,640,5],[1580,520,5],[1395,690,2.5],[1600,700,6]];
const seg=l=>l.slice(1).map((b,i)=>{const a=l[i];return[toX(a[0]),toZ(a[1]),toX(b[0]),toZ(b[1])]});
const RS=ROADS.flatMap(seg),VS=seg(RIVER);
export const ROAD_LINES=ROADS;export const roadDist=(x,z)=>dist(RS,x,z);
function dist(S,x,z){let m=1e9;for(const [a,b,c,d] of S){const e=c-a,f=d-b,t=clamp(((x-a)*e+(z-b)*f)/(e*e+f*f),0,1),p=x-a-e*t,q=z-b-f*t,k=p*p+q*q;if(k<m)m=k}return Math.sqrt(m)}
const GORGE=seg(ROADS[3]);
const H=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,p=a*a*(3-2*a),q=b*b*(3-2*b);return mix(mix(H(i,j),H(i+1,j),p),mix(H(i,j+1),H(i+1,j+1),p),q)}
const fbm=(x,y)=>noise(x,y)*.55+noise(x*2.1+7,y*2.1)*.3+noise(x*4.3,y*4.3+3)*.15;
const ridge=(x,y)=>{const r=(a,b)=>1-Math.abs(noise(a,b)*2-1);return r(x,y)*.6+r(x*2.2+5,y*2.2)*.28+r(x*4.7,y*4.7+9)*.12};
const lakeE=(u,v)=>Math.hypot((u-835)/235,(v-140)/75);
function info(x,z){
  const u=toU(x),v=toV(z),o={u,v,road:dist(RS,x,z),river:dist(VS,x,z),lake:lakeE(u,v)};
  const inner=Math.hypot((u-835)/300,(v-140)/(v>140?130:100)),outer=Math.hypot((u-835)/545,(v-140)/(v>140?258:190));
  o.gorge=1;/* v580 — plus de passage à ciel ouvert : on rejoint le lac rose par la grotte */
  o.mount=Math.max(smooth(1.02,1.3,inner)*(1-smooth(.8,1,outer))*o.gorge,1-smooth(.85,1.1,Math.hypot((u-620)/180,(v-288)/95)));
  o.north=1-smooth(-150,20,v+noise(x*.1,0)*60);
  o.desert=smooth(1290,1360,u+(noise(x*.13,z*.13)-.5)*90)*smooth(150,260,v);
  o.brown=(1-smooth(300,390,u+(noise(x*.1,z*.1)-.5)*120))*(1-smooth(430,540,v));
  o.city=1-smooth(13,18,Math.hypot(x-toX(725),z-toZ(870)));
  return o;
}
function height(x,z,o){
  const calm=(1-o.city)*mix(.35,1,smooth(1,5,o.road));
  let h=1.6+(fbm(x*.045,z*.045)-.5)*4*calm+o.brown*fbm(x*.11,z*.11)*4.5*calm;
  const r=ridge(x*.075,z*.075);
  h+=o.mount*(5+r*r*21); h+=o.north*(8+r*r*24);
  // rocher de la mine, à l'est de Berdésa
  for(const [a,b,k] of MESAS)h+=k*2.1*(1-smooth(k*.75,k*1.25,Math.hypot(x-toX(a),z-toZ(b))+noise(x*.6,z*.6)*1.4));
  if(!skipE)for(const E of ENT){
    if(E.h0===undefined){skipE=true;E.x=toX(E.u);E.z=toZ(E.v);E.h0=height(E.x,E.z,info(E.x,E.z));skipE=false}
    const a=(x-E.x)*E.ox+(z-E.z)*E.oz,b=Math.abs(-(x-E.x)*E.oz+(z-E.z)*E.ox);
    const flat=(1-smooth(E.w,E.w+5,b))*(a>0?1-smooth(6,11,a):1)*(a<0?1-smooth(E.d,E.d+4,-a):1);
    h=mix(h,E.h0,flat);
    h+=E.h*(1-smooth(E.w*.55,E.w,b))*(1-smooth(E.d*.6,E.d,-a))*smooth(1.4,3.4,-a)*(.85+noise(x*.35,z*.35)*.3)}
  h=mix(-1.6,h,smooth(1.4,4.4,o.river));
  if(o.lake<1.5)h=mix(mix(-1.5,1,smooth(.82,1.06,o.lake)),h,smooth(1.12,1.5,o.lake));
  return h;
}
const TX=290,TZ=250,NX=200,NZ=172,DX=TX/NX,DZ=TZ/NZ,G=new Float32Array((NX+1)*(NZ+1));
export function ground(x,z){
  const a=clamp((x+TX/2)/DX,0,NX-.001),b=clamp((z+TZ/2)/DZ,0,NZ-.001),i=a|0,j=b|0,f=a-i,g=b-j,k=j*(NX+1)+i,A=G[k],B=G[k+NX+1],C=G[k+NX+2],D=G[k+1];
  return f+g<1?A+(D-A)*f+(B-A)*g:C+(B-C)*(1-f)+(D-C)*(1-g);
}
export function zone(x,z){
  const u=toU(x),v=toV(z);
  if(Math.hypot(x-toX(725),z-toZ(870))<16)return 'Dassom';
  if(lakeE(u,v)<1.75&&v<248)return 'Le lac rose';
  if(v<455&&v>300&&Math.abs(u-620)<70||v<400&&Math.hypot(u-690,(v-320)*1.3)<150)return 'La grotte des jumeaux';
  if(Math.hypot((u-1240),(v-440)*1.6)<130)return 'Berdésa';
  if(u>1330)return 'Désert d’Alisk'; if(u<330&&v<480)return 'Collines noires';
  if(Math.hypot(u-780,(v-430)*1.5)<75)return 'La cabane du fermier';
  return v>480&&v<790?'Bois tendre':'';
}
export function build(scene,trees){
  for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=i*DX-TX/2,z=j*DZ-TZ/2;G[j*(NX+1)+i]=height(x,z,info(x,z))}
  // Texture peinte une fois au chargement
  const W=1160,Hh=1000,cv=document.createElement('canvas');cv.width=W;cv.height=Hh;const cx=cv.getContext('2d'),im=cx.createImageData(W,Hh),d=im.data;
  const c=[0,0,0],to=(r,g,b,t)=>{c[0]+=(r-c[0])*t;c[1]+=(g-c[1])*t;c[2]+=(b-c[2])*t};
  for(let j=0,k=0;j<Hh;j++)for(let i=0;i<W;i++,k+=4){
    const x=(i+.5)/W*TX-TX/2,z=(j+.5)/Hh*TZ-TZ/2,o=info(x,z),n=fbm(x*.16,z*.16),y=ground(x,z);
    const sl=Math.hypot(ground(x+.7,z)-y,ground(x,z+.7)-y)/.7;
    c[0]=104;c[1]=142;c[2]=44; to(176,170,62,smooth(.42,.75,n)*.75);
    to(222,170,98,o.desert); to(130,104,66,o.brown*.85);
    const rock=clamp(Math.max(smooth(.5,1.1,sl),o.mount*smooth(4,7,y),o.north),0,1)*(o.desert>.5?0:1);
    to(mix(112,168,n),mix(102,152,n),mix(88,126,n),rock);
    if(o.desert>.5)to(178,112,62,smooth(.6,1.2,sl));
    to(236,242,250,smooth(17,21,y+n*4)*smooth(1.6,.7,sl)*.95+o.north*smooth(.3,.6,n)*.6);
    to(240,206,176,(1-smooth(1.12,1.32,o.lake))*.9);
    to(214,186,128,1-smooth(1.5,2.6,o.river)); to(60,110,110,1-smooth(.4,1.9,y+.6));
    to(196,184,158,(1-smooth(12.4,13.4,Math.hypot(x-toX(725),z-toZ(870))))*(.85+n*.15));
    to(208,176,118,(1-smooth(.75,1.5,o.road+(noise(x*.9,z*.9)-.5)*.7))*.92*(o.lake<1.1?0:1));
    d[k]=c[0];d[k+1]=c[1];d[k+2]=c[2];d[k+3]=255;
  }
  cx.putImageData(im,0,0);
  for(const [u,v] of trees){const X=(toX(u)/TX+.5)*W,Y=(toZ(v)/TZ+.5)*Hh,g=cx.createRadialGradient(X,Y,2,X,Y,17);g.addColorStop(0,'#24401899');g.addColorStop(1,'#24401800');cx.fillStyle=g;cx.fillRect(X-17,Y-17,34,34)}
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  // grain fin, répété, pour que le sol reste net sous les pieds
  const dc=document.createElement('canvas');dc.width=dc.height=256;const dx=dc.getContext('2d');dx.fillStyle='#808080';dx.fillRect(0,0,256,256);
  for(let i=0;i<5200;i++){const s=Math.random();dx.strokeStyle=`rgba(${s<.5?'30,30,30':'235,235,235'},${.1+Math.random()*.22})`;const x=Math.random()*256,y=Math.random()*256;dx.beginPath();dx.moveTo(x,y);dx.lineTo(x+(Math.random()-.5)*5,y-3-Math.random()*6);dx.stroke()}
  const det=new T.CanvasTexture(dc);det.wrapS=det.wrapT=T.RepeatWrapping;det.anisotropy=4;
  const geo=new T.PlaneGeometry(TX,TZ,NX,NZ).rotateX(-Math.PI/2),p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,G[i]);geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({map,roughness:1});
  mat.onBeforeCompile=s=>{s.uniforms.det={value:det};
    // falaises : la carte peinte est plaquée du dessus, donc une paroi verticale n'a qu'une couleur étirée ; on y ajoute des strates et un bruit de roche calculés dans l'espace du monde (rien ne change à plat)
    s.vertexShader='varying vec3 vWp;varying vec3 vNw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWp=position;vNw=objectNormal;');
    s.fragmentShader='uniform sampler2D det;varying vec3 vWp;varying vec3 vNw;\nfloat h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*=.5+texture2D(det,vMapUv*vec2(66.,57.)).r*.55+texture2D(det,vMapUv*vec2(17.,15.)).r*.45;\n float st=smoothstep(.86,.55,abs(normalize(vNw).y));\n if(st>.01){vec3 q=vWp*vec3(.8,1.5,.8);float rk=n3(q)*.4+n3(q*2.3+7.)*.35+n3(q*5.1+3.)*.25;float strata=.5+.5*sin(vWp.y*2.6+n3(vWp*.35)*5.);vec3 rc=mix(vec3(.42,.38,.35),vec3(1.5,1.38,1.22),smoothstep(.25,.75,rk))*(.65+.55*strata);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.2,.185,.17),diffuseColor.rgb*.75,.3)*rc,st*.9);}')};
  const m=new T.Mesh(geo,mat);m.receiveShadow=true;scene.add(m);
  // Eau : rivière turquoise et lac rose
  const water=(g,deep,light)=>{const w=new T.Mesh(g,new T.ShaderMaterial({transparent:true,fog:true,uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{t:{value:0},a:{value:new T.Color(deep)},b:{value:new T.Color(light)}}]),
    vertexShader:'varying vec3 w;\n#include <fog_pars_vertex>\nvoid main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vec4 mvPosition=viewMatrix*q;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader:'uniform float t;uniform vec3 a,b;varying vec3 w;\n#include <fog_pars_fragment>\nvoid main(){vec2 p=w.xz;float s=sin(p.x*.9+t+sin(p.y*.7+t*.6)*1.6)*sin(p.y*1.3-t*.8+sin(p.x*.5)*1.4);float f=pow(1.-abs(normalize(cameraPosition-w).y),2.);vec3 c=mix(a,b,clamp(.25+f*.6+smoothstep(.55,.95,s)*.6,0.,1.));gl_FragColor=vec4(c,.86);\n#include <colorspace_fragment>\n#include <fog_fragment>\n}'}));scene.add(w);return w};
  const river=water(new T.PlaneGeometry(TX,TZ*.36).rotateX(-Math.PI/2).translate(0,WATER,TZ*.32),0x0f7f8f,0x8be8e0);
  const lake=water(new T.CircleGeometry(1,64).rotateX(-Math.PI/2).scale(235*SX*1.12,1,75*SZ*1.12).translate(toX(835),WATER+.02,toZ(140)),0xc92f86,0xffb3dc);
  return {river,lake};
}
