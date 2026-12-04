/* v211 — Effets personnalisables du dé bonus gagné.
   « star » : l'étoile dorée d'origine (action-feedback). « drop » : une goutte d'eau tombe du dé raté, éclabousse,
   puis remonte comme un missile à tête chercheuse jusqu'au compteur de dés bonus. D'autres effets seront à gagner. */
(()=>{'use strict';
const STYLES=[
 {id:'star',name:'Étoile dorée',desc:'L’étoile classique qui file vers votre compteur.'},
 {id:'drop',challenge:'lake',name:'Goutte d’eau',desc:'Une goutte tombe, éclabousse, puis fond sur votre compteur comme une tête chercheuse.'},
 {id:'droppink',challenge:'lakedrop',name:'Goutte rose',desc:'La goutte du lac rose : elle tombe, éclabousse de rose, puis fond sur votre compteur.'},
 {id:'spark',name:'Éclair',desc:'Un éclair zèbre le plateau jusqu’à votre compteur.',level:5},
 {id:'snow',challenge:'icesnow',name:'Flocon de neige',desc:'Un flocon scintillant se forme, tournoie doucement, puis glisse en spirale jusqu’à votre compteur.',hintText:'Défi « Les flocons de Forfalla » : remportez trois parties sur la Route vers Forfalla'},
 {id:'leaf',name:'Feuille d’automne',desc:'Une feuille tourbillonne, puis un coup de vent l’emporte vers votre compteur.',level:10},
 /* v492 — nouveaux effets, chacun gagné par un défi */
 {id:'hearts',challenge:'fxhearts',name:'Cœurs liés',desc:'Deux cœurs, celui de Kala et celui de Velmarys, dansent l’un autour de l’autre, s’unissent et battent, puis filent vers votre compteur.',hintText:'Défi « Un amour de lac rose » : gagnez quinze matchs au lac rose'},
 {id:'phoenix',challenge:'fxphoenix',name:'Plume de phénix',desc:'Un oiseau de feu jaillit du dé et file vers votre compteur dans une traînée de braises.',hintText:'Défi « Né des cendres » : gagnez quinze matchs dans les Terres embrasées'},
 {id:'comet',challenge:'fxcomet',name:'Comète galactique',desc:'Le dé se dissout en poussière d’étoiles qui tourbillonne en galaxie, puis part en comète.',hintText:'Défi « Poussière d’étoiles » : battez cinq fois l’IA divine'},
 {id:'butterfly',challenge:'fxbutterfly',name:'Papillon des brumes',desc:'Un papillon de lumière s’envole en semant des paillettes féeriques jusqu’à votre compteur.',hintText:'Défi « Ailes de brume » : gagnez dix matchs dans le Quartier des brumes féeriques'},
 {id:'runecircle',challenge:'fxrune',name:'Cercle runique',desc:'Un cercle de runes s’ouvre sous le dé, tourne, puis tire un rayon de lumière vers votre compteur.',hintText:'Défi « Le cercle des anciens » : gagnez quinze matchs dans la Grotte souterraine'}];
// v219 — Les effets « Éclair » et « Feuille » se débloquent avec le niveau de joueur.
/* v426 — la Goutte d'eau se gagne avec le défi « Les gouttes du lac rose » (trois victoires au lac rose) */
const challengeDone=id=>{try{return(window.HackeniaChallenges?.unlocked?.(window.HackeniaPortal?.profile?.())||[]).some(d=>d.id===id)}catch{return false}};
const isLocked=s=>s.challenge?!challengeDone(s.challenge):!!s.level&&!window.HackeniaProgress?.unlocked?.(window.HackeniaPortal?.profile?.(),s.id);
for(const st of STYLES)if(st.level||st.challenge)Object.defineProperty(st,'locked',{enumerable:true,get(){return isLocked(st)}});
for(const st of STYLES)if(st.level||st.challenge)Object.defineProperty(st,'hint',{enumerable:true,get(){return isLocked(st)?(st.hintText||(st.challenge==='lake'?'Défi « Le lac rose » : gagnez une partie au lac rose':st.challenge?'Défi « Les gouttes du lac rose » : remportez trois parties au lac rose':'Débloqué au niveau '+st.level)):''}});
const current=()=>{const v=window.HackeniaSettings?.get?.().bonusFx;return STYLES.some(s=>s.id===v&&!s.locked)?v:'star'};
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||window.HackeniaSettings?.get?.().motion===false;

function canvasLayer(){const c=document.createElement('canvas'),dpr=Math.min(2,devicePixelRatio||1);c.className='bonus-fx-layer';c.setAttribute('aria-hidden','true');Object.assign(c.style,{position:'fixed',inset:'0',width:'100vw',height:'100vh',pointerEvents:'none',zIndex:'9999'});c.width=innerWidth*dpr;c.height=innerHeight*dpr;document.body.append(c);const g=c.getContext('2d');g.scale(dpr,dpr);return{c,g}}

// Goutte : corps rond + pointe orientée dans le sens du mouvement.
/* v427 — deux teintes de goutte : bleue (lac) et rose (défi des trois victoires au lac rose) */
const DROP_PAL={blue:{hi:'#e9fbff',mid:'#7fd3ff',lo:'#1f6fc4',glow:'#6fc8ffcc',trail:'127,211,255',part:'160,225,255',ring:'180,235,255',pulse:'#7fd3ff'},pink:{hi:'#fff0f8',mid:'#ff8fc8',lo:'#c42f7f',glow:'#ff8fd0cc',trail:'255,143,200',part:'255,180,222',ring:'255,200,232',pulse:'#ff8fc8'}};let DP=DROP_PAL.blue;
function drawDrop(g,x,y,r,angle,alpha=1){g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha=alpha;
 const grad=g.createRadialGradient(-r*.35,-r*.35,r*.1,0,0,r*1.6);grad.addColorStop(0,DP.hi);grad.addColorStop(.35,DP.mid);grad.addColorStop(1,DP.lo);
 g.fillStyle=grad;g.shadowColor=DP.glow;g.shadowBlur=12;g.beginPath();g.moveTo(-r*2.1,0);g.bezierCurveTo(-r*.9,-r*.95,r*.2,-r*1.05,r,0);g.arc(0,0,r,0,Math.PI,false);g.bezierCurveTo(r*.2,r*1.05,-r*.9,r*.95,-r*2.1,0);g.fill();
 g.shadowBlur=0;g.fillStyle='#ffffffcc';g.beginPath();g.ellipse(r*.25,-r*.4,r*.32,r*.18,-.5,0,Math.PI*2);g.fill();g.restore()}
function splash(parts,x,y,n,power){for(let i=0;i<n;i++){const a=-Math.PI*(.1+.8*Math.random()),v=power*(.6+Math.random()*.7);parts.push({x,y,vx:Math.cos(a)*v*(Math.random()<.5?-1:1),vy:Math.sin(a)*v,r:2.2+Math.random()*2.8,life:1})}}

function dropFx(a,b,done){const {c,g}=canvasLayer(),parts=[],trail=[],rings=[];
 const ox=a.left+a.width/2,oy=a.top+a.height/2,tx=b.left+b.width/2,ty=b.top+b.height/2,floor=oy+Math.min(44,a.height*.6);
 const side=tx>ox?-1:1,cx=(ox+tx)/2+side*Math.min(160,Math.abs(ty-oy)*.6+60),cy=Math.min(oy,ty)-90;// point de contrôle : la goutte part sur le côté puis fonce
 const T1=520,T2=380,T3=1050,start=performance.now();let splashed=false,arrived=false,prev={x:ox,y:floor};
 const bez=(t,p0,p1,p2)=>(1-t)*(1-t)*p0+2*(1-t)*t*p1+t*t*p2;
 const frame=now=>{const t=now-start;g.clearRect(0,0,c.width,c.height);
  if(t<T1){// 1. la goutte se forme puis tombe
   const k=t/T1,form=Math.min(1,k*3),y=oy-30+Math.pow(k,2.2)*(floor-oy+30);drawDrop(g,ox,y,10*form+2,Math.PI/2,1)}
  else if(t<T1+T2){// 2. éclaboussure au sol, la goutte se reforme
   if(!splashed){splashed=true;splash(parts,ox,floor,16,3.8);rings.push({x:ox,y:floor,r:4,life:1})}
   const k=(t-T1)/T2;drawDrop(g,ox,floor-8*k,5+6*k,-Math.PI/2,.4+.6*k)}
  else if(t<T1+T2+T3){// 3. tête chercheuse : trajectoire courbe accélérée vers le compteur
   const k=(t-T1-T2)/T3,e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,x=bez(e,ox,cx,tx),y=bez(e,floor-6,cy,ty),ang=Math.atan2(y-prev.y,x-prev.x);
   trail.push({x,y,life:1});if(Math.random()<.5)parts.push({x,y,vx:(Math.random()-.5)*.8,vy:.6+Math.random(),r:1.4+Math.random()*1.4,life:.8});
   drawDrop(g,x,y,11-3*k,ang,1);prev={x,y}}
  else if(!arrived){arrived=true;splash(parts,tx,ty,18,4.2);rings.push({x:tx,y:ty,r:6,life:1});done()}
  // traînée lumineuse
  for(const p of trail){p.life-=.06;if(p.life>0){g.fillStyle=`rgba(${DP.trail},${p.life*.55})`;g.beginPath();g.arc(p.x,p.y,7*p.life,0,Math.PI*2);g.fill()}}
  // gouttelettes et ondes
  for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.18;p.life-=.025;if(p.life>0){g.fillStyle=`rgba(${DP.part},${p.life})`;g.beginPath();g.arc(p.x,p.y,p.r,0,Math.PI*2);g.fill()}}
  for(const r of rings){r.r+=1.8;r.life-=.04;if(r.life>0){g.strokeStyle=`rgba(${DP.ring},${r.life})`;g.lineWidth=2;g.beginPath();g.ellipse(r.x,r.y,r.r,r.r*.38,0,0,Math.PI*2);g.stroke()}}
  if(t<T1+T2+T3+700)requestAnimationFrame(frame);else c.remove()};
 requestAnimationFrame(frame)}

// Éclair : un trait brisé part du dé et zèbre l'écran jusqu'au compteur, avec deux petites branches et un flash.
function bolt(a,b){const pts=[a],n=9;for(let i=1;i<n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,len=Math.hypot(b.x-a.x,b.y-a.y),nx=-(b.y-a.y)/len,ny=(b.x-a.x)/len,off=(Math.random()-.5)*Math.min(70,len*.18)*(1-Math.abs(.5-t));pts.push({x:x+nx*off,y:y+ny*off})}pts.push(b);return pts}
function sparkFx(a,b,done){const {c,g}=canvasLayer(),o={x:a.left+a.width/2,y:a.top+a.height/2},t={x:b.left+b.width/2,y:b.top+b.height/2},start=performance.now(),T=1100;let main=bolt(o,t),branches=[],hit=false;
 const draw=(pts,k,w,alpha)=>{const m=Math.max(2,Math.ceil(pts.length*k));g.beginPath();g.moveTo(pts[0].x,pts[0].y);for(let i=1;i<m;i++)g.lineTo(pts[i].x,pts[i].y);g.lineWidth=w;g.strokeStyle=`rgba(150,80,255,${alpha*.8})`;g.shadowColor='#9b5cff';g.shadowBlur=22;g.stroke();g.lineWidth=w*.42;g.strokeStyle=`rgba(232,212,255,${alpha})`;g.shadowColor='#c49bff';g.shadowBlur=8;g.stroke()};/* v348 — éclair violacé, couleur de l’élément foudre */
 const frame=now=>{const e=now-start;g.clearRect(0,0,c.width,c.height);const grow=Math.min(1,e/260);
  if(e>90&&Math.random()<.35)main=bolt(o,t);// scintillement
  if(!branches.length&&e>140)for(let i=0;i<2;i++){const s=main[3+i*2],end={x:s.x+(Math.random()-.5)*120,y:s.y+(Math.random()-.5)*120};branches.push(bolt(s,end).slice(0,6))}
  const alpha=e<T*.6?1:Math.max(0,1-(e-T*.6)/(T*.4));draw(main,grow,7,alpha);for(const br of branches)draw(br,grow,3,alpha*.7);
  if(grow>=1&&!hit){hit=true;done()}
  if(hit){const k=Math.min(1,(e-260)/500),r=8+50*k;g.shadowBlur=0;g.fillStyle=`rgba(178,120,255,${(1-k)*.75})`;g.beginPath();g.arc(t.x,t.y,r,0,Math.PI*2);g.fill()}
  if(e<T)requestAnimationFrame(frame);else c.remove()};requestAnimationFrame(frame)}
// Feuille d'automne : elle tombe en se balançant, puis un coup de vent l'emporte en spirale vers le compteur.
function drawLeaf(g,x,y,r,angle,alpha=1){g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha=alpha;const grad=g.createLinearGradient(-r,0,r,0);grad.addColorStop(0,'#c2410c');grad.addColorStop(.5,'#f59e0b');grad.addColorStop(1,'#facc15');g.fillStyle=grad;g.shadowColor='#f59e0b88';g.shadowBlur=8;
 g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(-r*.2,-r*.75,r,0);g.quadraticCurveTo(-r*.2,r*.75,-r,0);g.fill();g.shadowBlur=0;g.strokeStyle='#7c2d12aa';g.lineWidth=1.2;g.beginPath();g.moveTo(-r*1.25,0);g.lineTo(r*.85,0);g.stroke();g.restore()}
function leafFx(a,b,done){const {c,g}=canvasLayer(),ox=a.left+a.width/2,oy=a.top+a.height/2,tx=b.left+b.width/2,ty=b.top+b.height/2,start=performance.now(),T1=850,T2=1050,trail=[];let arrived=false;
 const frame=now=>{const e=now-start;g.clearRect(0,0,c.width,c.height);let x,y,ang;
  if(e<T1){const k=e/T1;x=ox+Math.sin(k*Math.PI*3)*38;y=oy-40+k*80;ang=Math.sin(k*Math.PI*3)*.9}
  else{const k=Math.min(1,(e-T1)/T2),ease=k*k*(3-2*k),sx=ox+Math.sin(Math.PI*3)*38,sy=oy+40,spin=(1-ease)*Math.PI*2.2,rad=(1-ease)*60;x=sx+(tx-sx)*ease+Math.cos(spin*2)*rad;y=sy+(ty-sy)*ease+Math.sin(spin*2)*rad;ang=e/90;
   trail.push({x,y,life:1});if(k>=1&&!arrived){arrived=true;done()}}
  for(const p of trail){p.life-=.05;if(p.life>0){g.fillStyle=`rgba(250,204,21,${p.life*.35})`;g.beginPath();g.arc(p.x,p.y,4*p.life,0,Math.PI*2);g.fill()}}
  if(!arrived)drawLeaf(g,x,y,18,ang);
  if(e<T1+T2+500)requestAnimationFrame(frame);else c.remove()};requestAnimationFrame(frame)}
/* v428 — Flocon de neige (défi « Les flocons de Forfalla ») : six branches cristallines, éclats de givre en traînée */
function drawFlake(g,x,y,r,ang,alpha=1){g.save();g.translate(x,y);g.rotate(ang);g.globalAlpha=alpha;g.strokeStyle='#f4fbff';g.lineCap='round';g.shadowColor='#9fdcff';g.shadowBlur=12;
 for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.lineWidth=r*.16;g.beginPath();g.moveTo(0,0);g.lineTo(0,-r);g.stroke();g.lineWidth=r*.11;
  for(const [d,l] of [[.45,.3],[.72,.22]]){g.beginPath();g.moveTo(0,-r*d);g.lineTo(-r*l,-r*(d+l*.8));g.moveTo(0,-r*d);g.lineTo(r*l,-r*(d+l*.8));g.stroke()}}
 g.shadowBlur=0;g.fillStyle='#ffffff';g.beginPath();g.arc(0,0,r*.16,0,Math.PI*2);g.fill();g.restore()}
