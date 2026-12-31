// Articulated 3D reinterpretations of the five existing English Sky Quest portraits.
// Every companion uses the same locomotion anchors and collision envelope.
export const COMPANIONS=Object.freeze({
 scout:'星光探員',dragon:'火焰小龍',ghost_teacher:'幽靈老師',good_student:'背包學霸',galaxy_witch:'銀河女巫'
});
export function resolveCompanion(value){return Object.prototype.hasOwnProperty.call(COMPANIONS,value)?value:'scout'}
export function buildCompanion(id,T,h,scene){
 id=resolveCompanion(id);
 const {group,ball,box,rounded,cyl,tor,line,mesh,mat,starGeometry}=h,PI=Math.PI;
 const hero=group(scene),body=group(hero,0,.55,0),head=group(body,0,.62,.03);
 hero.name='companion-'+id;hero.userData.companion=id;
 const earL=group(head,-.27,.29,-.02),earR=group(head,.27,.29,-.02);
 const arms=[group(body,-.38,.14,0),group(body,.38,.14,0)];
 const feet=[group(hero,-.22,.18,.04),group(hero,.22,.18,.04)];
 const scarfTail=group(body,0,-.06,-.19),eyes=[],extras={};
 const ink='#233149',white='#fff5d9',gold='#ffcc65',cyan='#7fffe9';
 const star=(p,x,y,z,r,c=gold)=>mesh(starGeometry,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.4,emissive:c,emissiveIntensity:.24}),p,x,y,z,r,r,1);
 function cone(p,x,y,z,r,height,color,rot=0){const q=mesh(new T.ConeGeometry(r,height,16),mat(color,.45),p,x,y,z);q.rotation.z=rot;return q}
 function eye(p,x,y,z,clr=ink,w=.077){let e=ball(p,x,y,z,w,.105,.035,clr);eyes.push(e);return e}
 function glint(p,x,y,z){ball(p,x-.016,y+.037,z+.022,.018,.022,.012,'#fff')}
 function pack(color='#b86a3c'){rounded(body,0,-.01,-.32,.61,.67,.30,color);rounded(body,0,-.17,-.49,.47,.28,.12,'#a6523d');for(let x of [-.22,.22]){line(body,[[x,.31,-.09],[x,.19,.24],[x,-.26,.29]],'#e4a36a',.055);box(body,x,-.13,.31,.11,.12,.045,gold)}}
 function limb(skin,boot=skin,glove=skin){for(let a of arms){ball(a,0,-.15,0,.14,.24,.13,skin);ball(a,0,-.34,.04,.145,.14,.13,glove)}for(let f of feet){ball(f,0,.11,0,.145,.22,.14,skin);rounded(f,0,-.055,.07,.34,.23,.44,boot)}}
 function visor(y,color='#28496e'){ball(head,0,y,.30,.43,.31,.24,color);let halo=tor(head,0,y,.47,.35,mat('#53d9ec',.27,.24,.3),false);halo.scale.set(1.18*.35,.85*.35,.35);eye(head,-.155,y,.515,mat(cyan,.25,0,.7),.073);eye(head,.155,y,.515,mat(cyan,.25,0,.7),.073);ball(head,-.20,y+.19,.49,.17,.045,.017,'#93d8f4')}
 function starWand(p){line(p,[[0,-.27,.17],[0,.06,.20],[0,.42,.22]],'#e5b565',.032);star(p,0,.46,.22,.16)}
 function book(p,clr='#365eae'){const g=group(p,0,-.22,.24);g.rotation.z=-.22;rounded(g,0,0,0,.42,.34,.11,clr);box(g,0,0,.067,.36,.29,.025,'#f9d797');rounded(g,0,0,.084,.33,.25,.035,clr);star(g,0,0,.11,.08);return g}
 if(id==='dragon'){
  // Match the original orange, cream and russet adventurer portrait, not a teddy bear.
  const orange='#f46b08',sunny='#ff9413',deep='#b82b18',cream='#ffce87',dark='#54201e',tongue='#f78c8d';
  const skin=mat(orange,.6),belly=mat(cream,.66),ridge=mat(deep,.57);
  // Pear-shaped torso, tall cream bib, compact shoulders with distinct haunches.
  ball(body,0,-.03,-.035,.37,.48,.34,skin);
  ball(body,0,-.035,.245,.285,.405,.16,belly);
  ball(body,0,.33,.085,.27,.22,.26,skin);
  // Backpack has a distinct boxy form, leather piping, strap, and the original blue star patch.
  const bag=group(body,0,-.00,-.32);
  rounded(bag,0,0,-.02,.59,.64,.35,'#96552b');rounded(bag,0,.055,-.208,.48,.46,.10,'#e19a44');
  rounded(bag,0,-.17,-.25,.35,.17,.08,'#85502e');for(const s of [-1,1]){
    rounded(bag,s*.29,-.13,-.02,.14,.31,.30,'#d68a36');
    line(body,[[s*.23,.30,-.21],[s*.24,.29,.12],[s*.28,.075,.26],[s*.24,-.22,.22]],'#9b582d',.052);
    const patch=group(bag,s*.327,.125,-.06);patch.rotation.y=s*PI/2;rounded(patch,0,0,0,.24,.23,.065,'#214b72');star(patch,0,0,.045,.087,'#8ce9ff');
  }
  // Broad skull and long, gently curved T-Rex snout. Lower jaw opens visibly underneath.
  ball(head,0,.035,-.055,.47,.435,.43,skin);
  ball(head,0,.13,.285,.39,.259,.40,skin);
  ball(head,0,.075,.48,.333,.199,.28,skin);
  // Interior is recessed between upper muzzle and arcuate lower jaw instead of a round surface patch.
  ball(head,0,-.145,.23,.31,.192,.306,dark);
  let jaw=ball(head,0,-.291,.36,.332,.111,.345,belly);jaw.rotation.x=-.14;
  let mouthFloor=ball(head,0,-.214,.381,.294,.052,.290,'#8b2539');mouthFloor.rotation.x=-.12;
  ball(head,0,-.190,.494,.202,.044,.178,tongue);
  // Teeth stagger naturally along the curvature, so the smile reads both in front and side views.
  for(let i=0;i<7;i++){
    const a=(i-3)*PI/7, x=.31*Math.sin(a),z=.365+.335*Math.cos(a);
    const upper=cone(head,x,-.060,z,.042,.129,'#fff4d7',PI);upper.rotation.x=.15;
    const lower=cone(head,x*.94,-.210,z*.98,.036,.088,'#fff4d7');lower.rotation.x=-.13;
  }
  for(const s of [-1,1]){
    const face=group(head,s*.325,.157,.16);face.rotation.y=s*.86;
    ball(face,0,0,0,.176,.194,.079,'#9b4326');
    ball(face,0,.01,.041,.151,.171,.065,'#fff8e5');
    const pupil=eye(face,s*.017,.012,.099,'#552b26',.106);pupil.scale.y=.13;pupil.userData.blinkY=.13;
    ball(face,-.038,.064,.142,.047,.052,.018,'#fff');
    ball(face,.053,-.036,.146,.019,.020,.01,'#ffedde');
    let brow=ball(face,0,.191,-.01,.16,.038,.049,'#a64c23');brow.rotation.z=-s*.15;
    ball(head,s*.127,.213,.685,.032,.025,.022,'#663624');
    ball(head,s*.355,-.022,.245,.081,.052,.045,sunny);
    // Warm ivory flecks on the forehead and cheek; distinctive illustrated highlights.
    for(const [a,y,r] of [[.53,.29,.026],[.78,.325,.018],[1.04,.21,.019],[1.2,.35,.022]]){
      ball(head,s*.42*Math.sin(a),y,.02+.37*Math.cos(a),r,r*.8,r*.60,'#ffe2a2');
    }
  }
  // Smooth beveled triangular plates, orange rim and dark russet interior.
  function plate(p,x,y,z,r,tilt=0){
    const sh=new T.Shape();sh.moveTo(-.53,-.31);sh.quadraticCurveTo(-.62,.05,-.18,.66);sh.quadraticCurveTo(.05,.93,.22,.61);sh.quadraticCurveTo(.50,.13,.50,-.30);sh.closePath();
    const geo=new T.ExtrudeGeometry(sh,{depth:.26,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.085,bevelThickness:.07,curveSegments:8});geo.translate(0,0,-.13);
    const m=mesh(geo,ridge,p,x,y,z,r,r,r);m.rotation.y=PI/2;m.rotation.x=tilt;return m;
  }
  for(const [y,z,r,t] of [[.378,.115,.158,.12],[.39,-.075,.19,.12],[.32,-.26,.17,.40],[.20,-.375,.126,.70]])plate(head,0,y,z,r,t);
  for(let i=0;i<2;i++)plate(body,0,.22-i*.20,-.35,.14,.84);
  // Rounded-but-real limbs: two small clawed hands and strong hind legs.
  for(const [i,a] of arms.entries()){
    a.position.set(i===0?-.32:.32,.10,.10);
    ball(a,0,-.11,0,.14,.21,.13,skin);ball(a,0,-.24,.07,.133,.113,.15,skin);
    for(const x of [-.056,.025,.091])ball(a,x,-.28,.18,.033,.042,.054,belly);
  }
  for(const [i,f] of feet.entries()){
    f.position.x=i===0?-.205:.205;ball(f,0,.105,-.029,.185,.245,.185,skin);ball(f,0,-.054,.115,.205,.135,.28,skin);
    for(const x of [-.112,0,.112])ball(f,x,-.048,.335,.047,.047,.074,belly);
  }
  // Tapered upturned tail, smoothly lofted with continuous skin.
  const tail=group(body,0,-.18,-.265);extras.tail=tail;
  const tailPath=new T.CatmullRomCurve3([[0,0,0],[-.05,-.11,-.24],[-.13,-.08,-.53],[-.19,.07,-.78],[-.20,.30,-.94],[-.18,.43,-.985]].map(v=>new T.Vector3(...v)));
  const ts=30,rs=16,pos=[],ix=[];
  for(let i=0;i<=ts;i++){
    const u=i/ts,pt=tailPath.getPointAt(u),t=tailPath.getTangentAt(u),n=new T.Vector3(0,1,0).cross(t).normalize(),b=t.clone().cross(n).normalize(),radius=.205*Math.pow(1-u,.84)+.012;
    for(let j=0;j<=rs;j++){const a=j/rs*PI*2,q=pt.clone().addScaledVector(n,Math.cos(a)*radius).addScaledVector(b,Math.sin(a)*radius);pos.push(q.x,q.y,q.z);if(i<ts&&j<rs){const k=i*(rs+1)+j;ix.push(k,k+1,k+rs+1,k+1,k+rs+2,k+rs+1)}}
  }
  const tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(pos,3));tg.setIndex(ix);tg.computeVertexNormals();mesh(tg,new T.MeshStandardMaterial({color:orange,roughness:.6,side:T.DoubleSide}),tail);
  for(let i=0;i<5;i++){let u=.16+i*.15,q=tailPath.getPointAt(u),r=.14*(1-u)+.045;plate(tail,q.x,q.y+.20*(1-u)+.025,q.z,r,.40+i*.10)}
  for(const s of [-1,1])for(let j=0;j<6;j++){let y=.18-j*.091;ball(body,s*(.345-.02*(j%2)),y,.065,.027,.026,.026,'#ffc263')}
  for(const s of [-1,1]){const side=group(body,s*.35,-.22,.15);side.rotation.y=s*.92;star(side,0,0,.012,.041,'#ffe7a2');star(side,-.06,-.09,.018,.027,'#ffdb86');}
 }else if(id==='scout'){
  const blue='#2759b8',dark='#1b2d64',trim='#58cdea';
  ball(body,0,.02,0,.40,.47,.33,dark);rounded(body,0,.15,.13,.70,.46,.40,blue);star(body,0,.17,.36,.15);rounded(body,0,-.22,.09,.57,.14,.32,trim);pack('#a66543');
  ball(head,0,0,0,.54,.48,.46,blue);ball(head,0,0,.23,.48,.40,.32,'#214284');visor(.015,'#13293e');
  for(let s of [-1,1]){ball(head,s*.48,.02,0,.126,.18,.14,trim);star(head,s*.55,.02,.085,.075,gold)}
  for(let e of [earL,earR]){line(e,[[0,0,0],[0,.17,0],[0,.30,0]],'#87a6db',.035);ball(e,0,.30,0,.075,.075,.075,mat(cyan,.32,0,.65))}
  limb(blue,dark,blue);for(const f of feet){rounded(f,0,-.045,.23,.33,.13,.17,trim);star(f,0,.14,.17,.08,trim)}for(const a of arms){ball(a,0,-.015,.005,.18,.14,.15,trim);rounded(a,0,-.16,.07,.23,.18,.17,blue)}
  starWand(arms[1]);for(let x of [-.16,.17])star(head,x,.29,.32,.055)
 }else if(id==='ghost_teacher'){
  // One continuous flowing constellation cloak, matching the original celestial ghost.
  const top='#91b9ff',bottom='#6f72da',edge='#62bdfa',navy='#18306b',gold2='#e9a82e';
  const rows=[
    [1.03,.012,.01],[.99,.23,.18],[.91,.38,.30],[.76,.465,.385],[.58,.483,.405],[.42,.462,.385],
    [.24,.415,.345],[.07,.426,.327],[-.13,.49,.352],[-.32,.56,.40],[-.48,.66,.445]
  ],N=64,positions=[],colors=[],indices=[];
  const ctop=new T.Color(top),cbottom=new T.Color(bottom);
  for(let i=0;i<rows.length;i++){
    const [y,rx,rz]=rows[i];
    for(let j=0;j<=N;j++){
      const a=j/N*PI*2,flow=Math.pow(i/(rows.length-1),3.0),scallop=(.50+.50*Math.cos(7*a+.4))*flow;
      const x=Math.sin(a)*rx*(1+.032*Math.sin(7*a)*flow),z=Math.cos(a)*rz;
      positions.push(x,y-.135*scallop,z);
      const c=ctop.clone().lerp(cbottom,Math.pow(i/(rows.length-1),.88));c.lerp(new T.Color(edge),.20*Math.pow(Math.abs(Math.sin(a)),7));colors.push(c.r,c.g,c.b);
      if(i<rows.length-1&&j<N){const k=i*(N+1)+j;indices.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}
    }
  }
  // Cap the bottom so the lifted points never show a hollow missing mesh.
  let bottomIndex=positions.length/3;positions.push(0,-.50,0);colors.push(cbottom.r,cbottom.g,cbottom.b);
  for(let j=0;j<N;j++){let k=(rows.length-1)*(N+1)+j;indices.push(k,k+1,bottomIndex)}
  const robe=new T.BufferGeometry();robe.setAttribute('position',new T.Float32BufferAttribute(positions,3));robe.setAttribute('color',new T.Float32BufferAttribute(colors,3));robe.setIndex(indices);robe.computeVertexNormals();
  mesh(robe,new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide,emissive:'#3d4c93',emissiveIntensity:.15}),body);
  // Continuous navy face panel has rounded rectangular silhouette, not a blue spherical helmet.
  const face=group(head,0,.03,.441);
  const fp=[],fi=[],rings=10,sectors=64;
  // Rounded pill-shaped inset is tessellated across its whole curved front.
  for(let i=0;i<=rings;i++)for(let j=0;j<=sectors;j++){
    const r=Math.max(.001,i/rings),a=j/sectors*PI*2,co=Math.cos(a),si=Math.sin(a),
      x=.357*r*Math.sign(co)*Math.pow(Math.abs(co),.60),y=.147*r*Math.sign(si)*Math.pow(Math.abs(si),.60),
      z=.028*(1-r*r)-.065*(x/.357)**2;
    fp.push(x,y,z);
    if(i<rings&&j<sectors){const k=i*(sectors+1)+j;fi.push(k,k+sectors+1,k+1,k+1,k+sectors+1,k+sectors+2)}
  }
  const panelGeo=new T.BufferGeometry();panelGeo.setAttribute('position',new T.Float32BufferAttribute(fp,3));panelGeo.setIndex(fi);panelGeo.computeVertexNormals();
  mesh(panelGeo,mat('#111a3b',.65),face);
  for(let s of [-1,1]){
    let e=eye(face,s*.158,.007,.043,mat('#65f9f2',.4,0,.8),.074);e.scale.y=.108;e.userData.blinkY=.108;
    ball(face,s*.158-.018,.051,.070,.015,.025,.011,'#ddffff');
  }
  // Mortarboard angled like an academic cap, embroidered celestial gold border.
  cyl(head,0,.414,0,.29,.135,navy);cyl(head,0,.358,0,.294,.028,gold2);
  const cap=group(head,0,.535,-.015);cap.rotation.y=PI/4;cap.rotation.z=.07;
  rounded(cap,0,0,0,.91,.073,.81,navy);rounded(cap,0,-.037,0,.92,.027,.82,'#dfa832');rounded(cap,0,.032,0,.873,.03,.773,'#24447f');
  for(const [x,z,r] of [[-.29,.20,.022],[.21,-.26,.030],[.25,.27,.017],[-.06,-.13,.015]]){
    const q=star(cap,x,.061,z,r,'#ffdc9a');q.rotation.x=-PI/2;
  }
  line(cap,[[0,.06,0],[.39,.055,.32],[.46,.02,.36],[.46,-.24,.36]],gold2,.018);ball(cap,0,.072,0,.04,.02,.04,gold2);
  const tassel=group(cap,.46,-.25,.36);star(tassel,0,0,.01,.085,'#ffd568');
  // Purple bow tie and gold-edged navy book featuring the crescent moon.
  for(const s of [-1,1]){const b=ball(body,s*.115,.35,.371,.134,.080,.053,'#7042a5');b.rotation.z=s*.47}ball(body,0,.35,.411,.052,.055,.031,'#bc6fd6');
  arms[0].position.set(-.36,.14,.10);arms[1].position.set(.36,.14,.10);
  for(const [i,a] of arms.entries()){const arm=ball(a,0,-.11,.015,.145,.235,.139,i===0?'#8cb8f4':'#9ebff9');arm.rotation.z=i===0?.14:-.14;ball(a,0,-.29,.072,.13,.104,.11,'#b0d3ff')}
  const bk=group(arms[0],0,-.22,.26);bk.rotation.z=.15;
  rounded(bk,0,0,0,.47,.42,.12,'#bd8325');rounded(bk,0,0,.075,.416,.374,.025,'#1c397b');
  rounded(bk,-.225,0,.035,.058,.42,.135,'#16346d');
  const cres=new T.Shape();cres.absarc(0,0,.114,Math.PI*.30,Math.PI*1.70,false);cres.quadraticCurveTo(-.01,0,.067,.092);
  mesh(new T.ShapeGeometry(cres,20),new T.MeshStandardMaterial({color:'#88c8fa',emissive:'#70baf5',emissiveIntensity:.20,side:T.DoubleSide}),bk,.015,.0,.101);
  for(const [x,y] of [[-.13,.11],[.126,.115],[.13,-.12],[-.12,-.11]])star(bk,x,y,.105,.034,'#ffd66d');
  const wand=group(arms[1],.105,-.10,.17);wand.rotation.z=-.18;
  line(wand,[[0,-.17,0],[0,.10,.025],[.025,.58,.04]],'#d7a643',.026);
  const cresRing=tor(wand,0,.49,.04,.083,'#79d8ff',false);cresRing.rotation.z=PI/4;
  star(wand,.02,.65,.06,.155,'#ffd65c');
  // Stars and constellation traces follow the curved cloth surface on front, sides and back.
  function clothPoint(a,y,extra=.004){
    let i=0;while(i<rows.length-2&&y<rows[i+1][0])i++;
    const [y0,x0,z0]=rows[i],[y1,x1,z1]=rows[i+1],f=T.MathUtils.clamp((y0-y)/(y0-y1),0,1);
    return [Math.sin(a)*(T.MathUtils.lerp(x0,x1,f)+extra),y,Math.cos(a)*(T.MathUtils.lerp(z0,z1,f)+extra)];
  }
  const constellations=[[[-.91,-.20],[-.53,-.06],[-.18,-.28],[.22,-.17],[.47,-.34]],[[.70,.18],[.98,.04],[1.21,-.16],[1.53,-.02]],[[2.25,-.17],[2.71,.08],[3.06,-.14],[3.55,.14],[3.87,-.13]],[[-2.17,.10],[-1.91,-.09],[-1.62,-.28]]];
  for(const pts of constellations){
    for(let i=1;i<pts.length;i++){
      const [a0,y0]=pts[i-1],[a1,y1]=pts[i],curve=[];
      for(let j=0;j<=6;j++){const f=j/6;curve.push(clothPoint(T.MathUtils.lerp(a0,a1,f),T.MathUtils.lerp(y0,y1,f),.010))}
      line(body,curve,'#bfcfff',.005);
    }
    for(const [a,y] of pts){const q=clothPoint(a,y,.016),g=group(body,...q);g.rotation.y=a;star(g,0,0,0,.026,'#e0f7ff')}
  }
  for(let i=0;i<31;i++){
    const a=i*2.399963,y=-.39+((i*17)%31)/31*.71;if(Math.abs(Math.sin(a))<.30&&y>.24)continue;
    const q=clothPoint(a,y,.012);ball(body,...q,.013+i%3*.004,.013+i%3*.004,.015,'#e6f5ff');
  }
  // Ghost floats rather than walking on a pair of blue balls. The invisible feet are locomotion anchors only.
 }else if(id==='good_student'){
  const teal='#229a92',dark='#23686c',skin='#ffd2ac',hair='#70402e',boots='#855441';
  ball(body,0,.015,0,.41,.49,.33,teal);rounded(body,0,.03,.20,.58,.60,.27,'#3bb6a3');pack('#bd7348');star(body,-.20,.23,.35,.10);
  ball(head,0,0,.015,.47,.43,.39,skin);for(let s of [-1,1])ball(head,s*.44,-.035,0,.12,.15,.13,skin);
  ball(head,0,.20,-.09,.51,.35,.39,hair);
  for(let j=0;j<6;j++){let x=-.34+j*.13;let lock=ball(head,x,.31+Math.sin(j*.7)*.13,.22,.17,.19,.23,j%2?'#8d5439':hair);lock.rotation.z=-.52}
  rounded(head,0,.04,.33,.76,.29,.18,'#172b40');for(let x of [-.19,.19]){rounded(head,x,.045,.44,.29,.21,.045,'#4a868d');eye(head,x,.045,.472,mat(cyan,.25,0,.45),.059)}
  ball(head,0,-.115,.36,.07,.055,.045,skin);line(head,[[-.08,-.18,.34],[0,-.205,.37],[.085,-.17,.338]],'#9c543a',.019);
  limb(teal,boots,skin);for(let a of arms)rounded(a,0,-.12,.02,.26,.22,.27,dark);
  let tablet=book(arms[1],'#287c9d');tablet.rotation.z=.20;star(tablet,.09,.06,.12,.05,gold)
 }else{
  const purple='#7750ba',mid='#4d3a94',pink='#d995dc',skin='#ffd1b2';
  ball(body,0,.07,0,.35,.39,.29,mid);
  const skirt=mesh(new T.ConeGeometry(.48,.66,24),mat(purple,.48),body,0,-.21,0);skirt.rotation.z=0;
  for(let i=0;i<6;i++){let a=i*PI/3;let l=ball(body,Math.cos(a)*.28,-.35,Math.sin(a)*.25,.17,.30,.15,i%2?mid:purple);l.rotation.z=-Math.cos(a)*.3}
  cyl(body,0,.02,0,.33,.085,gold);star(body,0,.10,.315,.11);
  ball(head,0,0,0,.45,.42,.37,skin);ball(head,0,.12,-.13,.50,.39,.36,'#633ca3');
  for(let s of [-1,1]){let lock=ball(head,s*.36,-.035,.015,.14,.34,.18,'#985dc5');lock.rotation.z=s*.21;eye(head,s*.16,.015,.342,'#603c78',.075);glint(head,s*.16,.015,.369);ball(head,s*.27,-.10,.29,.08,.045,.03,'#e996a8')}
  line(head,[[-.075,-.16,.327],[0,-.19,.345],[.075,-.15,.327]],'#a46180',.015);
  for(let j=0;j<4;j++){let q=ball(head,-.27+j*.15,.235,.277,.12,.20,.13,'#a16ed2');q.rotation.z=.55}
  let brim=cyl(head,0,.39,0,.68,.075,'#3f2c87');brim.scale.z=.86;
  let hat=cone(head,0,.67,-.02,.43,.58,'#43318c');hat.rotation.z=-.23;let band=cyl(head,0,.45,-.02,.40,.095,'#9f69cf');star(head,-.13,.60,.335,.085,gold);star(head,.17,.425,.47,.06,white);
  limb(purple,'#3f2c73',skin);
  const wings=group(body,0,.04,-.30);extras.wings=wings;
  for(let s of [-1,1]){let g=group(wings,s*.18,.1,0);let wmat=new T.MeshStandardMaterial({color:'#c0baff',transparent:true,opacity:.79,roughness:.23,emissive:'#aa8be8',emissiveIntensity:.26});let w=ball(g,s*.19,.13,-.03,.25,.42,.065,wmat);w.rotation.z=-s*.62;let w2=ball(g,s*.18,-.19,-.015,.21,.25,.055,wmat);w2.rotation.z=s*.5;star(g,s*.16,.17,.035,.066,white)}
  ball(arms[1],0,-.25,.24,.11,.11,.11,mat('#b6e7fc',.22,0,.7));tor(arms[1],0,-.25,.24,.15,gold,false);
 }
 return {hero,body,head,earL,earR,arms,feet,scarfTail,eyes,extras,id};
}
