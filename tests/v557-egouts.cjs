// v557 — Les égouts de Forfalla : module 3D, secours dessiné, terrain branché partout, boost Eau et Glace, déblocage par l'Histoire.
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('assert'),{pathToFileURL}=require('url');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),cl=read('assets/clearing-v105.js'),html=read('index.html'),portal=read('assets/portal-v159.js');
assert.ok(/TL=\[[^\]]*'vox','forfalla','egouts'\]/.test(html)&&html.includes("egouts:['eau','glace']")&&html.includes("egouts:{n:'Les égouts de Forfalla'"),'Terrain registered with its boosts');
assert.ok(cl.includes("import { createEgouts } from './egouts-v557.js")&&cl.includes("'LES ÉGOUTS DE FORFALLA'")&&cl.includes('egoutsScene.update(')&&cl.includes('egouts:{stops:'),'Wired into the 3D board, with its own sky');
assert.equal((cl.match(/'vox','forfalla','egouts'\]/g)||[]).length,3,'3D scene allowed everywhere');
assert.ok(portal.includes("egouts:'c10p9'")&&portal.includes('egouts:{text:')&&portal.includes("['egouts','🐀','Les égouts de Forfalla · Eau et Glace']")&&portal.includes("egouts:'Eau · Glace'"),'Unlocked by the story, described in the picker');
assert.equal((portal.match(/egouts:'(?:Les )?[ÉéE]gouts? de Forfalla'|egouts:'Les égouts de Forfalla'/g)||[]).length,3,'named in the picker, the places list and the unlock toast');
assert.ok(read('assets/pvp-online.js').includes("['egouts','🐀','Les égouts de Forfalla']")&&read('assets/challenges-v180.js').includes("'forfalla','egouts'")&&read('assets/ambience-v546.js').includes('egouts:{beds')&&/egouts:4\.32/.test(read('assets/ambience-v546.js')),'Online, challenges and ambience know it');
assert.ok(read('assets/news-v200.js').includes("{id:'v557',d:'2026-12-18',title:'Un nouveau terrain'"),'announced');
/* le chapitre X (« Les égouts de Forfalla ») existe et c10p9 y est bien un duel */
global.window={};require('../assets/story-data-v193.js');const part=window.HACKENIA_STORY.find(p=>p.id==='c10p9');assert.ok(part&&part.duel,'unlock part is a duel of chapter X');
const ctx=new Proxy({},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):k==='getImageData'?()=>({data:[]}):()=>{},set:()=>true});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
const three=pathToFileURL(path.join(root,'assets/vendor/three/build/three.module.min.js')).href,tmp=fs.mkdtempSync(path.join(os.tmpdir(),'hk-v557-'));
(async()=>{const THREE=await import(three);const TOP=.2;
 fs.writeFileSync(path.join(tmp,'terrain-box-v545.js'),read('assets/terrain-box-v545.js').replace("from 'three'","from '"+three+"'"));
 const out=path.join(tmp,'egouts.mjs');fs.writeFileSync(out,read('assets/egouts-v557.js').replace("from 'three'","from '"+three+"'").replace(/import \{ closeTerrain \} from '\.\/terrain-box-v545\.js[^']*';/,"import { closeTerrain } from './terrain-box-v545.js';").replace(/import \{[^}]*\} from '\.\/decor-kit-v541\.js[^']*';/,"const addDecor=()=>Promise.reject(new Error('test'));"));
 const mod=await import(pathToFileURL(out).href);
 for(const rows of[10,12])for(const software of[false,true]){const world=new THREE.Group(),T=mod.createEgouts(world,software,rows);world.updateMatrixWorld(true);
  const slabs=T.root.children.find(o=>o.isInstancedMesh&&o.count===8*rows);assert.ok(slabs,'one slab per cell');const m=new THREE.Matrix4(),p=new THREE.Vector3(),seen=new Set();
  for(let i=0;i<slabs.count;i++){slabs.getMatrixAt(i,m);p.setFromMatrixPosition(m);const x=Math.round(p.x+3.5),y=Math.round(p.z+(rows-1)/2);assert.ok(Math.abs(p.x-(x-3.5))<1e-6&&Math.abs(p.z-(y-(rows-1)/2))<1e-6&&Math.abs(p.y-TOP)<1e-6,'slab centred and level');seen.add(x+','+y)}
  assert.equal(seen.size,8*rows);
  let meshes=0;T.root.traverse(o=>{if(o.isMesh)meshes++});assert.ok(meshes>150,'walls, pipes, canals, lanterns and rats drawn: '+meshes);
  /* rien de haut devant (côté joueurs, +z) : à l'avant du damier, tout reste bas */
  const BZ=rows/2+.3,box=new THREE.Box3();let tall=0;T.root.children.forEach(o=>{if(o.isGroup||o.isMesh){box.setFromObject(o);if(box.min.z>BZ+.2&&box.max.y>1.9&&!o.isSprite)tall++}});assert.equal(tall,0,'nothing tall in front of the board');
  /* les canaux et les murs laissent tout le damier visible : rien de haut ne se tient au-dessus des cases */
  let over=0;T.root.children.forEach(o=>{if(o.isMesh&&!o.isInstancedMesh){box.setFromObject(o);if(box.max.y>.9&&Math.abs(box.min.x)<4.4&&Math.abs(box.max.x)<4.4&&box.min.z>-(rows/2)&&box.max.z<rows/2)over++}});assert.equal(over,0,'nothing tall above the board');
  for(const t of[0,1.5,7,11.05])T.update(t,1,true);T.update(9,1,false)}
 fs.rmSync(tmp,{recursive:true,force:true});console.log('v557 egouts ok');
})().catch(e=>{console.error(e);process.exit(1)});
