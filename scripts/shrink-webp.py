"""v561 — Allège les images WebP publiées : ré-encodage à qualité 72 (méthode 4), gardé seulement si le fichier gagne plus de 8 %.
Ignore les petites vignettes (< 20 Ko), les sources lourdes (assets/Models) et les silhouettes détourées (hors paquet).
Usage : python3 scripts/shrink-webp.py [qualité]"""
import io, pathlib, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[1]
Q = int(sys.argv[1]) if len(sys.argv) > 1 else 72

def one(p):
    p = pathlib.Path(p); a = p.stat().st_size
    im = Image.open(p); im.load(); o = io.BytesIO()
    im.save(o, 'WEBP', quality=Q, method=4)
    b = len(o.getvalue())
    if b < a * 0.92: p.write_bytes(o.getvalue()); return a, b
    return a, a

if __name__ == '__main__':
    fs = [str(f) for f in (ROOT / 'assets').rglob('*.webp') if f.stat().st_size >= 20000
          and not any(s in f.parts for s in ('Models', 'cutouts', 'vendor'))]
    with ProcessPoolExecutor() as ex: r = list(ex.map(one, fs, chunksize=4))
    A = sum(x for x, _ in r); B = sum(y for _, y in r)
    print(f'{len(fs)} images : {A/1e6:.1f} Mo → {B/1e6:.1f} Mo')
