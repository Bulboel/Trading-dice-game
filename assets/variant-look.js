/* v212 — Variantes de personnages sans nouveau modèle : le même modèle 3D, rendu en pierre (statue), en métal ou dans une
   autre teinte. Le shader désature la texture puis la colore ; les détails (visage, vêtements) restent visibles.
   look = {kind:'stone'|'metal'|'tint', color:'#rrggbb', amount?:0..1} */
import * as THREE from 'three';
/* v269 — kind « galaxy » (dés Crépitants) : texture de voie lactée procédurale (nébuleuses, bande lumineuse, étoiles scintillantes) calculée sur les UV du personnage ; la luminosité d'origine garde les détails. */
/* v338 — Crépitant v1 retouché (plus de noir, moins de rose : noir / violet / blanc) et Crépitant v2 « émeraude » (noir / vert, éclats dorés).
   Étoiles plus fines : surtout de petits points, quelques-unes un peu plus grosses. */
export const HK_GLSL_FUNCS=`varying vec3 hkPos;uniform float hkTime;float hkH3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float hkN3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hkH3(i),hkH3(i+vec3(1,0,0)),f.x),mix(hkH3(i+vec3(0,1,0)),hkH3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hkH3(i+vec3(0,0,1)),hkH3(i+vec3(1,0,1)),f.x),mix(hkH3(i+vec3(0,1,1)),hkH3(i+vec3(1,1,1)),f.x),f.y),f.z);}float hkF3(vec3 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*hkN3(p);p*=2.03;a*=.5;}return v;}vec3 hkStars(vec3 p,vec3 c1,vec3 c2){vec3 s=vec3(0.);for(int k=0;k<4;k++){float sc=k==0?11.:k==1?22.:k==2?40.:75.;vec3 g=p*sc,id=floor(g),f=fract(g)-.5;float h=hkH3(id+float(k)*17.);float thr=k==0?.94:k==1?.86:k==2?.8:.74;if(h>thr){vec3 o=vec3(hkH3(id+1.7),hkH3(id+3.1),hkH3(id+5.3))-.5;float d=length(f-o*.6);float tw=.55+.45*sin(hkTime*(2.+h*6.)+h*60.);float rad=k==0?.3:k==1?.22:k==2?.17:.14;float st=smoothstep(rad,.0,d)*(.45+.55*tw);vec3 c=mix(c1,c2,hkH3(id+9.));s+=c*st*(k==0?4.:k==1?2.6:k==2?1.8:1.3);}}return s;}`;
/* v484 — Crépitants « nacre pailletée » (d'après les vidéos de référence) : surface nacrée irisée dont la teinte glisse avec l'angle de vue,
   reflets ondulants, paillettes très fines qui scintillent selon le regard et le temps, quelques éclats en étoile.
   kind 3 = nacre lavande / rose / bleu / menthe ; kind 5 = émeraude (vert d'eau, menthe, or pâle). */