function snowFx(a,b,done){const {c,g}=canvasLayer(),ox=a.left+a.width/2,oy=a.top+a.height/2,tx=b.left+b.width/2,ty=b.top+b.height/2,start=performance.now(),T0=380,T1=900,T2=1000,trail=[],burst=[];let arrived=false;
 const frame=now=>{const e=now-start;g.clearRect(0,0,c.width,c.height);let x,y,ang,sc=1;
  if(e<T0){const k=e/T0;x=ox;y=oy-30;sc=k*k*(3-2*k);ang=k*2.4}
  else if(e<T0+T1){const k=(e-T0)/T1;x=ox+Math.sin(k*Math.PI*2)*28;y=oy-30+k*60;ang=2.4+k*1.6}
  else{const k=Math.min(1,(e-T0-T1)/T2),ease=k*k*(3-2*k),sx=ox,sy=oy+30,spin=(1-ease)*Math.PI*2,rad=(1-ease)*55;x=sx+(tx-sx)*ease+Math.cos(spin*2)*rad;y=sy+(ty-sy)*ease+Math.sin(spin*2)*rad;ang=4+e/160;
   if(Math.random()<.7)trail.push({x:x+(Math.random()-.5)*10,y:y+(Math.random()-.5)*10,life:1,r:1+Math.random()*2});
   if(k>=1&&!arrived){arrived=true;for(let i=0;i<14;i++){const a2=i/14*Math.PI*2;burst.push({x:tx,y:ty,vx:Math.cos(a2)*(2+Math.random()*2),vy:Math.sin(a2)*(2+Math.random()*2),life:1})}done()}}
  for(const p of trail){p.life-=.035;if(p.life>0){g.fillStyle=`rgba(225,245,255,${p.life*.8})`;g.beginPath();g.arc(p.x,p.y,p.r*p.life+.4,0,Math.PI*2);g.fill()}}
  for(const p of burst){p.x+=p.vx;p.y+=p.vy;p.vx*=.93;p.vy*=.93;p.life-=.03;if(p.life>0)drawFlake(g,p.x,p.y,5*p.life,p.life*4,p.life)}
  if(!arrived)drawFlake(g,x,y,16*sc,ang);
  if(e<T0+T1+T2+900)requestAnimationFrame(frame);else c.remove()};requestAnimationFrame(frame)}

