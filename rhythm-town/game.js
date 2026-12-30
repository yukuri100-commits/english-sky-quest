import * as T from './three.module.min.js';
import {beatTiming,poseTargets,contactSurface} from './visual.js';
import {QUESTIONS, QuizProgress} from './quiz.js';
import {ChaseCamera} from './camera.js';
import {ManualRunner,bindControls,balloonDisplay} from './manual.js';
import {path as motionPath,padBase as sharedPadBase,roofs,carrierPoint,dock,stations,stages,TRAMPOLINE,TRAMPOLINES,SLIDE,slideSurface,bounceCompression,zipFlex,slidePosts,STATION_RX,PAD_RX,TRAFFIC_COUNT,trafficX} from './motion.js';
const S=Math.sin,C=Math.cos,PI=Math.PI,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
const el=id=>document.getElementById(id), stage=el('stage');const size=()=>({w:stage.clientWidth||innerWidth,h:stage.clientHeight||innerHeight});
function returnHome(){try{sessionStorage.removeItem('skyQuest15FullRun');sessionStorage.removeItem('skyQuest16FullRun')}catch{}location.href='../index.html'}
function show3DError(){el('intro').classList.add('hidden');el('quiz').classList.add('hidden');el('error').style.display='grid';el('retry3d').onclick=()=>location.reload();el('error-home').onclick=returnHome}
let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch(e){show3DError()}
if(renderer){
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(size().w,size().h);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;stage.append(renderer.domElement);
const scene=new T.Scene();scene.background=new T.Color('#b6bddf');scene.fog=new T.FogExp2('#d8b4cc',.018);
const camera=new T.PerspectiveCamera(43,size().w/size().h,.1,160);const chase=new ChaseCamera(camera);
scene.add(new T.HemisphereLight('#fff2dc','#6574a4',1.85));const sun=new T.DirectionalLight('#ffd2a2',3.0);sun.position.set(-12,23,12);scene.add(sun);const fill=new T.DirectionalLight('#a1cdff',1.5);fill.position.set(9,8,-14);scene.add(fill);const rimLight=new T.DirectionalLight('#ffe3ab',2.1);rimLight.position.set(-5,8,-7);scene.add(rimLight);
let rand=202712;function rnd(){rand=(Math.imul(1664525,rand)+1013904223)>>>0;return rand/4294967296}
const palette=['#e55e83','#f39b55','#369eae','#9978cf','#f4cb56','#547bbf','#e86b68','#62b981'];
const mats=new Map();function mat(c,rough=.7,metal=0,emit=0){let k=[c,rough,metal,emit].join('|');if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal,emissive:emit?c:0x000000,emissiveIntensity:emit}));return mats.get(k)}
const gb=new T.BoxGeometry(1,1,1),gs=new T.SphereGeometry(1,24,16),gc=new T.CylinderGeometry(1,1,1,24),gt=new T.TorusGeometry(1,.085,10,48);
const roundedGeo=new T.BoxGeometry(1,1,1,6,6,6);{const a=roundedGeo.attributes.position,inner=.39,r=.11;for(let i=0;i<a.count;i++){const p=new T.Vector3(a.getX(i),a.getY(i),a.getZ(i));let q=p.clone().clampScalar(-inner,inner),d=p.sub(q);if(d.lengthSq()>0)d.normalize().multiplyScalar(r);q.add(d);a.setXYZ(i,q.x,q.y,q.z)}roundedGeo.computeVertexNormals()}
function rounded(p,x,y,z,w,h,d,c){return mesh(roundedGeo,typeof c==='string'?mat(c,.35):c,p,x,y,z,w,h,d)}
function mesh(g,m,parent,x=0,y=0,z=0,sx=1,sy=1,sz=1){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o}
function box(p,x,y,z,w,h,d,c){return mesh(gb,typeof c==='string'?mat(c):c,p,x,y,z,w,h,d)}
function ball(p,x,y,z,sx,sy,sz,c){return mesh(gs,typeof c==='string'?mat(c,.44):c,p,x,y,z,sx,sy,sz)}
function cyl(p,x,y,z,r,h,c,rz=0){const o=mesh(gc,typeof c==='string'?mat(c):c,p,x,y,z,r,h,r);o.rotation.z=rz;return o}
function tor(p,x,y,z,r,c,flat=true){const o=mesh(gt,typeof c==='string'?mat(c,.4,0,.25):c,p,x,y,z,r,r,r);if(flat)o.rotation.x=PI/2;return o}
function group(p,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function line(p,points,color,r=.035){const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));return mesh(new T.TubeGeometry(path,Math.max(16,points.length*5),r,7,false),mat(color),p)}
const world=group(scene);
const skyGeo=new T.SphereGeometry(135,32,24);const sky= new T.Mesh(skyGeo,new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color('#7586b9')},bottom:{value:new T.Color('#ffc5a0')},mid:{value:new T.Color('#d5b7d9')}},vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;uniform vec3 top,bottom,mid;void main(){float h=normalize(v).y;vec3 c=mix(bottom,mid,smoothstep(-.15,.38,h));c=mix(c,top,smoothstep(.3,.95,h));gl_FragColor=vec4(c,1.);}'}));scene.add(sky);
let moon=ball(scene,0,0,0,5,5,5,new T.MeshBasicMaterial({color:'#fff0ca',fog:false}));moon.position.set(0,27,-66);
const cloudList=[];for(let i=0;i<22;i++){const g=group(scene,-22+i*12,20+rnd()*12,-23-rnd()*24);let w=3+rnd()*3;for(let j=0;j<5;j++){ball(g,(j-2)*w*.44,S(j)*.4,0,w*.55,1.2+rnd()*.6,1.45,mat('#faf0e8',.95))}cloudList.push({g,x:g.position.x,s:rnd()*.7+.15})}
const route=stations.map(([x,y],i)=>({x,y,z:0,title:i===0?'屋頂起點':stages[i-1]?.[0]}));
const segments=stages.map(([name,en,duration,mode,steps])=>({name,en,duration,mode,steps}));
const total=segments.reduce((s,m)=>s+m.duration+1.2,0);
function texFacade(color,w,h,style=0,back=0){const cv=document.createElement('canvas');cv.width=384;cv.height=512;const ctx=cv.getContext('2d');let gradient=ctx.createLinearGradient(0,0,384,512);gradient.addColorStop(0,color);gradient.addColorStop(1,'#9b678b');ctx.fillStyle=gradient;ctx.fillRect(0,0,384,512);const rows=Math.max(3,Math.round(h/1.65)),cols=Math.max(2,Math.round(w/1.55)),rh=512/rows,cw=384/cols;
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}function rr(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();ctx.fill()}
 if(style%3===0){ctx.strokeStyle='#6738542d';ctx.lineWidth=2;for(let j=0;j<38;j++){let yy=j*14;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(384,yy);ctx.stroke();for(let k=0;k<13;k++){let xx=k*32+(j%2)*16;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx,yy+14);ctx.stroke()}}}else {for(let k=0;k<cols;k++){rect(k*cw-2,0,4,512,'#fff1da30');rect(k*cw+4,0,2,512,'#704b722a')}for(let j=0;j<rows;j++)rect(0,j*rh+2,384,3,'#ffe2c550')}
 for(let row=0;row<rows-1;row++)for(let col=0;col<cols;col++){let x=col*cw+cw*.17,y=row*rh+rh*.15,ww=cw*.66,hh=rh*.63,lit=rnd()>.36;rr(x-5,y-5,ww+10,hh+10,style%3===1?9:3,'#534364');let g=ctx.createLinearGradient(0,y,0,y+hh);g.addColorStop(0,lit?'#ffedb8':'#a8e3e7');g.addColorStop(1,lit?'#e9ab65':'#5282b4');rr(x,y,ww,hh,style%3===1?9:2,g);rect(x+ww*.07,y+hh*.08,ww*.29,hh*.82,'#ffffff35');rect(x+ww*.48,y,ww*.06,hh,'#75688baa');rect(x,y+hh*.47,ww,hh*.06,'#75688baa');rect(x-5,y+hh+2,ww+10,4,'#ffe1b8');if((row+col+style)%4===0){rect(x-1,y+hh-3,ww+2,7,'#ca8264');for(let k=0;k<4;k++){ctx.fillStyle=k%2?'#f6c65c':'#62ad78';ctx.beginPath();ctx.ellipse(x+ww*(.12+k*.25),y+hh-6,ww*.10,5,0,0,PI*2);ctx.fill()}}if(style%3===2&&row%2===0){rect(x-7,y-2,4,hh+4,'#ffddb3a0');rect(x+ww+3,y-2,4,hh+4,'#ffddb3a0')}}
 // Street level: miniature shopfronts and striped awnings built into the facade.
 let sy=512-rh;rect(0,sy,384,rh,'#6e637f');for(let j=0;j<3;j++){let x=11+j*126;rr(x,sy+rh*.32,108,rh*.58,5,'#4f5371');rr(x+6,sy+rh*.36,96,rh*.52,3,'#f4b97b');rect(x+50,sy+rh*.36,4,rh*.52,'#755e79');for(let k=0;k<6;k++)rect(x+k*18,sy+rh*.16,18,rh*.21,k%2?'#fff0c9':['#e97d8f','#5fc0b2','#dcac54'][style%3]);rect(x,sy+rh*.10,108,4,'#f9e1b4')}
 if(back){ctx.fillStyle=back===2?'#b8a7c080':'#d5bbcf50';ctx.fillRect(0,0,384,512)}
 const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return new T.MeshStandardMaterial({map:tx,roughness:.83});
}
const facadeCache=new Map();function facade(c,w,h,st,back=0){const key=[c,Math.round(w),Math.round(h),st,back].join('_');if(!facadeCache.has(key))facadeCache.set(key,texFacade(c,w,h,st,back));return facadeCache.get(key)}
function tree(p,x,y,z,size=1){const g=group(p,x,y,z);cyl(g,0,.62*size,0,.10*size,1.24*size,'#975f50');for(let j=0;j<3;j++)ball(g,(j-1)*.23*size,(1.45+j%2*.25)*size,0,.53*size,.64*size,.52*size,['#65ad86','#83bd8b','#4f9a85'][j]);return g}
function plant(p,x,y,z,sz=1){cyl(p,x,y+.18*sz,z,.20*sz,.36*sz,'#d17b60');for(let i=0;i<5;i++){let a=i*PI*2/5;let b=ball(p,x+S(a)*.18*sz,y+.61*sz,z+C(a)*.13*sz,.12*sz,.38*sz,.11*sz,'#5db88c');b.rotation.z=S(a)*.47}}
function building(x,y,z,w,d,col,detail=true){const g=group(world,x,0,z);let back=z<-15?2:z<-4?1:0;if(back)col='#'+new T.Color(col).lerp(new T.Color('#c1abc4'),back===2?.48:.27).getHexString();const f=facade(col,w,y,Math.abs(Math.floor(x)%3),back);const side=mat(new T.Color(col).multiplyScalar(.85).getHexString()?'#'+new T.Color(col).multiplyScalar(.85).getHexString():col);
 const m=[side,side,mat(col),mat(col),f,f];mesh(gb,m,g,0,y/2,0,w,y,d);box(g,0,y+.12,0,w+.28,.24,d+.2,'#fff0d3');box(g,0,y-.15,0,w+.38,.12,d+.3,'#ae697d');
 if(detail){box(g,0,y+.25,0,w+.18,.21,d+.15,'#d49a8e');box(g,-w*.35,y+.65,-d*.27,w*.23,.75,d*.3,'#f8dca7');if(rnd()>.3)plant(g,w*.32,y+.35,d*.22,.9);if(rnd()>.4)plant(g,-w*.35,y+.35,d*.30,.85)}
 return g}
