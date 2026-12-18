// v553 — L'Académie de Vox et la brume de Mirrhol : modules 3D, secours dessiné, terrains branchés partout, boosts et déblocage par l'Histoire.
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('assert'),{pathToFileURL}=require('url');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),cl=read('assets/clearing-v105.js'),html=read('index.html'),portal=read('assets/portal-v159.js');
assert.ok(/TL=\[[^\]]*'marais','mirrhol','vox'(?:,'forfalla'(?:,'egouts')?)?\]/.test(html)&&html.includes("mirrhol:['eau','vent']")&&html.includes("vox:['foudre','glace']"),'Terrains registered with their boosts');
assert.ok(cl.includes("import { createVox } from './vox-v553.js")&&cl.includes("import { createMirrhol } from './mirrhol-v553.js")&&cl.includes("'L’ACADÉMIE DE VOX'")&&cl.includes("'LA BRUME DE MIRRHOL'"),'Wired into the 3D board');
assert.equal((cl.match(/'marais','mirrhol','vox'(?:,'forfalla'(?:,'egouts')?)?\]/g)||[]).length,3,'3D scene allowed everywhere');
assert.ok(portal.includes("mirrhol:'c8p5'")&&portal.includes("vox:'c14p12'"),'Unlocked by the story');
assert.ok(portal.includes('vox:{text:')&&portal.includes('mirrhol:{text:'),'Terrains described in the picker');
assert.ok(read('assets/pvp-online.js').includes("['vox','📚','L’Académie de Vox']")&&read('assets/challenges-v180.js').includes("'vox'")&&read('assets/ambience-v546.js').includes('vox'),'Online, challenges and ambience know them');
const ctx=new Proxy({},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):k==='getImageData'?()=>({data:[]}):()=>{},set:()=>true});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
const three=pathToFileURL(path.join(root,'assets/vendor/three/build/three.module.min.js')).href,tmp=fs.mkdtempSync(path.join(os.tmpdir(),'hk-v553-'));
(async()=>{const THREE=await import(three);const TOP=.2;
 fs.writeFileSync(path.join(tmp,'terrain-box-v545.js'),read('assets/terrain-box-v545.js').replace("from 'three'","from '"+three+"'"));
 for(const [file,fn] of[['vox-v553.js','createVox'],['mirrhol-v553.js','createMirrhol']]){
  const out=path.join(tmp,file.replace('.js','.mjs'));fs.writeFileSync(out,read('assets/'+file).replace("from 'three'","from '"+three+"'").replace(/import \{ closeTerrain \} from '\.\/terrain-box-v545\.js[^']*';/,"import { closeTerrain } from './terrain-box-v545.js';").replace(/import \{[^}]*\} from '\.\/decor-kit-v541\.js[^']*';/,"const addDecor=()=>Promise.reject(new Error('test')),decorOr=(b,f)=>f();"));
  const mod=await import(pathToFileURL(out).href);
  for(const rows of[10,12])for(const software of[false,true]){const world=new THREE.Group(),T=mod[fn](world,software,rows);world.updateMatrixWorld(true);
   const slabs=T.root.children.find(o=>o.isInstancedMesh&&o.count===8*rows);assert.ok(slabs,fn+': one slab per cell');const m=new THREE.Matrix4(),p=new THREE.Vector3(),seen=new Set();
   for(let i=0;i<slabs.count;i++){slabs.getMatrixAt(i,m);p.setFromMatrixPosition(m);const x=Math.round(p.x+3.5),y=Math.round(p.z+(rows-1)/2);assert.ok(Math.abs(p.x-(x-3.5))<1e-6&&Math.abs(p.z-(y-(rows-1)/2))<1e-6&&Math.abs(p.y-TOP)<1e-6,fn+': slab centred and level');seen.add(x+','+y)}
   assert.equal(seen.size,8*rows);
   let meshes=0;T.root.traverse(o=>{if(o.isMesh)meshes++});assert.ok(meshes>15,fn+': drawn scenery present: '+meshes);
   for(const t of[0,1.5,7,11.05])T.update(t,1,true);T.update(9,1,false)}}
 fs.rmSync(tmp,{recursive:true,force:true});console.log('v553 vox & mirrhol ok');
})().catch(e=>{console.error(e);process.exit(1)});
