// Hackénia v537 — vérification d'un achat Google Play, sans dépendance : utilisée par index.ts (Supabase Edge Function)
// et par tests/billing-server.cjs (avec de faux appels). Voir docs/monetisation.md.

export const PACKAGE = 'com.hackenia.dicegame';
// kind : ce que l'achat donne ; consumable : l'achat peut être refait (Google le « consomme » après livraison).
export const PRODUCTS = {
  pack_sage: { kind: 'sage', consumable: false },
  pack_elementaire: { kind: 'elementaire', consumable: true },
  soutien_petit: { kind: 'soutien', consumable: true },
  soutien_grand: { kind: 'soutien', consumable: true },
};
const ELS = ['foudre', 'vent', 'terre', 'glace', 'eau', 'feu'];
const API = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/';

export class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }

// Seules les informations utiles et bornées sont gardées : le reste du message envoyé par le jeu est ignoré.
export function cleanMeta(productId, meta) {
  if (PRODUCTS[productId]?.kind !== 'elementaire' || !meta || typeof meta !== 'object') return {};
  const el = ELS.includes(meta.el) ? meta.el : null;
  const dice = Array.isArray(meta.dice) ? meta.dice.filter(n => Number.isInteger(n) && n >= 0 && n < 5000).slice(0, 4) : [];
  return el ? { el, dice } : {};
}

const b64url = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const utf8 = s => new TextEncoder().encode(s);

// Jeton d'accès Google à partir de la clé JSON du compte de service (OAuth 2.0, JWT signé RS256).
export async function googleToken(sa, { fetch, now = () => Date.now(), subtle = globalThis.crypto.subtle }) {
  if (!sa?.client_email || !sa?.private_key) throw new HttpError(500, 'Clé du compte de service Google absente ou incomplète');
  const iat = Math.floor(now() / 1000);
  const head = b64url(utf8(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const body = b64url(utf8(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher', aud: 'https://oauth2.googleapis.com/token', iat, exp: iat + 3600 })));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const key = await subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await subtle.sign('RSASSA-PKCS1-v1_5', key, utf8(head + '.' + body)));
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + head + '.' + body + '.' + b64url(sig),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new HttpError(502, 'Google refuse la clé du compte de service : ' + (j.error_description || j.error || r.status));
  return j.access_token;
}

const purchaseUrl = (productId, token) => API + PACKAGE + '/purchases/products/' + encodeURIComponent(productId) + '/tokens/' + encodeURIComponent(token);

// Accusé de réception (achat unique) ou consommation (achat répétable) : sans l'un ou l'autre sous 3 jours, Google rembourse.
async function finish(productId, token, gp, access, fetch) {
  const P = PRODUCTS[productId];
  if (P.consumable) { if (gp.consumptionState === 1) return true; }
  else if (gp.acknowledgementState === 1) return true;
  const r = await fetch(purchaseUrl(productId, token) + (P.consumable ? ':consume' : ':acknowledge'), { method: 'POST', headers: { authorization: 'Bearer ' + access, 'content-type': 'application/json' }, body: '{}' });
  return r.ok;
}

// deps : fetch, sa (clé JSON du compte de service), db { findPurchase, insertPurchase, insertGrants, grantSage }.
export async function verifyPurchase({ userId, productId, purchaseToken, meta }, deps) {
  const P = PRODUCTS[productId];
  if (!userId) throw new HttpError(401, 'Joueur non connecté');
  if (!P) throw new HttpError(400, 'Produit inconnu');
  if (typeof purchaseToken !== 'string' || !purchaseToken || purchaseToken.length > 4096) throw new HttpError(400, 'Jeton d’achat invalide');
  const { db, fetch } = deps;
  const known = await db.findPurchase(purchaseToken);
  if (known && known.user_id !== userId) throw new HttpError(409, 'Cet achat appartient déjà à un autre joueur');

  const access = await googleToken(deps.sa, deps);
  const r = await fetch(purchaseUrl(productId, purchaseToken), { headers: { authorization: 'Bearer ' + access } });
  if (r.status === 404 || r.status === 410 || r.status === 400) throw new HttpError(400, 'Achat introuvable chez Google');
  if (!r.ok) throw new HttpError(502, 'Google ne répond pas (' + r.status + ')');
  const gp = await r.json();
  if (gp.purchaseState === 2) return { ok: false, pending: true };
  if (gp.purchaseState !== 0) throw new HttpError(400, 'Achat annulé ou remboursé');
  if (gp.obfuscatedExternalAccountId && gp.obfuscatedExternalAccountId !== userId) throw new HttpError(403, 'Cet achat a été fait depuis un autre compte de jeu');

  const quantity = Math.max(1, Math.min(10, Number(gp.quantity) || 1));
  let mine = !!known;
  if (!known) {
    mine = await db.insertPurchase({ purchase_token: purchaseToken, user_id: userId, product_id: productId, order_id: gp.orderId || null, quantity });
    if (!mine) { // un autre appel l'a enregistré au même moment : il s'occupe des droits
      const again = await db.findPurchase(purchaseToken);
      if (again && again.user_id !== userId) throw new HttpError(409, 'Cet achat appartient déjà à un autre joueur');
    }
  }
  // Droits créés une seule fois par jeton (et recréés si un appel précédent s'est arrêté entre les deux écritures).
  if (mine && !(await db.hasGrants(purchaseToken))) {
    const m = cleanMeta(productId, meta);
    await db.insertGrants(Array.from({ length: quantity }, () => ({ user_id: userId, product_id: productId, purchase_token: purchaseToken, meta: m })));
  }
  if (P.kind === 'sage') await db.grantSage(userId);
  const finished = await finish(productId, purchaseToken, gp, access, fetch).catch(() => false);
  return { ok: true, already: !!known, finished, test: gp.purchaseType === 0 };
}