function deck(x,y,z,w=4.8,d=3.7,c='#efb587',rails=true){const g=group(world,x,y,z);box(g,0,-.18,0,w,.36,d,c);box(g,0,-.32,0,w+.08,.13,d+.08,'#66577d');box(g,0,-.03,0,w-.12,.12,d-.12,'#ffe4ac');if(rails){for(let i=0;i<4;i++){let xx=-w/2+.25+i*(w-.5)/3;cyl(g,xx,.40,-d/2+.12,.055,.8,'#eadfd1')}box(g,0,.80,-d/2+.12,w-.35,.075,.09,'#fff1cf')}return g}
function roofGable(g,y,w,d,c){let geom=new T.BufferGeometry();let a=[-w/2,y,-d/2,w/2,y,-d/2,0,y+1.35,-d/2,-w/2,y,d/2,0,y+1.35,d/2,w/2,y,d/2];geom.setAttribute('position',new T.Float32BufferAttribute(a,3));geom.setIndex([0,1,2,3,4,5,0,2,4,0,4,3,2,1,5,2,5,4,0,3,5,0,5,1]);geom.computeVertexNormals();mesh(geom,mat(c),g);box(g,0,y-.05,0,w+.25,.16,d+.2,'#fce1b7')}
function decorateSkyline(g,h,w,d,type){if(type===0){box(g,0,h+.75,0,w*.64,1.5,d*.64,'#efad85');box(g,0,h+1.53,0,w*.70,.16,d*.7,'#ffddbc');cyl(g,0,h+2.4,0,.07,1.7,'#6b779b')}
 else if(type===1){roofGable(g,h+.12,w,d,'#785897')}
 else if(type===2){for(let j=1;j<=3;j++){box(g,0,h+j*.65,0,w*(1-j*.18),.66,d*(1-j*.17),'#7198b0');box(g,0,h+j*.65+.36,0,w*(1-j*.18)+.12,.09,d*(1-j*.17)+.12,'#dfcdb0')}}
 else if(type===3){cyl(g,0,h+.65,0,w*.25,1.2,'#7ea8b0');ball(g,0,h+1.28,0,w*.25,.45,w*.25,'#cd9abb')}
 else {box(g,0,h+.47,0,w*.8,.94,d*.8,'#b083ab');for(let j=0;j<3;j++)box(g,(j-1)*w*.24,h+1.05,0,w*.19,.24,d*.67,'#f2ce97')}}
