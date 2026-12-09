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
 {id:'runecircle',challenge:'fxrune',name:'Cercle runique',desc:'Un cercle de runes s’ouvre sous le dé, tourne, puis tire un rayon de lumière vers votre compteur.',hintText:'Défi « Le cercle des anciens » : gagnez quinze matchs dans la Grotte souterraine'},
 /* v499 — effets tirés de l’histoire */
 {id:'carrots',challenge:'fxcarrots',name:'Carotte de Jordan',desc:'Une carotte jaillit du dé et file au galop jusqu’à votre compteur, en trois bonds, comme Jordan dans les prés.',hintText:'Défi « Au galop ! » : gagnez quinze matchs dans le Bois tendre'},
 {id:'balaifx',challenge:'fxbalai',name:'Messire Balai',desc:'Messire Balai surgit du dé, rebondit sur place puis bondit jusqu’à votre compteur en semant ses brins dorés.',hintText:'Défi « Messire Balai rebondit » : battez trente monstres avec Messire Balai'},
 {id:'notes',challenge:'fxnotes',name:'Notes de la harpe',desc:'La harpe de Bulbalina joue : des notes dorées s’envolent du dé, ondulent, puis filent en mélodie vers votre compteur.',hintText:'Défi « La harpe enchantée » : gagnez quinze matchs dans les Vents de Hacko'},
 {id:'firemiss',challenge:'fxfiremiss',name:'Trait de feu raté',desc:'Un rayon de feu jaillit du dé… complètement à côté : il frappe le bord droit de l’écran, le brûle comme une feuille de papier, puis la brûlure s’éteint peu à peu.',hintText:'Défi « Eberien vise à côté » : vainquez vingt-cinq ennemis avec Eberien'},/* v522 */
 {id:'cheese',challenge:'fxcheese',name:'Comté de Bolduc',desc:'Une grosse meule de comté dévale jusqu’au dé, rebondit deux fois avec fracas, puis file vers votre compteur.',hintText:'Défi « Et de se restaurer ! » : gagnez quinze matchs à la taverne du Griffon Doré'}];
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
/* ===== v499 — Carotte de Jordan, Messire Balai, Notes de la harpe, Fromage de Bolduc ===== */
const IMG={};const img=src=>{if(!IMG[src]){const i=new Image();i.src=src;IMG[src]=i}return IMG[src]};img('assets/pouch/balai-head.webp');
function drawCarrot(g,x,y,s,ang,al=1){g.save();g.translate(x,y);g.rotate(ang);g.globalAlpha=al;
 g.strokeStyle='#2f9a2a';g.lineWidth=s*.16;g.lineCap='round';for(const d of [-.45,0,.45]){g.beginPath();g.moveTo(0,-s*.55);g.quadraticCurveTo(d*s*.6,-s*1.05,d*s*.9,-s*1.3);g.stroke()}
 const gr=g.createLinearGradient(-s*.4,0,s*.4,0);gr.addColorStop(0,'#ffb04a');gr.addColorStop(.5,'#ff8a1f');gr.addColorStop(1,'#c65a0c');g.fillStyle=gr;g.shadowColor='#ff9a3a';g.shadowBlur=s*.5;
 g.beginPath();g.moveTo(-s*.42,-s*.58);g.quadraticCurveTo(0,-s*.78,s*.42,-s*.58);g.quadraticCurveTo(s*.3,s*.4,0,s*1.25);g.quadraticCurveTo(-s*.3,s*.4,-s*.42,-s*.58);g.fill();g.shadowBlur=0;
 g.strokeStyle='#b44f0a';g.lineWidth=s*.07;for(const yy of [-.2,.2,.6]){g.beginPath();g.moveTo(-s*.22,s*yy);g.lineTo(s*.05,s*yy+s*.05);g.stroke()}g.restore()}
