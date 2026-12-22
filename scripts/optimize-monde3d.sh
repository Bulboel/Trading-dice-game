#!/bin/sh
# Allège les modèles bruts du monde 3D (millions de triangles, textures 4k–8k) :
# simplification, textures WebP 1024 px, géométrie compressée (meshopt).
# Usage : scripts/optimize-monde3d.sh "<source.glb>" <nom-publié> <ratio-triangles>
# Sortie : assets/monde3d/m/<nom-publié>.glb   (outil : npx @gltf-transform/cli@4.5.1)
set -e
OUT="$(dirname "$0")/../assets/monde3d/m/$2.glb"
npx --yes @gltf-transform/cli@4.5.1 optimize "$1" "$OUT" --simplify true --simplify-ratio "$3" --simplify-error 0.02 --compress meshopt --texture-compress webp --texture-size 1024