function decorateDistrict(g,h,w,d,type,x){const side=d/2;const colors=['#e76f7f','#28aab1','#ffc665','#955ec9','#69bd90','#e69d6b'];const c=colors[type];if(type===0||type===1){roofGable(g,h+.16,w,d,type===0?'#b14d6f':'#497eaa');box(g,w*.26,h+.88,-d*.22,.38,1.48,.48,'#d3a1a0');box(g,w*.26,h+1.66,-d*.22,.53,.13,.60,'#ffdcad')}
 else if(type===2){box(g,0,h+.48,0,w*.82,.93,d*.82,c);box(g,0,h+.97,0,w*.88,.14,d*.88,'#fde2af');cyl(g,0,h+1.43,0,.1,.96,'#b56e73');ball(g,0,h+1.95,0,.18,.20,.18,'#ffda8c')}
 else if(type===3){let dome=mesh(new T.SphereGeometry(1,20,12,0,PI*2,0,PI/2),mat('#8ccbd5',.3,.04),g,0,h+.10,0,w*.39,1.24,d*.40);for(let j=-1;j<=1;j++)box(g,j*w*.28,h+.16,d*.43,w*.18,.23,.18,'#fde0ab')}
 else if(type===4){box(g,0,h+.12,0,w*.94,.17,d*.83,'#b5d791');for(let j=0;j<4;j++)plant(g,(j-1.5)*w*.20,h+.24,-d*.23,1.2);for(let j=0;j<3;j++){box(g,(j-1)*w*.28,h+.28,d*.30,w*.20,.42,.55,'#e5a978');ball(g,(j-1)*w*.28,h+.72,d*.30,.40,.39,.37,'#65a88b')}}
 else {for(let j=0;j<2;j++)box(g,(j-.5)*w*.38,h+.5,0,w*.32,1.0,d*.55,c);box(g,0,h+1.03,0,w*.82,.12,d*.62,'#ffe1aa')}
 // Two shallow balconies and colorful awnings, positioned behind the travel corridor.
 for(let j=0;j<2;j++){let yy=h*(.43+j*.26);if(yy>1.7){box(g,-w*.17,yy,side+.18,w*.48,.15,.49,'#ffdfbd');box(g,-w*.17,yy+.37,side+.41,w*.48,.07,.07,'#f7d0a6');for(let k=0;k<3;k++)cyl(g,-w*.35+k*w*.18,yy+.18,side+.4,.035,.37,'#edc4a0');plant(g,-w*.32,yy+.08,side+.20,.63)}}
 let aw=group(g,0,1.5,side+.13);for(let k=0;k<7;k++){let o=box(aw,(k-3)*w*.097,0,.1,w*.10,.08,.62,k%2?'#fff2cb':c);o.rotation.x=-.27}
 let labelCanvas=document.createElement('canvas');labelCanvas.width=256;labelCanvas.height=64;let c2=labelCanvas.getContext('2d');c2.fillStyle='#493a64';c2.fillRect(0,0,256,64);c2.strokeStyle='#ffd79a';c2.lineWidth=4;c2.strokeRect(4,4,248,56);c2.fillStyle='#fff0c8';c2.font='bold 28px sans-serif';c2.textAlign='center';c2.textBaseline='middle';c2.fillText(['BAKERY','BOOKS','CAFE','FLOWERS','GARDEN','MARKET'][type],128,32);let tx=new T.CanvasTexture(labelCanvas);tx.colorSpace=T.SRGBColorSpace;mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tx}),g,0,1.92,side+.055,w*.64,.42,1)
}
const ground=box(world,107,-.35,-1,370,.55,44,'#8da9a0');box(world,107,-.01,5,370,.10,7.2,'#56637d');box(world,107,.06,9,370,.15,.6,'#e0c4a0');box(world,107,.06,1,370,.15,.6,'#e0c4a0');
for(let x=-78;x<293;x+=5)box(world,x,.055,5,.9,.029,.09,'#f5dbad');
for(let x=-68;x<288;x+=7){tree(world,x,.06,9.8,.77);if(x%3===0){const g=group(world,x,.1,1.5);cyl(g,0,.9,0,.07,1.8,'#43516a');ball(g,0,1.88,0,.2,.21,.2,mat('#ffe6aa',.3,0,.9));}}
for(let x=-18;x<240;x+=8.2){if(x>162&&x<184)continue;const h=3.6+rnd()*10;const w=4.4+rnd()*2.5;const g=building(x,h,-8-rnd()*2.1,w,4.4,palette[Math.floor(rnd()*palette.length)],false);decorateDistrict(g,h,w,4.4,Math.floor((x+20)/8.2)%6,x)}
for(let x=-24;x<247;x+=10.5){if([31,110,193].some(k=>Math.abs(k-x)<7.3))continue;let h=7+rnd()*16;let w=5.9+rnd()*3.2;let g=building(x,h,-19-rnd()*8,w,5.8,palette[Math.floor(rnd()*palette.length)],false);decorateSkyline(g,h,w,5.8,Math.floor((x+24)/10.5)%5)}
// Backdrop landmark: a stacked art-deco tower (original design).
for(const x of [31,110,193]){const g=group(world,x,0,-20);let h=0;for(let j=0;j<7;j++){let w=5.6-j*.46;let sy=2.4;box(g,0,h+sy/2,0,w,sy,w,'#7184a4');box(g,0,h+sy-.13,0,w+.28,.22,w+.28,'#ffd8aa');for(let k=-2;k<=2;k++)box(g,k*w/6,h+sy*.5,w/2+.03,.23,.76,.06,'#ffedab');h+=sy;}cyl(g,0,h+1.6,0,.10,3.3,'#6c7fad')}
const rotating=[];const bobbers=[];const stationRings=[];const lamps=[];
// District landmarks: little festival arcade, rooftop greenhouse, and a moving ferris wheel.
for(const x of [42,70,150,199]){let g=group(world,x,0,-14.0);for(let j=0;j<5;j++){let xx=(j-2)*1.9;box(g,xx,.6,0,1.55,1.20,1.45,['#da777c','#ebad63','#6dbdab','#b58bc6','#f1c76b'][j]);box(g,xx,1.23,0,1.78,.12,1.65,'#ffe1ae');roofGable(group(g,xx,0,0),1.28,1.76,1.5,['#ad658f','#e68260','#428fa0'][j%3]);ball(g,xx,1.9,0,.12,.12,.12,'#ffeaa8')}}
for(const x of [54,172]){let g=group(world,x,9.2,-14);let frame=tor(g,0,0,0,3.1,'#ffcf80',false);let inner=tor(g,0,0,0,2.45,'#e494a7',false);let wheel=group(g);for(let k=0;k<12;k++){let a=k*PI/6;let xx=C(a)*3.1,yy=S(a)*3.1;line(wheel,[[0,0,0],[xx,yy,0]],'#f8dbad',.043);ball(wheel,xx,yy,0,.35,.27,.30,palette[k%8])}ball(g,0,0,0,.35,.35,.35,'#fff0c4');cyl(world,x,4.6,-14,.17,9.2,'#a98cb2');rotating.push({g:wheel,s:.15})}
route.forEach((s,i)=>{let col=palette[i%palette.length];if(i<7)building(s.x,s.y-.46,0,STATION_RX*2-.28,5.2,col,true);let g=i<7?deck(s.x,s.y,0,STATION_RX*2-.08,4.8,col):group(world,s.x,s.y,0);for(let j=0;j<2;j++)plant(g,-1.55+j*3.1,.04,-2.00,.75);
 let ring=tor(g,0,.09,0,1.07,'#ffd67b');stationRings.push(ring);if(i===2)ring.visible=false;let cap=group(g,-1.55,0,-2.05);cyl(cap,0,1.0,0,.06,2,'#6b607e');ball(cap,0,2.02,0,.19,.19,.19,mat('#ffe59c',.3,0,.8));
 if(i!==0&&i!==route.length-1){const flag=box(cap,.49,1.7,0,1.05,.45,.045,i%2?'#65d0c5':'#f0a76e');bobbers.push({g:flag,base:flag.position.y,phase:i,amp:.02})}
});
const padBase=sharedPadBase;
const cableSegments=[];const ZIP_SEGMENTS=54;const cableMat=mat('#584769',.48,.18);
segments.forEach((m,i)=>{const a=route[i],b=route[i+1];if(m.mode==='pads'){for(let j=1;j<m.steps;j++){let p=padBase(i,j,m.steps);building(p.x,p.y-.36,p.z,PAD_RX*2-.28,2.7,palette[(i+j)%palette.length],false);const g=deck(p.x,p.y,p.z,PAD_RX*2-.08,2.9,palette[(i+j)%palette.length],false);tor(g,0,.1,0,.85,['#fff0ae','#ffabe2','#8cf4d3'][j%3]);for(let k=0;k<3;k++)ball(g,(k-1)*.45,.17,-.8,.1,.1,.1,mat('#fff3ad',.4,0,.5))}
 if(i===4){for(let j=1;j<=3;j++){let p=padBase(i,j*1.5,m.steps);const g=group(world,p.x,p.y+1.25,-2.2);cyl(g,0,-1.5,0,.13,3,'#f7d6aa');let wheel=group(g);for(let k=0;k<6;k++){let f=group(wheel);f.rotation.z=k*PI/3;let o=ball(f,0,.65,0,.20,.60,.075,palette[(j+k)%palette.length]);o.rotation.z=.18;}ball(wheel,0,0,0,.24,.24,.22,'#fff0b0');rotating.push({g:wheel,s:.8+j*.1})}}
 }else if(m.mode==='zip'){let {start:sd,end:ed}=dock(i);for(let k=0;k<ZIP_SEGMENTS;k++){let o=mesh(gc,cableMat,world,0,0,0,.053,1,.053);cableSegments.push(o)}
 for(const [ss,dd,dir] of [[a,sd,1],[b,ed,-1]]){let px=ss.x+dir*2.10,py=dd.y+2.80;let ht=py-ss.y;cyl(world,px,ss.y+ht/2,-1.25,.12,ht,'#9c7a82');box(world,px,ss.y+.10,-1.25,.66,.20,.66,'#f0c69e');line(world,[[px,py,-1.25],[px,py,0],[dd.x,py,0]],'#b59094',.105);line(world,[[px,py-1.1,-1.25],[dd.x,py,0]],'#b59094',.055);ball(world,dd.x,py,0,.16,.16,.16,'#f8bf70')}
 for(let j=0;j<=11;j++){let p=carrierPoint(i,j/11),x=p.x,y=p.y+2.45;let g=group(world,x,y,-1.85);line(g,[[0,.28,0],[0,0,0]],'#8d637a',.04);ball(g,0,-.17,0,.32,.42,.30,['#ed8a91','#79d2ca','#f8d07b'][j%3]);cyl(g,0,-.63,0,.05,.20,'#f0ba74');lamps.push(g)}

 }
});
// Rope deformation is shared with the trolley. Fixed anchor positions never move.
const cableAxis=new T.Vector3(0,1,0);let previousCableLoad=NaN;
function updateCable(device){let load=device?.mode==='zip'&&Number.isFinite(device.load)?device.load:-1,age=device?.age||0;if(load<0&&previousCableLoad<0)return;previousCableLoad=load;
 for(let k=0;k<cableSegments.length;k++){let a=k/ZIP_SEGMENTS,b=(k+1)/ZIP_SEGMENTS,pa=carrierPoint(1,a),pb=carrierPoint(1,b),fa=zipFlex(a,load,age),fb=zipFlex(b,load,age);
 let va=new T.Vector3(pa.x,pa.y+2.8+fa.y,fa.z),vb=new T.Vector3(pb.x,pb.y+2.8+fb.y,fb.z),delta=vb.clone().sub(va),o=cableSegments[k];o.position.copy(va.clone().add(vb).multiplyScalar(.5));o.quaternion.setFromUnitVectors(cableAxis,delta.clone().normalize());o.scale.y=delta.length()+.025;}
}
updateCable(null);
// Three distinct, automatically rebounding elastic roof trampolines; cloth remains fixed to each frame.
const trampolineRigs=TRAMPOLINES.map((tr,i)=>{const g=group(world,tr.x,tr.roofY,0);building(tr.x,tr.roofY-.35,0,4.15,4.05,['#e37a78','#79bcb8','#a589d1'][i],false);deck(tr.x,tr.roofY,0,4.1,3.9,'#e69366',false);
 for(let k=0;k<12;k++){let a=k*PI/6,x=C(a)*tr.radius,z=S(a)*tr.radius*.86;cyl(g,x,.23,z,.062,.46,'#404d7a');let pts=[];for(let j=0;j<=16;j++){let t=j/16,ang=t*PI*6;pts.push([x+.07*C(ang),.05+t*.4,z+.07*S(ang)])}line(g,pts,'#ffe2aa',.021)}
 let rim=tor(g,0,tr.y-tr.roofY,0,tr.radius,'#ffd483');rim.scale.set(tr.radius,tr.radius*.86,tr.radius);
 const v=[],c=[],idx=[],rr=[],N=40,R=10;for(let j=0;j<=R;j++)for(let k=0;k<=N;k++){let f=j/R,a=k/N*PI*2;v.push(C(a)*tr.radius*f,tr.y-tr.roofY,S(a)*tr.radius*.86*f);rr.push(f);let col=new T.Color(k%10<5?['#55cfc7','#ffc674','#b396e8'][i]:['#6ca8dc','#e38e91','#8acbc9'][i]);c.push(col.r,col.g,col.b)}for(let j=0;j<R;j++)for(let k=0;k<N;k++){let n=j*(N+1)+k;idx.push(n,n+1,n+N+1,n+1,n+N+2,n+N+1)}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(idx);geo.computeVertexNormals();mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.76}),g);
 let waves=[];for(let k=0;k<2;k++){let w=tor(g,0,tr.y-tr.roofY+.025,0,.20,new T.MeshBasicMaterial({color:'#ffe79a',transparent:true,opacity:0,depthWrite:false}));w.visible=false;waves.push(w)}
 let label=group(g,0,.15,-1.52);let cv=document.createElement('canvas');cv.width=128;cv.height=128;let ct=cv.getContext('2d');ct.fillStyle='#344562';ct.fillRect(0,0,128,128);ct.fillStyle='#ffe69d';ct.font='bold 86px sans-serif';ct.textAlign='center';ct.textBaseline='middle';ct.fillText(String(i+1),64,67);let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex}),label,0,.65,0,.55,.55,1);
 return {tr,g,geo,rr,waves,wave:-1}
});
function updateTrampolines(p,dt,now){for(let i=0;i<trampolineRigs.length;i++){let rig=trampolineRigs[i],tr=rig.tr,compression=p.trampIndex===i?(p.compression??0):0;let a=rig.geo.attributes.position,osc=rig.wave>=0?.045*Math.exp(-rig.wave*5)*S(rig.wave*30):.013*S(now*.005+i);for(let j=0;j<a.count;j++){let f=rig.rr[j],dx=a.getX(j)-(p.trampIndex===i?p.x-tr.x:0),dz=a.getZ(j),weight=(1-f*f)**2,hit=Math.max(.18,(1-Math.min(.98,Math.abs(p.x-tr.x)/tr.radius)**2)**2);let local=weight*Math.exp(-(dx*dx+dz*dz)/(tr.radius*tr.radius*.65))/hit;a.setY(j,tr.y-tr.roofY-Math.min(.36,compression*local)+osc*(1-f*f)*S(f*9))}a.needsUpdate=true;rig.geo.computeVertexNormals();if(rig.wave>=0){rig.wave+=dt;for(let j=0;j<2;j++){let w=rig.waves[j],q=clamp((rig.wave-j*.10)/.78),r=.18+q*(tr.radius*.9-.18);w.visible=rig.wave>=j*.1&&q<1;w.position.y=tr.y-tr.roofY-compression*(1-(r/tr.radius)**2)**2+.035;w.scale.set(r,r*.86,r*.36);w.material.opacity=(1-q)*.8}if(rig.wave>.9)rig.wave=-1}else rig.waves.forEach(w=>w.visible=false)}}
// Segment seven: a supported open, rainbow-colored, U-shaped helix. Its centerline is exactly the rider's path.
const slideGroup=group(world),slideColors=['#ff668b','#ffca4f','#5de0ae','#4fc1f4','#b77cfb'];
const samples=210,cross=12,verts=[],cols=[],inds=[],leftRail=[],rightRail=[],slideStart=.045,slideEnd=SLIDE.chuteEnd;
function tangentAt(u){let p=slideSurface(Math.max(0,u-.0003)),q=slideSurface(Math.min(1,u+.0003));return new T.Vector3(q.x-p.x,0,q.z-p.z).normalize()}
for(let i=0;i<=samples;i++){let u=lerp(slideStart,slideEnd,i/samples),p=slideSurface(u),v=tangentAt(u),normal=new T.Vector3(-v.z,0,v.x);for(let k=0;k<=cross;k++){let f=k/cross*2-1;let y=p.y+.36*Math.pow(Math.abs(f),3);verts.push(p.x+normal.x*f*SLIDE.halfWidth,y,p.z+normal.z*f*SLIDE.halfWidth);let hue=clamp(u*4.7,0,4),h0=Math.floor(hue);let c=new T.Color(slideColors[h0]).lerp(new T.Color(slideColors[Math.min(4,h0+1)]),hue-h0);if(k===0||k===cross)c.lerp(new T.Color('#fff0ca'),.8);cols.push(c.r,c.g,c.b)}
 leftRail.push([p.x-normal.x*SLIDE.halfWidth,p.y+.40,p.z-normal.z*SLIDE.halfWidth]);rightRail.push([p.x+normal.x*SLIDE.halfWidth,p.y+.40,p.z+normal.z*SLIDE.halfWidth]);if(i<samples)for(let k=0;k<cross;k++){let j=i*(cross+1)+k;inds.push(j,j+cross+1,j+1,j+1,j+cross+1,j+cross+2)}}
