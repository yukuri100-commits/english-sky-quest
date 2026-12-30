// Shared deterministic traversal geometry for the 3D and compatibility renderers.
// All deck coordinates are top surfaces. Board and leave below-foot vehicles at separate docks.
export const stations=[[0,5.4],[24,10.6],[50,6.5],[77,13.2],[105,8.7],[132,10.4],[160,9.0],[184,.16],[215,.16]];
export const stages=[['彩虹彈跳','BOUNCE THE ROOFS',11.2,'pads',5],['星光滑索','ZIPLINE',12.2,'zip'],['彩虹熱氣球','BALLOON RIDE',12.8,'balloon'],['天空飛艇','AIRSHIP CRUISE',13.2,'ship'],['旋轉風車','WINDMILL HOPS',11.8,'pads',6],['彈力帆布','TRAMPOLINE BOUNCE',13.5,'bounce'],['彩虹旋轉滑梯','SPIRAL SLIDE',15.5,'slide'],['星光地面派對','STARRY PLAZA',11.4,'walk']];
const sin=Math.sin,pi=Math.PI,L=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),SM=t=>t*t*(3-2*t);
export const PLAYER_RADIUS=.66, FOOT=.13, STATION_RX=2.15, PAD_RX=1.10;
export const TRAMPOLINES=[{x:139.5,y:2.75,z:0,roofY:2.28,radius:1.86,compress:.36},{x:147.0,y:5.15,z:0,roofY:4.68,radius:1.86,compress:.36},{x:154.0,y:3.65,z:0,roofY:3.18,radius:1.72,compress:.36}];
export const TRAMPOLINE=TRAMPOLINES[0];
export const SLIDE={cx:173,r:4.6,entry:.18,helixEnd:.83,chuteEnd:.93,top:8.94,bottom:1.48,exitY:1.02,exitX:182.1,halfWidth:.85};
export function padBase(i,j,n){const a=stations[i],b=stations[i+1],q=j/n;return {x:L(a[0],b[0],q),y:L(a[1],b[1],q)+sin(q*pi*2)*(i===4?1.65:.64),z:sin(q*pi*2)*.52}}
export const roofs=stations.map(([x,y],i)=>({id:'station-'+i,x,y,z:0,rx:STATION_RX,rz:2.60}));
// Includes the visible roof trims, not just the structural wall.
for(let i=0;i<stages.length;i++)if(stages[i][3]==='pads')for(let j=1;j<stages[i][4];j++){let p=padBase(i,j,stages[i][4]);roofs.push({...p,id:'pad-'+i+'-'+j,rx:PAD_RX,rz:1.55})}
function overlap(x,z,r,roof){return Math.abs(x-roof.x)<roof.rx+r&&Math.abs(z-roof.z)<roof.rz+r}
function peakFor(a,b,r,baseArc=1.55,obstacles=roofs){
 let amp=baseArc;
 for(let j=1;j<180;j++){let u=j/180, q=SM(u),x=L(a.x,b.x,q),z=L(a.z||0,b.z||0,q),y=L(a.y,b.y,q),arc=sin(u*pi);
 for(const roof of obstacles){if(overlap(x,z,r,roof)){const needed=roof.y+.04-y; if(needed>0)amp=Math.max(amp,needed/arc)}}
 }return amp+.08
}
TRAMPOLINES.forEach((t,i)=>roofs.push({id:'trampoline-roof-'+i,x:t.x,y:t.roofY,z:0,rx:2.18,rz:2.12}));
const jumpCache=new Map();
function jump(a,b,u,key,extraObstacles=[],baseArc=1.55){let q=SM(u),all=extraObstacles.length?[...roofs,...extraObstacles]:roofs;
 let amp=jumpCache.get(key);if(amp===undefined){amp=peakFor(a,b,PLAYER_RADIUS,baseArc,all);jumpCache.set(key,amp)}
 let x=L(a.x,b.x,q),z=L(a.z||0,b.z||0,q),base=L(a.y,b.y,q);
 return {x,z,y:base+amp*sin(u*pi)+FOOT,base,jump:u};
}
// Compute a safe launch using the actual player position, rather than a fixed center-to-center jump.
export function makeLeap(a,b,baseArc=1.3,extra=[]){const ob=[...roofs,...extra];let amp=peakFor(a,b,PLAYER_RADIUS,baseArc,ob);return u=>{u=clamp(u);let q=SM(u),base=L(a.y,b.y,q);return {x:L(a.x,b.x,q),z:L(a.z||0,b.z||0,q),y:base+amp*sin(u*pi)+FOOT,base,groundY:base,local:u,jump:u}}}
export function dock(i){const a=stations[i],b=stations[i+1],mode=stages[i][3],off=mode==='ship'?6.25:mode==='zip'?4.35:5.5,dy=mode==='zip'?1.0:.65;return {start:{x:a[0]+off,y:a[1]+dy,z:0},end:{x:b[0]-off,y:b[1]+dy,z:0},mode,off}}
export function carrierPoint(i,t){let {start:a,end:b,mode}=dock(i),q=SM(clamp(t));return {x:L(a.x,b.x,q),y:L(a.y,b.y,q)+(mode==='train'?1.02:mode==='zip'?-.18:.80)*sin(q*pi),z:0}}
export function zipFlex(sample,load=-1,elapsed=0){
 let a=Math.sin(Math.PI*clamp(sample));if(load<0)return {y:0,z:0};
 let d=sample-load,local=Math.exp(-d*d*18),wave=Math.sin(20*d-10*elapsed)*Math.exp(-Math.abs(d)*3);
 return {y:a*(-.27*local+.105*wave*Math.exp(-elapsed*.23)),z:a*.10*Math.sin(14*d-8*elapsed)*local};
}
export const balloonDock=()=>({start:{x:stations[2][0]+1.43,y:stations[2][1]+.12,z:0},end:{x:stations[3][0]-1.43,y:stations[3][1]+.12,z:0}});
export function balloonPoint(t){let {start:a,end:b}=balloonDock(),q=clamp(t),h=Math.max(a.y,b.y)+2.25;
 if(q<.17)return {x:a.x,y:L(a.y,h,SM(q/.17)),z:0};
 if(q>.83)return {x:b.x,y:L(h,b.y,SM((q-.83)/.17)),z:0};
 let f=SM((q-.17)/.66);return {x:L(a.x,b.x,f),y:h+.28*sin(f*pi),z:0};
}
export function carrierBounds(mode,pt){return {id:'vehicle',x:pt.x,y:pt.y,z:pt.z,rx:mode==='ship'?2.7:1.75,rz:mode==='ship'?1.1:1.0,bottom:pt.y-(mode==='ship'?2.1:.86)}}
// Open helix with a walk-in bridge, 1.5 revolutions, and a gently curved runout.
// The visible slide floor is generated from this exact function.
export function slideSurface(u){u=clamp(u);const m=SLIDE,a=stations[6],b=stations[7];if(u<=m.entry){let q=u/m.entry;return {x:L(a[0],m.cx-m.r,SM(q)),y:L(a[1],m.top,q),z:.85*sin(q*pi)}}
 if(u<=m.helixEnd){let q=(u-m.entry)/(m.helixEnd-m.entry),theta=pi+3*pi*q;return {x:m.cx+m.r*Math.cos(theta),y:L(m.top,m.bottom,q),z:m.r*sin(theta)}}
 if(u<=m.chuteEnd){let q=(u-m.helixEnd)/(m.chuteEnd-m.helixEnd);return {x:L(m.cx+m.r,182.1,SM(q)),y:L(m.bottom,m.exitY,SM(q)),z:.85*sin(q*pi)}}
 return {x:L(182.1,b[0],(u-m.chuteEnd)/(1-m.chuteEnd)),y:L(m.exitY,b[1],(u-m.chuteEnd)/(1-m.chuteEnd)),z:0}
}
export function slidePosts(){return [.08,.13,.87,.91].flatMap(u=>{let p=slideSurface(u),a=slideSurface(u-.001),b=slideSurface(u+.001),dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;return [-1,1].map(sign=>({x:p.x-sign*dz/l*1.28,z:p.z+sign*dx/l*1.28,top:p.y-.24,u,r:.10}))})}
export function bounceCompression(u){let t=(u-.43)/.065;return t>=0&&t<=1?TRAMPOLINE.compress*sin(t*pi):0}
export function path(i,u){u=clamp(u);let a={x:stations[i][0],y:stations[i][1],z:0},b={x:stations[i+1][0],y:stations[i+1][1],z:0},mode=stages[i][3];
 if(mode==='bounce'){let nodes=[a,...TRAMPOLINES,b],j=Math.min(3,Math.floor(u*4)),local=u*4-j;let p=jump(nodes[j],nodes[j+1],local,'bounce-'+j,[],j===0?.7:4.35);return {...p,groundY:p.base,step:j,local:p.jump,device:null,phase:j?'rebound':'drop',compression:0}}

 if(mode==='slide'){let p=slideSurface(u);let phase=u<SLIDE.entry?'approach':u<SLIDE.chuteEnd?'slide':'walk';return {...p,y:p.y+FOOT,groundY:p.y,base:p.y,step:0,local:0,jump:0,device:null,phase,attached:phase==='slide'}}
 if(mode==='walk'){let q=SM(u),x=L(a.x,b.x,q);return {x,y:a.y+FOOT+.10*Math.abs(sin(u*pi*12))*sin(u*pi),z:0,base:a.y,groundY:a.y,step:Math.floor(u*12),local:u*12%1,jump:u*12%1,device:null,phase:'walk'}}
 if(mode==='pads'){const n=stages[i][4],j=Math.min(n-1,Math.floor(u*n)),local=u*n-j;let p=jump(padBase(i,j,n),padBase(i,j+1,n),local,'p'+i+'-'+j);return {...p,step:j,local,device:null,groundY:p.base,phase:'jump'}}
 if(mode==='ship'||mode==='train'||mode==='zip'){
  const {start,end}=dock(i),f=.19,tail=.81;let c=carrierPoint(i,u<f?0:u>tail?1:(u-f)/(tail-f));let bb=carrierBounds(mode,c),p;let ob=mode==='zip'?[]:[bb];
  if(u<f)p=jump(a,start,u/f,'board'+i,ob);else if(u>tail)p=jump(end,b,(u-tail)/(1-tail),'leave'+i,ob);else p={x:c.x,y:c.y+FOOT,z:0,base:c.y,jump:0};
  return {...p,step:0,local:p.jump,device:{...c,mode},groundY:p.base,phase:u<f?'board':u>tail?'leave':'ride',attached:u>=f&&u<=tail}
 }
 if(mode==='balloon'){
  const {start,end}=balloonDock(),f=.12,tail=.88;
  if(u<f||u>tail){const q=u<f?u/f:(u-tail)/(1-tail),c=u<f?start:end,from=u<f?a:end,to=u<f?start:b;
   return {x:L(from.x,to.x,q),y:L(from.y,to.y,q)+FOOT,z:0,base:L(from.y,to.y,q),groundY:L(from.y,to.y,q),phase:'boardWalk',device:{...c,mode},attached:false,local:q,jump:0};
  }let c=balloonPoint((u-f)/(tail-f));return {...c,y:c.y+FOOT,base:c.y,groundY:c.y,phase:'ride',device:{...c,mode},attached:true,local:0,jump:0};
 }
 // Above-shoulder transports follow a gently curved path, with extra takeoff/landing headroom.
 let q=SM(u),x=L(a.x,b.x,q),base=L(a.y,b.y,q),z=mode==='zip'?0:.25*sin(q*pi*2);
 // A sampled minimum arc enforces clearance at all roof edges, including downward approaches.
 let amp=jumpCache.get('a'+i);if(amp===undefined){amp=peakFor(a,b,PLAYER_RADIUS,mode==='zip'?1.00:mode==='balloon'?2.15:2.35);jumpCache.set('a'+i,amp)}
 let y=base+amp*sin(u*pi)+.12*sin(u*pi)*sin(u*pi*5)+FOOT;
 // cable is tied to this same static path (no simulated sliding through a roof)
 if(mode==='zip')y=base+amp*sin(u*pi)+FOOT;
 return {x,y,z,base,groundY:base,local:0,jump:0,step:0,device:{x,y:y-FOOT,z,mode},phase:'ride',attached:true}
}

// Infinite two-way traffic: recycle each model only far outside the camera's view.
// Both renderers share a clock independent of the hero, stages, pause and finish.
export const TRAFFIC_COUNT=24,TRAFFIC_SPACING=10,TRAFFIC_PERIOD=TRAFFIC_COUNT/2*TRAFFIC_SPACING;
export function trafficX(index,time,center){
 const lane=index%2,slot=Math.floor(index/2),speed=lane?-3.2:2.8;
 const unwrapped=slot*TRAFFIC_SPACING+(lane?TRAFFIC_SPACING*.5:0)+time*speed;
 return center+(((unwrapped-center+TRAFFIC_PERIOD/2)%TRAFFIC_PERIOD+TRAFFIC_PERIOD)%TRAFFIC_PERIOD)-TRAFFIC_PERIOD/2;
}
