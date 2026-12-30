// Presentation-only shared helpers. Progression and scoring thresholds are unchanged.
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export function beatTiming(time){const phase=(time*1.65)%1,ready=phase<.18||phase>.82,visible=phase>=.62||phase<.18;
 const collapse=phase>=.62?(phase-.62)/.38:1;const tail=phase<.18?1-phase/.18:1;return {phase,ready,visible,radius:lerp(1.65,.86,clamp(collapse)),opacity:ready?(.70+.30*tail):(.25+.45*clamp(collapse)),pulse:Math.pow(Math.max(0,Math.cos(phase*Math.PI*2)),6)}}
export function poseTargets(p,mode,vel,travel,accent=0){const v=travel?vel:{x:0,y:0,z:0};const rising=clamp(v.y/3.5),falling=clamp(-v.y/4.2);
 let contact=0;if(mode==='pads'&&['jump','hop'].includes(p.phase)){let q=p.local||0;contact=Math.max(Math.exp(-Math.pow((q-.985)/.085,2)),.75*Math.exp(-Math.pow(q/.09,2)))}if(p.phase==='compress')contact=Math.max(contact,clamp((p.compression||0)/.36));if(mode==='walk')contact=.22*Math.max(0,Math.cos((p.local||0)*Math.PI*2));const sit=p.phase==='slide';
 const sy=sit?.84:1+.19*rising+.06*falling-.29*contact;const sx=sit?1.07:1-.10*rising+.22*contact;
 return {sy,sx,sz:1-.06*rising+.15*contact,contact,rising,falling,sit,lean:sit?-.13:-.12*clamp(v.x/3.2)-.055*rising+.035*falling,ear:.18*clamp(v.x/3.3,-1,1)+.19*falling-.14*rising,scarf:.28+.45*clamp(Math.abs(v.x)/4.5)+.30*rising+.13*accent};
}
// Choose a physical surface below the character. When no roof is underneath, the
// last support fades at its original position; it never follows an airborne character.
export function contactSurface(p,mode,roofs,previous){let hit=null,rx=.76,rz=.56;
 if(p.phase==='slide')hit={id:'chute',x:p.x,y:p.groundY,z:p.z,rx:.65,rz:.60};
 else if(p.phase==='slideExit')hit={id:'exitDeck',x:p.x,y:p.groundY,z:p.z,rx:.8,rz:.60};
 else if(p.phase==='compress'||p.phase==='trampStand')hit={id:'fabric',x:p.x,y:p.groundY,z:p.z,rx:1.15,rz:.92};
 else if(mode==='balloon'&&p.phase==='ride'&&p.device)hit={id:'basket',x:p.x,y:p.device.y+.08,z:p.z,rx:.65,rz:.46};
 else if(mode==='ship'&&p.phase==='ride'&&p.device)hit={id:'ship',x:p.x,y:p.device.y+.125,z:p.z,rx:.90,rz:.60};
 else if(p.phase==='walk')hit={id:'plaza',x:p.x,y:.19,z:p.z,rx:1.0,rz:1.0};
 else {let r=roofs.filter(r=>Math.abs(p.x-r.x)<=r.rx&&Math.abs(p.z-r.z)<=r.rz&&r.y<=p.y+.05).sort((a,b)=>b.y-a.y)[0];
 if(r){let x=clamp(p.x,r.x-r.rx+Math.min(rx,r.rx*.7),r.x+r.rx-Math.min(rx,r.rx*.7)),z=clamp(p.z,r.z-r.rz+Math.min(rz,r.rz*.7),r.z+r.rz-Math.min(rz,r.rz*.7));hit={id:r.id,x,y:r.y+.04,z,rx:Math.min(rx,r.rx*.7),rz:Math.min(rz,r.rz*.7)}}}
 let surface=hit??previous; if(!surface)return null;let h=Math.max(0,p.y-surface.y-.13),off=Math.hypot(p.x-surface.x,p.z-surface.z),alpha=clamp(1-h/5.5)*clamp(1-off/3.2);
 // A carried surface is never left suspended in midair after disembarkation.
 if(!hit&&['ship','chute','fabric','basket','exitDeck'].includes(surface.id))return null;
 return {...surface,h,alpha,active:!!hit,ring:!!hit&&h<.7&&off<1.0}
}
