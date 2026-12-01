// v481 — En ligne, le camp orange voit le plateau tourné de 180° : les vignettes de sa main doivent montrer la forme telle qu'elle apparaît à l'écran.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/init\(\);\s*$/,'');
const els=new Map(),el=()=>({style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},firstElementChild:{style:{}},setPointerCapture(){},querySelector:()=>null});
const c=vm.createContext({window:{dispatchEvent(){}},document:{getElementById(i){if(!els.has(i))els.set(i,el());return els.get(i)}},fetch:()=>Promise.resolve({ok:false}),setTimeout(){},clearTimeout(){},setInterval:()=>0,clearInterval(){},Date,Math,console,Event:function(){}});vm.runInContext(src,c);
const run=s=>vm.runInContext(s,c),m=run("M.findIndex(d=>d.cn==='Kala')");
const card=(hp,rz)=>run(`rzCur=${rz};handCard(${m},0,false,${hp})`),net=r=>run(`handNet(${m},${r})`);
const pick=h=>h.match(/<svg class="hand-net"[\s\S]*?<\/svg>/)[0];
assert.equal(pick(card(0,0)),pick(net(2)),'camp vert, vue normale : forme posée (rotation 2)');
assert.equal(pick(card(1,180)),pick(net(2)),'camp orange, vue tournée de 180° : la forme vue à l’écran (rotation 0 + 180°)');
assert.equal(pick(card(1,0)),pick(net(0)),'camp orange sans rotation de vue : rotation 0');
console.log('PASS: hand thumbnails follow the board view (orange camp online sees the same shape as on the board).');
