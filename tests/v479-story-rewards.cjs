// v479 — Histoire : 30 Bubulles par partie terminée (une fois), 50 de plus quand tout le chapitre est fini ; plus de boubourse.
// Garor et Rhydra (ex-Terra) : planches, dés en papier (peu commun glace, rare feu) avec médaillon et figurine.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');const R=path.join(__dirname,'..');
const st=fs.readFileSync(path.join(R,'assets/story-v193.js'),'utf8');
assert.ok(st.includes('const REWARD=30,CHAPTER_REWARD=50,'),'30 par partie, 50 par chapitre');
assert.ok(!/planPouch|boubourse offerte/.test(st),'plus de boubourse en cadeau');
// simulation de complete()
const fn=st.slice(st.indexOf('function complete(id){'),st.indexOf('\n\n// ——— Scène de dialogue'));
const PARTS=[{id:'a1',chapter:1},{id:'a2',chapter:1},{id:'a3',chapter:1,optional:true},{id:'b1',chapter:2}];
let prof={gold:0,story:{done:{},rewarded:{}}},toasts=[];
const portal={profile:()=>prof,commit:n=>{prof=n;return true},toast:t=>toasts.push(t)};
const ctx=vm.createContext({P:()=>portal,PARTS,REWARD:30,CHAPTER_REWARD:50,CHAPTERS:{1:{n:'I'},2:{n:'II'}},window:{},structuredClone});
vm.runInContext(fn+';this.complete=complete',ctx);
ctx.complete('a1');assert.equal(prof.gold,30);ctx.complete('a1');assert.equal(prof.gold,30,'une seule fois');
ctx.complete('a2');assert.equal(prof.gold,110,'dernière partie du chapitre : 30 + 50');assert.ok(/Chapitre I terminé/.test(toasts.at(-1)));
ctx.complete('a3');assert.equal(prof.gold,140,'partie facultative : 30, chapitre déjà récompensé');
const data=fs.readFileSync(path.join(R,'assets/story-data-v193.js'),'utf8');assert.ok(!/Bubulle|boubourse/.test(data),'les textes ne promettent plus de boubourse');
assert.ok(!/\bTerra\b/.test(data)&&data.includes('Rhydra')&&data.includes('"n":"Garor"'),'Rhydra et Garor dans le chapitre XIV');
const html=fs.readFileSync(path.join(R,'index.html'),'utf8');
for(const [n,el,r] of [['Garor','glace',2],['Rhydra','feu',3]]){const d=JSON.parse(html.match(new RegExp('\\{"n":"'+n+'"[^{}]*\\}'))[0]);assert.ok(d.paper&&d.el===el&&d.rarity===r,n);assert.ok(fs.existsSync(path.join(R,'assets/characters/'+d.portrait+'-512.webp')),n+' médaillon');for(let i=1;i<=7;i++)assert.ok(fs.existsSync(path.join(R,'assets/story/emo/'+d.portrait+'-'+i+'.webp')),n+' pose '+i)}
console.log('PASS: Story rewards 30/part + 50/chapter, no pouch; Garor and Rhydra in chapter XIV with paper dice.');