/* ===== v492 — Cœurs liés, Plume de phénix, Comète galactique, Papillon des brumes, Cercle runique ===== */
const ease=k=>k*k*(3-2*k);
function heartPath(g,r){g.beginPath();g.moveTo(0,r*.95);g.bezierCurveTo(-r*1.25,r*.1,-r*1.1,-r*.95,0,-r*.42);g.bezierCurveTo(r*1.1,-r*.95,r*1.25,r*.1,0,r*.95);g.closePath()}
function drawHeart(g,x,y,r,c1,c2,alpha=1,glow='#ff6fa8'){g.save();g.translate(x,y);g.globalAlpha=alpha;const gr=g.createRadialGradient(-r*.35,-r*.35,r*.1,0,0,r*1.3);gr.addColorStop(0,'#fff');gr.addColorStop(.25,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.shadowColor=glow;g.shadowBlur=r*.9;heartPath(g,r);g.fill();g.shadowBlur=0;g.globalAlpha=alpha*.55;g.fillStyle='#fff';g.beginPath();g.ellipse(-r*.42,-r*.38,r*.2,r*.12,-.7,0,Math.PI*2);g.fill();g.restore()}
function heartsFx(a,b,done){const {c,g}=canvasLayer(),ox=a.left+a.width/2,oy=a.top+a.height/2,tx=b.left+b.width/2,ty=b.top+b.height/2,t0=performance.now(),T1=1100,T2=420,T3=900,parts=[],burst=[];let arrived=false;
 const frame=now=>{const e=now-t0;g.clearRect(0,0,c.width,c.height);
  for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy-=.03;p.life-=.022;if(p.life>0)drawHeart(g,p.x,p.y,p.r*p.life+1,p.c1,p.c2,p.life*.9)}
  if(e<T1){const k=e/T1,ang=k*Math.PI*4,rad=34*(1-k*.85),cy=oy-30*ease(Math.min(1,k*2));
   const A1={x:ox+Math.cos(ang)*rad,y:cy+Math.sin(ang)*rad*.55},A2={x:ox-Math.cos(ang)*rad,y:cy-Math.sin(ang)*rad*.55};
   const s=9+7*ease(Math.min(1,k*3));
   if(Math.random()<.5)parts.push({x:A1.x,y:A1.y,vx:(Math.random()-.5)*.8,vy:-.3,r:3,life:1,c1:'#ff9ec4',c2:'#d81b60'});
   if(Math.random()<.5)parts.push({x:A2.x,y:A2.y,vx:(Math.random()-.5)*.8,vy:-.3,r:3,life:1,c1:'#c9a8ff',c2:'#6a3fd0'});
   g.strokeStyle='rgba(255,200,230,.35)';g.lineWidth=1.5;g.beginPath();g.moveTo(A1.x,A1.y);g.lineTo(A2.x,A2.y);g.stroke();
   drawHeart(g,A1.x,A1.y,s,'#ff9ec4','#d81b60');drawHeart(g,A2.x,A2.y,s,'#c9a8ff','#6a3fd0',1,'#b08cff')}
  else if(e<T1+T2){const k=(e-T1)/T2,beat=1+.28*Math.sin(k*Math.PI*2)*Math.exp(-k*1.2);drawHeart(g,ox,oy-30,22*beat,'#ffb3d1','#c2185b',1,'#ff4f8f');
   if(k<.1&&!heartsFx.ring){heartsFx.ring=1;for(let i=0;i<16;i++){const an=i/16*Math.PI*2;parts.push({x:ox,y:oy-30,vx:Math.cos(an)*2.2,vy:Math.sin(an)*2.2,r:4,life:1,c1:i%2?'#ff9ec4':'#c9a8ff',c2:i%2?'#d81b60':'#6a3fd0'})}}}
  else{heartsFx.ring=0;const k=Math.min(1,(e-T1-T2)/T3),q=ease(k),sx=ox,sy=oy-30,mx=(sx+tx)/2+(sy-ty)*.25,my=Math.min(sy,ty)-80,x=(1-q)*(1-q)*sx+2*(1-q)*q*mx+q*q*tx,y=(1-q)*(1-q)*sy+2*(1-q)*q*my+q*q*ty;
   if(Math.random()<.8)parts.push({x:x+(Math.random()-.5)*8,y:y+(Math.random()-.5)*8,vx:(Math.random()-.5)*.6,vy:.2,r:3+Math.random()*2,life:1,c1:Math.random()<.5?'#ff9ec4':'#c9a8ff',c2:Math.random()<.5?'#d81b60':'#6a3fd0'});
   if(!arrived)drawHeart(g,x,y,20*(1-k*.45),'#ffb3d1','#c2185b',1,'#ff4f8f');
   if(k>=1&&!arrived){arrived=true;for(let i=0;i<22;i++){const an=i/22*Math.PI*2,sp=1.5+Math.random()*2.5;burst.push({x:tx,y:ty,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,life:1,r:4+Math.random()*3,c1:i%2?'#ff9ec4':'#c9a8ff',c2:i%2?'#d81b60':'#6a3fd0'})}done()}}
  for(const p of burst){p.x+=p.vx;p.y+=p.vy;p.vx*=.94;p.vy=p.vy*.94+.04;p.life-=.025;if(p.life>0)drawHeart(g,p.x,p.y,p.r*p.life,p.c1,p.c2,p.life)}
  if(e<T1+T2+T3+1100)requestAnimationFrame(frame);else c.remove()};requestAnimationFrame(frame)}
