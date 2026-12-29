"""Portraits de dialogue des chapitres VI et VII (Erevan, Bosco, le perroquet, la licorne, Orven, le maître d'armes).
Sources : assets/story/emo/*.webp (chibis détourés de l'histoire). Sortie : assets/monde2d/emotions/<id>-<pose>.webp + <id>-liste.json.
Usage : python3 scripts/monde2d/portraits_ch6_7.py   (PIL)"""
import json, os
from PIL import Image
RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(RACINE, 'assets/story/emo/'); OUT = os.path.join(RACINE, 'assets/monde2d/emotions/')
# id -> [(fichier, pose)] ; poses lues par le moteur : neutre, parle, joyeux, reflechit, surpris, peur, triste, colere, furieux, tire, fier, etourdi
POSES = {
  'erevan': [('erevan-1', 'parle'), ('erevan-2', 'reflechit'), ('erevan-3', 'furieux'), ('erevan-4', 'neutre'), ('erevan-5', 'surpris'), ('erevan-6', 'etourdi')],
  'bosco': [('bosco-1', 'peur'), ('bosco-2', 'joyeux'), ('bosco-3', 'surpris'), ('bosco-4', 'neutre')],
  'perroquet': [('perroquet-1', 'joyeux'), ('perroquet-2', 'neutre'), ('perroquet-3', 'parle'), ('perroquet-4', 'surpris')],
  'licorne': [('licorne-1', 'joyeux'), ('licorne-2', 'neutre'), ('licorne-3', 'parle'), ('licorne-7', 'peur')],
  'orven': [('orven-1', 'neutre'), ('orven-2', 'parle'), ('orven-3', 'tire')],
  'maitre-armes': [('maitre-d-armes-1', 'neutre'), ('maitre-d-armes-2', 'fier'), ('maitre-d-armes-3', 'colere'), ('maitre-d-armes-4', 'reflechit'), ('maitre-d-armes-5', 'surpris'), ('maitre-d-armes-6', 'etourdi')],
}
for id, liste in POSES.items():
    for f, pose in liste:
        im = Image.open(SRC + f + '.webp').convert('RGBA'); bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox(); im = im.crop(bb)
        h = 440; im = im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)   # même échelle que les autres portraits (hauteur 400-560)
        im.save(f'{OUT}{id}-{pose}.webp', 'WEBP', quality=88, method=6)
    json.dump([p for _, p in liste], open(f'{OUT}{id}-liste.json', 'w'), ensure_ascii=False)
print('ok')
