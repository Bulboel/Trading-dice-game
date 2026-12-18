// v558 — choix du terrain : menu déroulant (plus de vignettes), icône de l'élément favorisé pour les terrains sans logo propre ; égouts entretenus.
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const portal=read('assets/portal-v159.js'),html=read('index.html'),css=read('assets/element-icons-v252.css')+read('assets/skills-v414.css'),news=read('assets/news-v200.js'),eg=read('assets/egouts-v557.js');
assert.ok(portal.includes('class="terrain-dd"')&&portal.includes('role="listbox"')&&portal.includes('aria-haspopup="listbox"'),'dropdown markup');
assert.ok(!portal.includes('tp-item')&&!/terrain-picker|tp-item|tp-ico/.test(css),'old thumbnails gone');
assert.ok(['ArrowDown','ArrowUp','Home','End','Escape','Enter'].every(k=>portal.includes("'"+k+"'")),'keyboard navigation');
assert.ok(portal.includes("<label for=\"tdd-btn\">Terrain</label>")&&portal.includes('id="play-terrain"'),'native select kept as the source of truth');
/* chaque terrain à deux éléments : les deux icônes du menu = les éléments favorisés du moteur ; les autres sans logo propre reprennent le premier */
const boost=eval('('+html.match(/TERRAIN_BOOST=(\{[^}]*\})/)[1]+')');
const T_ELS=eval('('+portal.match(/T_ELS=(\{[^}]*\})/)[1]+')'),ICON_OF=eval('('+html.match(/ICON_OF=(\{[^}]*\})/)[1]+')');
const OWN=['terre','feu','glace','vent','eau','foudre','automne','noel','brumes'];
for(const [t,els] of Object.entries(boost)){if(OWN.includes(t))continue;assert.deepStrictEqual(T_ELS[t],els,'menu icons = boosted elements: '+t);assert.equal(ICON_OF[t],els[0],'single icon = first boosted element: '+t)}
for(const t of['paradis','desert','marais','mirrhol','vox','forfalla','egouts'])assert.ok(T_ELS[t]&&ICON_OF[t],'icons for '+t);
assert.ok(/T_GROUPS=\[\['Neutres'/.test(portal)&&portal.includes("['Événement',['noel']]"),'groups');
/* les égouts : propres, eau claire, un seul rat très rare */
assert.ok(!/fung|moss|slime|rustM/.test(eg.replace(/\/\*[\s\S]*?\*\//,'')),'no moss, slime, fungi or rust');
assert.ok(/RAT_EVERY=\d{3,}/.test(eg)&&(eg.match(/ratG=new THREE\.Group/g)||[]).length===1,'a single, very rare rat');
assert.ok(/waterM=new THREE\.MeshStandardMaterial\(\{[^}]*transparent:true/.test(eg),'clear water');
assert.ok(news.includes("{id:'v558',d:'2026-12-18',title:'Un choix de terrain plus clair'"),'announced');
console.log('v558 terrain menu ok');