const PEARL=(a,b,d,glA,glB,star,deep,sat='1.',ramp=false)=>`{float l=dot(diffuseColor.rgb,vec3(.299,.587,.114));vec3 hp=hkPos;

#ifndef FLAT_SHADED
vec3 Nv=normalize(vNormal);
#else
vec3 Nv=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
#endif
vec3 Vv=normalize(vViewPosition);float fr=1.-abs(dot(Nv,Vv));
 float n1=hkF3(hp*3.4+vec3(0.,hkTime*.05,0.))*.7+hkF3(hp*7.+vec3(3.1,hkTime*.03,0.))*.3,n2=hkF3(hp*6.5+vec3(hkTime*.04,1.7,0.));
 float t=fr*.15+n1*1.6+n2*.5+hp.y*.22+hkTime*.04;vec3 pal=${a}+${b}*cos(6.28318*(t+${d}));pal=mix(vec3(dot(pal,vec3(.3333))),pal,${sat});
 /* v484 — mélange galaxie / nacre : profondeurs sombres (comme avant) et zones de nacre irisée vive */float dk=smoothstep(.40,.72,n1*.85+n2*.35);vec3 pearl=mix(${deep},clamp(pal,0.,1.),dk);${ramp?`/* v486 — dégradé noir → violet → bleu → bleu ciel → blanc */float rv=clamp(smoothstep(.36,.80,n1*.85+n2*.35)*.9+pow(l,.85)*.3-.1+fr*.12,0.,1.);vec3 rc=vec3(0.,0.,.02);rc=mix(rc,vec3(.10,0.,.26),smoothstep(0.,.22,rv));rc=mix(rc,vec3(.40,.06,.92),smoothstep(.22,.40,rv));rc=mix(rc,vec3(.22,.24,1.),smoothstep(.40,.56,rv));rc=mix(rc,vec3(.10,.58,1.),smoothstep(.56,.70,rv));rc=mix(rc,vec3(.55,.88,1.),smoothstep(.70,.84,rv));rc=mix(rc,vec3(1.),smoothstep(.84,1.,rv));pearl=rc;pal=rc;dk=smoothstep(.3,.6,rv);`:''}
 float ca=sin(hp.x*7.+sin(hp.y*6.+hkTime*.9)*1.6)*sin(hp.y*8.-sin(hp.z*5.-hkTime*.7)*1.4+hkTime*.4);float caus=smoothstep(.6,1.,ca)*.5+smoothstep(.88,1.,ca)*.7;
 vec3 gl=vec3(0.);for(int k=0;k<2;k++){vec2 gp=gl_FragCoord.xy/(k==0?2.:4.5);vec2 id=floor(gp),f=fract(gp)-.5;float h=hkH3(vec3(id,float(k)*7.+floor(hp.x*9.)+floor(hp.y*9.)*3.));
  if(h>(k==0?.74:.965)){float tw=pow(.5+.5*sin(hkTime*(3.+h*9.)+h*90.+dot(Nv,vec3(h*9.,h*5.,h*3.))*7.),10.);float d=length(f);
   vec3 c=mix(${glA},${glB},fract(h*13.))*(.7+.5*pal);gl+=c*smoothstep(k==0?.45:.55,0.,d)*tw*(k==0?1.6:3.2);}}
 vec3 st=vec3(0.);{vec3 g=hp*16.,id=floor(g),f=fract(g)-.5;float h=hkH3(id+77.);if(h>.965){vec3 o=vec3(hkH3(id+1.3),hkH3(id+3.9),hkH3(id+5.1))-.5;vec3 q=f-o*.5;float tw=.5+.5*sin(hkTime*(1.6+h*3.)+h*40.);
  float core=smoothstep(.09,0.,length(q));float rays=(smoothstep(.022,0.,abs(q.x))*smoothstep(.34,0.,abs(q.y))+smoothstep(.022,0.,abs(q.y))*smoothstep(.34,0.,abs(q.x)));st=${star}*(core*2.2+rays*.9)*(.45+.55*tw);}}
 float lv=pow(l,.85);vec3 pl=pow(pearl,vec3(2.2));diffuseColor.rgb=pl*(.3+.7*lv);
 totalEmissiveRadiance+=pl*(.16+.22*lv+.12*n2)+pow(${a},vec3(2.2))*caus*.4*dk+gl*2.8+st*2.6;}`;
export const HK_GLSL_MAIN=PEARL('vec3(.44,.30,.90)','vec3(.26,.32,.16)','vec3(.05,.38,.66)','vec3(1.,1.,1.)','vec3(.86,.92,1.)','vec3(1.,.97,1.)','vec3(.05,.01,.16)','1.5',true),
 HK_GLSL_MAIN2=PEARL('vec3(.10,.62,.30)','vec3(.10,.30,.16)','vec3(.35,.50,.62)','vec3(1.,.95,.70)','vec3(.80,1.,.86)','vec3(1.,.93,.62)','vec3(0.,.07,.04)');
