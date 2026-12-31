// Garde-fou : une partie placée dans histoire.json ne doit jamais disparaître (v604 avait perdu 11 parties du chapitre IV à une fusion).
// Pour retirer volontairement une partie : la retirer aussi de tests/parties-2d-attendues.json.
const fs=require('fs'),assert=require('assert');
const H=JSON.parse(fs.readFileSync('assets/monde2d/histoire.json','utf8')).parties;
const att=JSON.parse(fs.readFileSync('tests/parties-2d-attendues.json','utf8'));
const perdues=att.filter(id=>!(id in H));
assert(!perdues.length,'parties disparues de histoire.json : '+perdues.join(', '));
console.log('v609 parties présentes ok :',att.length,'attendues,',Object.keys(H).length,'placées');