const slideChunks=[];const stride=cross+1;const N=15;
const railMaterial=new T.MeshStandardMaterial({color:'#ffeecb',roughness:.17,metalness:.04,transparent:true,opacity:.58,depthWrite:false});
for(let chunk=0;chunk<N;chunk++){let from=Math.round(chunk*samples/N),to=Math.round((chunk+1)*samples/N),vv=verts.slice(from*stride*3,(to+1)*stride*3),cc=cols.slice(from*stride*3,(to+1)*stride*3),ii=[];
 for(let j=0;j<to-from;j++)for(let k=0;k<cross;k++){let n=j*stride+k;ii.push(n,n+stride,n+1,n+1,n+stride,n+stride+1)}
 let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(vv,3));geom.setAttribute('color',new T.Float32BufferAttribute(cc,3));geom.setIndex(ii);geom.computeVertexNormals();const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.33,metalness:.06,transparent:true,opacity:1,depthWrite:true});const o=mesh(geom,m,slideGroup);
 let left=line(slideGroup,leftRail.slice(from,to+1),'#fff1c6',.046),right=line(slideGroup,rightRail.slice(from,to+1),'#ffdf9b',.046);left.material=railMaterial.clone();right.material=railMaterial.clone();
 let uf=lerp(slideStart,slideEnd,from/samples),ut=lerp(slideStart,slideEnd,to/samples);let probes=[];for(let j=0;j<5;j++){let p=slideSurface(lerp(uf,ut,j/4));probes.push(new T.Vector3(p.x,p.y+.15,p.z))}slideChunks.push({m,rails:[left.material,right.material],uf,ut,probes,fade:1})
}
const pillarMat=new T.MeshStandardMaterial({color:'#ffe7b3',roughness:.32,transparent:true,opacity:.40,depthWrite:false});cyl(slideGroup,SLIDE.cx,4.25,0,.15,8.5,pillarMat);cyl(slideGroup,SLIDE.cx,.15,0,.70,.3,'#d4e4d7');
function fadeSlideForRider(u,sit,actor,dt){let eye=camera.position,center=actor.clone().add(new T.Vector3(0,1.02,0)),delta=center.clone().sub(eye),len2=delta.lengthSq();for(const ch of slideChunks){let hide=false;if(sit&&(u<ch.uf-.035||u>ch.ut+.035)){for(const p of ch.probes){let t=p.clone().sub(eye).dot(delta)/len2;if(t>.05&&t<.96&&eye.clone().addScaledVector(delta,t).distanceTo(p)<1.40){hide=true;break}}}ch.fade=lerp(ch.fade,hide?.22:1,1-Math.exp(-dt*13));ch.m.opacity=ch.fade;ch.m.depthWrite=ch.fade>.96;ch.rails.forEach(m=>m.opacity=.58*ch.fade)}}
for(let j=0;j<12;j++){let u=SLIDE.entry+(SLIDE.helixEnd-SLIDE.entry)*j/11,p=slideSurface(u);line(slideGroup,[[SLIDE.cx,p.y-.48,0],[p.x,p.y-.19,p.z]],'#d8bc9e',.045)}
for(const p of slidePosts()){if(p.top>.18)cyl(slideGroup,p.x,p.top/2,p.z,p.r,p.top,'#dfc8a8')}
// Raised terminal deck: the ride stops here, leaving intentional player-controlled jump to the plaza.
const exitDeck=group(slideGroup,SLIDE.exitX,SLIDE.exitY,0);rounded(exitDeck,0,-.15,0,2.14,.30,2.15,'#f6c66e');box(exitDeck,0,-.31,0,1.97,.09,1.96,'#ad90a4');for(let dx of [-.75,.75])for(let dz of [-.84,.84])cyl(exitDeck,dx,-SLIDE.exitY/2-.12,dz,.10,SLIDE.exitY-.24,'#dfc8a8');
// Colorful ground-level promenade and the finale arch, not another tower.
box(world,201,.08,0,40,.16,3.6,'#dce8cb');for(let j=0;j<34;j++){let x=183+j*.98;box(world,x,.165,0,.62,.04,1.22,palette[j%8]);if(j%4===0){tree(world,x,.16,-2.5,.86);plant(world,x,.16,2.0,.72)}}
const gate=group(world,215,.16,0);for(let dx of [-.8,.8]){cyl(gate,dx,1.25,-1.65,.13,2.5,'#e59d84');ball(gate,dx,2.56,-1.65,.20,.20,.20,'#ffdf82')}
line(gate,[[-.8,2.5,-1.65],[-.48,2.92,-1.65],[0,3.05,-1.65],[.48,2.92,-1.65],[.8,2.5,-1.65]],'#f1bf6e',.14);
for(let j=0;j<7;j++){let a=j*PI/3;ball(gate,C(a)*1.18,1.7+S(a)*.52,-2.2,.25,.33,.25,palette[j%8])}const finishLabel=document.createElement('canvas');finishLabel.width=512;finishLabel.height=128;const fc=finishLabel.getContext('2d');fc.fillStyle='#664b79';fc.fillRect(0,0,512,128);fc.strokeStyle='#ffd88e';fc.lineWidth=8;fc.strokeRect(8,8,496,112);fc.fillStyle='#fff0bb';fc.font='bold 66px sans-serif';fc.textAlign='center';fc.textBaseline='middle';fc.fillText('WELL DONE!',256,64);let finishTx=new T.CanvasTexture(finishLabel);finishTx.colorSpace=T.SRGBColorSpace;mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:finishTx}),gate,0,3.36,-1.65,2.8,.70,1);

