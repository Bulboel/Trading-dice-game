// v537 — online/sql/20-administration.sql dans un vrai PostgreSQL (imitation minimale de Supabase : schéma auth, rôles, auth.uid()).
// Statistiques calculées depuis les sauvegardes existantes, réservées à l'administrateur ; avis envoyés par le joueur,
// limités à 5 par jour, contexte filtré, illisibles par les autres joueurs. Ignoré si PostgreSQL n'est pas installé.
const fs=require('fs'),os=require('os'),path=require('path'),assert=require('assert'),{execFileSync,spawn}=require('child_process');
const bin=['/usr/lib/postgresql/16/bin','/usr/lib/postgresql/15/bin','/usr/lib/postgresql/17/bin'].find(d=>fs.existsSync(d+'/initdb'));
if(!bin){console.log('SKIP: PostgreSQL absent');process.exit(0)}
const root=process.getuid?.()===0,as=root?['runuser','-u','postgres','--']:[];
const run=(cmd,args,opts={})=>execFileSync(as[0]||cmd,as.length?[...as.slice(1),cmd,...args]:args,{stdio:'pipe',...opts}).toString();
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hk-pg-'));if(root)execFileSync('chown',['postgres',dir]);
const port=String(54000+Math.floor(Math.random()*900));let server;
const sql=(q,user='postgres')=>run('/usr/bin/psql',['-h',dir,'-p',port,'-U',user,'-d','postgres','-v','ON_ERROR_STOP=1','-qAt','-c',q]);
const fail=(q,re)=>{try{sql(q)}catch(e){const m=String(e.stderr||e.message);assert.match(m,re);return}assert.fail('aurait dû échouer : '+q)};
(async()=>{try{
 run(bin+'/initdb',['-D',dir+'/data','-U','postgres','-A','trust','-E','UTF8','--no-locale']);
 server=spawn(as[0]||bin+'/postgres',[...(as.length?[...as.slice(1),bin+'/postgres']:[]),'-D',dir+'/data','-k',dir,'-p',port,'-c','listen_addresses='],{stdio:'ignore'});
 for(let i=0;i<50;i++){try{sql('select 1');break}catch{await new Promise(r=>setTimeout(r,200))}}
 sql(`create role anon; create role authenticated; create schema auth;
  create table auth.users (id uuid primary key, created_at timestamptz not null default now(), is_anonymous boolean default true);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  grant usage on schema auth to authenticated, anon; grant execute on function auth.uid() to authenticated, anon;
  create table public.hackenia_admins (user_id uuid primary key);
  create function public.is_hackenia_admin() returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.hackenia_admins where user_id = auth.uid()) $$;
  create table public.player_saves (user_id uuid primary key references auth.users (id) on delete cascade, data jsonb not null, summary jsonb not null default '{}'::jsonb, rev bigint not null default 1, updated_at timestamptz not null default now());
  create table public.premium_grants (user_id uuid primary key references auth.users (id), sage boolean not null default true, source text not null default 'admin');
  create table public.gold_gifts (id bigserial primary key, user_id uuid not null, amount integer not null, claimed_at timestamptz);
  create table public.dice_submissions (id bigserial primary key, status text not null default 'pending');
  insert into public.dice_submissions (status) values ('pending'), ('pending'), ('accepted');`);
 const file=fs.readFileSync(path.join(__dirname,'..','online/sql/20-administration.sql'),'utf8');
 fs.writeFileSync(dir+'/f.sql',file);if(root)execFileSync('chown',['postgres',dir+'/f.sql']);
 run('/usr/bin/psql',['-h',dir,'-p',port,'-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1','-q','-f',dir+'/f.sql']);
 run('/usr/bin/psql',['-h',dir,'-p',port,'-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1','-q','-f',dir+'/f.sql']);// ré-exécutable
 const U=i=>'00000000-0000-0000-0000-'+String(i).padStart(12,'0');
 const players=[
  [1,'40 days','35 days',{onb:'tuto'}],
  [2,'10 days','10 days',{onb:'shop',hero:{name:'Aria'}}],
  [3,'10 days','2 days',{onb:'done',hero:{name:'Bo'},matchStats:{wins:3,losses:2,draws:0},story:{done:{c1p1:true,c1p2:true}}}],
  [4,'3 days','1 hour',{hero:{name:'Cy'},matchStats:{wins:'x',losses:25.7},story:{done:{c1p1:true,c3p2:true,c2p1:false,bonus:true}}}],
  [5,'2 hours','1 hour',{onb:'play',hero:{name:''},matchStats:{wins:1}}]];
 for(const [i,c,u,d] of players)sql(`insert into auth.users (id, created_at) values ('${U(i)}', now() - interval '${c}');
  insert into public.player_saves (user_id, data, summary, updated_at) values ('${U(i)}', '${JSON.stringify(d)}', '{"hero":"${d.hero?.name||''}"}', now() - interval '${u}');`);
 sql(`insert into auth.users (id) values ('${U(99)}'); insert into public.hackenia_admins values ('${U(99)}');`);
 const as_=(uid,q)=>sql(`set role authenticated; select set_config('test.uid', '${uid}', false); ${q}`).split('\n').slice(1).join('\n');
 // Statistiques : réservées à l'administrateur
 assert.throws(()=>as_(U(3),'select public.admin_stats()'),/administrateur/);
 assert.throws(()=>sql('set role anon; select public.admin_stats()'),/permission denied/);
 const S=JSON.parse(as_(U(99),'select public.admin_stats(14)'));
 assert.equal(S.players,5);assert.deepEqual(S.new,{day:1,week:2,month:4});assert.deepEqual(S.active,{day:2,week:3,month:4});
 const F=Object.fromEntries(S.funnel.map(x=>[x.key,x.n]));
 assert.deepEqual(F,{profil:5,heros:3,boutique:3,parcours:2,partie1:3,victoire1:2,parties5:2,parties20:1,parties100:0,histoire1:2,histoire10:0,histoire50:0});
 assert.deepEqual(S.chapters,[{chapter:1,n:2},{chapter:2,n:1},{chapter:3,n:1}],'chapitre max atteint, parties non finies ignorées');
 assert.deepEqual(S.retention.map(r=>[r.days,r.eligible,r.kept]),[[1,4,3],[7,3,1],[30,1,0]]);
 assert.equal(S.daily.length,14);assert.equal(S.daily.at(-1).new,1);assert.equal(S.daily.reduce((t,d)=>t+d.new,0),4);
 assert.ok(!JSON.stringify(S).includes(U(3).slice(-6)),'aucun identifiant de joueur');
 // Avis
 assert.throws(()=>sql(`set role authenticated; select public.send_feedback('avis', 5, 'Super jeu !', '{}')`),/Connexion requise/);
 assert.throws(()=>sql(`set role anon; select public.send_feedback('avis', 5, 'Super jeu !', '{}')`),/permission denied/);
 assert.throws(()=>as_(U(3),`select public.send_feedback('avis', 5, '  a ', '{}')`),/trop court/);
 const id=+as_(U(3),`select public.send_feedback('bug', 9, 'Le dé ne tombe pas', '{"version":"v0.6.76","platform":"android","played":5,"secret":"x","view":{"a":1},"lang":"${'x'.repeat(100)}"}')`);
 assert.ok(id>0);
 as_(U(4),`select public.send_feedback('pirate', 2, '${'é'.repeat(1500)}', '"pas un objet"')`);
 assert.throws(()=>as_(U(3),'select * from public.player_feedback'),/permission denied/);
 assert.throws(()=>as_(U(3),'select * from public.admin_list_feedback()'),/administrateur/);
 const rows=JSON.parse(as_(U(99),`select json_agg(f) from public.admin_list_feedback() f`));
 assert.equal(rows.length,2);const bug=rows.find(r=>r.id===id),other=rows.find(r=>r.id!==id);
 assert.deepEqual([bug.kind,bug.mood,bug.player,bug.status],['bug',null,'Bo','new']);
 assert.deepEqual(Object.keys(bug.context).sort(),['lang','platform','played','version'],'contexte filtré');assert.equal(bug.context.lang.length,60);assert.equal(bug.context.played,'5');
 assert.deepEqual([other.kind,other.mood,other.message.length,JSON.stringify(other.context)],['avis',2,1000,'{}']);
 for(let i=0;i<4;i++)as_(U(3),`select public.send_feedback('idee', 4, 'Idée ${i}', '{}')`);
 assert.throws(()=>as_(U(3),`select public.send_feedback('idee', 4, 'Encore une', '{}')`),/Trop d.avis/);
 as_(U(99),`select public.admin_set_feedback(${id}, 'done')`);assert.throws(()=>as_(U(99),`select public.admin_set_feedback(${id}, 'zzz')`),/Statut inconnu/);
 assert.equal(JSON.parse(as_(U(99),`select json_agg(f) from public.admin_list_feedback('done') f`)).length,1);
 assert.throws(()=>as_(U(3),`select public.admin_set_feedback(${id}, 'delete')`),/administrateur/);
 as_(U(99),`select public.admin_set_feedback(${id}, 'delete')`);assert.equal(JSON.parse(as_(U(99),`select json_agg(f) from public.admin_list_feedback() f`)).length,5);
 // Joueurs : liste enrichie, masquage, masquage des comptes vides
 sql(`insert into auth.users (id, created_at) values ('${U(6)}', now() - interval '5 days'); insert into public.player_saves (user_id, data) values ('${U(6)}', '{"onb":"tuto"}');
  insert into public.premium_grants (user_id, source) values ('${U(3)}', 'purchase'); insert into public.gold_gifts (user_id, amount, claimed_at) values ('${U(3)}', 100, null), ('${U(3)}', 500, null), ('${U(3)}', 50, now());`);
 assert.throws(()=>as_(U(3),'select * from public.admin_players()'),/administrateur/);
 assert.throws(()=>as_(U(3),`select public.admin_hide_player('${U(1)}', 'test')`),/administrateur/);
 assert.throws(()=>as_(U(3),'select * from public.admin_hidden_players'),/permission denied/);
 let P=JSON.parse(as_(U(99),'select json_agg(p) from public.admin_players() p'));
 assert.equal(P.length,6);const p3=P.find(r=>r.user_id===U(3));
 assert.deepEqual([p3.played,p3.wins,p3.parts,p3.chapter,p3.sage,p3.sage_source,p3.hidden,p3.pending_gold,p3.feedback],[5,3,2,1,true,'purchase',null,600,4]);
 assert.ok(P[0].updated_at>=P[5].updated_at,'plus récents d’abord');
 const S1=JSON.parse(as_(U(99),'select public.admin_stats(14)'));assert.equal(S1.players,6);assert.equal(S1.submissions_pending,2);assert.equal(S1.feedback_new,5);assert.equal(S1.hidden,0);
 as_(U(99),`select public.admin_hide_player('${U(4)}', 'moi')`);assert.throws(()=>as_(U(99),`select public.admin_hide_player('${U(4)}', 'zz')`),/Raison inconnue/);
 assert.equal(+as_(U(99),'select public.admin_hide_empty(1)'),2,'joueurs 1 et 6 : vides et arrivés il y a plus d’un jour (le 5 a joué, le 2 a un héros)');
 assert.equal(+as_(U(99),'select public.admin_hide_empty(1)'),0,'déjà masqués');
 P=JSON.parse(as_(U(99),'select json_agg(p) from public.admin_players() p'));
 assert.deepEqual(Object.fromEntries(P.map(r=>[r.user_id.slice(-1),r.hidden])),{1:'vide',2:null,3:null,4:'moi',5:null,6:'vide'});
 const S2=JSON.parse(as_(U(99),'select public.admin_stats(14)'));assert.equal(S2.players,3,'comptes masqués exclus des statistiques');assert.equal(S2.hidden,3);
 as_(U(99),`select public.admin_hide_player('${U(4)}', null)`);assert.equal(JSON.parse(as_(U(99),'select public.admin_stats(14)')).players,4,'réaffiché');
 // v539 — relevé des erreurs (21-erreurs.sql)
 const ef=fs.readFileSync(path.join(__dirname,'..','online/sql/21-erreurs.sql'),'utf8');fs.writeFileSync(dir+'/e.sql',ef);if(root)execFileSync('chown',['postgres',dir+'/e.sql']);
 for(let k=0;k<2;k++)run('/usr/bin/psql',['-h',dir,'-p',port,'-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1','-q','-f',dir+'/e.sql']);
 const rep=(uid,o)=>as_(uid,`select public.report_error('${JSON.stringify(o).replace(/'/g,"''")}'::jsonb)`).trim();
 assert.equal(rep(U(3),{message:'TypeError: x is null',source:'portal.js:12',stack:'at f',version:'0.6.78',platform:'android',lang:'fr',screen:'shop',hits:3}),'t');
 assert.equal(rep(U(4),{message:'TypeError: x is null',source:'portal.js:12',version:'0.6.77',platform:'evil',lang:'de'}),'t');
 assert.equal(rep(U(4),{message:'   '}),'f','message vide refusé');
 assert.equal(rep(U(5),{message:'x'.repeat(900),source:'a.js:1'}),'t');
 for(let k=0;k<29;k++)rep(U(5),{message:'spam '+k});assert.equal(rep(U(5),{message:'de trop'}),'f','30 par jour au plus');
 assert.throws(()=>as_(U(3),'select * from public.client_errors'),/permission denied/);
 assert.throws(()=>as_(U(3),'select public.admin_errors(7)'),/Réservé/);
 let E=JSON.parse(as_(U(99),'select public.admin_errors(7)'));const e1=E[0];
 assert.equal(e1.message,'TypeError: x is null');assert.equal(e1.hits,4);assert.equal(e1.players,2);assert.deepEqual(e1.versions.sort(),['0.6.77','0.6.78']);assert.deepEqual(e1.platforms,['android']);
 assert.ok(E.some(e=>e.message.length===300),'message tronqué à 300');
 assert.equal(+as_(U(99),`select public.admin_clear_errors('TypeError: x is null','portal.js:12')`),2);
 assert.equal(JSON.parse(as_(U(99),'select public.admin_errors(7)')).some(e=>e.message==='TypeError: x is null'),false);
 assert.ok(+as_(U(99),'select public.admin_clear_errors()')>=30,'tout effacer');
 console.log('PASS: administration — erreurs des joueurs (envoi limité, regroupées, admin seul), joueurs (liste, masquage, comptes vides), statistiques depuis les sauvegardes (admin seul, entonnoir, chapitres, retour J1/J7/J30, nouveaux joueurs) et avis (5 par jour, contexte filtré, privés).');
}catch(e){console.error(e.stderr?.toString()||e);process.exitCode=1}finally{try{server?.kill()}catch{}setTimeout(()=>{try{fs.rmSync(dir,{recursive:true,force:true})}catch{}},300)}})();
