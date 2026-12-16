// v541 — Le Paradis perdu : île flottante, damier de nacre et de jade, décors modélisés avec secours dessiné, terrain branché partout.
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('assert'),{pathToFileURL}=require('url');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),src=read('assets/paradise-v541.js'),cl=read('assets/clearing-v105.js'),html=read('index.html'),portal=read('assets/portal-v159.js');
assert.ok(/export function createParadise\(world,software=false,rows=10,helpers=\{\}\)/.test(src)&&src.includes('return{root,update('),'Module API');
assert.ok(cl.includes("import { createParadise } from './paradise-v541.js")&&cl.includes("'LE PARADIS PERDU'")&&cl.includes("paradis:'Terre +1 · Eau +1"),'Wired into the 3D board');
assert.ok(/TL=\[[^\]]*'paradis'[,\]]/.test(html)&&html.includes("paradis:['terre','eau']")&&html.includes("paradis:{n:'Le Paradis perdu'"),'Terrain registered in the game');
assert.ok(portal.includes("['paradis','🌈','Le Paradis perdu · Terre et Eau']")&&portal.includes("paradis:{text:"),'Terrain in the picker');
assert.ok(read('assets/pvp-online.js').includes("['paradis','🌈','Le Paradis perdu']")&&read('assets/challenges-v180.js').includes("'taverne','paradis'"),'Online and challenges know it');
for(const f of['arbres','nuages','village','reliques','sous-bois'])assert.ok(fs.existsSync(path.join(root,'assets/models-web/decor-'+f+'.glb')),'Model pack '+f);
const ctx=new Proxy({},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):k==='getImageData'?()=>({data:[]}):()=>{},set:()=>true});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
const three=pathToFileURL(path.join(root,'assets/vendor/three/build/three.module.min.js')).href,tmp=fs.mkdtempSync(path.join(os.tmpdir(),'hk-paradise-')),file=path.join(tmp,'paradise.mjs');
fs.writeFileSync(file,src.replace("from 'three'","from '"+three+"'").replace(/import \{[^}]*\} from '\.\/decor-kit-v541\.js[^']*';/,"const addDecor=()=>Promise.reject(new Error('test')),decorOr=(b,f)=>f();"));
(async()=>{const THREE=await import(three),{createParadise}=await import(pathToFileURL(file).href);const rows=12,TOP=.2;
 for(const software of[false,true]){const world=new THREE.Group(),P=createParadise(world,software,rows);world.updateMatrixWorld(true);
  const slabs=P.root.children.find(o=>o.isInstancedMesh&&o.count===8*rows);assert.ok(slabs,'One slab per cell');const m=new THREE.Matrix4(),p=new THREE.Vector3(),seen=new Set();
  for(let i=0;i<slabs.count;i++){slabs.getMatrixAt(i,m);p.setFromMatrixPosition(m);const x=Math.round(p.x+3.5),y=Math.round(p.z+(rows-1)/2);assert.ok(Math.abs(p.x-(x-3.5))<1e-6&&Math.abs(p.z-(y-(rows-1)/2))<1e-6&&Math.abs(p.y-TOP)<1e-6,'Slab centred and level');seen.add(x+','+y)}
  assert.equal(seen.size,8*rows);
  let meshes=0;P.root.traverse(o=>{if(o.isMesh)meshes++});assert.ok(meshes>40,'Drawn fallback scenery present: '+meshes);
  for(const t of[0,1.5,7])P.update(t,1,true);P.update(9,1,false);
 }
 fs.rmSync(tmp,{recursive:true,force:true});console.log('v541 paradise ok');
})().catch(e=>{console.error(e);process.exit(1)});
