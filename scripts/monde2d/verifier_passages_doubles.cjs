// Deux passages qui se recouvrent sans être identiques : l'un fermé (lieu pas encore ouvert) bloque alors l'autre.
// Les rectangles de passage d'un même endroit doivent être identiques (voir `fermees` dans histoire.js).
const fs=require('fs');const H=JSON.parse(fs.readFileSync('assets/monde2d/histoire.json','utf8')),S=JSON.parse(fs.readFileSync('assets/monde2d/histoire-ch13.json','utf8'));
const liens=[...(H.liens||[]),...(S.liens||[])];const par={};
for(const f of fs.readdirSync('assets/monde2d/cartes')){const c=JSON.parse(fs.readFileSync('assets/monde2d/cartes/'+f));const l=f.replace('.json','');for(const s of c.sorties||[])(par[l]??=[]).push({r:s.r,vers:s.vers})}
for(const q of liens)(par[q.de]??=[]).push({r:q.r,vers:q.vers});
let n=0;const rec=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
for(const [l,v] of Object.entries(par))for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++)if(v[i].vers!==v[j].vers&&rec(v[i].r,v[j].r)&&v[i].r.join()!==v[j].r.join()){n++;console.log(l,v[i].vers,v[i].r.join(),'|',v[j].vers,v[j].r.join())}
console.log(n+' passage(s) double(s) non identiques');process.exit(n?1:0);
