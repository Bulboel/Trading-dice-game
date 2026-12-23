// Découpe un pack (un seul maillage, plusieurs objets) en pièces : une pièce par ensemble de triangles connectés.
// Chaque pièce devient son propre nœud « piece-NNN » (maillage propre, sommets recentrés sur le centre de la pièce,
// translation du nœud = position d'origine : le pack se recompose à l'identique). La texture reste partagée.
// Usage : node scripts/decouper-pack-3d.mjs <pack.glb> <sortie.glb> [seuil=60] (les composantes de moins de 3 × seuil triangles sont écartées)
// (à lancer avec @gltf-transform/core et @gltf-transform/extensions installés, p. ex. depuis un dossier d'outils)
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {dequantize,prune} from '@gltf-transform/functions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
await MeshoptEncoder.ready;
const [,,inp,out,minT='60']=process.argv;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const doc=await io.read(inp);await doc.transform(dequantize());
const root=doc.getRoot(),mesh=root.listMeshes()[0],prim=mesh.listPrimitives()[0],mat=prim.getMaterial();
const attrs={};for(const s of prim.listSemantics())attrs[s]=prim.getAttribute(s);
const P=attrs.POSITION.getArray(),I=prim.getIndices().getArray(),n=attrs.POSITION.getCount();
// soudure par position
const map=new Map(),rep=new Uint32Array(n);let u=0;
for(let i=0;i<n;i++){const k=Math.round(P[3*i]*1e4)+','+Math.round(P[3*i+1]*1e4)+','+Math.round(P[3*i+2]*1e4);let r=map.get(k);if(r===undefined){r=u++;map.set(k,r)}rep[i]=r}
const par=new Int32Array(u).map((_,i)=>i);const find=a=>{while(par[a]!==a){par[a]=par[par[a]];a=par[a]}return a};
for(let t=0;t<I.length;t+=3){const a=find(rep[I[t]]),b=find(rep[I[t+1]]),c=find(rep[I[t+2]]);par[b]=a;par[find(c)]=a}
const comps=new Map();for(let t=0;t<I.length;t+=3){const r=find(rep[I[t]]);if(!comps.has(r))comps.set(r,[]);comps.get(r).push(t)}
const list=[...comps.values()].filter(c=>c.length/3>=Number(minT)).sort((a,b)=>b.length-a.length);
console.log('composantes',comps.size,'gardées',list.length);
const buf=root.listBuffers()[0],scene=root.listScenes()[0];
for(const nd of root.listNodes())nd.dispose();
let k=0;const info=[];
for(const tris of list){
 const vm=new Map(),verts=[];const idx=new Uint32Array(tris.length*3);
 tris.forEach((t,j)=>{for(let c=0;c<3;c++){const v=I[t+c];let nv=vm.get(v);if(nv===undefined){nv=verts.length;verts.push(v);vm.set(v,nv)}idx[3*j+c]=nv}});
 let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const v of verts)for(let c=0;c<3;c++){mn[c]=Math.min(mn[c],P[3*v+c]);mx[c]=Math.max(mx[c],P[3*v+c])}
 const ctr=[(mn[0]+mx[0])/2,mn[1],(mn[2]+mx[2])/2]; // centre au sol
 const np=doc.createPrimitive().setMaterial(mat).setIndices(doc.createAccessor().setType('SCALAR').setArray(idx).setBuffer(buf));
 for(const [s,acc] of Object.entries(attrs)){const sz=acc.getElementSize(),src=acc.getArray(),arr=new Float32Array(verts.length*sz);
  verts.forEach((v,i)=>{for(let c=0;c<sz;c++){let x=src[v*sz+c];if(s==='POSITION')x-=ctr[c];arr[i*sz+c]=x}});
  np.setAttribute(s,doc.createAccessor().setType(acc.getType()).setArray(arr).setBuffer(buf))}
 k++;const name='piece-'+String(k).padStart(3,'0');
 const m=doc.createMesh(name).addPrimitive(np);const nd=doc.createNode(name).setMesh(m).setTranslation(ctr);scene.addChild(nd);
 info.push({name,tri:tris.length,size:[+(mx[0]-mn[0]).toFixed(3),+(mx[1]-mn[1]).toFixed(3),+(mx[2]-mn[2]).toFixed(3)]});
}
mesh.dispose();await doc.transform(prune());
await io.write(out,doc);
console.log(JSON.stringify(info));
