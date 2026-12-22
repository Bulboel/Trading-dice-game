#!/bin/sh
# Allègement « qualité » (v2) : budget de triangles généreux, textures WebP 2048 px, erreur de simplification faible.
# Pour les modèles vus de près (maisons, étals, coffres, meubles). Le modèle léger d'avant devient <nom>-lod.glb (lointain).
# Usage : scripts/optimize-monde3d-qualite.sh "<source.glb>" <nom-publié> <ratio-triangles> [taille-texture=2048]
set -e
OUT="$(dirname "$0")/../assets/monde3d/m/$2.glb"
npx --yes @gltf-transform/cli@4.5.1 optimize "$1" "$OUT" --simplify true --simplify-ratio "$3" --simplify-error 0.005 --compress meshopt --texture-compress webp --texture-size "${4:-2048}"
