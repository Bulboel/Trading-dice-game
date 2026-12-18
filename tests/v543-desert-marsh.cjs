// v543 — Le désert d'Alisk et les marais de Filandrin : modules 3D, secours dessiné, terrains branchés partout, eau et lave animées.
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('assert'),{pathToFileURL}=require('url');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),cl=read('assets/clearing-v105.js'),html=read('index.html'),portal=read('assets/portal-v159.js'),kit=read('assets/decor-kit-v541.js');
assert.ok(/TL=\[[^\]]*'paradis','desert','marais'(?:,'mirrhol','vox','forfalla'(?:,'egouts')?)?\]/.test(html)&&html.includes("desert:['feu','vent'],marais:['eau','foudre']"),'Terrains registered with their boosts');
assert.ok(cl.includes("import { createDesert } from './desert-v543.js")&&cl.includes("import { createMarsh } from './marsh-v543.js")&&cl.includes("'LE DÉSERT D’ALISK'")&&cl.includes("'LES MARAIS DE FILANDRIN'")&&cl.includes('if(moving)tickFlow(t)'),'Wired into the 3D board');
assert.ok(portal.includes("['desert','🏜️','Le désert d’Alisk · Feu et Vent']")&&portal.includes("['marais','🐸','Les marais de Filandrin · Eau et Foudre']")&&portal.includes('desert:{text:')&&portal.includes('marais:{text:'),'Terrains in the picker');
assert.ok(read('assets/pvp-online.js').includes("['desert','🏜️','Le désert d’Alisk']")&&read('assets/challenges-v180.js').includes("'paradis','desert','marais'"),'Online and challenges know them');
assert.ok(/export function tickFlow/.test(kit)&&kit.includes("opts.flow")&&kit.includes("hk-flow-"),'Moving water and lava on models');
for(const f of['pyramide','obelisque','puits','roches-sable','divers','arbre-marais','feuillage-marais','nenuphars','lanterne-cosmique','lampadaires','tour','wagonnet','taverne','sapin-enneige','fontaine-majestueuse','pierres-volcaniques'])assert.ok(fs.existsSync(path.join(root,'assets/models-web/decor-'+f+'.glb')),'Model pack '+f);
const ctx=new Proxy({},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):k==='getImageData'?()=>({data:[]}):()=>{},set:()=>true});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
const three=pathToFileURL(path.join(root,'assets/vendor/three/build/three.module.min.js')).href,tmp=fs.mkdtempSync(path.join(os.tmpdir(),'hk-v543-'));
(async()=>{const THREE=await import(three);const rows=12,TOP=.2;
 fs.writeFileSync(path.join(tmp,'terrain-box-v545.js'),read('assets/terrain-box-v545.js').replace("from 'three'","from '"+three+"'"));
 for(const [file,fn] of[['desert-v543.js','createDesert'],['marsh-v543.js','createMarsh']]){
  const out=path.join(tmp,file.replace('.js','.mjs'));fs.writeFileSync(out,read('assets/'+file).replace("from 'three'","from '"+three+"'").replace(/import \{[^}]*\} from '\.\/decor-kit-v541\.js[^']*';/,"const addDecor=()=>Promise.reject(new Error('test')),loadPack=addDecor,decorOr=(b,f)=>f();"));
  const mod=await import(pathToFileURL(out).href);
  for(const software of[false,true]){const world=new THREE.Group(),T=mod[fn](world,software,rows);world.updateMatrixWorld(true);
   const slabs=T.root.children.find(o=>o.isInstancedMesh&&o.count===8*rows);assert.ok(slabs,fn+': one slab per cell');const m=new THREE.Matrix4(),p=new THREE.Vector3(),seen=new Set();
   for(let i=0;i<slabs.count;i++){slabs.getMatrixAt(i,m);p.setFromMatrixPosition(m);const x=Math.round(p.x+3.5),y=Math.round(p.z+(rows-1)/2);assert.ok(Math.abs(p.x-(x-3.5))<1e-6&&Math.abs(p.z-(y-(rows-1)/2))<1e-6&&Math.abs(p.y-TOP)<1e-6,fn+': slab centred and level');seen.add(x+','+y)}
   assert.equal(seen.size,8*rows);
   let meshes=0;T.root.traverse(o=>{if(o.isMesh)meshes++});assert.ok(meshes>15,fn+': drawn scenery present: '+meshes);
   for(const t of[0,1.5,7,11.05])T.update(t,1,true);T.update(9,1,false)}}
 fs.rmSync(tmp,{recursive:true,force:true});console.log('v543 desert & marsh ok');
})().catch(e=>{console.error(e);process.exit(1)});
