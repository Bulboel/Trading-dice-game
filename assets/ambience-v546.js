/* v546 — Ambiance sonore des terrains, jouée pendant les duels.
   Tout est synthétisé par Web Audio (aucun fichier à télécharger) : des « fonds » de bruit filtré qui respirent lentement
   (vent, rivière, rumeur de foule, grondement de lave…) et de petits événements semés au hasard (oiseaux, gouttes,
   crépitements, tonnerre lointain, grenouilles, chopes…). Si assets/sfx/ambiance/<terrain>.mp3 existe, il remplace la version
   synthétisée (boucle). Réglages : Options › Son › Ambiance des terrains (case et volume) ; coupée avec les effets sonores. */
(()=>{'use strict';
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];

/* ---------- Matières premières : bruits blanc, rose et brun (3 s en boucle), mis en cache par contexte ---------- */
const noiseCache=new WeakMap();
function noiseBuf(ctx,kind){let c=noiseCache.get(ctx);if(!c){c={};noiseCache.set(ctx,c)}if(c[kind])return c[kind];
 const n=Math.floor(ctx.sampleRate*3),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,br=0;
 for(let i=0;i<n;i++){const w=Math.random()*2-1;
  if(kind==='white')d[i]=w*.5;
  else if(kind==='pink'){b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+w*.5362)*.11}
  else{br=(br+.02*w)/1.02;d[i]=br*3.2}}
 // raccord de boucle sans clic : fondu croisé sur 50 ms
 const f=Math.floor(ctx.sampleRate*.05);for(let i=0;i<f;i++){const k=i/f;d[n-f+i]=d[n-f+i]*(1-k)+d[i]*k}
 return c[kind]=b}
function panner(ctx,out,p){if(!p||!ctx.createStereoPanner)return out;const s=ctx.createStereoPanner();s.pan.value=p;s.connect(out);return s}
function env(ctx,g,t,peak,att,dec){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),t+att);g.gain.exponentialRampToValueAtTime(.0001,t+att+dec)}

/* ---------- Fond continu : bruit → filtre → gain, avec deux souffles lents (amplitude) et un balayage du filtre ---------- */
function bed(ctx,out,o){const s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain(),stop=[s];
 s.buffer=noiseBuf(ctx,o.noise||'pink');s.loop=true;fl.type=o.type||'bandpass';fl.frequency.value=o.f||800;fl.Q.value=o.q??.7;g.gain.value=o.g;
 s.connect(fl);fl.connect(g);g.connect(panner(ctx,out,o.pan||0));
 const lfo=(rate,depth,param)=>{if(!rate||!depth)return;const l=ctx.createOscillator(),d=ctx.createGain();l.frequency.value=rate*rnd(.85,1.15);d.gain.value=depth;l.connect(d);d.connect(param);l.start(ctx.currentTime+rnd(0,1));stop.push(l)};
 lfo(o.breath,o.g*(o.depth??.45),g.gain);lfo((o.breath||.1)*2.73,o.g*(o.depth??.45)*.45,g.gain);lfo(o.sweep,o.sweepDepth,fl.frequency);
 s.start(ctx.currentTime,rnd(0,2.5));return stop}
/* Nappe tenue (brumes, grotte) : quelques sinus désaccordés, filtrés et très lents */
function pad(ctx,out,{notes,g,breath=.06}){const stop=[],sum=ctx.createGain(),fl=ctx.createBiquadFilter();fl.type='lowpass';fl.frequency.value=900;sum.gain.value=g;sum.connect(fl);fl.connect(out);
 for(const f of notes)for(const det of[-.35,.35]){const o=ctx.createOscillator();o.type='sine';o.frequency.value=f+det;o.connect(sum);o.start();stop.push(o)}
 const l=ctx.createOscillator(),d=ctx.createGain();l.frequency.value=breath;d.gain.value=g*.5;l.connect(d);d.connect(sum.gain);l.start();stop.push(l);return stop}