function starGeo(){const sh=new T.Shape();for(let i=0;i<10;i++){let a=PI/2+i*PI/5,r=i%2?.46:1,x=C(a)*r,y=S(a)*r;if(i===0)sh.moveTo(x,y);else sh.lineTo(x,y)}sh.closePath();return new T.ShapeGeometry(sh)}
const starGeometry=starGeo(),plazaLights=[],plazaStars=[],confetti=[];
for(let j=0;j<34;j++){let x=183+j*.98,c=['#f9d45e','#f889a4','#7ef2c6','#bda0ee','#9ae6fc'][j%5],mm=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.30,roughness:.4,side:T.DoubleSide});let o=mesh(starGeometry,mm,world,x,.191,0,.27,.27,1);o.rotation.x=-PI/2;plazaStars.push({o,phase:j*.55})}
for(let x=184;x<=215;x+=5){cyl(world,x,1.45,-2.12,.06,2.6,'#ddbc9d');ball(world,x,2.75,-2.12,.13,.13,.13,'#ffe3a1');if(x+5<=215){let pts=[];for(let k=0;k<=12;k++){let q=k/12,xx=x+5*q,yy=2.73-.48*S(q*PI);pts.push([xx,yy,-2.12]);if(k%2===0){let c=['#ffda80','#ed92bd','#73dcd1','#d0b0ef'][(k/2+x)%4|0]||'#ffe4a2';let bm=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.65,roughness:.25});let bulb=ball(world,xx,yy-.12,-2.12,.087,.13,.087,bm);plazaLights.push({bulb,phase:k+x})}}line(world,pts,'#c9a98c',.027)}}
for(let i=0;i<30;i++){let c=['#ffe47a','#f28eac','#99f1c7','#cab5ff'][i%4],m=new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,opacity:.80,depthWrite:false});let o=mesh(i%3===0?starGeometry:new T.PlaneGeometry(.17,.07),m,scene,0,0,0,.10,.10,.10);if(i%3)o.scale.setScalar(1);o.visible=false;confetti.push({o,x:184+rnd()*31,y:1+rnd()*6,z:-1.6+rnd()*3,phase:rnd()*PI*2,s:.32+rnd()*.48})}
for(let x=183;x<220;x+=3.5){box(world,x,.08,10.55,3.1,.16,1.8,'#aecfae');for(let j=0;j<3;j++)ball(world,x+(j-1)*.7,.34,10.55,.44,.30,.45,'#6aaa96')}// Low, finely patterned foreground garden: the street is only one layer.
box(world,201,.025,13.5,40,.05,3.4,'#e5c9b4');for(let x=181;x<=221;x+=2){for(let z of [12.35,13.5,14.65])box(world,x,.057,z,1.89,.04,1.04,(Math.round(x/2)+Math.round(z))%2?'#edd3bd':'#d9bbab')}
for(let x=182;x<220;x+=4.5){for(let z of [11.8,16.0]){rounded(world,x,.18,z,2.35,.32,1.15,'#b0caa9');for(let j=0;j<5;j++){let xx=x+(j-2)*.34;ball(world,xx,.42,z,.18,.24,.18,'#75ad8e');ball(world,xx,.59,z,.095,.085,.095,['#ffcf88','#eba1bc','#fbecbd'][j%3])}}}

// Colorful street vehicles, each facing its actual direction.
const vehicles=[];const glass=mat('#86bbd5',.16,.22);for(let i=0;i<TRAFFIC_COUNT;i++){let g=group(world,0,.12,i%2?6.65:3.35);let col=palette[i%palette.length],isBus=i%4===0,w=isBus?3.1:1.86;rounded(g,0,.39,0,w,.65,.98,col);rounded(g,isBus?-.15:.08,.83,0,isBus?2.5:1.03,.47,.91,col);rounded(g,isBus?1.36:.62,.83,0,.17,.34,.80,glass);rounded(g,0,.83,.465,isBus?2.28:.92,.28,.045,glass);
 for(let k=0;k<(isBus?3:1);k++){let xx=isBus?-.80+k*.75:0;rounded(g,xx-.10,.89,.492,isBus?.33:.36,.055,.02,'#def1f1')}
 if(isBus){for(let k=0;k<3;k++)box(g,-.76+k*.76,.83,.50,.035,.29,.018,'#8d99b6')}
 for(let xx of [-w*.31,w*.31])for(let zz of [-.50,.50]){let tire=tor(g,xx,.24,zz,.16,mat('#30374f',.87),false);tire.scale.set(.22,.22,.45);let hub=ball(g,xx,.24,zz*1.06,.13,.13,.075,'#e3dfd3');let cap=ball(g,xx,.24,zz*1.13,.055,.055,.035,'#8c9cbb');let tread=cyl(g,xx,.24,zz,.21,.13,'#353b51');tread.rotation.x=PI/2}
 for(let z of [-.30,.30]){ball(g,w/2-.02,.39,z,.045,.10,.12,mat('#ffe6a3',.25,0,.48));ball(g,-w/2+.02,.39,z,.045,.083,.10,'#e65e78')}rounded(g,w/2-.01,.21,0,.08,.11,.77,'#fff0d2');g.rotation.y=i%2?PI:0;vehicles.push({g,i})}
