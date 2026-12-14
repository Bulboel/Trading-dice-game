#!/usr/bin/env node
/* Notes de version Google Play, tirées des Annonces du jeu (assets/news-v200.js).
   Usage : node scripts/play-whatsnew.cjs <dossier> [langues séparées par des virgules, ex. fr-FR,en-US]
   Écrit <dossier>/whatsnew-<langue> (500 caractères au plus, limite de Google Play). */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),out=process.argv[2]||'distribution/whatsnew',langs=(process.argv[3]||'fr-FR').split(',').map(s=>s.trim()).filter(Boolean);
const src=fs.readFileSync(path.join(root,'assets/news-v200.js'),'utf8'),a=src.indexOf('const NEWS='),b=src.indexOf('\n];',a);
const NEWS=vm.runInNewContext(src.slice(a+'const NEWS='.length,b+3));
let EN={};try{const t=fs.readFileSync(path.join(root,'assets/i18n-en-v316.js'),'utf8');EN=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}catch{}
const clean=s=>String(s).replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
const notes=(tr,head)=>{let txt=head;for(const n of NEWS.slice(0,6)){const line='\n• '+clean(tr(n.title));if((txt+line).length>495)break;txt+=line}return txt};
fs.mkdirSync(out,{recursive:true});
for(const l of langs){const en=l.startsWith('en');const txt=en?notes(s=>EN[s]||s,'What’s new:'):notes(s=>s,'Nouveautés :');fs.writeFileSync(path.join(out,'whatsnew-'+l),txt+'\n');console.log('whatsnew-'+l+' ('+txt.length+' car.)\n'+txt)}