/* ---------- Événements ponctuels ---------- */
function tone(ctx,out,t,{f,f2,type='sine',peak,att=.005,dec=.2,pan=0}){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+att+dec);env(ctx,g,t,peak,att,dec);o.connect(g);g.connect(panner(ctx,out,pan));o.start(t);o.stop(t+att+dec+.05)}
function burst(ctx,out,t,{noise='white',type='bandpass',f,q=1,peak,att=.002,dec=.03,pan=0,f2}){const s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf(ctx,noise);fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+att+dec);fl.Q.value=q;env(ctx,g,t,peak,att,dec);s.connect(fl);fl.connect(g);g.connect(panner(ctx,out,pan));s.start(t,rnd(0,2.5));s.stop(t+att+dec+.05)}
const EV={
 // petit oiseau : deux à cinq glissandos aigus
 bird(ctx,out,t){const p=rnd(-.8,.8),base=rnd(2600,3800),n=2+Math.floor(Math.random()*4);for(let i=0;i<n;i++){const at=t+i*rnd(.07,.13);tone(ctx,out,at,{f:base*rnd(.9,1.1),f2:base*rnd(1.2,1.5),peak:.05,att:.01,dec:rnd(.05,.09),pan:p})}},
 // tourterelle / coucou lointain : deux notes graves et douces
 dove(ctx,out,t){const p=rnd(-.9,.9),f=rnd(480,560);tone(ctx,out,t,{f,f2:f*.92,peak:.035,att:.06,dec:.28,pan:p});tone(ctx,out,t+.42,{f:f*.84,f2:f*.78,peak:.03,att:.06,dec:.38,pan:p})},
 // goutte d'eau : « plip » descendant ; echo:true pour la grotte
 drop(ctx,out,t,echo){const p=rnd(-.7,.7),f=rnd(900,1500);for(let k=0;k<(echo?3:1);k++)tone(ctx,out,t+k*.23,{f:f,f2:f*.45,peak:.06*Math.pow(.42,k),att:.002,dec:.07,pan:p})},
 dripEcho(ctx,out,t){EV.drop(ctx,out,t,true)},
 // crépitement de feu : salve de clics secs
 crackle(ctx,out,t){const p=rnd(-.5,.5),n=2+Math.floor(Math.random()*6);for(let i=0;i<n;i++)burst(ctx,out,t+rnd(0,.25),{f:rnd(1800,4200),q:1.4,peak:rnd(.05,.16),dec:rnd(.008,.025),pan:p})},
 // bulle de lave qui éclate
 bloop(ctx,out,t){const p=rnd(-.6,.6);tone(ctx,out,t,{f:rnd(90,140),f2:rnd(40,60),type:'triangle',peak:.08,att:.01,dec:.22,pan:p});burst(ctx,out,t+.05,{noise:'brown',type:'lowpass',f:400,peak:.12,dec:.18,pan:p})},
 // tonnerre lointain : grondement qui roule
 thunder(ctx,out,t){const p=rnd(-.6,.6);burst(ctx,out,t,{noise:'brown',type:'lowpass',f:260,f2:90,q:.5,peak:.5,att:.25,dec:3.4,pan:p});burst(ctx,out,t+rnd(.3,.7),{noise:'brown',type:'lowpass',f:180,q:.5,peak:.3,att:.15,dec:2.2,pan:-p})},
 // tintement de glace / cristal
 chime(ctx,out,t){const p=rnd(-.8,.8),f=pick([1568,1760,2093,2349,2637,3136]);tone(ctx,out,t,{f,peak:.03,att:.003,dec:1.6,pan:p});tone(ctx,out,t,{f:f*2.76,peak:.008,att:.003,dec:.6,pan:p})},
 // poussière d'étoiles (brumes) : trois notes aiguës égrenées
 sparkle(ctx,out,t){const p=rnd(-.8,.8),sc=[2093,2349,2637,3136,3520,4186];for(let i=0;i<3;i++)tone(ctx,out,t+i*rnd(.08,.16),{f:pick(sc),peak:.018,att:.003,dec:.9,pan:p})},
 // grelots de traîneau
 jingle(ctx,out,t){const p=rnd(-.7,.7);for(let i=0;i<9;i++){const at=t+i*.09+rnd(0,.03);tone(ctx,out,at,{f:rnd(3600,4600),peak:.016,att:.002,dec:.16,pan:p});burst(ctx,out,at,{f:7000,q:2,peak:.02,dec:.04,pan:p})}},
 // feuilles qui frissonnent
 rustle(ctx,out,t){burst(ctx,out,t,{noise:'pink',type:'highpass',f:2600,q:.5,peak:.06,att:.25,dec:.8,pan:rnd(-.8,.8)})},
 // rafale de vent
 gust(ctx,out,t){burst(ctx,out,t,{noise:'pink',type:'bandpass',f:500,f2:1400,q:.9,peak:.22,att:.9,dec:2.2,pan:rnd(-.6,.6)})},
 // chope et couverts
 clink(ctx,out,t){const p=rnd(-.8,.8),f=rnd(1900,2600);tone(ctx,out,t,{f,peak:.03,att:.002,dec:.35,pan:p});tone(ctx,out,t,{f:f*1.51,peak:.018,att:.002,dec:.22,pan:p});if(Math.random()<.5)tone(ctx,out,t+.12,{f:f*1.08,peak:.02,att:.002,dec:.3,pan:p})},
 // grenouille : coassements graves en petites rafales
 croak(ctx,out,t){const p=rnd(-.9,.9),f=rnd(95,150),n=2+Math.floor(Math.random()*3);for(let i=0;i<n;i++){const at=t+i*rnd(.18,.26);const o=ctx.createOscillator(),fl=ctx.createBiquadFilter(),g=ctx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,at);o.frequency.linearRampToValueAtTime(f*.82,at+.12);fl.type='bandpass';fl.frequency.value=f*5;fl.Q.value=2.5;env(ctx,g,at,.13,.01,.13);o.connect(fl);fl.connect(g);g.connect(panner(ctx,out,p));o.start(at);o.stop(at+.2)}},
 // grillon : trilles aiguës
 cricket(ctx,out,t){const p=rnd(-.9,.9),f=rnd(4200,4800);for(let r=0;r<3;r++)for(let i=0;i<4;i++)tone(ctx,out,t+r*.32+i*.035,{f,peak:.012,att:.002,dec:.02,pan:p})},
 // cloche lointaine (ville)
 bell(ctx,out,t){const f=rnd(330,392);for(let i=0;i<(Math.random()<.5?2:3);i++){const at=t+i*1.1;tone(ctx,out,at,{f,peak:.03,att:.004,dec:2.4,pan:-.4});tone(ctx,out,at,{f:f*2.4,peak:.01,att:.004,dec:1.2,pan:-.4})}},
 // marteau de forgeron, très loin
 anvil(ctx,out,t){for(let i=0;i<3;i++){const at=t+i*.55;tone(ctx,out,at,{f:1250,peak:.012,att:.002,dec:.4,pan:.6});burst(ctx,out,at,{f:3000,q:3,peak:.015,dec:.03,pan:.6})}},
 // clameur de foule qui enfle puis retombe (colisée)
 roar(ctx,out,t){burst(ctx,out,t,{noise:'pink',type:'bandpass',f:700,q:.8,peak:.12,att:1.1,dec:2.4,pan:rnd(-.5,.5)})},
 // grain de sable / pierre qui roule
 pebble(ctx,out,t){const p=rnd(-.8,.8);for(let i=0;i<4;i++)burst(ctx,out,t+i*rnd(.04,.09),{f:rnd(2500,5000),q:2,peak:.03*(1-i*.2),dec:.012,pan:p})}
};

