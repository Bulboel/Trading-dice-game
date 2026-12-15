/* v314 — Cérémonie divine : séquence plein écran (~4 s) jouée à l'ouverture d'une boubourse contenant un dé Divin ou Crépitant.
   Pilier de lumière, double halo runique, rayons arc-en-ciel, ondes de choc, plumes de lumière, éclair blanc puis titre doré.
   Un toucher passe la séquence. Mouvement réduit : simple fondu lumineux avec le titre. */
(()=>{'use strict';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function markup(o){
 const runes=Array.from({length:16},(_,i)=>`<text x="0" y="-${i%2?232:245}" transform="rotate(${i*22.5})" text-anchor="middle">${'✦✧☼✶'[i%4]}</text>`).join('');
 const feathers=Array.from({length:24},(_,i)=>{const x=(i*41+7)%100,d=2.4+(i%7)*.45,dl=1.1+(i%11)*.16,sz=10+(i%5)*5;return `<i style="--x:${x}%;--d:${d}s;--dl:${dl}s;--s:${sz}px;--sw:${(i%2?1:-1)*(14+i%6*6)}px">${'✦✧✹'[i%3]}</i>`}).join('');
 const stars=Array.from({length:36},(_,i)=>`<i style="left:${(i*37)%100}%;top:${(i*61)%100}%;--t:${1.4+(i%5)*.5}s;--o:${(i%9)*.12}s"></i>`).join('');
 const letters=[...o.title].map((c,i)=>`<span style="--i:${i}">${esc(c)}</span>`).join('');
 return `<div class="dv-bg"></div><div class="dv-stars">${stars}</div><canvas class="dv-rays" width="512" height="512"></canvas><div class="dv-beam"></div><div class="dv-glow"></div>
 <svg class="dv-halo" viewBox="-300 -300 600 600" aria-hidden="true"><defs><linearGradient id="dvg" x1="0" y1="0" x2="1" y2="1">${o.theme==='legend'?'<stop offset="0" stop-color="#fff3c0"/><stop offset=".5" stop-color="#ffb12e"/><stop offset="1" stop-color="#e2541c"/>':'<stop offset="0" stop-color="#fff6c4"/><stop offset=".5" stop-color="#ffc94d"/><stop offset="1" stop-color="#ff9ad8"/>'}</linearGradient></defs>
 <g class="dv-ring r1"><circle r="258" fill="none" stroke="url(#dvg)" stroke-width="2.2"/><circle r="266" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".8" stroke-dasharray="3 9"/><g fill="url(#dvg)" font-size="22">${runes}</g></g>
 <g class="dv-ring r2"><circle r="196" fill="none" stroke="#9fe8ff" stroke-width="2"/><path d="M0-196 170 98H-170Z M0 196-170-98H170Z" fill="none" stroke="#ffe9a0" stroke-width="1.6"/><circle r="120" fill="none" stroke="url(#dvg)" stroke-width="1.6" stroke-dasharray="14 8"/></g></svg>
 <canvas class="dv-waves"></canvas><div class="dv-feathers">${feathers}</div><div class="dv-flash"></div>
 ${o.portrait?`<div class="dv-hero"><i class="dv-hero-glow"></i><img src="${esc(o.portrait)}" alt="" decoding="async"></div>`:''}<div class="dv-title" style="--accent:${o.accent}"><small>${esc(o.kicker)}</small><h2 aria-label="${esc(o.title)}">${letters}</h2><p>${esc(o.name)}</p></div><button class="dv-skip" type="button" aria-label="Passer la cérémonie">Passer ›</button>`}
/* v539 — Rayons et ondes de choc dessinés dans des canvas. Avant : un calque de rayons de 150 % de l'écran et trois anneaux
   grossis 9 fois, que les téléphones à très haute densité (Galaxy S2x…) découpaient en tuiles (bandes rectangulaires, bouton masqué). */
const RAYS={divine:[['#ff6b8b','#ffd36b','#7af0b5','#6fc8ff','#c89cff'],7.2,1.3,.87],crep:[['#000000','#a54dff','#ff7ac8','#ffffff'],7.5,1.4,.87],emerald:[['#000000','#22e07a','#ffe03a','#ffffff'],7.5,1.4,.87],legend:[['#ffb12e','#ff7a2a'],7.5,1.4,.85]};
function paintRays(cv,kind){const x=cv.getContext('2d');if(!x)return;const S=cv.width,c=S/2,[cols,step,w,a]=RAYS[kind]||RAYS.divine,rad=d=>d*Math.PI/180;x.clearRect(0,0,S,S);x.globalAlpha=a;
 for(let k=0,deg=0;deg<360;k++,deg+=step){x.fillStyle=cols[k%cols.length];x.beginPath();x.moveTo(c,c);x.arc(c,c,c*1.02,rad(deg-90),rad(deg+w-90));x.closePath();x.fill()}
 x.globalAlpha=1;x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(c,c,0,c,c,c);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,S,S);x.globalCompositeOperation='source-over'}
function playWaves(cv,legend){const dpr=Math.min(1.5,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);const x=cv.getContext('2d');if(!x)return;x.scale(dpr,dpr);
 const cy=parseFloat(getComputedStyle(cv).getPropertyValue('--wy'))||.56,vmin=Math.min(W,H),cols=legend?['#ffe3a0','#ffb12e','#ff7a2a']:['#ffffff','#ffe98a','#a9f0ff'],glow=legend?'#ff8a3a':'#9fe8ff',t0=performance.now();
 const frame=now=>{if(!cv.isConnected)return;x.clearRect(0,0,W,H);let alive=false;
  cols.forEach((col,i)=>{const t=(now-t0-i*250)/1500;if(t<0){alive=true;return}if(t>1)return;alive=true;const e=1-Math.pow(1-t,3),r=vmin*.1*(.3+e*8.7);
   x.globalAlpha=.95*(1-t);x.strokeStyle=col;x.shadowColor=glow;x.shadowBlur=18;x.lineWidth=4+6*(1-t);x.beginPath();x.arc(W/2,H*cy,r,0,Math.PI*2);x.stroke()});
  if(alive)requestAnimationFrame(frame);else x.clearRect(0,0,W,H)};requestAnimationFrame(frame)}
function play(o){const T=window.HackeniaI18n?.t||(x=>x);o={...o};for(const k of['title','kicker'])if(o[k])o[k]=T(o[k]);return new Promise(resolve=>{const set=window.HackeniaSettings,reduced=!set?.get?.().motion||matchMedia('(prefers-reduced-motion:reduce)').matches;
 const dlg=document.createElement('dialog');dlg.className='dv-dialog'+(o.theme==='legend'?' dv-legend':'')+(o.variant?' dv-'+o.variant:'')+(o.portrait?' dv-has-hero':'')+(reduced?' dv-reduced':'');dlg.setAttribute('aria-label',o.title);
 dlg.innerHTML=markup({title:'DIVIN',kicker:'Une présence supérieure s’éveille…',accent:'#ffd36b',name:'',...o});document.body.append(dlg);
 let over=false;const timers=[],finish=()=>{if(over)return;over=true;timers.forEach(clearTimeout);dlg.classList.add('dv-out');setTimeout(()=>{try{dlg.close()}catch{}dlg.remove();resolve()},reduced?120:520)};
 dlg.addEventListener('cancel',e=>{e.preventDefault();finish()});dlg.addEventListener('click',finish);
 try{dlg.showModal()}catch{dlg.setAttribute('open','')}
 // v346 — le modèle 3D du dé apparaît juste devant sa vignette (même texture galaxie pour les Crépitants)
 if(o.id!=null&&o.portrait)addModel(dlg,o.id,reduced);
 const at=(ms,fn)=>timers.push(setTimeout(fn,ms));
 try{set?.play?.('Invocation')}catch{}
 if(reduced){dlg.classList.add('dv-go');at(900,()=>set?.play?.('Divin'));at(o.portrait?(o.id!=null?4200:3200):2100,finish);return}
 dlg.classList.add('dv-go');{const rc=dlg.querySelector('canvas.dv-rays');if(rc)paintRays(rc,o.theme==='legend'?'legend':o.variant||'divine')}at(2100,()=>{const wc=dlg.querySelector('canvas.dv-waves');if(wc)playWaves(wc,o.theme==='legend')});at(2350,()=>{try{set?.play?.('Divin')}catch{}dlg.classList.add('dv-shake')});at(o.portrait?(o.id!=null?6400:5600):4300,finish)})}
/* v485 — les figurines en papier (élémentaires majeurs…) et les duos / trios de bébémentaires apparaissent aussi pendant la cérémonie */
async function addModel(dlg,id,reduced){const game=window.hackeniaGame;try{const info=await game?.modelInfo?.(id);if(!info||!dlg.isConnected)return;const hero=dlg.querySelector('.dv-hero');if(!hero)return;
 if(!info.glb&&info.sprite?.idle){const im=new Image();im.className='dv-paper';im.alt='';im.decoding='async';im.onload=()=>im.classList.add('ready');im.src='assets/'+info.sprite.idle;hero.append(im);return}
 if(!info.glb)return;
 if(info.parts?.length>1){const parts=(await Promise.all(info.parts.map(k=>game.partInfo?.(k)))).filter(q=>q?.glb);if(!dlg.isConnected)return;if(parts.length===info.parts.length){hero.classList.add('dv-group','dv-n'+parts.length);parts.forEach((q,k)=>{const mv=oneModel(game,id,q,reduced);mv.classList.add('dv-part','dv-p'+k);hero.append(mv)});return}
  return}
 hero.append(oneModel(game,id,info,reduced))}catch(e){console.warn('dv-model',e)}}
function oneModel(game,id,info,reduced){
 game.loadModelViewer?.();const d=game.monsters?.[id]||{},mv=document.createElement('model-viewer');mv.className='dv-model';mv.setAttribute('src','assets/'+info.glb);mv.setAttribute('camera-orbit','0deg 80deg 105%');mv.setAttribute('interaction-prompt','none');mv.setAttribute('disable-zoom','');mv.setAttribute('bounds','tight');mv.setAttribute('shadow-intensity','0.6');mv.setAttribute('exposure','1.1');mv.setAttribute('alt','');
 if(!reduced){mv.setAttribute('autoplay','');/* v347 — toujours de face : plus de rotation complète, seulement un léger balancement de caméra (±14°) *//* v436 — balancement confié à model-viewer (interpolation interne) : deux positions de caméra alternées toutes les 2,8 s au lieu de 60 changements par seconde */let side=1;const sway=()=>{if(!mv.isConnected)return;mv.setAttribute('camera-orbit',(side*12)+'deg 80deg 105%');side=-side;setTimeout(sway,2800)};mv.setAttribute('interpolation-decay','900');sway()}if(info.gesture)mv.classList.add('gesture-'+info.gesture);if(d.variant)window.HackeniaVariantMV?.apply(mv,d.variant);
 mv.addEventListener('load',()=>mv.classList.add('ready'));return mv}
window.HackeniaDivine={play};
})();
