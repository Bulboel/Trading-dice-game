# Chapitre II : fonds des salles du palais (images fournies par Jo) -> papier/fond-<id>.webp (1152x648) + entrée « fonds » de sprites.json.
# python3 scripts/monde2d/palais_fonds.py
import json, os
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'monde2d'); S = os.path.join(R, 'sources', 'palais'); OUT = os.path.join(R, 'papier')
meta = json.load(open(os.path.join(R, 'sprites.json')))
for id_ in ['conseil', 'salon', 'salle-a-manger', 'chambre-invites', 'facade-palais', 'guilde-mages', 'trone-fees']:
    im = Image.open(os.path.join(S, id_ + '.png')).convert('RGB').resize((1152, 648), Image.LANCZOS)
    im.save(os.path.join(OUT, f'fond-{id_}.webp'), 'WEBP', quality=86, method=6)
    meta['fonds'][id_] = {'image': f'papier/fond-{id_}.webp', 'w': 1152, 'h': 648, 'k': 3}
json.dump(meta, open(os.path.join(R, 'sprites.json'), 'w'), indent=1); print('PALAIS OK')
