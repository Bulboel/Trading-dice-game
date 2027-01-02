// v600 — chaque sortie, porte et bumper du monde 2D est atteignable à pied depuis chaque arrivée (spawn, retour d'un autre lieu, lien d'histoire.json).
// Utilise Playwright (Chromium) s'il est installé ; sinon le contrôle est sauté (message) : il se lance alors à la main.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert');
let chromium;try{({chromium}=require('playwright'))}catch{console.log('v600 accès : Playwright absent, contrôle sauté');process.exit(0)}
const R=path.join(__dirname,'..'),H=JSON.parse(fs.readFileSync(R+'/assets/monde2d/histoire.json','utf8'));
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(R,u==='/'?'monde2d.html':u);if(!f.startsWith(R)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const lieux=fs.readdirSync(R+'/assets/monde2d/cartes').map(f=>f.replace('.json','')),carte=id=>JSON.parse(fs.readFileSync(`${R}/assets/monde2d/cartes/${id}.json`,'utf8'));
(async()=>{await new Promise(ok=>srv.listen(0,ok));const port=srv.address().port;const b=await chromium.launch();let n=0,mal=[];
for(const id of lieux){const c=carte(id);
  const arrivees=[['spawn',c.spawn]];
  for(const l of lieux)for(const q of [...(carte(l).sorties||[]),...(H.liens||[]).filter(k=>k.de===l)])if(q.vers===id&&q.depart)arrivees.push(['depuis '+l,q.depart]);
  const cibles=[...(c.sorties||[]).map(q=>['sortie vers '+q.vers,q.r]),...(H.liens||[]).filter(k=>k.de===id).map(q=>['lien vers '+q.vers,q.r]),
    ...Object.entries(H.parties).flatMap(([k,p])=>[[k,p],...(p.suite||[]).map((t,i)=>[k+'.'+(i+1),t])]).filter(([,p])=>p.lieu===id).map(([k,p])=>['bumper '+k,[p.x-6,p.y-6,p.x+6,p.y+6]])];
  if(c.porte)cibles.push(['porte',[c.porte[0]-8,c.porte[1]-4,c.porte[0]+8,c.porte[1]+30]]);
  const p=await b.newPage({viewport:{width:+(process.env.VW||390),height:+(process.env.VH||844)}});await p.goto(`http://localhost:${port}/monde2d.html?style=b&lieu=${id}`);await p.waitForFunction(()=>window.m2&&window.m2.libre,null,{timeout:20000});await p.waitForTimeout(500);
  for(const [nom,[ax,ay]] of arrivees)for(const [cn,r] of cibles){
    const ok=await p.evaluate(([ax,ay,r])=>{const m=window.m2,st=6,K=(a,b)=>a+','+b;if(!m.libre(ax,ay))return 'arrivée bloquée';const a0=Math.round(ax/st),b0=Math.round(ay/st),seen=new Set([K(a0,b0)]),q=[[a0,b0]];
      const dedans=(x,y)=>x>=r[0]-6&&x<=r[2]+6&&y>=r[1]-6&&y<=r[3]+6;let n=0;
      while(q.length&&n++<120000){const [a,b]=q.shift();if(dedans(a*st,b*st))return 'ok';for(const [da,db] of [[1,0],[-1,0],[0,1],[0,-1]]){const na=a+da,nb=b+db,k=K(na,nb);if(seen.has(k)||!m.libre(na*st,nb*st))continue;seen.add(k);q.push([na,nb])}}return 'inaccessible'},[ax,ay,r]);
    n++;if(ok!=='ok')mal.push(`${id} (${nom}) → ${cn} : ${ok}`)}
  await p.close()}
await b.close();srv.close();
for(const m of mal)console.log('✗',m);assert.strictEqual(mal.length,0,mal.length+' accès bloqué(s)');console.log('v600 accès ok :',n,'trajets vérifiés dans',lieux.length,'lieux')})().catch(e=>{console.error(e.message);process.exit(1)});
