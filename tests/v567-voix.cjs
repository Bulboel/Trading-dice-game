const fs=require('fs'),assert=require('assert');
const s=fs.readFileSync('assets/settings-v171.js','utf8'),p=fs.readFileSync('assets/portal-v159.js','utf8');
assert(s.includes('voices:true')&&s.includes('voices:s.voices!==false')&&s.includes('if(settings.voices===false)return false'));
assert(p.includes('name="voices"'));
console.log('v567 ok');
