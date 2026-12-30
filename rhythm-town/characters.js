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
  const orange='#f99728',deep='#df5623',cream='#ffe4a5';
  ball(body,0,.02,0,.42,.49,.34,orange);ball(body,0,-.04,.28,.32,.37,.14,cream);pack();
  // Rounded dinosaur cranium, forward-projecting muzzle, open smiling mouth and cheek.
  ball(head,0,.015,.02,.51,.43,.42,orange);ball(head,0,-.065,.36,.42,.27,.30,orange);
  ball(head,0,-.23,.36,.34,.13,.24,cream);ball(head,0,-.12,.552,.285,.125,.097,'#50283a');
  ball(head,0,-.184,.605,.14,.045,.038,'#ed6a78');
  for(let x of [-.16,-.055,.055,.16]){const t=cone(head,x,-.073,.633,.037,.077,white);t.rotation.z=PI}
  for(let x of [-.23,.23]){ball(head,x,.13,.355,.133,.165,.098,white);eye(head,x,.132,.44,ink,.081);glint(head,x,.132,.468);ball(head,x*1.37,-.08,.37,.071,.052,.045,'#f5b75b')}
  for(let x of [-.13,.13])ball(head,x,.04,.63,.041,.032,.025,'#9d4e2a');
  // Short rounded dorsal plates, never rabbit ears.
  for(let i=0;i<4;i++){let z=.13-i*.13,y=.37-Math.max(0,i-1)*.045;let sp=cone(head,0,y+.055,z,.095,.18,deep);sp.rotation.x=-.35}
  limb(orange,orange,orange);for(let f of feet)for(let x of [-.09,0,.09])ball(f,x,-.05,.285,.049,.04,.075,cream);
  for(let a of arms)for(let x of [-.055,.055])ball(a,x,-.39,.125,.039,.053,.035,cream);
  const tail=group(body,0,-.14,-.28);extras.tail=tail;
  line(tail,[[0,0,0],[-.16,-.09,-.27],[-.28,.03,-.52],[-.31,.20,-.69]],orange,.135);
  ball(tail,-.31,.20,-.69,.09,.10,.11,deep);for(let j=0;j<3;j++){let t=cone(tail,-.10-j*.08,-.01+j*.075,-.16-j*.15,.065,.13,deep);t.rotation.z=-.38}
  for(let j=0;j<5;j++)for(let x of [-1,1])ball(body,x*(.36-.018*(j%2)),.3-j*.12,.06,.045,.039,.04,'#fbbd56')
 }else if(id==='scout'){
  const blue='#2759b8',dark='#1b2d64',trim='#58cdea';
  ball(body,0,.02,0,.40,.47,.33,dark);rounded(body,0,.15,.13,.70,.46,.40,blue);star(body,0,.17,.36,.15);rounded(body,0,-.22,.09,.57,.14,.32,trim);pack('#a66543');
  ball(head,0,0,0,.54,.48,.46,blue);ball(head,0,0,.23,.48,.40,.32,'#214284');visor(.015,'#13293e');
  for(let s of [-1,1]){ball(head,s*.48,.02,0,.126,.18,.14,trim);star(head,s*.55,.02,.085,.075,gold)}
  for(let e of [earL,earR]){line(e,[[0,0,0],[0,.17,0],[0,.30,0]],'#87a6db',.035);ball(e,0,.30,0,.075,.075,.075,mat(cyan,.32,0,.65))}
  limb(blue,dark,blue);for(const f of feet){rounded(f,0,-.045,.23,.33,.13,.17,trim);star(f,0,.14,.17,.08,trim)}for(const a of arms){ball(a,0,-.015,.005,.18,.14,.15,trim);rounded(a,0,-.16,.07,.23,.18,.17,blue)}
  starWand(arms[1]);for(let x of [-.16,.17])star(head,x,.29,.32,.055)
 }else if(id==='ghost_teacher'){
  const blue='#a6caff',light='#d9e8ff',purple='#6c4ab8';
  // Solid translucent-looking bell hem with scalloped ends; body remains volumetric.
  ball(body,0,.02,0,.43,.51,.36,blue);ball(body,0,-.22,0,.49,.35,.37,blue);
  for(let i=0;i<8;i++){let a=i*PI/4;let q=ball(body,Math.cos(a)*.35,-.30,Math.sin(a)*.27,.17,.26,.16,blue);q.rotation.z=Math.cos(a)*.22}
  ball(head,0,.015,0,.51,.48,.43,light);ball(head,0,.02,.30,.39,.26,.20,'#3d6497');eye(head,-.14,.025,.484,mat(cyan,.25,0,.55));eye(head,.14,.025,.484,mat(cyan,.25,0,.55));
  cyl(head,0,.47,0,.30,.16,'#304699');let cap=box(head,0,.59,0,.86,.09,.74,'#354b9d');cap.rotation.y=PI/4;line(head,[[0,.63,0],[.43,.62,.04],[.44,.33,.06]],gold,.024);star(head,.44,.30,.07,.10);
  for(let s of [-1,1]){let b=ball(body,s*.12,.35,.32,.15,.10,.07,purple);b.rotation.z=s*.45}ball(body,0,.35,.38,.065,.065,.04,gold);
  for(let a of arms){ball(a,0,-.17,0,.15,.25,.15,light);ball(a,0,-.30,.04,.14,.11,.12,blue)}
  for(let f of feet)ball(f,0,.03,0,.15,.14,.15,blue);
  book(arms[0]);starWand(arms[1]);for(let x of [-.18,.16])star(body,x,-.13,.343,.08,white);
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