function carrotsFx(a,b,done){const {c,g}=canvasLayer(),ox=a.left+a.width/2,oy=a.top+a.height/2,tx=b.left+b.width/2,ty=b.top+b.height/2,t0=performance.now(),T0=520,T=1500,bits=[];let arrived=false,hop=-1;
 const leaf=(x,y,n,sp)=>{for(let i=0;i<n;i++){const an=-Math.PI*Math.random(),v=sp*(.5+Math.random());bits.push({x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,life:1,r:2+Math.random()*2.5,c:Math.random()<.6?'#5cbf4a':'#c9a06a',rot:Math.random()*6})}};
 const frame=now=>{const e=now-t0;g.clearRect(0,0,c.width,c.height);
  for(const p of bits){p.x+=p.vx;p.y+=p.vy;p.vy+=.12;p.rot+=.2;p.life-=.024;if(p.life>0){g.save();g.translate(p.x,p.y);g.rotate(p.rot);g.globalAlpha=p.life;g.fillStyle=p.c;g.beginPath();g.ellipse(0,0,p.r*1.4,p.r*.6,0,0,Math.PI*2);g.fill();g.restore()}}
  if(e<T0){const k=e/T0,s=4+12*ease(k);drawCarrot(g,ox,oy-36*ease(k),s,k*Math.PI*2,1);if(k<.1&&hop<0){hop=0;leaf(ox,oy,10,2.5)}}
  else if(!arrived){const k=Math.min(1,(e-T0)/T),sx=ox,sy=oy-36,n=3,seg=Math.min(n-1,Math.floor(k*n)),u=k*n-seg,f0=seg/n,f1=(seg+1)/n,x0=sx+(tx-sx)*f0,y0=sy+(ty-sy)*f0,x1=sx+(tx-sx)*f1,y1=sy+(ty-sy)*f1,h=70-seg*14;
   const x=x0+(x1-x0)*u,y=y0+(y1-y0)*u-Math.sin(u*Math.PI)*h,ang=Math.atan2((y1-y0)-Math.cos(u*Math.PI)*h*Math.PI,(x1-x0))*0.6+Math.PI/2-.4;
   if(seg!==hop){hop=seg;leaf(x0,y0,8,2.2)}
   if(Math.random()<.4)bits.push({x,y,vx:(Math.random()-.5),vy:.5,life:.7,r:1.6,c:'#ffb04a',rot:0});
   drawCarrot(g,x,y,22-5*k,ang,1);
   if(k>=1){arrived=true;leaf(tx,ty,24,3.6);done()}}
  if(e<T0+T+900)requestAnimationFrame(frame);else c.remove()};requestAnimationFrame(frame)}
function balaiFx(a,b,done){const {c,g}=canvasLayer(),ox=a.left+a.width/2,oy=a.top+a.height/2,tx=b.left+b.width/2,ty=b.top+b.height/2,t0=performance.now(),T0=900,T=1250,pet=[];let arrived=false;const head=img('assets/pouch/balai-head.webp');
 const draw=(x,y,s,sq,rot)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(1+sq*.25,1-sq*.25);if(head.complete&&head.naturalWidth){const w=s*2.3,h=w*head.naturalHeight/head.naturalWidth;g.shadowColor='#ffcf3a';g.shadowBlur=12;g.drawImage(head,-w/2,-h*.6,w,h)}else{g.fillStyle='#8ec63f';g.beginPath();g.arc(0,0,s,0,Math.PI*2);g.fill()}g.restore()};
 const petals=(x,y,n,v0)=>{for(let i=0;i<n;i++){const an=Math.random()*Math.PI*2,v=v0*(.4+Math.random());pet.push({x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v-1,life:1,r:2+Math.random()*2.5,rot:an})}};
 const frame=now=>{const e=now-t0;g.clearRect(0,0,c.width,c.height);
  for(const p of pet){p.x+=p.vx;p.y+=p.vy;p.vy+=.08;p.vx*=.98;p.rot+=.15;p.life-=.022;if(p.life>0){g.save();g.translate(p.x,p.y);g.rotate(p.rot);g.globalAlpha=p.life;g.fillStyle='#ffc21a';g.beginPath();g.ellipse(0,0,p.r*1.6,p.r*.45,0,0,Math.PI*2);g.fill();g.restore()}}
  if(e<T0){const k=e/T0,grow=ease(Math.min(1,k*3)),b2=Math.abs(Math.sin(k*Math.PI*2)),y=oy-14-b2*34*grow,sq=b2<.15?(.15-b2)*4:0;draw(ox,y,16*grow+2,sq,0);if(sq>.3&&Math.random()<.5)petals(ox,oy-8,3,2)}
  else if(!arrived){const k=Math.min(1,(e-T0)/T),n=2,seg=Math.min(n-1,Math.floor(k*n)),u=k*n-seg,sx=ox,sy=oy-14,x0=sx+(tx-sx)*seg/n,y0=sy+(ty-sy)*seg/n,x1=sx+(tx-sx)*(seg+1)/n,y1=sy+(ty-sy)*(seg+1)/n,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u-Math.sin(u*Math.PI)*(90-seg*30);
   if(Math.random()<.6)petals(x,y,1,1);draw(x,y,18-5*k,u<.08||u>.92?.4:0,Math.sin(e/120)*.18);
   if(k>=1){arrived=true;petals(tx,ty,30,4);done()}}
  if(e<T0+T+1000)requestAnimationFrame(frame);else c.remove()};requestAnimationFrame(frame)}
