// Hackénia v537 — Supabase Edge Function « play-purchase » : vérifie un achat Google Play et crée les droits du joueur.
// Déploiement et secret à configurer : voir docs/monetisation.md.
//   Secret requis : GOOGLE_SERVICE_ACCOUNT_JSON (clé JSON du compte de service relié à la Play Console).
//   SUPABASE_URL, SUPABASE_ANON_KEY et SUPABASE_SERVICE_ROLE_KEY sont fournis automatiquement par Supabase.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { verifyPurchase, HttpError } from './core.js';

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, x-client-info, apikey, content-type',
  'access-control-allow-methods': 'POST, OPTIONS',
};
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'content-type': 'application/json' } });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json(405, { error: 'POST uniquement' });
  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const jwt = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const asUser = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { authorization: 'Bearer ' + jwt } } });
    const { data: who } = await asUser.auth.getUser(jwt);
    const userId = who?.user?.id;
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    let sa: unknown = null;
    try { sa = JSON.parse(Deno.env.get('GOOGLE_SERVICE_ACCOUNT_JSON') || 'null'); } catch { sa = null; }
    const body = await req.json().catch(() => ({}));

    const db = {
      async findPurchase(token: string) {
        const { data, error } = await admin.from('play_purchases').select('user_id').eq('purchase_token', token).maybeSingle();
        if (error) throw error; return data;
      },
      async insertPurchase(row: Record<string, unknown>) {
        const { error } = await admin.from('play_purchases').insert(row);
        if (error) { if (error.code === '23505') return false; throw error; } return true;
      },
      async hasGrants(token: string) {
        const { count, error } = await admin.from('purchase_grants').select('id', { count: 'exact', head: true }).eq('purchase_token', token);
        if (error) throw error; return (count || 0) > 0;
      },
      async insertGrants(rows: Record<string, unknown>[]) {
        const { error } = await admin.from('purchase_grants').insert(rows); if (error) throw error;
      },
      async grantSage(user: string) {
        const { error } = await admin.from('premium_grants').upsert({ user_id: user, sage: true, source: 'purchase', granted_at: new Date().toISOString() });
        if (error) throw error;
      },
    };
    const out = await verifyPurchase({ userId, productId: body.productId, purchaseToken: body.purchaseToken, meta: body.meta }, { db, fetch, sa });
    return json(200, out);
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    console.error('play-purchase', status, (e as Error)?.message || e);
    return json(status, { error: (e as Error)?.message || String(e) });
  }
});
