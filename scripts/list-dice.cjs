// v480 — Liste des dés (docs/liste-des-des.md) : collection par rareté, éléments, Crépitants, dés réservés à l'Histoire.
const fs=require('fs'),vm=require('vm'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1].replace(/init\(\);\s*$/,'');
const els=new Map(),el=()=>({style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},firstElementChild:{style:{}},setPointerCapture(){},querySelector:()=>null});
const c=vm.createContext({window:{dispatchEvent(){}},document:{getElementById(i){if(!els.has(i))els.set(i,el());return els.get(i)}},fetch:()=>Promise.resolve({ok:false}),setTimeout(){},clearTimeout(){},setInterval:()=>0,clearInterval(){},Date,Math,console,Event:function(){}});vm.runInContext(src,c);
const M=vm.runInContext('M',c),rar=d=>vm.runInContext('rarityOf',c)(d);
const RN=['','Commun','Peu commun','Rare','Épique','Légendaire','Divin','Énergie','Crépitant'],EN={feu:'Feu',eau:'Eau',glace:'Glace',terre:'Terre',vent:'Vent',foudre:'Foudre','':'Sans élément',multi:'Multi-élément'};
const elOf=d=>d.multi?'Multi-élément':d.els?d.els.map(e=>EN[e]).join(' + '):EN[d.el];
const kind=d=>d.pure?'élémentaire (dalles seules)':d.paper?'papier':d.fx?'effet':'';
const roll=d=>d.pure?'sans lancer':(d.nd||1)+' × '+d.need+'+';
const coll=M.map((d,i)=>({i,d,r:rar(d)})).filter(x=>!x.d.reserved),base=coll.filter(x=>!x.d.shiny),crep=coll.filter(x=>x.d.shiny);
const order=[1,2,3,5,6,7];let md='# Liste des dés d’Hackénia\n\n_Générée par `node scripts/list-dice.cjs` — '+base.length+' dés de collection, '+crep.length+' versions Crépitantes, '+M.filter(d=>d.reserved).length+' dés réservés à l’Histoire._\n\n';
md+='## Résumé\n\n| Rareté | Dés | Feu | Eau | Glace | Terre | Vent | Foudre | Sans él. | Multi / double |\n|---|---|---|---|---|---|---|---|---|---|\n';
for(const r of order){const L=base.filter(x=>x.r===r),n=e=>L.filter(x=>!x.d.multi&&!x.d.els&&x.d.el===e).length;md+=`| ${RN[r]} | ${L.length} | ${n('feu')} | ${n('eau')} | ${n('glace')} | ${n('terre')} | ${n('vent')} | ${n('foudre')} | ${n('')} | ${L.filter(x=>x.d.multi||x.d.els).length} |\n`}
const tot=e=>base.filter(x=>!x.d.multi&&!x.d.els&&x.d.el===e).length;md+=`| **Total** | **${base.length}** | ${tot('feu')} | ${tot('eau')} | ${tot('glace')} | ${tot('terre')} | ${tot('vent')} | ${tot('foudre')} | ${tot('')} | ${base.filter(x=>x.d.multi||x.d.els).length} |\n\n`;
md+=`Dés en papier : ${base.filter(x=>x.d.paper).length} · dés à effet spécial : ${base.filter(x=>x.d.fx).length} · Crépitants : ${crep.length} (même force que leur dé de base).\n`;
for(const r of order){const L=base.filter(x=>x.r===r).sort((a,b)=>elOf(a.d).localeCompare(elOf(b.d))||a.d.cn.localeCompare(b.d.cn));md+=`\n## ${RN[r]} (${L.length})\n\n| N° interne | Dé | Élément | Niv. | Lancer | Dalles (valeurs) | Type |\n|---|---|---|---|---|---|---|\n`;
 for(const x of L)md+=`| ${x.i} | ${x.d.cn} | ${elOf(x.d)} | ${x.d.lv} | ${roll(x.d)} | ${x.d.c.length} (${x.d.c.map(t=>t[2]).join(' ')}) | ${kind(x.d)} |\n`}
md+=`\n## Crépitants (${crep.length})\n\n`+crep.map(x=>x.d.cn).join(' · ')+'\n';
const res=M.map((d,i)=>({i,d})).filter(x=>x.d.reserved);md+=`\n## Réservés à l’Histoire (${res.length}, hors collection)\n\n`+res.map(x=>x.d.cn).join(' · ')+'\n';
fs.mkdirSync(path.join(__dirname,'../docs'),{recursive:true});fs.writeFileSync(path.join(__dirname,'../docs/liste-des-des.md'),md);console.log('docs/liste-des-des.md :',base.length,'dés de collection');
