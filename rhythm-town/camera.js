import * as T from './three.module.min.js';
// Camera only; no writes to gameplay state. All eight trajectories stay identical.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const blend=(dt,s)=>1-Math.exp(-Math.max(0,dt)*s);
const v=(x,y,z)=>new T.Vector3(x,y,z);
export function projectedEnvelope(camera,actor){const points=[];for(const x of [-.79,.79])for(const y of [-.08,2.35])for(const z of [-.70,.70])points.push(v(actor.x+x,actor.y+y,actor.z+z).project(camera));return {maxX:Math.max(...points.map(p=>Math.abs(p.x))),maxY:Math.max(...points.map(p=>Math.abs(p.y))),visible:points.every(p=>p.z>=-1&&p.z<=1&&Number.isFinite(p.x)&&Number.isFinite(p.y))}}
export class ChaseCamera {
 constructor(camera){this.camera=camera;this.aim=v(0,0,0);this.slideMix=0;this.bounceMix=0;this.ready=false;this.safe={maxX:0,maxY:0};}
 reset(actor,aspect,close=false){this.camera.aspect=aspect;const portrait=aspect<.85;this.camera.fov=portrait?47:43;this.camera.updateProjectionMatrix();let dist=portrait?21.8:close?12.8:17.5;this.camera.position.set(actor.x+1.75,actor.y+(portrait?6.1:5.3),actor.z+dist);this.aim.set(actor.x+(portrait?.35:2.2),actor.y+1.0,actor.z);this.camera.lookAt(this.aim);this.camera.updateMatrixWorld(true);this.slideMix=0;this.bounceMix=0;this.ready=true;}
 frame(actor,{mode,u,velocity,aspect,dt,close=false}){const c=this.camera,portrait=aspect<.85;if(!this.ready)this.reset(actor,aspect,close);
 const slideWeight=mode==='slide'?1-clamp((u-.83)/.10):0,bounceWeight=mode==='bounce'?1:0;
 this.slideMix=lerp(this.slideMix,slideWeight,blend(dt,2.8));this.bounceMix=lerp(this.bounceMix,bounceWeight,blend(dt,3.5));
 let lookAhead=clamp((velocity?.x||0)*.16,-.80,.80);let dist=(portrait?21.8:close?12.8:17.5)+(portrait?5.3:3.8)*this.slideMix+5.2*this.bounceMix+(mode==='balloon'?3.0:0);
 if(aspect<.45)dist*=.45/aspect;
 let centerWeight=(portrait?.14:.57)*this.slideMix,baseX=lerp(actor.x,173,centerWeight),baseY=lerp(actor.y,4.7,(portrait?.25:.48)*this.slideMix);
 let next=[[139.5,2.75],[147,5.15],[154,3.65],[160,9]].find(q=>q[0]>=actor.x+.1)||[160,9];baseX+=this.bounceMix*Math.max(0,next[0]-actor.x)*.19;baseY=lerp(baseY,next[1],.13*this.bounceMix);
 const z=lerp(actor.z,0,this.slideMix),desired=v(baseX+(portrait?1.35:2.4),baseY+(portrait?6.6:5.0)+1.3*this.slideMix,z+dist);
 if(mode==='balloon')desired.y+=1.35;
 const target=v(baseX+lookAhead+(portrait?.35:2.30)*(1-this.slideMix),baseY+1.12+.12*this.slideMix+(mode==='balloon'?1.35:0),z);
 c.position.lerp(desired,blend(dt,4.5));this.aim.lerp(target,blend(dt,5.1));c.fov=lerp(c.fov,portrait?47:43,blend(dt,3));if(c.aspect!==aspect)c.aspect=aspect;c.updateProjectionMatrix();
 c.lookAt(this.aim);c.updateMatrixWorld(true);
 // Keep the entire character within the central 70% of the image. Correct aim,
 // not actor. A bisection uses the least additional correction needed.
 const center=v(actor.x,actor.y+1.13,actor.z);let current=projectedEnvelope(c,actor);const okay=b=>b.visible&&b.maxX<=.69&&b.maxY<=.69;
 if(!okay(current)){const old=this.aim.clone();let lo=0,hi=1;c.lookAt(center);c.updateMatrixWorld(true);let atCenter=projectedEnvelope(c,actor);
 if(!okay(atCenter)){for(let i=0;i<5&&!okay(atCenter);i++){c.position.sub(center).multiplyScalar(1.14).add(center);c.lookAt(center);c.updateMatrixWorld(true);atCenter=projectedEnvelope(c,actor)}}
 for(let j=0;j<12;j++){let t=(lo+hi)/2;c.lookAt(old.clone().lerp(center,t));c.updateMatrixWorld(true);if(okay(projectedEnvelope(c,actor)))hi=t;else lo=t}
 this.aim.copy(old).lerp(center,hi);c.lookAt(this.aim);c.updateMatrixWorld(true);current=projectedEnvelope(c,actor)}
 this.safe=current;return current;
 }
}