function notesFx(a,b,done){const {c,g}=canvasLayer(),ox=a.left+a.width/2,oy=a.top+a.height/2,tx=b.left+b.width/2,ty=b.top+b.height/2,t0=performance.now(),T1=1000,T2=1100,G='♪♫♩♬♪',sp=[];let arrived=false;
 const N=G.length,notes=[...G].map((ch,i)=>({ch,off:(i-(N-1)/2)*26,ph:i*1.3,delay:i*90}));
 const note=(ch,x,y,size,rot,al)=>{g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=al;g.font=`bold ${size}px serif`;g.textAlign='center';g.textBaseline='middle';const gr=g.createLinearGradient(0,-size/2,0,size/2);gr.addColorStop(0,'#fff6c8');gr.addColorStop(.5,'#ffd24a');gr.addColorStop(1,'#c88a10');g.fillStyle=gr;g.shadowColor='#ffcf5a';g.shadowBlur=10;g.fillText(ch,0,0);g.restore()};
 const frame=now=>{const e=now-t0;g.clearRect(0,0,c.width,c.height);
  g.globalCompositeOperation='lighter';for(const p of sp){p.x+=p.vx;p.y+=p.vy;p.life-=.025;if(p.life>0){g.fillStyle=`rgba(255,220,120,${p.life})`;g.beginPath();g.arc(p.x,p.y,1.6*p.life+.3,0,Math.PI*2);g.fill()}}g.globalCompositeOperation='source-over';
  let all=true;
  for(const n of notes){const le=e-n.delay;if(le<0){all=false;continue}
   let x,y,sz=28,rot=Math.sin(le/180+n.ph)*.3,al=1;
   if(le<T1){const k=le/T1;x=ox+n.off*ease(Math.min(1,k*1.5))+Math.sin(le/160+n.ph)*8;y=oy-10-70*ease(k)+Math.cos(le/200+n.ph)*6;sz=10+18*ease(Math.min(1,k*2));all=false}
   else{const k=Math.min(1,(le-T1)/T2),q=ease(k),sx=ox+n.off,sy=oy-80,x2=sx+(tx-sx)*q,y2=sy+(ty-sy)*q-Math.sin(q*Math.PI)*60;x=x2+Math.sin(q*Math.PI*4+n.ph)*16*(1-q);y=y2;sz=28-10*q;if(k<1)all=false;else{al=0;if(!n.done){n.done=1;for(let i=0;i<8;i++){const an=Math.random()*Math.PI*2;sp.push({x:tx,y:ty,vx:Math.cos(an)*2.5,vy:Math.sin(an)*2.5,life:1})}}}}
   if(al>0){note(n.ch,x,y,sz,rot,al);if(Math.random()<.35)sp.push({x,y,vx:(Math.random()-.5)*.6,vy:.4,life:.8})}}
  if(all&&!arrived){arrived=true;done()}
  if(e<T1+T2+N*90+900)requestAnimationFrame(frame);else c.remove()};requestAnimationFrame(frame)}
