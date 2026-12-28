// v594 — Allège la mémoire graphique des modèles du monde 3D (assets/monde3d/m).
// Chaque modèle portait 3 textures de 2048 px (≈ 64 Mo en mémoire vidéo) : couleur ramenée à 1024 px (1536 px pour les grandes zones),
// normales et métal/rugosité à 512 px (1024 px pour les grandes zones). Géométrie et noms de nœuds inchangés.
// Usage : node scripts/shrink-monde3d.mjs assets/monde3d/m   (modules : @gltf-transform/core, @gltf-transform/extensions, meshoptimizer, sharp)
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';import sharp from 'sharp';
import fs from 'node:fs';import path from 'node:path';
const dir=process.argv[2];
const ZONES=/^(palais-des-sages|temple-standard|quartier-|salle1-grotte|entree-dassom|entree-mine|emplacement-boss)/;
await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
let before=0,after=0,n=0;
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.glb'))){
 const p=path.join(dir,f),doc=await io.read(p),zone=ZONES.test(f),COL=zone?1536:1024,AUX=zone?1024:512;let changed=false;
 for(const m of doc.getRoot().listMaterials())for(const [t,max,q] of [[m.getBaseColorTexture(),COL,82],[m.getEmissiveTexture(),COL,82],[m.getNormalTexture(),AUX,70],[m.getMetallicRoughnessTexture(),AUX,70],[m.getOcclusionTexture(),AUX,70]]){
  if(!t)continue;const img=t.getImage();if(!img||(await sharp(img).metadata()).width<=max)continue;
  const buf=await sharp(img).resize(max,max,{fit:'inside'}).webp({quality:q,effort:5}).toBuffer();t.setImage(new Uint8Array(buf)).setMimeType('image/webp');changed=true}
 if(!changed)continue;
 if(!doc.getRoot().listExtensionsUsed().some(e=>e.extensionName==='EXT_texture_webp'))doc.createExtension(ALL_EXTENSIONS.find(e=>e.EXTENSION_NAME==='EXT_texture_webp')).setRequired(false);
 doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
 const a=fs.statSync(p).size;await io.write(p,doc);before+=a;after+=fs.statSync(p).size;n++}
console.log(`${n} modèles : ${(before/1e6).toFixed(1)} Mo → ${(after/1e6).toFixed(1)} Mo`);