function phoenixFx(a,b,done){const {c,g}=canvasLayer(),ox=a.left+a.width/2,oy=a.top+a.height/2,tx=b.left+b.width/2,ty=b.top+b.height/2,t0=performance.now(),T0=450,T=1150,em=[];let arrived=false;
 const bird=(x,y,ang,s,flap,al)=>{g.save();g.translate(x,y);g.rotate(ang);g.globalAlpha=al;g.globalCompositeOperation='lighter';
  const gr=g.createLinearGradient(-s*2,0,s,0);gr.addColorStop(0,'rgba(255,60,0,0)');gr.addColorStop(.5,'#ff6a00');gr.addColorStop(1,'#fff3b0');g.fillStyle=gr;g.shadowColor='#ff7a00';g.shadowBlur=s*1.2;
  for(const side of [-1,1]){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-s*.4,side*s*(1.1+flap*.6),-s*1.6,side*s*(.9+flap*.9));g.quadraticCurveTo(-s*.9,side*s*.35,-s*.2,side*s*.1);g.fill()}
  g.beginPath();g.ellipse(0,0,s*.75,s*.28,0,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(-s*.5,0);g.quadraticCurveTo(-s*1.8,s*.3,-s*2.6,(Math.sin(flap*3)*.3)*s);g.quadraticCurveTo(-s*1.8,-s*.2,-s*.5,0);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(s*.55,-s*.06,s*.12,0,Math.PI*2);g.fill();g.restore()};
 const frame=now=>{const e=now-t0;g.clearRect(0,0,c.width,c.height);let x,y,ang,s,al=1;
  if(e<T0){const k=e/T0;x=ox;y=oy-10-k*40;ang=-Math.PI/2;s=4+14*ease(k);for(let i=0;i<3;i++)em.push({x:ox+(Math.random()-.5)*20,y:oy,vx:(Math.random()-.5)*1.5,vy:-1-Math.random()*2,life:1,r:2+Math.random()*3})}
  else{const k=Math.min(1,(e-T0)/T),q=ease(k),sx=ox,sy=oy-50,c1x=sx+(tx<sx?-120:120),c1y=sy-140,c2x=tx+(tx<sx?140:-140),c2y=ty-60,u=1-q;
   x=u*u*u*sx+3*u*u*q*c1x+3*u*q*q*c2x+q*q*q*tx;y=u*u*u*sy+3*u*u*q*c1y+3*u*q*q*c2y+q*q*q*ty;
   const dx=3*u*u*(c1x-sx)+6*u*q*(c2x-c1x)+3*q*q*(tx-c2x),dy=3*u*u*(c1y-sy)+6*u*q*(c2y-c1y)+3*q*q*(ty-c2y);ang=Math.atan2(dy,dx);s=18-6*k;
   for(let i=0;i<4;i++)em.push({x:x-Math.cos(ang)*s*1.5+(Math.random()-.5)*10,y:y-Math.sin(ang)*s*1.5+(Math.random()-.5)*10,vx:(Math.random()-.5)*1.2,vy:(Math.random()-.5)*1.2+.4,life:1,r:2+Math.random()*4});
   if(k>=1&&!arrived){arrived=true;for(let i=0;i<40;i++){const an=Math.random()*Math.PI*2,sp=1+Math.random()*4;em.push({x:tx,y:ty,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,life:1,r:2+Math.random()*4})}done()}}
  g.globalCompositeOperation='lighter';for(const p of em){p.x+=p.vx;p.y+=p.vy;p.vy-=.02;p.life-=.03;if(p.life>0){const gr=g.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*2);gr.addColorStop(0,`rgba(255,240,170,${p.life})`);gr.addColorStop(.4,`rgba(255,120,0,${p.life*.7})`);gr.addColorStop(1,'rgba(255,40,0,0)');g.fillStyle=gr;g.beginPath();g.arc(p.x,p.y,p.r*2,0,Math.PI*2);g.fill()}}
  g.globalCompositeOperation='source-over';
  if(!arrived)bird(x,y,ang,s,Math.sin(e/70),al);
  for(let i=em.length-1;i>=0;i--)if(em[i].life<=0)em.splice(i,1);
  if(e<T0+T+900)requestAnimationFrame(frame);else c.remove()};requestAnimationFrame(frame)}