const hkTime=(globalThis.__hkGalaxyTime??={value:0});let hkLoop=false;function startGalaxyClock(){if(hkLoop||typeof requestAnimationFrame==='undefined')return;hkLoop=true;const tick=t=>{hkTime.value=t/1000;requestAnimationFrame(tick)};requestAnimationFrame(tick)}
const HK_SKIN=`{vec3 c=diffuseColor.rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),d=mx-mn,h=0.;if(d>.0001){if(mx==c.r)h=mod((c.g-c.b)/d,6.);else if(mx==c.g)h=(c.b-c.r)/d+2.;else h=(c.r-c.g)/d+4.;}h*=60.;float s=mx>0.?d/mx:0.;float lum=dot(c,vec3(.299,.587,.114));float skinM=smoothstep(-4.,8.,h)*(1.-smoothstep(36.,52.,h))*smoothstep(.14,.28,s)*smoothstep(.2,.34,mx);float eyeM=smoothstep(135.,165.,h)*(1.-smoothstep(255.,290.,h))*smoothstep(.12,.26,s)*smoothstep(.04,.14,mx);diffuseColor.rgb=mix(diffuseColor.rgb,hkTint*clamp(lum/.52,.15,1.7),skinM);diffuseColor.rgb=mix(diffuseColor.rgb,hkTint2*clamp(mx/.4,.3,1.8),eyeM);}`;
export function applyLook(root,look){if(!root||!look)return;const kind=look.kind==='stone'?1:look.kind==='metal'?2:look.kind==='galaxy'?3:look.kind==='skin'?4:look.kind==='galaxy2'?5:0,tint=new THREE.Color(kind===4?(look.skin||'#e8b08c'):(look.color||(kind===1?'#b9b1a2':'#ffffff'))),tint2=new THREE.Color(look.eye||'#3a8fd0'),amount=look.amount??(kind===0?.92:1);
 root.traverse(o=>{if(!o.isMesh)return;const list=(Array.isArray(o.material)?o.material:[o.material]).map(m=>{const n=m.clone();
  if(kind===3||kind===5)startGalaxyClock();if(kind===1){n.metalness=0;n.roughness=1}else if(kind===3||kind===5){n.metalness=0;n.roughness=1;n.envMapIntensity=.15}else if(kind===2){n.metalness=.95;n.roughness=.3;n.envMapIntensity=1.4}
  n.onBeforeCompile=sh=>{sh.uniforms.hkTint={value:tint};sh.uniforms.hkTint2={value:tint2};sh.uniforms.hkMix={value:amount};sh.uniforms.hkKind={value:kind};
   sh.uniforms.hkTime=hkTime;if(kind===3||kind===5){sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 hkPos;').replace('#include <begin_vertex>','#include <begin_vertex>\nhkPos=position;')}
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 hkTint;uniform vec3 hkTint2;uniform float hkMix;uniform int hkKind;'+(kind===3||kind===5?HK_GLSL_FUNCS:''))
    .replace('#include <map_fragment>','#include <map_fragment>\n'+(kind===3?HK_GLSL_MAIN:kind===5?HK_GLSL_MAIN2:kind===4?HK_SKIN:'{float l=dot(diffuseColor.rgb,vec3(.299,.587,.114));vec3 g=hkKind==2?vec3(pow(l,.8))*1.35:hkKind==1?vec3(.3+.7*smoothstep(.05,.85,l)):vec3(pow(l,.85))*1.9;diffuseColor.rgb=mix(diffuseColor.rgb,g*hkTint,hkMix);}'))};
  n.customProgramCacheKey=()=>'hk-look-'+kind+'-'+amount+'-'+tint.getHexString()+(kind===4?'-'+tint2.getHexString():'');n.userData.hkLook=true;n.needsUpdate=true;return n});
  o.material=Array.isArray(o.material)?list:list[0]})}
// Approximation pour <model-viewer> (pas de shader personnalisé) : couleur de base, métal et rugosité.
export function applyLookToModelViewer(mv,look){if(!mv?.model||!look)return;const c=new THREE.Color(look.color||(look.kind==='stone'?'#b9b1a2':'#ffffff'));for(const m of mv.model.materials){const p=m.pbrMetallicRoughness;p.setBaseColorFactor([c.r,c.g,c.b,1]);if(look.kind==='stone'){p.setMetallicFactor(0);p.setRoughnessFactor(1)}else if(look.kind==='metal'){p.setMetallicFactor(.95);p.setRoughnessFactor(.3)}}}