/* ---------- Recettes par terrain : fonds [bruit, filtre, fréquence, Q, gain, souffle, balayage] + événements [nom, écart min, écart max] ---------- */
const B=(noise,type,f,q,g,breath=.1,sweep=0,sweepDepth=0,depth=.45)=>({noise,type,f,q,g,breath,sweep,sweepDepth,depth});
const RECIPES={
 terre:  {beds:[B('pink','bandpass',950,.6,.09,.13,.05,180),B('pink','highpass',3000,.5,.014,.07)],ev:[['bird',2.5,7],['dove',9,20],['rustle',6,12]]},
 eau:    {beds:[B('brown','lowpass',520,.6,.16,.22,.04,120,.6),B('pink','bandpass',1600,1,.012,.1)],ev:[['drop',1.5,5],['bird',6,13],['croak',14,30]]},
 feu:    {beds:[B('brown','lowpass',130,.7,.32,.08,.03,30,.35),B('pink','bandpass',600,.8,.02,.12,.06,200)],ev:[['crackle',.25,1.4],['bloop',2.5,7]]},
 glace:  {beds:[B('pink','bandpass',1300,2.2,.05,.09,.06,650,.6),B('white','highpass',5200,.5,.006,.05)],ev:[['chime',3.5,9],['gust',8,16]]},
 vent:   {beds:[B('pink','bandpass',650,1.1,.12,.14,.09,420,.65),B('pink','highpass',2800,.5,.016,.11)],ev:[['gust',3,8],['rustle',4,9],['bird',12,25]]},
 foudre: {beds:[B('pink','bandpass',1050,1.4,.07,.08,.05,500,.55),B('brown','lowpass',160,.5,.08,.05)],ev:[['thunder',9,22],['chime',8,16],['gust',7,14]]},
 ville:  {beds:[B('pink','bandpass',480,.9,.05,.17,.11,120,.5),B('pink','bandpass',1250,1.3,.016,.23,.13,300,.6)],ev:[['bird',6,14],['bell',35,70],['anvil',14,30],['clink',8,18]]},
 grotte: {beds:[B('brown','lowpass',95,.6,.2,.04,0,0,.3)],pad:{notes:[55,82.4],g:.012},ev:[['dripEcho',1.4,4.5],['pebble',10,22]]},
 automne:{beds:[B('pink','bandpass',800,.8,.05,.1,.06,300,.55),B('pink','highpass',3200,.5,.016,.09)],ev:[['rustle',2,5],['bird',6,13],['dove',14,28]]},
 noel:   {beds:[B('pink','bandpass',1100,1.3,.035,.07,.05,400,.5),B('white','highpass',6000,.5,.004,.05)],ev:[['jingle',10,20],['chime',5,11]]},
 brumes: {beds:[B('pink','bandpass',1400,1.5,.018,.05,.03,300,.5)],pad:{notes:[220,277.2,329.6],g:.006,breath:.05},ev:[['sparkle',2,5.5],['chime',6,12]]},
 colisee:{beds:[B('pink','bandpass',520,.8,.09,.2,.09,140,.5),B('pink','bandpass',1350,1.2,.025,.26,.11,280,.55)],ev:[['roar',6,14],['bird',15,30]]},
 taverne:{beds:[B('pink','bandpass',460,.9,.065,.19,.1,110,.5),B('pink','bandpass',1150,1.3,.02,.24,.12,250,.6),B('brown','lowpass',150,.6,.05,.06)],ev:[['crackle',.5,2.2],['clink',2.5,6.5]]},
 paradis:{beds:[B('pink','bandpass',850,.7,.07,.15,.05,200),B('pink','highpass',3400,.5,.01,.08)],ev:[['bird',1.8,5],['dove',8,17],['chime',9,18],['drop',5,11]]},
 desert: {beds:[B('pink','bandpass',900,1.5,.07,.08,.07,380,.6),B('white','highpass',4200,.5,.008,.13,.05,800)],ev:[['gust',5,11],['pebble',6,14]]},
 marais: {beds:[B('brown','lowpass',420,.6,.09,.16,.03,80,.5)],ev:[['croak',1.2,3.8],['cricket',2,5],['drop',4,9]]},
 // v553 — brume de Mirrhol : vent froid dans les chênes, cloche lointaine ; Académie de Vox : accord clair et carillons
 mirrhol:{beds:[B('pink','bandpass',700,.9,.06,.12,.07,260,.55),B('brown','lowpass',300,.6,.05,.1)],ev:[['gust',4,9],['rustle',3,7],['bell',45,90],['drop',5,11]]},
 vox:{beds:[B('pink','bandpass',1500,1.6,.016,.05,.03,300,.5)],pad:{notes:[261.6,329.6,392,523.3],g:.006,breath:.05},ev:[['chime',3,8],['sparkle',3,7],['rustle',9,18]]},
 // v554 — rues de Forfalla : vent de neige, cloche lointaine
 forfalla:{beds:[B('pink','lowpass',650,.7,.07,.13,.05,200,.5),B('brown','lowpass',260,.6,.04,.08)],ev:[['gust',5,11],['rustle',4,9],['bell',60,110]]},
 // v557 — égouts de Forfalla : eau qui coule, gouttes, échos sourds
 egouts:{beds:[B('pink','lowpass',520,.8,.07,.12,.06,160,.5),B('brown','lowpass',220,.6,.05,.09)],ev:[['drop',1.6,4.2],['drop',2.5,6],['rustle',6,12]]}
};