function cometFx(a,b,done){const {c,g}=canvasLayer(),ox=a.left+a.width/2,oy=a.top+a.height/2,tx=b.left+b.width/2,ty=b.top+b.height/2,t0=performance.now(),T1=1000,T2=800,dust=[],trail=[];let arrived=false;
 const cols=['200,215,255','170,140,255','255,180,240','140,220,255','255,255,255'];
 for(let i=0;i<90;i++){const r=Math.random()*14;dust.push({a:Math.random()*Math.PI*2,r0:r,r:r,arm:i%2,c:cols[i%5],s:.6+Math.random()*1.6})}
 const frame=now=>{const e=now-t0;g.clearRect(0,0,c.width,c.height);g.globalCompositeOperation='lighter';
  if(e<T1){const k=e/T1,cx=ox,cy=oy-26*ease(Math.min(1,k*2));
   const core=g.createRadialGradient(cx,cy,0,cx,cy,40*k+6);core.addColorStop(0,`rgba(255,255,255,${.5*k})`);core.addColorStop(.3,`rgba(160,140,255,${.35*k})`);core.addColorStop(1,'rgba(40,20,120,0)');g.fillStyle=core;g.beginPath();g.arc(cx,cy,40*k+6,0,Math.PI*2);g.fill();
   for(const d of dust){d.r=d.r0+46*ease(Math.min(1,k*1.6))*(.4+d.r0/14);const an=d.a+k*5+d.r*.05+(d.arm?Math.PI:0)*0;const x=cx+Math.cos(an)*d.r,y=cy+Math.sin(an)*d.r*.45;g.fillStyle=`rgba(${d.c},${.85})`;g.beginPath();g.arc(x,y,d.s,0,Math.PI*2);g.fill()}}
  else{const k=Math.min(1,(e-T1)/T2),q=k*k,sx=ox,sy=oy-26,x=sx+(tx-sx)*q,y=sy+(ty-sy)*q-Math.sin(k*Math.PI)*60;
   trail.push({x,y,life:1});
   for(const d of dust){d.r*=.86}
   for(const p of trail){p.life-=.045;if(p.life>0){const gr=g.createRadialGradient(p.x,p.y,0,p.x,p.y,14*p.life);gr.addColorStop(0,`rgba(220,230,255,${p.life*.8})`);gr.addColorStop(1,'rgba(120,90,255,0)');g.fillStyle=gr;g.beginPath();g.arc(p.x,p.y,14*p.life,0,Math.PI*2);g.fill();if(Math.random()<.25){g.fillStyle=`rgba(255,255,255,${p.life})`;g.fillRect(p.x+(Math.random()-.5)*16,p.y+(Math.random()-.5)*16,1.5,1.5)}}}
   if(!arrived){const gr=g.createRadialGradient(x,y,0,x,y,16);gr.addColorStop(0,'#fff');gr.addColorStop(.35,'rgba(190,200,255,.9)');gr.addColorStop(1,'rgba(120,90,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,16,0,Math.PI*2);g.fill()}
   if(k>=1&&!arrived){arrived=true;for(let i=0;i<30;i++){const an=Math.random()*Math.PI*2,sp=1+Math.random()*3.5;trail.push({x:tx+Math.cos(an)*4,y:ty+Math.sin(an)*4,life:.9})}done()}}
  g.globalCompositeOperation='source-over';
  if(e<T1+T2+800)requestAnimationFrame(frame);else c.remove()};requestAnimationFrame(frame)}
function butterflyFx(a,b,done){const {c,g}=canvasLayer(),ox=a.left+a.width/2,oy=a.top+a.height/2,tx=b.left+b.width/2,ty=b.top+b.height/2,t0=performance.now(),T=1900,sp=[];let arrived=false;
 const wing=(s,flap,c1,c2)=>{for(const side of [-1,1]){g.save();g.scale(side*Math.max(.12,Math.abs(Math.cos(flap))),1);const gr=g.createRadialGradient(s*.3,-s*.2,0,s*.5,-s*.1,s*1.2);gr.addColorStop(0,'#ffffff');gr.addColorStop(.3,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(s*.4,-s*1.3,s*1.5,-s*1.1,s*1.1,-s*.1);g.bezierCurveTo(s*1.3,s*.6,s*.6,s*1.1,0,s*.2);g.fill();g.restore()}};
 const frame=now=>{const e=now-t0;g.clearRect(0,0,c.width,c.height);const k=Math.min(1,e/T),q=ease(k),wob=Math.sin(e/160)*28*(1-k),x=ox+(tx-ox)*q+wob,y=oy-40*Math.sin(Math.min(1,k*3)*Math.PI/2)+(ty-oy+40)*q*q+Math.cos(e/210)*14*(1-k),s=14*(k<.15?ease(k/.15):1-.3*k);
  if(Math.random()<.9)sp.push({x,y,vx:(Math.random()-.5)*1,vy:.4+Math.random(),life:1,h:Math.random()});
  g.globalCompositeOperation='lighter';for(const p of sp){p.x+=p.vx;p.y+=p.vy;p.life-=.02;if(p.life>0){g.fillStyle=`hsla(${280+p.h*120},100%,80%,${p.life})`;g.beginPath();g.arc(p.x,p.y,1.6*p.life+.4,0,Math.PI*2);g.fill()}}g.globalCompositeOperation='source-over';
  if(!arrived){g.save();g.translate(x,y);g.rotate(Math.sin(e/300)*.25);g.shadowColor='#d9a6ff';g.shadowBlur=16;wing(s,e/55,'#e7c6ff','#6a3fd0');g.shadowBlur=0;g.fillStyle='#2a1640';g.beginPath();g.ellipse(0,s*.1,s*.12,s*.55,0,0,Math.PI*2);g.fill();g.restore()}
  if(k>=1&&!arrived){arrived=true;for(let i=0;i<26;i++){const an=Math.random()*Math.PI*2,v=1+Math.random()*3;sp.push({x:tx,y:ty,vx:Math.cos(an)*v,vy:Math.sin(an)*v,life:1,h:Math.random()})}done()}
  if(e<T+900)requestAnimationFrame(frame);else c.remove()};requestAnimationFrame(frame)}
function runeCircleFx(a,b,done){const {c,g}=canvasLayer(),ox=a.left+a.width/2,oy=a.top+a.height/2,tx=b.left+b.width/2,ty=b.top+b.height/2,t0=performance.now(),T1=900,T2=380,glyphs='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ';let arrived=false;
 const frame=now=>{const e=now-t0;g.clearRect(0,0,c.width,c.height);const open=ease(Math.min(1,e/450)),fade=e>T1+T2?Math.max(0,1-(e-T1-T2)/500):1,R=46*open;
  g.save();g.translate(ox,oy);g.scale(1,.42);g.rotate(e/600);g.globalAlpha=fade;g.strokeStyle='#7ff0ff';g.shadowColor='#6fe6ff';g.shadowBlur=14;g.lineWidth=2.2;
  g.beginPath();g.arc(0,0,R,0,Math.PI*2);g.stroke();g.lineWidth=1.2;g.beginPath();g.arc(0,0,R*.72,0,Math.PI*2);g.stroke();
  g.beginPath();for(let i=0;i<6;i++){const an=i/6*Math.PI*2;g.lineTo(Math.cos(an)*R*.72,Math.sin(an)*R*.72)}g.closePath();g.stroke();
  g.fillStyle='#bff8ff';g.font=`${Math.max(1,R*.24)}px serif`;g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<12;i++){const an=i/12*Math.PI*2;g.save();g.translate(Math.cos(an)*R*.86,Math.sin(an)*R*.86);g.rotate(an+Math.PI/2);g.fillText(glyphs[i],0,0);g.restore()}g.restore();
  if(e>T1){const k=Math.min(1,(e-T1)/T2),hx=ox+(tx-ox)*ease(k),hy=oy+(ty-oy)*ease(k);g.save();g.globalAlpha=fade;g.globalCompositeOperation='lighter';
   for(const [w,a2] of [[10,.25],[4,.6],[1.6,1]]){g.strokeStyle=`rgba(127,240,255,${a2})`;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(ox,oy);g.lineTo(hx,hy);g.stroke()}g.restore();
   if(k>=1&&!arrived){arrived=true;done()}}
  if(e<T1+T2+600)requestAnimationFrame(frame);else c.remove()};requestAnimationFrame(frame)}
function pulse(target,c='#7fd3ff'){target?.animate?.([{boxShadow:`0 0 0 0 ${c}00`},{boxShadow:`0 0 18px 6px ${c}aa`},{boxShadow:`0 0 0 0 ${c}00`}],{duration:900})}
// Joue un effet entre deux rectangles (partie ou aperçu des Options).
function play(style,a,b,target){if(reduced()||style==='star'||!a||!b){return false}if(style==='drop'||style==='droppink'){DP=style==='droppink'?DROP_PAL.pink:DROP_PAL.blue;const pc=DP.pulse;dropFx(a,b,()=>pulse(target,pc));return true}if(style==='spark'){sparkFx(a,b,()=>pulse(target));return true}if(style==='leaf'){leafFx(a,b,()=>pulse(target));return true}if(style==='snow'){snowFx(a,b,()=>pulse(target,'#bfe9ff'));return true}if(style==='hearts'){heartsFx(a,b,()=>pulse(target,'#ff7fb0'));return true}if(style==='phoenix'){phoenixFx(a,b,()=>pulse(target,'#ff8a2a'));return true}if(style==='comet'){cometFx(a,b,()=>pulse(target,'#a99bff'));return true}if(style==='butterfly'){butterflyFx(a,b,()=>pulse(target,'#d9a6ff'));return true}if(style==='runecircle'){runeCircleFx(a,b,()=>pulse(target,'#7ff0ff'));return true}return false}

const A=window.HackeniaActions;let original=null;
if(A?.bonusEarned){original=A.bonusEarned;A.bonusEarned=(camp,origin)=>{const style=current();if(style==='star')return original(camp,origin);const target=document.getElementById('bonus-counter-'+camp),a=origin||A.captureRollOrigin?.(),b=target?.getBoundingClientRect();if(!play(style,a,b&&b.width?b:null,target))return original(camp,origin)}}
window.HackeniaBonusFx={styles:STYLES,current,play,preview(style,fromEl,toEl){const a=fromEl?.getBoundingClientRect(),b=toEl?.getBoundingClientRect();if(!a||!b)return;if(style==='star'){if(!original)return;const t=document.createElement('span');t.id='bonus-counter-preview';Object.assign(t.style,{position:'fixed',left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px',pointerEvents:'none'});document.body.append(t);original('preview',{left:a.left,top:a.top,width:a.width,height:a.height});setTimeout(()=>t.remove(),2400);return}play(style,a,b,toEl)}};
})();
