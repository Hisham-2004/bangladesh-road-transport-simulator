// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// Landscape first: full screen, orientation lock, the "turn your phone" notice, and a turned layout for
// browsers and apps that refuse both. Every other file asks this one for the size of the picture.
const later=(p,ms)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(Error('timeout')),ms))]);
export class Screen{
 // opt: touch (phone or tablet), set (settings), onChange (called after every change of size or direction)
 constructor(opt){this.o=opt;this.bypass=false;this.tried=false;this.turned=false;this.locked=false;this.el=document.getElementById('rotate-overlay');this.w=innerWidth;this.h=innerHeight;
  document.getElementById('rot-skip').onclick=()=>{this.bypass=true;this.apply()};
  document.getElementById('rot-turn').onclick=async()=>{await this.enter(true);if(this.upright){opt.set.turn=true;opt.save?.()}this.apply()};
  const ask=()=>{clearTimeout(this.t);this.t=setTimeout(()=>this.apply(),120)};addEventListener('resize',ask);addEventListener('orientationchange',()=>{ask();setTimeout(()=>this.apply(),450)}); // some phones report the new size late
  for(const k of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(k,ask);
  // the first touch asks for full screen. A finger press alone is not always accepted, so the release is tried as well
  const first=e=>{if(!opt.touch()||opt.set.autofs===false||this.full){if(this.full)off();return}if(e.target?.closest?.('#rotate-overlay'))return;this.enter(!this.bypass);if(e.type==='click')off()},ev=['pointerdown','touchstart','touchend','click'],off=()=>ev.forEach(k=>removeEventListener(k,first,true));ev.forEach(k=>addEventListener(k,first,{capture:true,passive:true}));
  this.apply();this.lock().finally(()=>{this.tried=true;this.apply()})}
 get full(){return!!(document.fullscreenElement||document.webkitFullscreenElement)}
 get canFull(){return!!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen)&&(document.fullscreenEnabled??document.webkitFullscreenEnabled??false)}
 get upright(){return innerHeight>innerWidth*1.02}
 async lock(){const o=screen.orientation;if(!this.o.touch()||!o?.lock)return this.locked=false;try{await later(o.lock('landscape'),1200);this.locked=true}catch{this.locked=false}return this.locked}
 async enter(turn=true){const e=document.documentElement,f=e.requestFullscreen||e.webkitRequestFullscreen;if(!this.full&&f)try{await later(Promise.resolve(f.call(e,{navigationUI:'hide'})),1200)}catch{}if(turn)await this.lock();this.apply();return this.full}
 async leave(){try{await(document.exitFullscreen||document.webkitExitFullscreen)?.call(document)}catch{}this.apply()}
 // called by every button that starts a drive
 drive(){if(this.o.touch()&&this.o.set.autofs!==false)this.enter(!this.bypass)}
 apply(){const W=innerWidth,H=innerHeight,up=this.upright,t=this.turned=up&&this.o.touch()&&!!this.o.set.turn&&!this.bypass;this.w=t?H:W;this.h=t?W:H;const r=document.documentElement,c=r.classList,b=document.body.style,w=this.w,h=this.h;
  c.toggle('turned',t);b.width=t?w+'px':'';b.height=t?h+'px':'';b.transform=t?`translateX(${W}px) rotate(90deg)`:'';
  c.toggle('w760',w<=760);c.toggle('h460',h<=460);c.toggle('h365',h<=365&&w>h);c.toggle('port',w<=560&&h>w);r.style.setProperty('--vw',w/100+'px');r.style.setProperty('--vmin',Math.min(w,h)/100+'px');
  this.blocked=this.tried&&up&&!t&&!this.bypass&&this.o.touch();this.el.hidden=!this.blocked;this.o.onChange?.()}
 // page position of a pointer event, in the coordinates of the picture
 xy(e){return this.turned?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY]}
 // how far down an element the pointer is, 0 at the top and 1 at the bottom
 down(e,el){const r=el.getBoundingClientRect();return this.turned?(r.right-e.clientX)/r.width:(e.clientY-r.top)/r.height}
}
