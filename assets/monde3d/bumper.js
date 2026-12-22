// Bumpers des étapes du monde 3D : remplacent les gros points jaunes numérotés.
// Un bumper = socle bas + anneau doré + dôme central + aura arc-en-ciel au sol (un seul maillage additif)
// + fin rayon de lumière pour repérer la prochaine étape de loin.
// Tout se règle dans CFG ; l'état d'une étape ('o' prochaine, 'd' gagnée, 'l' à venir) vient de monde.js.
export const CFG={
  socle:1.6,        // rayon du socle (m)
  aura:3.3,          // rayon extérieur de l'aura
  rayon:.12,         // épaisseur du rayon de lumière
  hauteurRayon:30,
  rayonFondu:[6,15],   // distance du joueur (m) où le rayon est invisible, puis pleinement visible
  etats:{            // k = intensité de l'aura, gold = part de doré (0 = arc-en-ciel pur), dome/anneau = couleurs
    o:{k:1,  gold:0,  rayon:.3,dome:0xffffff,emi:0xff7ad9,anneau:0xffd36a},
    d:{k:.42,gold:.8, rayon:0,  dome:0xe9b949,emi:0x6b4a10,anneau:0xd9a93a},
    l:{k:0,  gold:0,  rayon:0,  dome:0x59606c,emi:0x000000,anneau:0x6b7280}
  }
};

const VERT='varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FRAG='uniform float t,k,gold,boost,R;varying vec2 q;'
 +'vec3 hsv(float h){vec3 p=abs(fract(vec3(h)+vec3(0.,.6667,.3333))*6.-3.);return clamp(p-1.,0.,1.);}'
 +'void main(){float r=length(q),a=atan(q.y,q.x)/6.2832;'
 +'vec3 c=mix(mix(vec3(1.),hsv(a+r*.35-t*.22),.82),vec3(1.,.78,.3),gold);'
 +'float inner=smoothstep(1.45,1.8,r),outer=1.-smoothstep(2.1,R,r);'
 +'float wave=.55+.45*sin(r*4.5-t*2.6);float a2=inner*outer*(.55+.45*wave)*k*(1.+.9*boost);'
 +'a2+=k*(1.-smoothstep(1.55,1.7,r))*.22;' // voile sous le dôme
 +'gl_FragColor=vec4(c*a2,a2);}';
const BEAM_V='varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const BEAM_F='uniform float t,op;varying float y;vec3 hsv(float h){vec3 p=abs(fract(vec3(h)+vec3(0.,.6667,.3333))*6.-3.);return clamp(p-1.,0.,1.);}'
 +'void main(){vec3 c=mix(vec3(1.),hsv(y*.8-t*.15),.9);gl_FragColor=vec4(c,pow(1.-y,1.6)*op);}';

let geo=null;
const G=T=>geo||(geo={
  socle:new T.CylinderGeometry(CFG.socle,CFG.socle*1.08,.26,28),
  anneau:new T.TorusGeometry(CFG.socle*.98,.1,8,32),
  dome:new T.SphereGeometry(.75,16,8,0,Math.PI*2,0,Math.PI/2),
  aura:new T.RingGeometry(0.01,CFG.aura,40,1),
  rayon:new T.CylinderGeometry(CFG.rayon,CFG.rayon*1.6,CFG.hauteurRayon,10,1,true)
});

// clock : objet partagé {value} mis à jour par monde.js à chaque image
export function makeBumper(T,clock){
  const g=new T.Group(),geoms=G(T);
  const socle=new T.Mesh(geoms.socle,new T.MeshLambertMaterial({color:0x232840}));socle.position.y=.1;
  const anneau=new T.Mesh(geoms.anneau,new T.MeshLambertMaterial({color:0xffd36a,emissive:0x33280a}));anneau.rotation.x=Math.PI/2;anneau.position.y=.24;
  const dome=new T.Mesh(geoms.dome,new T.MeshLambertMaterial({color:0xffffff,emissive:0xff7ad9}));dome.position.y=.23;
  const U={t:clock,k:{value:0},gold:{value:0},boost:{value:0},R:{value:CFG.aura}};
  const aura=new T.Mesh(geoms.aura,new T.ShaderMaterial({uniforms:U,vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  aura.rotation.x=-Math.PI/2;aura.position.y=.3;aura.renderOrder=2;
  const BU={t:clock,op:{value:0}};
  const rayon=new T.Mesh(geoms.rayon,new T.ShaderMaterial({uniforms:BU,vertexShader:BEAM_V,fragmentShader:BEAM_F,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false}));
  rayon.position.y=CFG.hauteurRayon/2;rayon.visible=false;rayon.frustumCulled=false;
  g.add(socle,anneau,dome,aura,rayon);
  let st='';
  return{g,
    // état : 'o' prochaine, 'd' gagnée, 'l' à venir
    set(s){if(s===st)return;st=s;const e=CFG.etats[s];U.k.value=e.k;U.gold.value=e.gold;BU.op.value=e.rayon;rayon.visible=e.rayon>0;
      dome.material.color.setHex(e.dome);dome.material.emissive.setHex(e.emi);anneau.material.color.setHex(e.anneau);anneau.material.emissive.setHex(s==='l'?0:0x33280a);aura.visible=e.k>0},
    // dist : distance du joueur ; allume davantage l'aura quand on est dessus
    tick(time,dist){const e=CFG.etats[st];if(!e)return;{const f=Math.min(1,Math.max(0,(dist-CFG.rayonFondu[0])/(CFG.rayonFondu[1]-CFG.rayonFondu[0])));BU.op.value=e.rayon*f*f*(3-2*f);rayon.visible=BU.op.value>.004} // le rayon sert à repérer de loin : il s'efface à l'approche, sinon il voile l'écran
      U.boost.value=Math.max(0,1-dist/3.8)*(st==='o'?1:.4);dome.scale.y=1+.06*Math.sin(time*3);
      if(st==='o')dome.material.emissiveIntensity=.7+.3*Math.sin(time*3)}
  };
}