// Moving distant toy aircraft.
const airTraffic=[];function shipModel(parent,col='#bb88bf'){let g=group(parent);ball(g,0,.78,0,2.35,.84,.93,col);ball(g,.11,.82,.75,1.7,.24,.18,'#f8dfb4');box(g,0,-.03,0,1.6,.52,.83,'#ddad8a');for(let j=-1;j<=1;j++)box(g,j*.39,.06,.43,.27,.24,.025,'#72a8c8');box(g,-1.97,.92,0,.8,.28,.19,'#ca7e9b');let rudder=box(g,-1.78,1.46,0,.48,.64,.13,'#fae0c6');rudder.rotation.z=-.4;let prop=group(g,-2.43,.80,0);for(let k=0;k<2;k++){let b=box(prop,0,0,0,.06,.76,.12,'#fff1d2');b.rotation.x=k*PI/2}rotating.push({g:prop,s:7,axis:'x'});return g}
for(let j=0;j<6;j++){const g=shipModel(world,palette[(j+3)%palette.length]);let dir=j%2?1:-1;g.scale.setScalar(.72+rnd()*.25);g.position.set(-16+j*43,19+(j%2)*3,-4.1);g.rotation.y=dir===1?0:PI;airTraffic.push({g,x:g.position.x,y:g.position.y,dir,phase:j})}
// Original soft-plush little rabbit, visibly articulated.
const hero=group(scene);const body=group(hero,0,.55,0),cream='#fce6b9',pink='#ec9b9c',navy='#33415a',coral='#ef677d';
const belly=ball(body,0,.06,0,.43,.53,.35,'#f6c87f');ball(body,0,.02,.25,.29,.36,.17,'#fff1d0');
const head=group(body,0,.62,.03);ball(head,0,0,0,.53,.47,.44,cream);
const earL=group(head,-.27,.29,-.02),earR=group(head,.27,.29,-.02);
for(const e of [earL,earR]){ball(e,0,.36,0,.15,.47,.13,cream);ball(e,0,.41,.10,.085,.35,.04,pink)}
earL.rotation.z=.20;earR.rotation.z=-.20;
const eyes=[];for(const x of [-.18,.18]){let e=ball(head,x,.015,.395,.079,.105,.045,navy);eyes.push(e);ball(head,x-.019,.054,.435,.020,.023,.012,'#fff');ball(head,x*1.69,-.105,.348,.097,.060,.035,'#ed9894')}
ball(head,0,-.087,.438,.07,.048,.035,'#b76472');line(head,[[-.066,-.145,.426],[0,-.168,.443],[.066,-.145,.426]],'#a85b69',.016);
const arms=[group(body,-.38,.14,0),group(body,.38,.14,0)];arms.forEach((a,i)=>{ball(a,0,-.15,0,.16,.28,.15,cream);a.rotation.z=i?.29:-.29});
const feet=[group(hero,-.22,.18,.04),group(hero,.22,.18,.04)];feet.forEach(f=>ball(f,0,0,.055,.19,.17,.27,'#e8a97d'));
ball(body,0,-.15,-.31,.2,.2,.20,cream);let scarf=tor(body,0,.45,0,.36,coral);scarf.scale.set(.40,.40,.40); // broad collar beneath head
cyl(body,0,.44,0,.35,.15,coral);const scarfTail=group(body,.25,.43,-.08);box(scarfTail,.14,-.18,0,.25,.52,.07,coral);ball(scarfTail,.14,-.43,0,.12,.07,.05,coral);
const contactRing=tor(scene,0,0,0,.60,new T.MeshBasicMaterial({color:'#ffe2a0',transparent:true,opacity:.0,depthWrite:false}));contactRing.visible=false;
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=96;shadowCanvas.height=96;const sc=shadowCanvas.getContext('2d');let sg=sc.createRadialGradient(48,48,4,48,48,47);sg.addColorStop(0,'rgba(36,28,63,.55)');sg.addColorStop(.42,'rgba(36,28,63,.35)');sg.addColorStop(1,'rgba(36,28,63,0)');sc.fillStyle=sg;sc.fillRect(0,0,96,96);const shadowTx=new T.CanvasTexture(shadowCanvas);
const shadow=mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shadowTx,transparent:true,opacity:.85,depthWrite:false}),scene,0,0,0,1.28,1.0,1);shadow.rotation.x=-PI/2;shadow.visible=false;
const pose={sy:1,sx:1,sz:1,lean:0,ear:0,scarf:.28,bank:0};let support=null,vel=new T.Vector3(),prevRoot=null,previousTangent=null;
const launchMarker=tor(scene,0,0,0,.42,new T.MeshBasicMaterial({color:'#ffe37a',transparent:true,opacity:.85,depthWrite:false}));launchMarker.visible=false;
// Traversal devices are transform rigs attached to the character's trajectory.
const transport=group(scene);const zip=group(transport);let zWheel=tor(zip,0,2.8,0,.23,'#ffd27b',false);const zipPendulum=group(zip,0,2.8,0);
line(zipPendulum,[[0,-.1,0],[0,-.45,0],[0,-1.55,0]],'#e9cc9d',.064);tor(zipPendulum,0,-1.50,0,.15,'#fae6c4',false);
const balloons=group(scene),envelope=group(balloons,0,3.55,0),rainbow=['#f78a91','#ffbf72','#ffe488','#87d8b5','#7bbde6','#c6a0e5'];
// Rounded multi-gore rainbow fabric; shared geometry at each matching seam.
for(let k=0;k<12;k++){let geom=new T.SphereGeometry(1,8,24,k*Math.PI/6,Math.PI/6,0,Math.PI);mesh(geom,mat(rainbow[k%6],.53),envelope,0,0,0,1.65,1.92,1.54)}
for(let k=0;k<8;k++){let a=k*PI/4,pts=[];for(let j=1;j<=18;j++){let q=j/19*PI;pts.push([1.65*S(q)*C(a),1.92*C(q),1.54*S(q)*S(a)])}line(envelope,pts,'#fff3cd',.015)}
cyl(balloons,0,1.71,0,.44,.24,'#b86c62');cyl(balloons,0,1.53,0,.24,.23,'#d7b17e');ball(balloons,0,1.66,0,.12,.18,.12,mat('#ffe69a',.5,0,.75));
for(let x of [-1,1])for(let z of [-1,1])line(balloons,[[x*.50,.56,z*.40],[x*.68,1.54,z*.52],[x*.68,2.12,z*.52]],'#a56f55',.033);
rounded(balloons,0,.025,0,1.46,.11,1.10,'#b67a4c');
for(let z of [-.49,.49]){rounded(balloons,0,.28,z,1.47,.51,.15,'#d89d5e');box(balloons,0,.55,z,1.53,.093,.17,'#f4cea0');for(let k=-5;k<=5;k++)box(balloons,k*.122,.29,z+Math.sign(z)*.078,.035,.43,.028,'#a76845');for(let k=0;k<5;k++)box(balloons,0,.09+k*.09,z+Math.sign(z)*.09,1.36,.027,.025,'#f4c17f')}
rounded(balloons,.66,.28,0,.15,.51,.97,'#d89d5e');box(balloons,.66,.55,0,.20,.09,1.07,'#f4cea0');
const bigShip=group(transport);shipModel(bigShip,'#85c5d5').position.set(0,-1.70,-.10);box(bigShip,0,.045,.10,1.9,.16,1.4,'#df9e7d');for(let x of [-.89,.89])cyl(bigShip,x,.25,.77,.045,.50,'#fff0cd');box(bigShip,0,.51,.77,1.8,.06,.06,'#fff0cd');

const devices={zip,ship:bigShip};Object.values(devices).forEach(g=>g.visible=false);
const shotRope=mesh(gc,mat('#ffe4a1',.35,0,.5),scene,0,0,0,.044,1,.044);
const shotHook=tor(scene,0,0,0,.17,'#ffe9a3',false);shotRope.visible=shotHook.visible=false;
function drawGrapple(p){let r=p.rope;shotRope.visible=shotHook.visible=!!r;if(!r)return;let a=new T.Vector3(p.x,p.y+1.36,p.z),b=new T.Vector3(r.target.x,r.target.y+2.8,r.target.z||0);b=a.clone().lerp(b,r.progress);let d=b.clone().sub(a);shotRope.position.copy(a.clone().add(b).multiplyScalar(.5));shotRope.quaternion.setFromUnitVectors(cableAxis,d.clone().normalize());shotRope.scale.y=d.length();shotHook.position.copy(b)}

const sparks=[];for(let i=0;i<84;i++){let color=['#fff2a1','#ffe1b8','#80f6d6','#ffacdf'][i%4];let o=mesh(starGeometry,new T.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}),scene,0,0,0,.07,.07,.07);o.visible=false;sparks.push({o,base:color,life:0,v:new T.Vector3()})}
function burst(pos,n=20,gold=false){for(let i=0;i<n;i++){let p=sparks.find(s=>s.life<=0);if(!p)break;p.o.visible=true;p.o.material.opacity=1;p.o.material.color.set(gold?['#ffe369','#fff2b4','#ffc252'][i%3]:p.base);p.life=.7+rnd()*.6;p.o.position.copy(pos);p.o.scale.setScalar(.06+rnd()*.055);let a=rnd()*PI*2,pow=(gold?.95:.45)+rnd()*1.9;p.v.set(C(a)*pow,1.0+rnd()*1.6,S(a)*pow*.6)}}
const trail=[];for(let i=0;i<17;i++){let m=new T.MeshBasicMaterial({color:i%2?'#ffdea3':'#fff2bf',transparent:true,opacity:.1,depthWrite:false,side:T.DoubleSide});let o=mesh(starGeometry,m,scene);trail.push(o)}
const initialStage=0; // Public classroom/adventure always begins at the first checkpoint.
const adventureMode=new URLSearchParams(location.search).get('mode')==='adventure';
let priorStats=null;try{if(adventureMode){const v=JSON.parse(sessionStorage.getItem('skyQuest16FullRun')||'null');if(Array.isArray(v?.stats)&&v.stats.length===15)priorStats=v.stats}}catch{}

