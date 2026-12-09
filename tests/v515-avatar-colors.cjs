// v515 — couleurs de l'avatar (peau, yeux, cheveux, tenue 1-3) : masques de zones, références du manifeste,
// look « avatar » appliqué au héros, nuanciers de la fiche du héros et sauvegarde des couleurs.
const fs=require('fs'),assert=require('assert'),path=require('path');
const R=p=>path.join(__dirname,'..',p);
const man=JSON.parse(fs.readFileSync(R('assets/manifest.json'),'utf8'));
const ZONES=['skin','eye','hair','cloth1','cloth2','cloth3'];
for(const cls of ['clerc','magicien','paladin'])for(const sx of ['h','f']){
 const key=cls+'-'+sx,mk=man.creatures['avatar-'+key].zonesMask;assert.match(mk,new RegExp('^avatars/mask-'+key+'-[0-9a-f]{8}\\.png$'),key+' : masque nommé par empreinte');const png=fs.readFileSync(R('assets/'+mk));
 assert.strictEqual(png.readUInt32BE(16),1024,key+' : masque de 1024 px');
 const z=man.creatures['avatar-'+key].zones;
 for(const k of ZONES){assert.ok(z[k],key+' : zone '+k+' détectée');assert.match(z[k].rgb,/^#[0-9a-f]{6}$/);assert.ok(z[k].lum>0&&z[k].lum<1)}
 assert.ok(z.skin.area>.01&&z.hair.area>.05&&z.eye.area>.0002,key+' : surfaces plausibles')}
const html=fs.readFileSync(R('index.html'),'utf8');
const m=html.match(/const HERO_ZONES=\[[^\]]+\],heroLook=h=>\{.*?:null\};/);assert.ok(m,'heroLook présent');
const heroAvatar=h=>'avatar-'+(['clerc','magicien','paladin'].includes(h?.cls)?h.cls:'paladin')+'-'+(h?.sx==='f'?'f':'h');
const heroLook=new Function('heroAvatar','MAN',m[0]+';return heroLook')(heroAvatar,man);
assert.strictEqual(heroLook({cls:'clerc',sx:'f'}),null,'sans couleur : modèle d’origine');
assert.strictEqual(heroLook({cls:'clerc',sx:'f',colors:{hair:'rouge'}}),null,'couleur invalide ignorée');
const lk=heroLook({cls:'magicien',sx:'f',colors:{hair:'#b8402c',eye:'#2f9e6a',evil:'#000000'}});
assert.strictEqual(lk.kind,'avatar');assert.strictEqual(lk.mask,'assets/'+man.creatures['avatar-magicien-f'].zonesMask);
assert.deepStrictEqual(lk.colors,{eye:'#2f9e6a',hair:'#b8402c'});assert.strictEqual(lk.ref,man.creatures['avatar-magicien-f'].zones);
assert.ok(/idleClip:c\('idle'\),variant:heroLook\(h\)/.test(html),'heroInfo transmet les couleurs');
const vl=fs.readFileSync(R('assets/variant-look.js'),'utf8');
assert.ok(vl.includes("look.kind==='avatar'?6")&&vl.includes('hkMask')&&vl.includes('flipY=false'),'shader de zones');
const cl=fs.readFileSync(R('assets/clearing-v105.js'),'utf8');
assert.ok(cl.includes('if(k.hero){if(info.variant)applyLook(root,info.variant)'),'plateau : couleurs du héros');
const hv=fs.readFileSync(R('assets/hero-v297.js'),'utf8');
assert.ok(!hv.includes('variant:null'),'aperçus du héros avec ses couleurs');
for(const n of ['Peau','Yeux','Cheveux','Tenue 1','Tenue 2','Tenue 3'])assert.ok(hv.includes("'"+n+"'"),'nuancier '+n);
assert.ok(hv.includes('pr.hero.colors=cc'),'couleurs enregistrées');
const sw=fs.readFileSync(R('sw.js'),'utf8');assert.ok(sw.includes(man.creatures['avatar-paladin-h'].zonesMask),'masques disponibles hors ligne');
console.log('v515 avatar colors OK');
