import {stations,stages,padBase,TRAMPOLINES,SLIDE,path,slideSurface,dock,carrierBounds,makeLeap,FOOT,roofs,PLAYER_RADIUS,zipFlex,balloonDock,balloonPoint,STATION_RX,PAD_RX} from './motion.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const GRAVITY=18,JUMP_V=9.9,AIR_SPEED=5.35,WALK_SPEED=3.55;
const station=i=>({id:'station-'+i,x:stations[i][0],y:stations[i][1],z:0,rx:STATION_RX,kind:'roof'});
function nodesFor(i){let mode=stages[i][3];if(mode==='pads'){let n=stages[i][4];return [station(i),...Array.from({length:n-1},(_,j)=>({...padBase(i,j+1,n),kind:'pad',rx:PAD_RX,id:'pad-'+i+'-'+(j+1)})),station(i+1)]}if(mode==='bounce')return [station(i),...TRAMPOLINES.map((v,j)=>({...v,kind:'tramp',rx:v.radius,id:'tramp-'+j,trampIndex:j})),station(i+1)];return [station(i),station(i+1)]}
export class ManualRunner{
 constructor(initial=0){this.reset(initial)}
 reset(initial=0){this.seg=clamp(Math.floor(initial),0,7);this.finished=false;this.falls=0;this.events=[];this.enter(this.seg);this.events=[]}
 enter(i,landX=null){this.seg=i;this.mode=stages[i][3];this.nodes=nodesFor(i);this.index=0;this.state='ground';this.node=this.nodes[0];this.x=landX===null?this.node.x:(i===7?clamp(landX,stations[7][0],stations[7][0]+6):clamp(landX,this.node.x-this.node.rx+.14,this.node.x+this.node.rx-.14));this.u=0;this.t=0;this.buffer=false;this.motion=null;this.grapple=null;this.rideElapsed=0;this.moving=false;this.facing=1;this.inputDir=0;this.p=this.stand();this.events.push({kind:'stage',seg:i})}
 stand(){let n=this.node;return {x:this.x,y:n.y+FOOT,z:n.z||0,base:n.y,groundY:n.y,local:0,jump:0,step:this.index,phase:this.mode==='walk'?'walk':n.kind==='tramp'?'trampStand':n.kind==='slideExit'?'slideExit':'stand',device:(['zip','ship','balloon'].includes(this.mode)?path(this.seg,0).device:null),attached:false,trampIndex:n.trampIndex}}
 limit(){return this.node.rx+.02}
 automatic(){return ['ride','compress','boardWalk','exitWalk','zipShoot','zipPull'].includes(this.state)||this.state==='leap'&&['autoLeave','autoBounce'].includes(this.leap?.kind)}
 ready(){return !this.finished&&this.state==='ground'&&(!['walk','balloon','slide'].includes(this.mode)||this.node.kind==='slideExit')}
 hint(){if(this.finished)return '完成挑戰！';if(this.state==='zipShoot')return 'ROPE! 繩索發射中';if(this.state==='zipPull')return '扣住滑索 · 自動接上';if(this.state==='fall')return '踩空了！回到上一個安全平台';if(this.state==='respawn')return 'RETRY · 再試一次！';if(this.state==='compress')return 'BOING! 跳床 '+(this.node.trampIndex+1)+' / 3 · 強力反彈！';if(this.state==='air')return '空中 · ← → 控制方向';if(this.state==='leap')return this.leap?.kind==='autoLeave'?'到站 · 自動降落屋頂':'自動反彈／安全降落';if(this.state==='boardWalk'||this.state==='exitWalk')return '自動接駁 · 請欣賞旅程';if(this.state==='ride')return ({zip:'星光滑索 · 自動滑行',balloon:'彩虹熱氣球 · 自動飛行',ship:'天空飛艇 · 自動航行',slide:'旋轉滑梯 · 自動滑行'})[this.mode];if(this.node.kind==='slideExit')return '滑梯終點 · 按 JUMP 跳下廣場';if(this.mode==='walk')return '走到地面終點';if(this.mode==='zip')return '按 ROPE / 空白鍵，發射繩索扣住滑索';if(this.mode==='balloon')return '走進熱氣球籃子';if(this.mode==='slide')return '走到彩虹滑梯入口';return '← → 移動　JUMP 跳躍'}
 launchTarget(){return null}
   emit(kind,detail={}){this.events.push({kind,...detail})}
 drain(){let e=this.events;this.events=[];return e}
 // Genuine side-view platform physics: no mandatory launch point, no trajectory snaps.
 nextTarget(){if(this.node.kind==='slideExit')return {...station(7),x:187.5,rx:4.4,kind:'plaza'};if(['pads','bounce'].includes(this.mode))return this.nodes[this.index+1];if(['zip','ship'].includes(this.mode))return {...dock(this.seg).start,rx:this.mode==='zip'?.85:1.02,kind:'carrier'};return null}
 jump(dir=this.inputDir){if(!this.ready())return false;
  if(this.mode==='zip'){
   this.state='zipShoot';this.t=0;this.grapple={source:{x:this.x,y:this.node.y,z:0},target:dock(this.seg).start};
   this.p={...this.stand(),phase:'zipShoot',rope:{progress:0,target:this.grapple.target}};this.emit('ropeFire');return true
  }
  this.state='air';this.t=0;this.air={x:this.x,y:this.node.y+FOOT,z:this.node.z||0,vx:(dir||this.facing||1)*AIR_SPEED,vy:JUMP_V,target:this.nextTarget(),source:this.node};this.emit('launch');return true
 }
 fail(){if(this.state==='fall'||this.state==='respawn')return;this.falls++;this.state='fall';this.t=0;this.air={x:this.p.x,y:this.p.y,z:this.p.z,vx:0,vy:Math.min(0,this.air?.vy??0)};
  // A failed descent gets a clear alley rather than wedging a body between expanded wall colliders.
  // Find the nearest horizontal clearance in the actual travel lane.
  const a=this.air,radius=PLAYER_RADIUS+.035;
  const blocked=roofs.filter(r=>r.y+FOOT>=a.y-.08&&Math.abs(a.z-r.z)<r.rz+.35).map(r=>[r.x-r.rx-radius,r.x+r.rx+radius]).sort((x,y)=>x[0]-y[0]);
  const merged=[];for(const b of blocked){let last=merged[merged.length-1];if(last&&b[0]<=last[1])last[1]=Math.max(last[1],b[1]);else merged.push(b.slice())}
  let b=merged.find(b=>a.x>b[0]&&a.x<b[1]);a.clearX=b?(Math.abs(a.x-b[0])<Math.abs(b[1]-a.x)?b[0]-.025:b[1]+.025):a.x;
  if(Math.abs(a.clearX-a.x)>1.55)a.clearX=a.x;this.emit('fall')}
 airPose(a,phase='jump'){let q=this.t;let d=(['zip','ship','balloon'].includes(this.mode)?path(this.seg,0).device:null);return {x:a.x,y:a.y,z:a.z,base:this.node.y,groundY:this.node.y,phase,local:clamp(q/.95),jump:clamp(q/.95),step:this.index,device:d,attached:false}}
 landOn(target,x){this.air=null;this.x=x;this.emit('land',{trampIndex:target.trampIndex});if(target.kind==='carrier'){this.state='ride';this.rideElapsed=0;this.u=.19;this.p=path(this.seg,this.u);this.emit('board');return}
  if(target.kind==='plaza'){this.advance(x);return}
  if(target===this.node){this.state='ground';this.p=this.stand();return}
  this.index++;this.node=target;this.u=this.index/(this.nodes.length-1);if(this.index>=this.nodes.length-1){this.advance(x);return}
  if(target.kind==='tramp'){this.state='compress';this.t=0;this.p={...this.stand(),phase:'compress',compression:0};this.emit('boing',{trampIndex:target.trampIndex})}else{this.state='ground';this.p=this.stand()}
 }
 tickAir(dt,dir){let a=this.air,old={...a},target=a.target;this.t+=dt;
  if(dir){let desired=dir*AIR_SPEED;a.vx+=(desired-a.vx)*Math.min(1,dt*7);this.facing=dir}else a.vx+=(Math.sign(a.vx)*4.3-a.vx)*Math.min(1,dt*2.5);
  a.vy-=GRAVITY*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;
  // Mild depth alignment to the next traversable lane; no horizontal steering assistance.
  if(target){let q=clamp((a.x-a.source.x)/(target.x-a.source.x||1));a.z=a.source.z+(target.z-a.source.z)*q}
  this.p=this.airPose(a,this.mode==='bounce'?'drop':'jump');this.moving=true;
  let land=[a.source,target].filter(Boolean).sort((m,n)=>n.y-m.y);
  if(a.vy<0)for(const n of land){let h=n.y+FOOT;if(old.y>=h&&a.y<=h){let f=clamp((old.y-h)/(old.y-a.y||1)),x=old.x+(a.x-old.x)*f;if(Math.abs(x-n.x)<=n.rx-.10){a.x=x;a.y=h;a.z=n.z||0;this.p=this.airPose(a);this.landOn(n,x);return this.p}}}
  // A collision against the wall stops horizontal motion instead of letting the actor tunnel.
  for(const r of roofs){if(r.id===a.source.id||r.id===target?.id&&target.kind==='tramp')continue;let pad=r.rx+.48;
    if(a.y-FOOT<r.y-.02&&Math.abs(a.z-r.z)<r.rz+.28&&Math.abs(a.x-r.x)<pad&&Math.abs(old.x-r.x)>=pad){
      a.x=r.x+Math.sign(old.x-r.x)*pad;a.vx=0;this.p=this.airPose(a);this.fail();return this.p;
    }
  }
  if(a.y<Math.min(a.source.y,target?.y??a.source.y)-1.75||this.t>2.4){this.fail()}return this.p
 }
   beginLeap(a,b,kind,u0,u1,arc,extra=[]){this.state='leap';this.t=0;this.leap={kind,a,b,u0,u1,fn:makeLeap(a,b,arc,extra),duration:kind==='autoBounce'?1.96:clamp(.78+Math.abs(b.x-a.x)*.085+Math.abs(b.y-a.y)*.035,.86,1.9)};this.emit('launch',{from:a,to:b});this.p=this.leapPose(0)}
 leapPose(t){let a=this.leap,p=a.fn(t);let phase=a.kind==='board'?'board':a.kind==='autoLeave'?'leave':this.mode==='bounce'?(this.node.kind==='tramp'?'rebound':'drop'):'jump';let device=null;if(['zip','ship'].includes(this.mode))device=path(this.seg,a.kind==='autoLeave'?.81:0).device;return {...p,step:this.index,phase,device,attached:false,trampIndex:this.node.trampIndex}}
 landLeap(){let l=this.leap;this.u=l.u1;this.leap=null;
  if(l.kind==='board'){this.state='ride';this.rideElapsed=0;this.p=path(this.seg,this.u);this.emit('board');return}
  if(l.kind==='autoLeave'){this.emit('land');this.advance();return}
  this.index++;this.node=this.nodes[this.index];this.x=this.node.x;this.emit('land',{trampIndex:this.node.trampIndex});
  if(this.index>=this.nodes.length-1){this.advance();return}
  if(this.node.kind==='tramp'){this.state='compress';this.t=0;this.buffer=false;this.p={...this.stand(),phase:'compress',compression:0};this.emit('boing',{trampIndex:this.node.trampIndex})}
  else {this.state='ground';this.p=this.stand()}
 }
 advance(x=null){if(this.seg===7){this.finished=true;this.state='done';this.p={...this.p,phase:'walk',x:stations[8][0],y:stations[8][1]+FOOT};this.emit('finish');return}this.enter(this.seg+1,x)}
 tick(dt,dir=0){dt=clamp(dt,0,.08);dir=clamp(dir,-1,1);this.moving=false;this.inputDir=dir;if(this.finished)return this.p;
  if(this.state==='air')return this.tickAir(dt,dir);
  if(this.state==='fall'){let a=this.air,oldY=a.y;this.t+=dt;a.vy-=GRAVITY*dt;
   a.x+=(a.clearX-a.x)*Math.min(1,dt*15);a.y+=a.vy*dt;let floor=.19+FOOT;
   // Only a real horizontal top surface can end a fall. Wall contact never stops gravity.
   for(let r of roofs)if(oldY>=r.y+FOOT&&a.y<=r.y+FOOT&&Math.abs(a.x-r.x)<r.rx&&Math.abs(a.z-r.z)<r.rz)floor=Math.max(floor,r.y+FOOT);
   a.y=Math.max(floor,a.y);this.p=this.airPose(a,'fall');this.moving=true;if(a.y<=floor){this.state='respawn';this.t=0;this.emit('impact')}return this.p}
  if(this.state==='respawn'){if((this.t+=dt)>.28){this.x=this.node.x;this.air=null;this.state='ground';this.p=this.stand();this.emit('retry')}return this.p}
  if(this.state==='zipShoot'){
   this.t+=dt;let q=clamp(this.t/.32),g=this.grapple;this.p={...this.stand(),phase:'zipShoot',rope:{progress:q,target:g.target}};
   if(q>=1){this.state='zipPull';this.t=0;g.leap=makeLeap(g.source,g.target,1.20);this.emit('ropeCatch')}return this.p
  }
  if(this.state==='zipPull'){
   let g=this.grapple,q=clamp((this.t+=dt)/.72),p=g.leap(q);this.p={...p,phase:'zipPull',step:0,rope:{progress:1,target:g.target},device:{...g.target,mode:'zip'},attached:false};this.moving=true;
   if(q>=1){this.state='ride';this.u=.19;this.rideElapsed=0;this.p=path(this.seg,this.u);this.emit('board');this.grapple=null}return this.p
  }
  if(this.state==='compress'){this.t+=dt;let q=clamp(this.t/.46),c=.36*Math.sin(q*Math.PI)*Math.max(.18,(1-Math.min(.98,Math.abs(this.x-this.node.x)/this.node.rx)**2)**2);this.p={...this.stand(),y:this.node.y+FOOT-c,groundY:this.node.y-c,phase:'compress',compression:c,local:q,jump:q,trampIndex:this.node.trampIndex};this.moving=true;if(q>=1){let a={x:this.x,y:this.node.y,z:0},next=this.nodes[this.index+1],n=this.nodes.length-1;this.beginLeap(a,next,'autoBounce',this.index/n,(this.index+1)/n,4.35);this.emit('rebound',{trampIndex:this.node.trampIndex})}return this.p}
  if(this.state==='leap'){let l=this.leap;this.t+=dt;let q=clamp(this.t/l.duration);this.u=l.u0+(l.u1-l.u0)*q;this.p=this.leapPose(q);this.moving=true;if(q>=1)this.landLeap();return this.p}
  if(this.state==='hop'){this.t+=dt;let q=clamp(this.t/this.hopDuration);if(this.mode==='walk'){this.x=clamp(this.x+dir*dt*4.3,stations[7][0],stations[8][0]);this.u=(this.x-stations[7][0])/(stations[8][0]-stations[7][0])}
   this.p={...this.stand(),y:this.node.y+FOOT+.70*Math.sin(q*Math.PI),local:q,jump:q,phase:'hop'};this.moving=true;if(q>=1){this.state='ground';this.p=this.stand();if(this.mode==='walk'&&this.x>=stations[8][0]-1e-6)this.advance()}return this.p}
  if(this.state==='boardWalk'||this.state==='exitWalk'){
   let m=this.motion,q=clamp((this.t+=dt)/.40),w=q*q*(3-2*q),x=m.a.x+(m.b.x-m.a.x)*w,y=m.a.y+(m.b.y-m.a.y)*w,z=m.a.z+(m.b.z-m.a.z)*w;
   this.p={x,y:y+FOOT,z,base:y,groundY:y,phase:'boardWalk',device:this.mode==='balloon'?{...(this.state==='boardWalk'?balloonDock().start:balloonDock().end),mode:'balloon'}:null,attached:false,local:q,jump:0};this.moving=true;
   if(q>=1){if(this.state==='exitWalk'){this.advance();return this.p}this.state='ride';this.rideElapsed=0;this.u=this.mode==='balloon'?.12:.045;this.p=path(this.seg,this.u);this.emit('board')}
   return this.p
  }
  if(this.state==='ride'){
   this.rideElapsed+=dt;let age=this.rideElapsed;
   if(this.mode==='zip'||this.mode==='ship'){
    // Gravity-driven zipline, ease off at the terminal; the ship cruises without input.
    let d=clamp((this.u-.19)/.62),speed=this.mode==='zip'?(.10+.17*Math.sin(Math.PI*d)**.70):.13;
    this.u=clamp(this.u+dt*speed,.19,.81);this.p=path(this.seg,this.u);
    if(this.mode==='zip'){let f=zipFlex((this.u-.19)/.62,(this.u-.19)/.62,age);this.p={...this.p,y:this.p.y+f.y,z:f.z,device:{...this.p.device,y:this.p.device.y+f.y,z:f.z,load:(this.u-.19)/.62,age}}}
    this.moving=true;if(this.u>=.81-1e-6){let d=dock(this.seg);this.beginLeap(d.end,station(this.seg+1),'autoLeave',.81,1,1.1,this.mode==='ship'?[carrierBounds('ship',d.end)]:[])}return this.p
   }
   if(this.mode==='balloon'){this.u=clamp(.12+age*.76/7.8,.12,.88);let c=balloonPoint((this.u-.12)/.76);this.p={...c,y:c.y+FOOT,base:c.y,groundY:c.y,local:0,jump:0,phase:'ride',attached:true,device:{...c,mode:'balloon',age}};this.moving=true;
    if(this.u>=.88){this.state='exitWalk';this.t=0;this.motion={a:balloonDock().end,b:station(this.seg+1)};this.emit('land')}return this.p}
   this.u=clamp(this.u+dt*.095,.045,SLIDE.chuteEnd);this.p=path(this.seg,Math.min(this.u,SLIDE.chuteEnd-1e-6));this.moving=true;if(this.u>=SLIDE.chuteEnd-1e-6){let q=slideSurface(SLIDE.chuteEnd);this.node={...q,id:'slideExit',kind:'slideExit',rx:1.08};this.x=q.x;this.state='ground';this.p=this.stand();this.emit('slideExit')}return this.p
  }
   if(this.state==='ground'){
   let old=this.x;if(this.mode==='walk'){this.x=clamp(this.x+dir*dt*4.3,stations[7][0],stations[8][0]);this.u=(this.x-stations[7][0])/(stations[8][0]-stations[7][0])}else this.x+=dir*dt*WALK_SPEED;
   this.moving=Math.abs(this.x-old)>1e-6;if(this.moving&&dir)this.facing=dir;this.p=this.stand();
   if(this.mode==='balloon'&&this.x>=balloonDock().start.x-.24||this.mode==='slide'&&this.node.kind!=='slideExit'&&this.x>=slideSurface(.045).x-.12){this.state='boardWalk';this.t=0;this.motion={a:{x:this.x,y:this.node.y,z:0},b:this.mode==='balloon'?balloonDock().start:slideSurface(.045)};this.emit('boardWalk');return this.p}
   if(this.mode!=='walk'&&Math.abs(this.x-this.node.x)>this.limit()){this.x=this.node.x+Math.sign(this.x-this.node.x)*(this.node.rx+PLAYER_RADIUS+.045);this.p=this.stand();this.fail();return this.p}
   if(this.mode==='walk'&&this.x>=stations[8][0]-1e-6)this.advance();return this.p
   }return this.p
 }
 snapshot(){return {segment:this.seg+1,progress:this.u,mode:this.mode,state:this.state,ready:this.ready(),automatic:this.automatic(),index:this.index,finished:this.finished,falls:this.falls,position:[this.p.x,this.p.y,this.p.z],hint:this.hint(),moving:this.moving,rope:this.p.rope??null,balloon:balloonDisplay(this.seg,this.p)}}
}
export function bindControls(el,onJump,onPause,onRestart,onCamera,blocked=()=>false){let sources={left:new Set(),right:new Set()};function clear(){sources.left.clear();sources.right.clear();sync()}function sync(){for(const k of ['left','right']){let b=el(k);b?.classList.toggle('held',sources[k].size>0);b?.setAttribute?.('aria-pressed',String(sources[k].size>0))}}
 for(const key of ['left','right']){let b=el(key);b.onpointerdown=e=>{e.preventDefault();sources[key].add(e.pointerId);b.setPointerCapture?.(e.pointerId);sync()};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{sources[key].delete(e.pointerId);sync()};b.oncontextmenu=e=>e.preventDefault()}
 window.addEventListener('keydown',e=>{if(blocked())return;let code=e.code,k=code==='ArrowLeft'||code==='KeyA'?'left':code==='ArrowRight'||code==='KeyD'?'right':null;if(k){e.preventDefault();sources[k].add(code);sync()}else if(code==='Space'||code==='ArrowUp'||code==='KeyW'){e.preventDefault();if(!e.repeat)onJump()}else if(!e.repeat&&code==='KeyP')onPause();else if(!e.repeat&&code==='KeyR')onRestart();else if(!e.repeat&&code==='KeyV')onCamera()});
 window.addEventListener('keyup',e=>{for(let k of ['left','right'])sources[k].delete(e.code);sync()});window.addEventListener('blur',clear);return {direction:()=>Number(sources.right.size>0)-Number(sources.left.size>0),clear}
}

// The balloon is an actual scene object at its dock, not a stage-triggered spawn.
export function balloonDisplay(seg,p){if(seg===2&&p.device?.mode==='balloon')return p.device;return {...(seg<3?balloonDock().start:balloonDock().end),mode:'balloon',age:0}}
