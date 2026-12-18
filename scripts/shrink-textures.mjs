// v561 — Réduit les textures « normales » et « métal/rugosité » des modèles de personnages à 512 px (la couleur reste à 1024 px).
// Usage : node scripts/shrink-textures.mjs <dossier>   (modules : @gltf-transform/core, @gltf-transform/extensions, meshoptimizer, sharp)
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';import sharp from 'sharp';
import fs from 'node:fs';import path from 'node:path';
const dir=process.argv[2],SIZE=512,Q=70;
await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
let before=0,after=0;
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.glb')&&!f.startsWith('decor-'))){
 const p=path.join(dir,f),doc=await io.read(p);let changed=false;
 for(const m of doc.getRoot().listMaterials())for(const t of [m.getNormalTexture(),m.getMetallicRoughnessTexture()]){
  if(!t)continue;const img=t.getImage();if((await sharp(img).metadata()).width<=SIZE)continue;
  const buf=await sharp(img).resize(SIZE,SIZE,{fit:'inside'}).webp({quality:Q,effort:5}).toBuffer();t.setImage(new Uint8Array(buf)).setMimeType('image/webp');changed=true}
 if(!changed)continue;
 doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
 const a=fs.statSync(p).size;await io.write(p,doc);before+=a;after+=fs.statSync(p).size}
console.log(`${(before/1e6).toFixed(1)} Mo → ${(after/1e6).toFixed(1)} Mo`);
