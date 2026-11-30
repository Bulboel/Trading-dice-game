// v476 — Histoire : « ✨ Deck optimal pour ce duel » (terrain + créatures adverses, non sauvegardé) ; dalles neutres dans la couleur du camp.
const fs=require('fs'),assert=require('assert'),path=require('path');const root=path.join(__dirname,'..');
const st=fs.readFileSync(path.join(root,'assets/story-v193.js'),'utf8'),po=fs.readFileSync(path.join(root,'assets/portal-v159.js'),'utf8'),cl=fs.readFileSync(path.join(root,'assets/clearing-v105.js'),'utf8');
assert.ok(st.includes("P()?.optimalDeck?.(du.terrain,du.dice)"),'le deck optimal tient compte du terrain et des dés adverses');
assert.ok(st.includes('value="__optimal"')&&st.includes("go(o?opt:null)"),'option proposée dans le choix du deck');
assert.ok(st.includes("if(!o)P().setPreferredDeck?.(sel.value)"),'le deck optimal n’écrase pas le deck préféré');
assert.ok(st.includes("function duel(part,dice){const d=part.duel,deck=dice?{dice}:P()?.preferredDeck();"),'duel joué avec le deck choisi');
assert.ok(!st.includes('chooseDeck(()=>'),'tous les appels passent le deck choisi');
assert.ok(po.includes('function optimalDeck(terrain=\'\',foe=null)')&&po.includes('optimalDeck:(terrain,foe)=>{const d=optimalDeck(terrain||\'\',foe);return d.length>=10&&legal(d)?d:null}'),'deck optimal légal exposé');
assert.ok(po.includes("n*(beats-.5*beaten)"),'bonus contre les éléments adverses, malus si battu');
assert.ok(cl.includes("neutral=multi||!element,campTint=neutral&&campUi?campUi:''"),'dalles neutres teintées par le camp');
assert.ok(!cl.includes("multi?'#7b5cc4'"),'plus de pastille violette');
console.log('PASS: Story optimal deck (terrain + foe creatures, not saved) and neutral tiles in camp colour.');
