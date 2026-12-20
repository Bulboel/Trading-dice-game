const fs=require('fs'),assert=require('assert');
const p=fs.readFileSync('assets/portal-v159.js','utf8'),q=fs.readFileSync('online/sql/23-offre-sage.sql','utf8');
assert(p.includes("sb.rpc('claim_sage_offer')")&&p.includes('await claimSageOffer(sb)'));
assert(q.includes('max_slots integer not null default 1000')&&q.includes('created < o.start_at')&&q.includes("'offre'")&&q.includes('pg_advisory_xact_lock'));
console.log('v575 ok');
