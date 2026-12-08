/* v508 — Hiver et Noël : le fond des menus passe en nuit d'hiver (ciel glacé, aurore discrète, collines enneigées)
   et des flocons tombent en virevoltant. Actif du 1er décembre à fin février.
   Léger : un seul canvas, flocons pré-dessinés (drawImage), 30 images/s max, nombre de flocons adapté à l'écran,
   pause automatique hors des menus, onglet caché ou animations désactivées (flocons alors immobiles) ; deux fois moins de flocons en mode fluide. */
(()=>{'use strict';
const now=new Date(),m=now.getMonth();
let force=null;try{force=localStorage.getItem('hackenia-winter')}catch{}
if(force==='0'||(force!=='1'&&!(m===11||m===0||m===1)))return;
const root=document.documentElement;root.classList.add('hk-winter');
const box=document.createElement('div');box.id='winter-scene';box.setAttribute('aria-hidden','true');
box.innerHTML='<div class="winter-aurora"></div><div class="winter-ground"><i class="hill far"></i><i class="hill mid"></i><i class="hill near"></i></div><canvas></canvas>';
const sky=document.getElementById('night-sky');if(sky)sky.after(box);else document.body.prepend(box);
const cv=box.querySelector('canvas'),ctx=cv.getContext('2d');
const rnd=(a,b)=>a+Math.random()*(b-a);
/* flocons pré-dessinés : 3 cristaux à six branches + 2 flocons doux */
function crystal(sz,kind){const c=document.createElement('canvas'),r=sz/2;c.width=c.height=sz;const g=c.getContext('2d');g.translate(r,r);g.strokeStyle='#fff';g.lineCap='round';g.shadowColor='#cfe6ff';g.shadowBlur=sz*.08;g.lineWidth=Math.max(1,sz*.06);
 for(let i=0;i<6;i++){g.save();g.rotate(i*Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-r*.86);
  const b=kind===0?[[.38,.24],[.62,.18]]:kind===1?[[.5,.3]]:[[.3,.16],[.52,.24],[.72,.14]];
  for(const[p,l]of b){g.moveTo(0,-r*.86*p);g.lineTo(-r*l,-r*.86*p-r*l*.8);g.moveTo(0,-r*.86*p);g.lineTo(r*l,-r*.86*p-r*l*.8)}
  g.stroke();g.restore()}
 g.fillStyle='#fff';g.beginPath();g.arc(0,0,sz*.07,0,7);g.fill();return c}
function soft(sz){const c=document.createElement('canvas');c.width=c.height=sz;const g=c.getContext('2d'),gr=g.createRadialGradient(sz/2,sz/2,0,sz/2,sz/2,sz/2);gr.addColorStop(0,'#ffffffff');gr.addColorStop(.45,'#f2f8ffcc');gr.addColorStop(1,'#e6f2ff00');g.fillStyle=gr;g.fillRect(0,0,sz,sz);return c}
const SPR=[crystal(48,0),crystal(48,1),crystal(48,2),soft(24),soft(24)];
let W=0,H=0,dpr=1,flakes=[],run=false,last=0,raf=0,wind=0,windT=0;
function make(y){const depth=Math.random(),cr=Math.random()<.45;return{x:rnd(0,W),y:y??rnd(-H,H),d:depth,
 s:cr?6+depth*13:3+depth*6,spr:cr?SPR[Math.floor(Math.random()*3)]:SPR[3],
 vy:14+depth*38,amp:8+depth*26,ph:rnd(0,6.3),fr:rnd(.5,1.4),rot:rnd(0,6.3),vr:rnd(-1.2,1.2)*(cr?1:0),a:.35+depth*.6}}
function resize(){dpr=Math.min(1.5,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
 const n=Math.round(Math.min(110,Math.max(38,W*H/9500))*(root.classList.contains('hk-fluid')?.5:1));while(flakes.length<n)flakes.push(make());flakes.length=n;draw(0)}
function draw(dt){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 if(dt){windT+=dt;wind=Math.sin(windT*.13)*14+Math.sin(windT*.041)*10}
 for(const f of flakes){if(dt){f.ph+=f.fr*dt;f.y+=f.vy*dt;f.x+=(wind*(.4+f.d)+Math.cos(f.ph)*f.amp*.9)*dt;f.rot+=f.vr*dt;
   if(f.y>H+20){Object.assign(f,make(-20))}if(f.x<-30)f.x+=W+60;else if(f.x>W+30)f.x-=W+60}
  const sx=f.x+Math.sin(f.ph)*f.amp*.35,s=f.s;ctx.globalAlpha=f.a;
  if(f.vr){ctx.save();ctx.translate(sx,f.y);ctx.rotate(f.rot);ctx.scale(1,.75+.25*Math.cos(f.ph*1.3));ctx.drawImage(f.spr,-s/2,-s/2,s,s);ctx.restore()}
  else ctx.drawImage(f.spr,sx-s/2,f.y-s/2,s,s)}
 ctx.globalAlpha=1}
const calm=()=>root.classList.contains('no-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const shown=()=>(document.body.classList.contains('portal-open')||document.body.classList.contains('start-menu-open'))&&!document.hidden;
function tick(t){raf=0;if(!run)return;const dt=Math.min(.1,(t-last)/1000);if(dt>=.032){last=t;draw(dt)}raf=requestAnimationFrame(tick)}
function sync(){const on=shown();box.classList.toggle('on',on);const go=on&&!calm();
 if(go&&!run){run=true;last=performance.now();raf=requestAnimationFrame(tick)}
 else if(!go&&run){run=false;if(raf)cancelAnimationFrame(raf);raf=0;if(on)draw(0)}}
addEventListener('resize',()=>{clearTimeout(resize.t);resize.t=setTimeout(resize,150)});
document.addEventListener('visibilitychange',sync);
new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
let fl=root.classList.contains('hk-fluid');new MutationObserver(()=>{const f=root.classList.contains('hk-fluid');if(f!==fl){fl=f;resize()}sync()}).observe(root,{attributes:true,attributeFilter:['class']});
resize();sync();
})();