/* Gain de chaque recette pour que toutes sonnent à peu près aussi fort (mesuré hors ligne : ~ −33 dB efficaces au volume 50 %) */
const NORM={terre:8.81,eau:2.14,feu:1.8,glace:14.13,vent:7.76,foudre:4.52,ville:16.6,grotte:1.91,automne:16.03,noel:16.03,brumes:4.17,colisee:10.0,taverne:7.0,paradis:11.09,desert:13.34,marais:4.32,mirrhol:7.76,vox:4.17,forfalla:7.76,egouts:4.32};
/* Construit l'ambiance d'un terrain dans un contexte (temps réel ou hors ligne) ; plan(t0,t1) sème les événements de l'intervalle. */
function build(ctx,dest,kind){const R=RECIPES[kind];if(!R)return null;const out=ctx.createGain();out.gain.value=0;out.connect(dest);const stop=[];
 for(const b of R.beds)stop.push(...bed(ctx,out,b));if(R.pad)stop.push(...pad(ctx,out,R.pad));
 const next=R.ev.map(([n,a,b])=>({n,a,b,t:ctx.currentTime+rnd(.4,b)}));
 return{out,plan(t1){for(const e of next)while(e.t<t1){try{EV[e.n](ctx,out,e.t)}catch{}e.t+=rnd(e.a,e.b)}},
  stop(at){for(const s of stop)try{s.stop(at)}catch{}setTimeout(()=>{try{out.disconnect()}catch{}},Math.max(0,(at-ctx.currentTime)*1000)+200)}}}