function cheeseFx(a,b,done){/* v505 — Le comté de Bolduc : une grosse meule dévale, rebondit deux fois avec fracas sur le dé, puis file vers le compteur. */
 const {c,g}=canvasLayer(),ox=a.left+a.width/2,oy=a.top+a.height/2,tx=b.left+b.width/2,ty=b.top+b.height/2,t0=performance.now(),R=Math.max(28,Math.min(42,a.width*.62)),fl=a.top+a.height*.2-R,
  TA=430,TB=380,TC=240,TD=520,END=TA+TB+TC+TD,dir=tx>=ox?1:-1,P=[],dust=[],rings=[];let arrived=false,hits=0,shakeT=-1e4,shakeA=0;
 const x0=ox-dir*170,y0=fl-170,x1=ox-dir*34,x2=ox+dir*26,x3=ox+dir*58;
 const grain=[...Array(46)].map((_,i)=>{const an=i*2.39996,d=.84*Math.sqrt((i+.5)/46);return[Math.cos(an)*d,Math.sin(an)*d,.025+(i%4)*.012,i%3===0]});
 const wheel=(x,y,r,rot,sq)=>{g.save();g.translate(x,y);g.scale(1+sq*.22,1-sq*.22);g.rotate(rot);
  /* talon : bord épais et sombre de la meule */
  g.shadowColor='#0008';g.shadowBlur=9;g.shadowOffsetY=3;g.fillStyle='#8a5a22';g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();g.shadowColor='transparent';
  /* face : croûte dorée, frottée et brossée */
  const rg=g.createRadialGradient(-r*.25,-r*.3,r*.05,0,0,r*.9);rg.addColorStop(0,'#f0cf84');rg.addColorStop(.65,'#d6a857');rg.addColorStop(1,'#b07a33');g.fillStyle=rg;g.beginPath();g.arc(0,0,r*.88,0,Math.PI*2);g.fill();
  for(const [sx,sy,sr,sl] of grain){g.fillStyle=sl?'#f6dc9c66':'#7a4e1c55';g.beginPath();g.arc(sx*r,sy*r,sr*r,0,Math.PI*2);g.fill()}
  g.strokeStyle='#f3d79a88';g.lineWidth=Math.max(1,r*.04);g.beginPath();g.arc(0,0,r*.92,Math.PI*1.05,Math.PI*1.6);g.stroke();
  /* plaque de caséine au centre */
  g.fillStyle='#4f7a3a';g.beginPath();g.ellipse(0,0,r*.2,r*.13,0,0,Math.PI*2);g.fill();g.strokeStyle='#e9e2c0';g.lineWidth=Math.max(.8,r*.03);g.stroke();
  /* entame : une part coupée laisse voir la pâte ivoire */
  g.fillStyle='#f8e3a0';g.beginPath();g.moveTo(r*.18,0);g.arc(r*.18,0,r*.72,-.5,.5);g.closePath();g.fill();
  g.fillStyle='#ecc96a';g.beginPath();g.moveTo(r*.18,0);g.lineTo(Math.cos(.5)*r*.72+r*.18,Math.sin(.5)*r*.72);g.arc(0,0,r,.4,.48);g.closePath();g.fill();
  g.fillStyle='#d9ad52';for(const [hx,hy,hr] of [[.55,-.12,.05],[.7,.1,.035]]){g.beginPath();g.arc(hx*r,hy*r,hr*r,0,Math.PI*2);g.fill()}
  g.restore()};
 const crash=(x,strength)=>{hits++;shakeT=performance.now();shakeA=strength;const y=fl+R;rings.push({x,y,life:1,s:strength});
  for(let i=0;i<10+strength*3;i++){const an=-Math.PI*(.08+.84*Math.random()),v=(1.6+Math.random()*2.6)*strength/5;P.push({x:x+(Math.random()-.5)*R,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,life:1,r:2+Math.random()*3,rot:Math.random()*6,vr:(Math.random()-.5)*.4,col:Math.random()<.5?'#f6c95a':'#b8621c'})}
  for(let i=0;i<8;i++){const s=i<4?-1:1;dust.push({x:x+s*R*.4,y:y-2,vx:s*(1+Math.random()*1.6),vy:-.3-Math.random()*.5,life:1,r:5+Math.random()*5})}};
 const frame=now=>{const e=now-t0,se=now-shakeT,sh=se<180?shakeA*(1-se/180):0;g.clearRect(0,0,c.width,c.height);g.save();if(sh)g.translate(Math.sin(se/11)*sh,Math.cos(se/17)*sh*.6);
  for(const d of dust){d.x+=d.vx;d.y+=d.vy;d.vx*=.94;d.r+=.35;d.life-=.03;if(d.life>0){g.fillStyle=`rgba(214,190,150,${d.life*.45})`;g.beginPath();g.arc(d.x,d.y,d.r,0,Math.PI*2);g.fill()}}
  for(const r of rings){r.life-=.06;if(r.life>0){g.strokeStyle=`rgba(255,226,150,${r.life*.9})`;g.lineWidth=2+r.s*.4*r.life;g.beginPath();g.ellipse(r.x,r.y,R*(1.6-r.life)*1.3,R*(1.6-r.life)*.35,0,0,Math.PI*2);g.stroke();
   if(r.life>.6){g.strokeStyle=`rgba(255,250,220,${(r.life-.6)*2.4})`;g.lineWidth=2;for(let i=0;i<6;i++){const an=-Math.PI*(.1+i*.16);g.beginPath();g.moveTo(r.x+Math.cos(an)*R*.8,r.y+Math.sin(an)*R*.5);g.lineTo(r.x+Math.cos(an)*R*1.5,r.y+Math.sin(an)*R*1.05);g.stroke()}}}}
  for(const p of P){p.x+=p.vx;p.y+=p.vy;p.vy+=.16;p.rot+=p.vr;p.life-=.02;if(p.life>0){g.save();g.translate(p.x,p.y);g.rotate(p.rot);g.globalAlpha=Math.min(1,p.life*1.5);g.fillStyle=p.col;g.beginPath();g.moveTo(-p.r,p.r*.6);g.lineTo(p.r,p.r*.6);g.lineTo(p.r*.4,-p.r*.7);g.closePath();g.fill();g.restore()}}
  let x,y,r=R,sq=0;
  if(e<TA){const k=e/TA;x=x0+(x1-x0)*k;y=y0+(fl-y0)*k*k}
  else if(e<TA+TB){if(hits<1)crash(x1,7);const u=(e-TA)/TB;x=x1+(x2-x1)*u;y=fl-64*Math.sin(u*Math.PI);sq=u<.12?(.12-u)*7:0}
  else if(e<TA+TB+TC){if(hits<2)crash(x2,5);const u=(e-TA-TB)/TC;x=x2+(x3-x2)*u;y=fl-24*Math.sin(u*Math.PI);sq=u<.14?(.14-u)*5:0}
  else{if(hits<3){hits=3;P.push(...[...Array(6)].map(()=>({x:x3,y:fl+R,vx:-dir*(1+Math.random()*2),vy:-1-Math.random()*2,life:.8,r:2+Math.random()*2,rot:0,vr:.2,col:'#f6c95a'})))}
   const k=Math.min(1,(e-TA-TB-TC)/TD),q=k*k*(1.6-.6*k),mx=(x3+tx)/2,my=Math.min(fl,ty)-50;x=(1-q)*(1-q)*x3+2*(1-q)*q*mx+q*q*tx;y=(1-q)*(1-q)*fl+2*(1-q)*q*my+q*q*ty;r=R*(1-.55*q);
   if(Math.random()<.5)P.push({x,y:y+r*.6,vx:(Math.random()-.5),vy:.4,life:.6,r:1.6,rot:0,vr:0,col:'#f6c95a'});
   if(k>=1&&!arrived){arrived=true;for(let i=0;i<22;i++){const an=Math.random()*Math.PI*2,v=1.5+Math.random()*3;P.push({x:tx,y:ty,vx:Math.cos(an)*v,vy:Math.sin(an)*v,life:1,r:2+Math.random()*2.5,rot:an,vr:.3,col:i%3?'#f6c95a':'#b8621c'})}done()}}
  if(!arrived)wheel(x,y,r,dir*(x-x0)/R,sq);
  g.restore();
  if(e<END+900)requestAnimationFrame(frame);else c.remove()};requestAnimationFrame(frame)}
