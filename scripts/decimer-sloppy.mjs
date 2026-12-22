import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {prune,dedup} from '@gltf-transform/functions';import {MeshoptSimplifier} from 'meshoptimizer';
await MeshoptSimplifier.ready;const [,,inp,out,ratio]=process.argv;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(inp);
for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives()){
 const pos=p.getAttribute('POSITION'),idx=p.getIndices();let ind=idx?idx.getArray():null;
 if(!ind){ind=new Uint32Array(pos.getCount());for(let i=0;i<ind.length;i++)ind[i]=i}
 const target=Math.max(300,Math.floor(ind.length/3*ratio))*3;
 const [res,err]=MeshoptSimplifier.simplifySloppy(new Uint32Array(ind),pos.getArray(),3,null,target,0.3);
 console.log('tri',ind.length/3,'->',res.length/3,'err',err);
 const nid=doc.createAccessor().setType('SCALAR').setArray(res);p.setIndices(nid);
}
await doc.transform(prune());await io.write(out,doc);