/* ---------- Pilotage : terrain du duel en cours, réglages, onglet caché ---------- */
let ctx=null,master=null,cur=null,curKind='',timer=0;const files={};
const S=()=>window.HackeniaSettings?.get?.()||{};
const level=()=>{const s=S();return s.sound!==false&&s.ambience!==false?Math.max(0,Math.min(1,s.ambienceVolume??.5)):0};
function wanted(){if(document.hidden||location.hash!=='#partie'||document.body?.classList.contains('portal-open')||!level())return '';try{const t=window.hackeniaGame?.snapshot?.().terrain;return RECIPES[t]?t:''}catch{return ''}}
function audio(){try{if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)}if(ctx.state==='suspended')ctx.resume().catch(()=>{});return ctx}catch{return null}}
function fileFor(kind){if(kind in files)return files[kind];files[kind]=null;if(window.HackeniaSfxFiles&&!window.HackeniaSfxFiles.has('ambiance/'+kind)){files[kind]=false;return false}fetch('assets/sfx/ambiance/'+kind+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&ctx.decodeAudioData(b)).then(buf=>{files[kind]=buf||false;if(buf&&curKind===kind){switchTo('');switchTo(kind)}}).catch(()=>{files[kind]=false});return null}
function switchTo(kind){if(kind===curKind)return;const c=audio();if(!c)return;const now=c.currentTime;
 if(cur){const old=cur;old.out.gain.cancelScheduledValues(now);old.out.gain.setValueAtTime(old.out.gain.value,now);old.out.gain.linearRampToValueAtTime(0,now+1.2);old.stop(now+1.3);cur=null}
 curKind=kind;if(!kind)return;
 const buf=fileFor(kind);
 if(buf){const s=c.createBufferSource(),out=c.createGain();s.buffer=buf;s.loop=true;out.gain.value=0;s.connect(out);out.connect(master);s.start();cur={out,plan(){},stop(at){try{s.stop(at)}catch{}}}}
 else cur=build(c,master,kind);
 if(cur){cur.out.gain.setValueAtTime(0,now);cur.out.gain.linearRampToValueAtTime(buf?1:NORM[kind]||1,now+2.5)}}
function tick(){const k=wanted();if(k&&!ctx&&!navigator.userActivation?.hasBeenActive)return;/* attend un premier geste (règle des navigateurs) */
 if(k||cur)switchTo(k);if(!ctx)return;
 const v=level()*.6;master.gain.setTargetAtTime(v,ctx.currentTime,.4);
 if(cur){cur.plan(ctx.currentTime+.8)}
 if(!k&&!cur&&ctx.state==='running'&&!tick.sleep)tick.sleep=setTimeout(()=>{tick.sleep=0;if(!cur&&ctx.state==='running')ctx.suspend().catch(()=>{})},1600)}
function start(){if(timer)return;timer=setInterval(tick,400);tick()}
document.addEventListener('pointerdown',()=>{if(wanted())audio()},{passive:true});
document.addEventListener('visibilitychange',tick);window.addEventListener('hashchange',tick);window.addEventListener('hackenia:settings',tick);
window.addEventListener('hackenia-app-state',e=>{if(!e.detail?.active){switchTo('');try{ctx?.suspend()}catch{}}else tick()});
if(typeof setInterval!=='undefined')start();
window.HackeniaAmbience={recipes:Object.keys(RECIPES),build,norm:NORM,current:()=>curKind};
})();