/* v522 — « Trait de feu raté » : le trait part du dé, file à côté vers le bord droit, brûle l'écran (trou de charbon au bord
   incandescent, flammes, fumée, braises), puis la brûlure refroidit et s'efface peu à peu. Sprites pré-dessinés, pas de flou en direct. */
let FIRE_SPR=null;
function fireSprites(){if(FIRE_SPR)return FIRE_SPR;const mk=(n,stops)=>{const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),gr=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);for(const [o,col] of stops)gr.addColorStop(o,col);g.fillStyle=gr;g.fillRect(0,0,n,n);return c};
 FIRE_SPR={flame:mk(64,[[0,'rgba(255,250,220,1)'],[.25,'rgba(255,200,80,.95)'],[.55,'rgba(255,100,10,.55)'],[1,'rgba(200,30,0,0)']]),
  glow:mk(128,[[0,'rgba(255,170,60,.9)'],[.4,'rgba(255,90,0,.35)'],[1,'rgba(255,60,0,0)']]),
  smoke:mk(64,[[0,'rgba(70,64,76,.55)'],[.6,'rgba(60,55,70,.25)'],[1,'rgba(50,45,60,0)']]),
  smokeV:mk(64,[[0,'rgba(95,60,130,.45)'],[.6,'rgba(80,50,120,.2)'],[1,'rgba(70,40,110,0)']])};return FIRE_SPR}