const runner=new ManualRunner(initialStage);const quiz=new QuizProgress(),reviewQuiz=new QuizProgress();let reviewing=false,reviewQueue=[];const activeQuiz=()=>reviewing?reviewQuiz:quiz;let playing=false,started=false,finished=false,clock=0,seg=initialStage,part=0,points=0,accent=0,camMode=0,lastNotice=0,previous=new T.Vector3(),lastTime=performance.now();
for(let i=0;i<segments.length;i++){let dot=document.createElement('i');el('progress').append(dot)}
function updateHUD(){el('mode').textContent=finished?'探索完成':segments[quiz.active??runner.seg].name;el('label').textContent='第 '+(quiz.active!==null?quiz.active+1:Math.min(runner.seg+1,8))+' / 8 段　✓ '+quiz.count+'/8　✦ '+points;[...el('progress').children].forEach((d,i)=>{d.className=quiz.answered.has(i)?'done':i===(quiz.active??runner.seg)?'current':''})}
function announce(t,s){el('nt').textContent=t;el('ns').textContent=s;el('notice').classList.add('on');lastNotice=1.8}
function begin(){started=true;playing=true;el('intro').classList.add('hidden');el('pause').textContent='暫停';announce(segments[runner.seg].en,segments[runner.seg].name);updateHUD()}
function reset(){if(activeQuiz().active!==null)return;quiz.reset();reviewQuiz.reset();reviewing=false;reviewQueue=[];el('quiz').classList.add('hidden');el('result').classList.add('hidden');el('game-controls').inert=false;clock=0;points=0;accent=0;finished=false;runner.reset(0);controls.clear();hero.position.set(runner.p.x,runner.p.y,runner.p.z);previous.copy(hero.position);trail.forEach(o=>o.position.copy(hero.position));chase.reset(hero.position,size().w/size().h);prevRoot=null;support=null;trampolineRigs.forEach(r=>r.wave=-1);begin()}
function beat(){if(activeQuiz().active!==null)return;if(!started){begin();return}if(finished){reset();return}if(!playing)return;let ok=runner.jump(controls.direction());if(ok){accent=.65;if(beatTiming(clock).ready){points++;burst(hero.position.clone().add(new T.Vector3(0,1,0)),12,true);updateHUD()}}}
function toggle(){if(activeQuiz().active!==null)return;if(!started){begin();return}if(finished){reset();return}playing=!playing;controls.clear();el('pause').textContent=playing?'暫停':'繼續'}
function cameraMode(){if(activeQuiz().active!==null)return;camMode=(camMode+1)%2;el('cam').textContent=camMode?'近拍':'鏡頭'}
el('start').onclick=begin;el('beat').onclick=beat;el('pause').onclick=toggle;el('restart').onclick=reset;el('cam').onclick=cameraMode;el('home').onclick=returnHome;el('intro-home').onclick=returnHome;el('result-home').onclick=returnHome;el('result-restart').onclick=reset;
const controls=bindControls(el,beat,toggle,reset,cameraMode,()=>activeQuiz().active!==null||finished);
function showQuiz(i){
 if(!activeQuiz().open(i))return;playing=false;controls.clear();el('game-controls').inert=true;el('notice').classList.remove('on');lastNotice=0;
 const q=QUESTIONS[i];el('quiz-kicker').textContent=(reviewing?'REVIEW · ':'ENGLISH CHALLENGE · ')+segments[i].en;el('quiz-count').textContent=(i+1)+' / 8';el('quiz-a').textContent=q.a;el('quiz-b').textContent=q.b;el('quiz-feedback').className='quiz-feedback';el('quiz-feedback').textContent='選出最適合的句子。';
 for(let j=0;j<3;j++){let b=el('answer'+j);b.disabled=false;b.className='quiz-answer';el('option'+j).textContent=q.options[j]}
 el('quiz-next').classList.add('hidden');el('quiz-next').textContent=reviewing?'CONTINUE · 繼續重練':i===7?'FINISH · 完成挑戰':'CONTINUE · 繼續冒險';el('quiz').classList.remove('hidden');el('mode').textContent=segments[i].name;el('pause').textContent='答題中';updateHUD();el('answer0').focus?.()
}
function choose(j){const result=activeQuiz().answer(j);if(!result)return;let b=el('answer'+j);b.disabled=true;let f=el('quiz-feedback');
 if(result.correct){b.classList.add('right');f.className='quiz-feedback good';f.textContent='GREAT JOB! '+result.feedback;for(let k=0;k<3;k++)el('answer'+k).disabled=true;el('quiz-next').classList.remove('hidden');updateHUD();el('quiz-next').focus?.()}
 else{b.classList.add('wrong');f.className='quiz-feedback bad';f.textContent='TRY AGAIN! '+result.feedback}
}
function showResult(){
 el('result-correct').textContent=quiz.count+' / 8';el('result-first').textContent=quiz.firstTry+' / 8';el('result-stars').textContent=points;el('result-falls').textContent=runner.falls;
 const remain=[...quiz.wrong].filter(i=>!reviewQuiz.answered.has(i));el('review-missed').classList.toggle('hidden',!remain.length);el('review-missed').textContent='錯題重練 · '+remain.length+' 題';el('result-review').textContent=quiz.wrong.size&&!remain.length?'錯題已全部重練完成！':remain.length?'複習首次答錯的題目，不影響原本成績。':'八題首次全部答對！';
 let totalEl=el('result-total');totalEl.classList.toggle('hidden',!priorStats);
 if(priorStats){const totals=priorStats.reduce((a,b)=>({coins:a.coins+(Number(b.coins)||0),correct:a.correct+(Number(b.correct)||0),total:a.total+(Number(b.total)||0),score:a.score+(Number(b.score)||0)}),{coins:0,correct:0,total:0,score:0});totals.correct+=quiz.firstTry;totals.total+=8;totals.score+=points*10+quiz.firstTry*100;totalEl.textContent='16 關完整冒險｜總分 '+totals.score+' 分 · 累計金幣 '+totals.coins+' 枚 · 首次答對率 '+Math.round(totals.correct/totals.total*100)+'%';}
 el('result').classList.remove('hidden');el('game-controls').inert=true;el('result-home').focus?.();
}
el('review-missed').onclick=()=>{reviewQueue=[...quiz.wrong].filter(i=>!reviewQuiz.answered.has(i));if(!reviewQueue.length)return;reviewing=true;el('result').classList.add('hidden');showQuiz(reviewQueue.shift())};
function completeJourney(){finished=true;playing=false;controls.clear();el('pause').textContent='再玩';announce('WELL DONE!', '英語答對 '+quiz.count+' / 8 · 首次答對 '+quiz.firstTry+' 題');burst(new T.Vector3(runner.p.x,runner.p.y+1,runner.p.z),56,true);updateHUD();showResult()}
for(let i=0;i<3;i++)el('answer'+i).onclick=()=>choose(i);
el('quiz-next').onclick=()=>{if(!activeQuiz().close())return;el('quiz').classList.add('hidden');el('game-controls').inert=false;controls.clear();if(reviewing){if(reviewQueue.length){showQuiz(reviewQueue.shift());return}reviewing=false;showResult();return}if(runner.finished){completeJourney();return}playing=true;el('pause').textContent='暫停';announce(segments[runner.seg].en,segments[runner.seg].name);updateHUD();el('beat').focus?.()};
window.addEventListener('keydown',e=>{if(activeQuiz().active!==null&&['Digit1','Digit2','Digit3'].includes(e.code)&&!e.repeat){e.preventDefault();choose(Number(e.code.slice(-1))-1)}});
function events(){for(const e of runner.drain()){if(e.kind==='stage'){if(e.seg>0&&!quiz.answered.has(e.seg-1))showQuiz(e.seg-1);else{announce(segments[runner.seg].en,segments[runner.seg].name);updateHUD()}}else if(e.kind==='boing'){let rig=trampolineRigs[e.trampIndex];if(rig)rig.wave=0;burst(new T.Vector3(runner.p.x,runner.p.y,runner.p.z),32,true);announce('BOING!','強力自動回彈！')}else if(e.kind==='ropeCatch'){announce('HOOKED!','繩索扣住 · 自動滑行');burst(new T.Vector3(runner.grapple.target.x,runner.grapple.target.y+2.8,0),12,true)}else if(e.kind==='fall'){announce('TRY AGAIN!','踩空了，回到安全平台');controls.clear()}else if(e.kind==='retry'){controls.clear();prevRoot=null;support=null;chase.reset(hero.position.set(runner.p.x,runner.p.y,runner.p.z),size().w/size().h);previous.copy(hero.position);trail.forEach(o=>o.position.copy(hero.position))}else if(e.kind==='slideExit'){announce('JUMP OFF!','自己跳落地面')}else if(e.kind==='land'){burst(new T.Vector3(runner.p.x,runner.p.y,runner.p.z),9)}else if(e.kind==='finish'){showQuiz(7)}}}
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-lastTime)/1000,.06);lastTime=now;
 if(playing&&!finished){clock+=dt;runner.tick(dt,controls.direction());events()}
 seg=runner.seg;part=runner.u;let m=segments[seg],u=clamp(part,0,1),p=runner.p,atStation=!runner.moving||!started||finished;let bt=beatTiming(clock),pulse=bt.pulse,ready=runner.ready()&&playing&&started&&!finished;el('beat').classList.toggle('ready',false);el('beat').classList.toggle('jumpAvailable',ready);el('beat').classList.toggle('autoRide',runner.automatic());if(started)el('hint').textContent=finished?'完成挑戰！':quiz.active!==null?'英語挑戰 · 答對繼續':playing?runner.hint():'已暫停 · 點擊繼續';let ropeMode=m.mode==='zip';el('beat').firstChild.nodeValue=ropeMode?'ROPE':'JUMP';el('beat').querySelector('small').textContent=ropeMode?'Space / 發射繩索':'Space / 跳躍';el('beat').setAttribute('aria-label',ropeMode?'ROPE 發射繩索':'JUMP 跳躍');
 accent=Math.max(0,accent-dt*2.15);hero.position.set(p.x,p.y-(p.phase==='walk'?.08:0),p.z);const travel=playing&&runner.moving?1:0,sit=p.phase==='slide',compress=p.compression??0;
 if(prevRoot&&dt>.0001&&travel){let sample=hero.position.clone().sub(prevRoot).multiplyScalar(1/dt);sample.clampScalar(-9,9);vel.lerp(sample,1-Math.exp(-dt*8))}else vel.lerp(new T.Vector3(),1-Math.exp(-dt*9));prevRoot=hero.position.clone();
 let targetPose=poseTargets(p,m.mode,vel,!!travel,accent),k=1-Math.exp(-dt*16),lag=1-Math.exp(-dt*6);for(let key of ['sy','sx','sz','lean'])pose[key]=lerp(pose[key],targetPose[key],k);pose.ear=lerp(pose.ear,targetPose.ear,lag);pose.scarf=lerp(pose.scarf,targetPose.scarf,lag);
 let tangent=sit?tangentAt(u):null;let bank=0;if(tangent&&previousTangent){let cross=previousTangent.x*tangent.z-previousTangent.z*tangent.x;bank=clamp(cross/Math.max(.012,dt)*.17,-.24,.24)}pose.bank=lerp(pose.bank,bank,lag);previousTangent=tangent?tangent.clone():null;
 body.position.y=sit?.37:.55;body.scale.set(pose.sx,pose.sy,pose.sz);body.rotation.z=pose.lean;body.rotation.x=sit?-.18:0;head.rotation.z=.045*S(clock*4)+accent*.07-pose.ear*.28;
 hero.rotation.y=sit?Math.atan2(tangent.x,tangent.z):.32*runner.facing+.055*S(clock*2)*travel;hero.rotation.z=p.phase==='fall'?.20*Math.sin(clock*7):sit?pose.bank:m.mode==='zip'&&p.attached?-.08*Math.sin((p.device?.age||0)*5)*travel:0;
 let hanging=m.mode==='zip'&&(p.attached||p.phase==='zipPull'||p.phase==='zipShoot');arms[0].rotation.z=hanging?-2.45+.09*S(clock*5):sit?-.22:-.42-.48*S(clock*8)*travel-.40*accent;arms[1].rotation.z=hanging?2.45+.09*S(clock*5):sit?.22:.42+.48*S(clock*8+.5)*travel+.40*accent;
 feet[0].rotation.x=sit?-1.04:.22*S(clock*8)*travel;feet[1].rotation.x=sit?-1.04:-.22*S(clock*8)*travel;feet.forEach((f,i)=>{f.position.z=lerp(f.position.z,sit?.36:.04,k);f.position.y=lerp(f.position.y,sit?.17:.18,k)});
 earL.rotation.z=.20+pose.ear+.07*S(clock*6)*travel;earR.rotation.z=-.20+pose.ear+.07*S(clock*6+2)*travel;earL.rotation.x=-pose.ear*.65;earR.rotation.x=-pose.ear*.65;scarfTail.rotation.z=pose.scarf+.12*S(clock*8)*travel;scarfTail.rotation.x=pose.ear*.5;
 const blink=clock%3.8>.0&&clock%3.8<.11;eyes.forEach(o=>o.scale.y=blink?.026:.105);
 support=contactSurface({...p,y:hero.position.y},m.mode,roofs,support);shadow.visible=!!support&&support.alpha>.025;contactRing.visible=!!support&&support.ring&&!sit&&support.alpha>.08;
 if(support){let f=.60+.40*clamp(support.alpha);shadow.position.set(support.x,support.y+.018,support.z);shadow.scale.set(support.rx*1.7*f,support.rz*1.7*f,1);shadow.material.opacity=.84*support.alpha;contactRing.position.set(support.x,support.y+.027,support.z);contactRing.scale.setScalar(.56*f);contactRing.material.opacity=.5*support.alpha*(.70+.30*pulse)}
 let d=p.device;transport.position.set(d?.x??p.x,d?d.y:p.y,d?.z??p.z);transport.rotation.z=0;Object.entries(devices).forEach(([k,g])=>g.visible=started&&!!d&&k===m.mode&&(!atStation||['ship','zip','balloon'].includes(k)));let bd=balloonDisplay(runner.seg,p);balloons.position.set(bd.x,bd.y,bd.z);balloons.visible=true;envelope.rotation.z=(p.attached&&m.mode==='balloon'?.04:.018)*S(clock*2);drawGrapple(p);zipPendulum.rotation.z=m.mode==='zip'&&p.attached?.045*S((d?.age||0)*5)*Math.exp(-(d?.age||0)*.12):0;updateCable(d);
 updateTrampolines(p,dt,now);let target=runner.launchTarget();launchMarker.visible=!!target&&started&&playing;if(target){launchMarker.position.set(target.x,target.y+.02,target.z);launchMarker.material.opacity=.54+.40*pulse;launchMarker.scale.setScalar(.40+pulse*.10)}
 if(playing){for(let i=trail.length-1;i>=1;i--){trail[i].position.lerp(trail[i-1].position,.29);trail[i].material.opacity=(1-i/trail.length)*(sit?.32:.18)}trail[0].position.copy(previous);trail[0].material.opacity=sit?.42:.27;previous.copy(hero.position).add(new T.Vector3(0,sit?.42:.62,0));}trail.forEach((o,i)=>{o.visible=started&&!atStation&&playing;o.scale.setScalar((sit?.115:.075)*(1-i/21));o.quaternion.copy(camera.quaternion)});
 for(const s of sparks){if(s.life>0){s.life-=dt;s.o.position.addScaledVector(s.v,dt);s.v.y-=dt*2.3;s.o.material.opacity=clamp(s.life*1.7,0,1);s.o.quaternion.copy(camera.quaternion);if(s.life<=0)s.o.visible=false}}
 // Background motion remains alive, including during a question/checkpoint pause.
 const envT=now*.001;for(const a of cloudList)a.g.position.x=a.x+((envT*a.s)%24);for(const a of vehicles)a.g.position.x=trafficX(a.i,envT,p.x);
 for(const a of airTraffic){a.g.position.x=((a.x+envT*a.dir*2.3+50)%275+275)%275-50;a.g.position.y=a.y+.40*S(envT*1.2+a.phase)}
 for(const a of rotating){if(a.axis==='x')a.g.rotation.x=envT*a.s;else a.g.rotation.z=envT*a.s}
 bobbers.forEach(a=>{a.g.position.y=a.base+S(envT*2+a.phase)*a.amp;a.g.rotation.y=.25*S(envT*2+a.phase)});lamps.forEach((g,i)=>g.rotation.z=.08*S(envT*2+i));
 stationRings.forEach((r,i)=>{let f=1+.06*S(envT*2+i);r.scale.set(f,f,f)});
 // Cinematic follow with automatic safety framing and acrylic occluder fade.
 const sz=size();chase.frame(hero.position,{mode:m.mode,u,velocity:vel,aspect:sz.w/sz.h,dt,close:!!camMode});fadeSlideForRider(u,sit,hero.position,dt);
 const cue=el('beatCue'),cp=hero.position.clone().add(new T.Vector3(0,1.03,0)).project(camera);const cuePixels=clamp(sz.h*.092,54,86);
 cue.classList.toggle('ready',ready&&bt.ready);cue.style.width=cue.style.height=cuePixels+'px';cue.style.left=((cp.x*.5+.5)*sz.w)+'px';cue.style.top=((.5-cp.y*.5)*sz.h)+'px';cue.style.transform='translate(-50%,-50%) scale('+bt.radius+')';cue.style.opacity='0';
 for(const st of plazaStars)st.o.material.emissiveIntensity=.25+1.15*Math.pow(Math.max(0,C(clock*1.65*PI*2-st.phase*.25)),4);
 for(const l of plazaLights)l.bulb.material.emissiveIntensity=.45+.65*(.5+.5*S(envT*2.2+l.phase));
 for(const c of confetti){c.o.visible=(m.mode==='walk'||finished)&&started;c.o.position.set(c.x+.27*S(envT*1.4+c.phase),.42+((c.y-envT*c.s)%5+5)%5,c.z);c.o.rotation.z=envT*1.2+c.phase;c.o.rotation.y=envT*.8+c.phase}
 sky.position.copy(camera.position);moon.position.set(p.x-8,29,-67);if(lastNotice>0){lastNotice-=dt;if(lastNotice<=0)el('notice').classList.remove('on')}
 renderer.render(scene,camera)}
hero.position.set(route[seg].x,route[seg].y+.13,0);previous.copy(hero.position);chase.reset(hero.position,size().w/size().h);updateHUD();requestAnimationFrame(animate);
window.addEventListener('resize',()=>{camera.aspect=size().w/size().h;camera.updateProjectionMatrix();renderer.setSize(size().w,size().h);renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))});
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();playing=false;controls.clear();show3DError()});
// Read-only diagnostic endpoint, for test/teacher troubleshooting.
window.rhythmState=()=>({...runner.snapshot(),routeFinished:runner.finished,finished,playing,started,points,quiz:quiz.snapshot(),review:reviewQuiz.snapshot(),reviewing,framing:chase.safe,traffic:vehicles.map(v=>v.g.position.x)});

}
