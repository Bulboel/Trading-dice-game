// Allège un modèle dont les îlots de texture sont trop fragmentés pour être décimés (maillage soudé par position, couleur de la texture reportée sur les sommets, texture supprimée).
// Usage : node scripts/decimer-couleurs-sommets.mjs <source.glb> <sortie.glb> <triangles-cibles>, puis scripts/optimize-monde3d.sh sur la sortie avec le ratio 1.
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {prune} from '@gltf-transform/functions';import {MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';
await MeshoptSimplifier.ready;const [,,inp,out,target]=process.argv;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(inp);
const mat=doc.getRoot().listMaterials()[0];const tex=mat.getBaseColorTexture();
const {data,info}=await sharp(Buffer.from(tex.getImage())).removeAlpha().raw().toBuffer({resolveWithObject:true});const W=info.width,H=info.height;
const srgb2lin=c=>Math.pow(c/255,2.2);
for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives()){
 const pos=p.getAttribute('POSITION'),P=pos.getArray(),n=pos.getCount(),idx=p.getIndices().getArray(),UV=p.getAttribute('TEXCOORD_0').getArray(),N=p.getAttribute('NORMAL').getArray();
 const map=new Map(),rep=new Uint32Array(n),first=[];const q=1e4;
 for(let i=0;i<n;i++){const k=Math.round(P[3*i]*q)+','+Math.round(P[3*i+1]*q)+','+Math.round(P[3*i+2]*q);let u=map.get(k);if(u===undefined){u=first.length;first.push(i);map.set(k,u)}rep[i]=u}
 const U=first.length;const UP=new Float32Array(U*3),UN=new Float32Array(U*3),C=new Float64Array(U*3),cnt=new Float64Array(U);
 first.forEach((o,u)=>{UP.set(P.subarray(3*o,3*o+3),3*u);UN.set(N.subarray(3*o,3*o+3),3*u)});
 for(let i=0;i<n;i++){const u=rep[i];const x=Math.min(W-1,Math.max(0,Math.floor((UV[2*i]%1+1)%1*W))),y=Math.min(H-1,Math.max(0,Math.floor((UV[2*i+1]%1+1)%1*H)));const o=(y*W+x)*3;C[3*u]+=data[o];C[3*u+1]+=data[o+1];C[3*u+2]+=data[o+2];cnt[u]++}
 const wi=new Uint32Array(idx.length);for(let i=0;i<idx.length;i++)wi[i]=rep[idx[i]];
 const [res]=MeshoptSimplifier.simplify(wi,UP,3,Number(target)*3,0.05);
 // compact
 const re=new Map(),list=[];const oi=new Uint32Array(res.length);for(let i=0;i<res.length;i++){let v=re.get(res[i]);if(v===undefined){v=list.length;list.push(res[i]);re.set(res[i],v)}oi[i]=v}
 const NP=new Float32Array(list.length*3),NN=new Float32Array(list.length*3),NC=new Float32Array(list.length*4);
 list.forEach((u,k)=>{NP.set(UP.subarray(3*u,3*u+3),3*k);NN.set(UN.subarray(3*u,3*u+3),3*k);for(let c=0;c<3;c++)NC[4*k+c]=srgb2lin(C[3*u+c]/cnt[u]);NC[4*k+3]=1});
 const buf=doc.getRoot().listBuffers()[0];
 p.setAttribute('POSITION',doc.createAccessor().setType('VEC3').setArray(NP).setBuffer(buf));
 p.setAttribute('NORMAL',doc.createAccessor().setType('VEC3').setArray(NN).setBuffer(buf));
 p.setAttribute('COLOR_0',doc.createAccessor().setType('VEC4').setArray(NC).setBuffer(buf));
 p.setAttribute('TEXCOORD_0',null);p.setIndices(doc.createAccessor().setType('SCALAR').setArray(oi).setBuffer(buf));
 console.log('verts',list.length,'tri',oi.length/3);
}
mat.setBaseColorTexture(null);mat.setNormalTexture(null);mat.setMetallicRoughnessTexture(null);mat.setOcclusionTexture(null);mat.setEmissiveTexture(null);mat.setMetallicFactor(0);mat.setRoughnessFactor(0.8);
await doc.transform(prune());await io.write(out,doc);