function firemissFx(a,b,done){const {c,g}=canvasLayer(),S=fireSprites(),W=innerWidth,H=innerHeight,ox=a.left+a.width/2,oy=a.top+a.height/2,t0=performance.now();
 const iy=Math.max(H*.15,Math.min(H*.8,oy-H*.18-Math.random()*H*.08)),ix=W+4,R=Math.min(W,H)*.2+30;// point d'impact sur le bord droit
 const T_CH=240,T_FLY=150,T_BEAM=420,T_OFF=320,T_GROW=900,T_HOLD=1100,T_FADE=1700,T_END=T_CH+T_FLY+T_GROW+T_HOLD+T_FADE;
 const N=72,noise=Array.from({length:N},(_,i)=>.78+.22*Math.sin(i*1.7+Math.random()*6)*Math.random()+.12*Math.random()),P=[];let hit=false,paid=false,last=t0;
 const path=k=>{const q=1-Math.pow(1-k,2),cx1=ox+(ix-ox)*.45,cy1=Math.min(oy,iy)-70,u=1-q;return [u*u*ox+2*u*q*cx1+q*q*ix,u*u*oy+2*u*q*cy1+q*q*iy]};
 const blob=(r,now)=>{g.beginPath();for(let i=0;i<=N;i++){const k=i%N,an=Math.PI/2+k/N*Math.PI,w=noise[k]*(1+.03*Math.sin(now/180+k)),x=ix+Math.cos(an)*r*w,y=iy+Math.sin(an)*r*w*1.08;i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()};
 const spr=(im,x,y,s,al)=>{g.globalAlpha=al;g.drawImage(im,x-s/2,y-s/2,s,s)};
 const frame=now=>{const e=now-t0,dt=Math.min(50,now-last)/16.7;last=now;g.clearRect(0,0,W,H);g.globalCompositeOperation='source-over';
  if(e<T_CH){const k=e/T_CH;g.globalCompositeOperation='lighter';spr(S.glow,ox,oy,40+60*k,.9);spr(S.flame,ox,oy,14+20*k,1)}
  // v524 — rayon de feu : un faisceau droit jaillit du dé jusqu'au bord (cœur blanc, gaine orange), des flammes le lèchent sur toute sa longueur
  if(e>=T_CH&&e<T_CH+T_FLY+T_BEAM+T_OFF){const kh=Math.min(1,(e-T_CH)/T_FLY),off=Math.max(0,(e-T_CH-T_FLY-T_BEAM)/T_OFF),kt=off*off,M=48,L=Math.hypot(ix-ox,iy-oy),nx=-(iy-oy)/L,ny=(ix-ox)/L,thin=1-off*.6;
   const pts=[];for(let i=0;i<=M;i++){const k=kt+(kh-kt)*i/M,w=Math.sin(k*38-now/45)*1.6+Math.sin(k*91+now/31)*.9;pts.push([ox+(ix-ox)*k+nx*w,oy+(iy-oy)*k+ny*w,k])}
   g.globalCompositeOperation='lighter';g.lineCap='round';
   for(const [w,col,al] of [[34,'255,60,0',.18],[18,'255,110,10',.45],[9,'255,190,60',.85],[3.2,'255,252,235',1]]){for(let i=0;i<M;i++){const [x1,y1,k]=pts[i],[x2,y2]=pts[i+1],fl=.78+.22*Math.sin(k*60+now/22)+.12*Math.random();g.globalAlpha=al*(1-off*.5);g.strokeStyle='rgb('+col+')';g.lineWidth=w*fl*thin;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}}
   if(off<1){spr(S.glow,ox,oy,70*(1-off),.9);spr(S.flame,ox,oy,26*(1-off),1);const [hx,hy]=pts[M];spr(S.glow,hx,hy,60,.7*(1-off))}
   for(let i=0;i<5*dt*(1-off);i++){const k=kt+(kh-kt)*Math.random();P.push({k:'f',x:ox+(ix-ox)*k+(Math.random()-.5)*6,y:oy+(iy-oy)*k+(Math.random()-.5)*6,vx:(Math.random()-.5)*.5,vy:-.7-Math.random()*1.1,l:.9,d:.045+Math.random()*.03,s:8+Math.random()*12})}
   if(Math.random()<.5*dt*(1-off)){const k=kt+(kh-kt)*Math.random(),an=Math.random()*Math.PI*2,v=1+Math.random()*2.5;P.push({k:'e',x:ox+(ix-ox)*k,y:oy+(iy-oy)*k,vx:Math.cos(an)*v,vy:Math.sin(an)*v-1,l:1,d:.03,s:1.4+Math.random()*1.6})}}
  if(e>=T_CH+T_FLY){if(!hit){hit=true;for(let i=0;i<46;i++){const an=Math.PI/2+Math.random()*Math.PI,v=2+Math.random()*6;P.push({k:'e',x:ix,y:iy,vx:Math.cos(an)*v,vy:Math.sin(an)*v-1,l:1,d:.018+Math.random()*.02,s:2+Math.random()*2.5})}}
   const eb=e-T_CH-T_FLY,grow=Math.min(1,eb/T_GROW),r=R*(1-Math.pow(1-grow,3)),fade=Math.max(0,Math.min(1,(eb-T_GROW-T_HOLD)/T_FADE)),live=1-fade,cool=Math.min(1,fade*1.4);
   if(!paid&&eb>T_GROW*.6){paid=true;done()}
   // roussi autour, trou de charbon, bord incandescent
   g.globalAlpha=.55*live;blob(r*1.22,now);g.fillStyle='rgba(70,30,8,.55)';g.fill();
   g.globalAlpha=live;blob(r,now);const gr=g.createRadialGradient(ix,iy,0,ix,iy,r);gr.addColorStop(0,'#050201');gr.addColorStop(.75,'#140703');gr.addColorStop(1,'#2a0f04');g.fillStyle=gr;g.fill();
   g.globalCompositeOperation='lighter';g.lineJoin='round';blob(r,now);
   g.globalAlpha=live*(1-cool*.6);g.strokeStyle=`rgb(255,${Math.round(110-60*cool)},${Math.round(20-15*cool)})`;g.lineWidth=7;g.stroke();g.globalAlpha=live*(1-cool);g.strokeStyle='#ffe39a';g.lineWidth=2.4;g.stroke();
   // flammes sur le bord (moitié visible), fumée et braises
   const rate=(1-fade)*(grow<1?5:3);for(let i=0;i<rate*dt;i++){const an=Math.PI/2+Math.random()*Math.PI,w=noise[Math.floor((an-Math.PI/2)/Math.PI*N)%N]*r;P.push({k:'f',x:ix+Math.cos(an)*w,y:iy+Math.sin(an)*w*1.08,vx:(Math.random()-.5)*.6,vy:-.8-Math.random()*1.4,l:1,d:.03+Math.random()*.03,s:12+Math.random()*16})}
   if(e<T_END&&Math.random()<(1-fade*.6)*.5*dt)P.push({k:'s',x:ix-Math.random()*r*.9,y:iy-r*.4+Math.random()*r*.8,vx:-.2-Math.random()*.4,vy:-.6-Math.random()*.6,l:1,d:.007+Math.random()*.005,s:24+Math.random()*20,v:Math.random()<.35});
   if(Math.random()<.35*live*dt)P.push({k:'e',x:ix-Math.random()*r,y:iy+(Math.random()-.5)*r*1.6,vx:-.4-Math.random(),vy:-1-Math.random()*1.5,l:1,d:.012,s:1.5+Math.random()*2})}
  // particules
  if(P.length>260)P.splice(0,P.length-260);
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=p.d*dt;if(p.l<=0){P.splice(i,1);continue}
   if(p.k==='s'){g.globalCompositeOperation='source-over';p.s+=.35*dt;spr(p.v?S.smokeV:S.smoke,p.x,p.y,p.s,p.l*.9)}
   else if(p.k==='f'){g.globalCompositeOperation='lighter';p.vx+=(Math.random()-.5)*.15;spr(S.flame,p.x,p.y,p.s*(.4+.6*p.l),p.l)}
   else{g.globalCompositeOperation='lighter';p.vy+=.04*dt;spr(S.flame,p.x,p.y,p.s*2,p.l)}}
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
  /* v525 — fin garantie : plus rien ne naît après T_END, et le calque est retiré au plus tard 3 s après */if((e<T_END||P.length)&&e<T_END+3000)requestAnimationFrame(frame);else{c.remove();if(!paid)done()}};requestAnimationFrame(frame)}
