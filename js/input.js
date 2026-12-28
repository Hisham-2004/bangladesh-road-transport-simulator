// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// Keyboard, game controller and touch input combined into one set of driving controls.
import {clamp,approach} from './util.js';
export const ACTIONS={throttle:['Accelerate','KeyW'],brake:['Brake','KeyS'],left:['Steer left','KeyA'],right:['Steer right','KeyD'],engine:['Engine start or stop','KeyE'],park:['Parking brake','KeyP'],reverse:['Reverse or drive','KeyX'],gearUp:['Gear up','BracketRight'],gearDown:['Gear down','BracketLeft'],clutch:['Clutch (manual)','ShiftLeft'],camera:['Change camera','KeyC'],horn:['Horn','KeyH'],indL:['Left indicator','KeyQ'],indR:['Right indicator','KeyR'],hazard:['Hazard lights','KeyF'],lights:['Headlights','KeyL'],cab:['Cabin light','KeyK'],door:['Doors','KeyO'],wiper:['Wipers','KeyI'],map:['Map','KeyM'],mute:['Mute sound','KeyN'],rescue:['Return to road','KeyG'],pause:['Pause','Escape']};
const ALT={ArrowUp:'throttle',ArrowDown:'brake',ArrowLeft:'left',ArrowRight:'right',Space:'brake'};
const PAD={0:'gearUp',2:'gearDown',1:'horn',3:'camera',4:'indL',5:'indR',8:'map',9:'pause',10:'lights',11:'door',12:'engine',13:'park',14:'wiper',15:'reverse'};
export class Input{
 constructor(set,fire){this.set=set;this.fire=fire;this.down=new Set();this.steer=0;this.touch={steer:null,t:0,b:0,horn:0};this.pb={};this.enabled=false;this.capture=null;
  addEventListener('keydown',e=>{if(this.capture){e.preventDefault();const f=this.capture;this.capture=null;f(e.code);return}if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const a=this.action(e.code);if(!a)return;if(this.enabled||a==='pause'||a==='map')if(!(e.target.tagName==='BUTTON'&&e.code==='Space'))e.preventDefault();if(e.repeat)return;this.down.add(a);this.fire(a,true)});
  addEventListener('keyup',e=>{const a=this.action(e.code);if(a){this.down.delete(a);this.fire(a,false)}});addEventListener('blur',()=>{this.down.clear();this.touch.t=this.touch.b=this.touch.horn=0;this.touch.steer=null})}
 action(code){const k=this.set.keys||{};for(const a in ACTIONS)if((k[a]||ACTIONS[a][1])===code)return a;return ALT[code]}
 key(a){return(this.set.keys?.[a]||ACTIONS[a][1]).replace(/^Key|^Digit/,'').replace('BracketRight',']').replace('BracketLeft','[').replace('Escape','Esc').replace('ShiftLeft','Left Shift')}
 read(dt,speed){const d=this.down,sens=this.set.steerSens??1;let t=d.has('throttle')?1:0,b=d.has('brake')?1:0,s=null,cl=d.has('clutch')?1:0,pad=null;try{pad=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected&&p.mapping==='standard')}catch{}
  if(pad){const ax=Math.abs(pad.axes[0])>.09?pad.axes[0]:0;if(ax){s=Math.sign(ax)*Math.pow(Math.abs(ax),1.6)}t=Math.max(t,pad.buttons[7]?.value||0);b=Math.max(b,pad.buttons[6]?.value||0);for(const i in PAD){const p=!!pad.buttons[i]?.pressed;if(p!==!!this.pb[i]){this.pb[i]=p;this.fire(PAD[i],p)}}this.padX=[pad.axes[2]||0,pad.axes[3]||0]}else this.padX=null;
  t=Math.max(t,this.touch.t);b=Math.max(b,this.touch.b);if(this.touch.steer!==null)s=this.touch.steer;
  if(s!==null)this.steer=approach(this.steer,clamp(s*sens,-1,1),dt*5);else{const k=(d.has('right')?1:0)-(d.has('left')?1:0),r=k===0?2.6:(Math.sign(k)!==Math.sign(this.steer)&&this.steer?3.4:1.25);this.steer=approach(this.steer,k*Math.min(1,sens),dt*r*(k?sens:1))}
  return{throttle:t,brake:b,steer:this.steer,clutch:cl}}
 get horn(){return this.down.has('horn')||!!this.touch.horn||!!this.pb[1]}
}
