// v554 — Les rues de Forfalla : module 3D, secours dessiné, terrain branché partout, boost Terre et Glace, déblocage par l'Histoire.
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('assert'),{pathToFileURL}=require('url');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),cl=read('assets/clearing-v105.js'),html=read('index.html'),portal=read('assets/portal-v159.js');
assert.ok(/TL=\[[^\]]*'marais','mirrhol','vox','forfalla'\]/.test(html)&&html.includes("forfalla:['terre','glace']")&&html.includes("forfalla:{n:'Les rues de Forfalla'"),'Terrain registered with its boosts');
assert.ok(cl.includes("import { createForfalla } from './forfalla-v554.js")&&cl.includes("'LES RUES DE FORFALLA'")&&cl.includes('forfallaScene.update('),'Wired into the 3D board');
assert.equal((cl.match(/'marais','mirrhol','vox','forfalla'\]/g)||[]).length,3,'3D scene allowed everywhere');
assert.ok(portal.includes("forfalla:'c9p5'")&&portal.includes('forfalla:{text:')&&portal.includes("['forfalla','🏰','Les rues de Forfalla · Terre et Glace']"),'Unlocked by the story, described in the picker');
assert.ok(read('assets/pvp-online.js').includes("['forfalla','🏰','Les rues de Forfalla']")&&read('assets/challenges-v180.js').includes("'forfalla'")&&read('assets/ambience-v546.js').includes('forfalla:{beds'),'Online, challenges and ambience know it');
const ctx=new Proxy({},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):k==='getImageData'?()=>({data:[]}):()=>{},set:()=>true});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
const three=pathToFileURL(path.join(root,'assets/vendor/three/build/three.module.min.js')).href,tmp=fs.mkdtempSync(path.join(os.tmpdir(),'hk-v554-'));
(async()=>{const THREE=await import(three);const TOP=.2;
 fs.writeFileSync(path.join(tmp,'terrain-box-v545.js'),read('assets/terrain-box-v545.js').replace("from 'three'","from '"+three+"'"));
 const out=path.join(tmp,'forfalla.mjs');fs.writeFileSync(out,read('assets/forfalla-v554.js').replace("from 'three'","from '"+three+"'").replace(/import \{ closeTerrain \} from '\.\/terrain-box-v545\.js[^']*';/,"import { closeTerrain } from './terrain-box-v545.js';").replace(/import \{[^}]*\} from '\.\/decor-kit-v541\.js[^']*';/,"const addDecor=()=>Promise.reject(new Error('test')),decorOr=(b,f)=>f();"));
 const mod=await import(pathToFileURL(out).href);
 for(const rows of[10,12])for(const software of[false,true]){const world=new THREE.Group(),T=mod.createForfalla(world,software,rows);world.updateMatrixWorld(true);
  const slabs=T.root.children.find(o=>o.isInstancedMesh&&o.count===8*rows);assert.ok(slabs,'one slab per cell');const m=new THREE.Matrix4(),p=new THREE.Vector3(),seen=new Set();
  for(let i=0;i<slabs.count;i++){slabs.getMatrixAt(i,m);p.setFromMatrixPosition(m);const x=Math.round(p.x+3.5),y=Math.round(p.z+(rows-1)/2);assert.ok(Math.abs(p.x-(x-3.5))<1e-6&&Math.abs(p.z-(y-(rows-1)/2))<1e-6&&Math.abs(p.y-TOP)<1e-6,'slab centred and level');seen.add(x+','+y)}
  assert.equal(seen.size,8*rows);
  let meshes=0;T.root.traverse(o=>{if(o.isMesh)meshes++});assert.ok(meshes>100,'houses, gate and castle drawn: '+meshes);
  /* rien de haut devant (côté joueurs, +z) : à l'avant du damier, tout reste bas */
  const BZ=rows/2+.3,box=new THREE.Box3();let tall=0;T.root.children.forEach(o=>{if(o.isGroup||o.isMesh){box.setFromObject(o);if(box.min.z>BZ+.2&&box.max.y>1.9&&!o.isSprite)tall++}});assert.equal(tall,0,'nothing tall in front of the board');
  for(const t of[0,1.5,7,11.05])T.update(t,1,true);T.update(9,1,false)}
 fs.rmSync(tmp,{recursive:true,force:true});console.log('v554 forfalla ok');
})().catch(e=>{console.error(e);process.exit(1)});