function pulse(target,c='#7fd3ff'){target?.animate?.([{boxShadow:`0 0 0 0 ${c}00`},{boxShadow:`0 0 18px 6px ${c}aa`},{boxShadow:`0 0 0 0 ${c}00`}],{duration:900})}
// Joue un effet entre deux rectangles (partie ou aperçu des Options).
function play(style,a,b,target){if(reduced()||style==='star'||!a||!b){return false}if(style==='drop'||style==='droppink'){DP=style==='droppink'?DROP_PAL.pink:DROP_PAL.blue;const pc=DP.pulse;dropFx(a,b,()=>pulse(target,pc));return true}if(style==='spark'){sparkFx(a,b,()=>pulse(target));return true}if(style==='leaf'){leafFx(a,b,()=>pulse(target));return true}if(style==='snow'){snowFx(a,b,()=>pulse(target,'#bfe9ff'));return true}if(style==='hearts'){heartsFx(a,b,()=>pulse(target,'#ff7fb0'));return true}if(style==='phoenix'){phoenixFx(a,b,()=>pulse(target,'#ff8a2a'));return true}if(style==='comet'){cometFx(a,b,()=>pulse(target,'#a99bff'));return true}if(style==='butterfly'){butterflyFx(a,b,()=>pulse(target,'#d9a6ff'));return true}if(style==='runecircle'){runeCircleFx(a,b,()=>pulse(target,'#7ff0ff'));return true}if(style==='carrots'){carrotsFx(a,b,()=>pulse(target,'#ff9a3a'));return true}if(style==='balaifx'){balaiFx(a,b,()=>pulse(target,'#ffcf3a'));return true}if(style==='notes'){notesFx(a,b,()=>pulse(target,'#ffd24a'));return true}if(style==='cheese'){cheeseFx(a,b,()=>pulse(target,'#f3c240'));return true}if(style==='firemiss'){firemissFx(a,b,()=>pulse(target,'#ff7a1a'));return true}return false}

const A=window.HackeniaActions;let original=null;
if(A?.bonusEarned){original=A.bonusEarned;A.bonusEarned=(camp,origin)=>{const style=current();if(style==='star')return original(camp,origin);const target=document.getElementById('bonus-counter-'+camp),a=origin||A.captureRollOrigin?.(),b=target?.getBoundingClientRect();if(!play(style,a,b&&b.width?b:null,target))return original(camp,origin)}}
window.HackeniaBonusFx={styles:STYLES,current,play,preview(style,fromEl,toEl){const a=fromEl?.getBoundingClientRect(),b=toEl?.getBoundingClientRect();if(!a||!b)return;if(style==='star'){if(!original)return;const t=document.createElement('span');t.id='bonus-counter-preview';Object.assign(t.style,{position:'fixed',left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px',pointerEvents:'none'});document.body.append(t);original('preview',{left:a.left,top:a.top,width:a.width,height:a.height});setTimeout(()=>t.remove(),2400);return}play(style,a,b,toEl)}};
})();
