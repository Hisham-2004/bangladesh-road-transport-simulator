// Repeatable physics scenarios on a flat test pad. Run: node tests/vehicle.mjs
import fs from 'fs';import {Vehicle,satBoxes,satCircle} from '../js/vehicle.js';
const D=JSON.parse(fs.readFileSync(new URL('../data/vehicles.json',import.meta.url)));let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m)};
const pad={ground:(x,z,o={})=>{o.h=0;o.surf='road';o.q=null;return o}},dt=1/120;
const mk=(id,load=0,wet=0)=>{const v=new Vehicle(D.vehicles[id],D.torque,pad);v.payload=load*v.spec.load;v.wet=wet;v.engine=true;v.rpm=620;v.park=false;return v};
const C={throttle:0,brake:0,steer:0,auto:true,abs:true,stab:true};
for(const id of Object.keys(D.vehicles)){for(const load of[0,1]){const v=mk(id,load);let t=0,t60=0;while(t<90){v.step(dt,{...C,throttle:1});t+=dt;if(!t60&&v.kmh>60)t60=t;}
  const top=v.kmh,g=v.gear;let x0=v.z;while(v.kmh<60)v.step(dt,{...C,throttle:1});while(v.kmh>60)v.step(dt,{...C,brake:.3});x0=v.z;let tb=0;while(v.vx>0&&tb<20){v.step(dt,{...C,brake:1});tb+=dt}const stop=Math.abs(v.z-x0);
  ok(t60>8&&t60<75&&top>62&&stop<48&&stop>18,`${id} load ${load}: 0-60 ${t60.toFixed(1)}s, top ${top.toFixed(0)} km/h (gear ${g}), 60-0 ${stop.toFixed(1)} m`)}}
{const d=mk('coach',.5),w=mk('coach',.5,1);const f=v=>{while(v.kmh<60)v.step(dt,{...C,throttle:1});const z=v.z;let t=0;while(v.vx>0&&t<20){v.step(dt,{...C,brake:1});t+=dt}return Math.abs(v.z-z)};const a=f(d),b=f(w);ok(b>a*1.15,`wet braking longer: dry ${a.toFixed(1)} wet ${b.toFixed(1)}`)}
{const v=mk('coach',.5);while(v.kmh<12)v.step(dt,{...C,throttle:.6});let mnx=1e9,mxx=-1e9;for(let t=0;t<40;t+=dt){v.step(dt,{...C,throttle:v.kmh<12?.4:0,steer:1});if(t>12){mnx=Math.min(mnx,v.x);mxx=Math.max(mxx,v.x)}}ok((mxx-mnx)>10&&(mxx-mnx)<26,`coach turning circle ${(mxx-mnx).toFixed(1)} m (centre of mass)`)}
{const v=mk('coach',.5);while(v.kmh<80)v.step(dt,{...C,throttle:1});let m=0;for(let t=0;t<6;t+=dt){v.step(dt,{...C,throttle:.4,steer:Math.sin(t*2.2)>0?1:-1});m=Math.max(m,Math.abs(v.vy/v.vx))}ok(m<.35&&isFinite(v.x),`80 km/h slalom stays controlled, max slip ratio ${m.toFixed(2)}`)}
{const v=mk('truck',1);v.setGear(-1);for(let t=0;t<8;t+=dt)v.step(dt,{...C,throttle:.6});ok(v.kmh<-3&&v.kmh>-20,`reverse ${v.kmh.toFixed(1)} km/h`)}
{const v=mk('minibus',.5);for(let t=0;t<6;t+=dt)v.step(dt,{...C});ok(v.kmh>1&&v.kmh<14,`idle creep ${v.kmh.toFixed(1)} km/h`);v.park=true;for(let t=0;t<4;t+=dt)v.step(dt,C);ok(Math.abs(v.vx)<.01,'parking brake holds')}
{const v=mk('coach');v.vx=10;const h=satCircle(v.box(),v.x,v.z-v.spec.len/2-0.6,1.5);ok(h&&h.nz>.9,'pole contact normal pushes vehicle back');const im=v.hit(h.nx,h.nz,h.depth,h.px,h.pz);ok(im>9&&v.vx<1,`impact speed ${im.toFixed(1)}, after ${v.vx.toFixed(2)}`)}
{const v=mk('coach');v.fuel=.02;for(let t=0;t<60;t+=dt)v.step(dt,{...C,throttle:1});ok(!v.engine&&v.fuel===0,'engine dies when fuel runs out')}
console.log(bad?bad+' FAILED':'ALL PASSED');process.exit(bad?1:0);
