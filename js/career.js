// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// Career rules: save format, job board, missions, money. No rendering code.
import {clamp,rng} from './util.js';
export const MAP_V=2; // raised when road positions change, so that an old saved position is not used on a new map
export const SAVE_V=2,KEY='brts.save',KEY2='brts.save.bak';
export const FUEL_PRICE=102, FARE=22, TONKM=64; // taka per litre, per passenger-km, per tonne-km (in-game km; the map is 1:8)
const TOKENS=['engine','brakes','tyres','body'];
export const newCar=spec=>({fuel:spec.tank*.8,cond:{engine:1,brakes:1,tyres:1,body:1},up:{engine:0,brakes:0,tank:0},dirt:0});
export function newCareer(D,name='Driver'){return{v:SAVE_V,name,cash:25000,rep:0,km:0,done:0,safe:0,owned:{minibus:newCar(D.vehicles.minibus)},cur:'minibus',town:'KER',time:7*60,day:1,medals:{},job:null,log:[],tutorial:false}}
// Accepts anything and returns a usable career or null. Version 1 saves lacked medals, day and dirt.
export function readSave(txt,D){let s;try{s=JSON.parse(txt)}catch{return null}if(!s||typeof s!=='object'||!Number.isFinite(s.cash)||!s.owned||typeof s.owned!=='object')return null;if(s.v>SAVE_V)return null;
 const b=newCareer(D);const o={...b,...s,v:SAVE_V};o.owned={};for(const k in s.owned)if(D.vehicles[k]){const n=newCar(D.vehicles[k]),c=s.owned[k]||{};o.owned[k]={...n,...c,cond:{...n.cond,...c.cond},up:{...n.up,...c.up}};for(const t of TOKENS)o.owned[k].cond[t]=clamp(+o.owned[k].cond[t]||0,0,1);if(!Number.isFinite(o.owned[k].fuel))o.owned[k].fuel=n.fuel}
 if(!Object.keys(o.owned).length)o.owned=b.owned;if(!o.owned[o.cur])o.cur=Object.keys(o.owned)[0];o.rep=clamp(+o.rep||0,0,100);if(!Number.isFinite(o.time))o.time=420;o.medals=o.medals||{};o.name=String(o.name||'Driver').slice(0,24);return o}
export class Store{ // two slots: the previous good save is kept as a backup
 constructor(D,ls){this.D=D;this.ls=ls;this.note=''}
 get(k){try{return this.ls?.getItem(k)??null}catch{return null}}
 load(){const a=this.get(KEY),r=a&&readSave(a,this.D);if(r)return r;const b=this.get(KEY2),q=b&&readSave(b,this.D);if(q){this.note='The latest save was damaged, so the previous one was restored.';return q}if(a)this.note='The save could not be read. It was kept, and a new career can be started.';return null}
 save(c){try{const old=this.get(KEY);if(old&&readSave(old,this.D))this.ls.setItem(KEY2,old);const t=JSON.stringify(c);this.ls.setItem(KEY,t);return this.ls.getItem(KEY)===t}catch{return false}}
 settings(d){try{return{...d,...JSON.parse(this.get('brts.settings')||'{}')}}catch{return{...d}}}
 saveSettings(s){try{this.ls.setItem('brts.settings',JSON.stringify(s))}catch{}}
}
const CARGO=[['Rice sacks','চাল',9],['Hilsa on ice','ইলিশ',5],['Jute bales','পাট',8],['Bricks','ইট',12],['Cement','সিমেন্ট',12],['Vegetables','সবজি',6],['Garments','পোশাক',4],['Fertiliser','সার',10],['Furniture','আসবাব',4.5],['Shrimp feed','চিংড়ির খাবার',7]];
export class Jobs{
 constructor(world,nav){this.w=world;this.nav=nav}
 site(town,kind){const t=this.w.towns.find(t=>t.id===town);return kind==='truck'?t.cargoSite:t.terminal}
 at(S){return{e:S.e,s:S.s}}
 // towns whose terminal lies on the path, in order
 stops(path,kind,skip){const o=[];let acc=0;for(const l of path.legs){const a=Math.min(l.s0,l.s1),b=Math.max(l.s0,l.s1);const c=[];for(const t of this.w.towns){const S=kind==='truck'?t.cargoSite:t.terminal;if(S&&S.e===l.e&&S.s>a+5&&S.s<b-5&&!skip.includes(t.id))c.push({town:t.id,d:acc+Math.abs(S.s-l.s0)})}c.sort((x,y)=>x.d-y.d);o.push(...c);acc+=b-a}return o}
 board(town,spec,car){const kind=spec.kind,R=rng(town.charCodeAt(0)*991+town.charCodeAt(1)*31+car.day*7919+Math.floor(car.time/240)*13+(kind==='truck'?5:0)+car.done*17);const A=this.site(town,kind),all=this.w.towns.filter(t=>t.id!==town).map(t=>{const S=this.site(t.id,kind);const p=this.nav.path(this.at(A),this.at(S));return{t,S,p,len:p.len}}).sort((a,b)=>a.len-b.len);
  const pick=[];const bands=[[0,4],[2,8],[6,12],[10,17]];for(const[a,b]of bands){const c=all.slice(a,b).filter(x=>!pick.includes(x));if(c.length)pick.push(c[R()*c.length|0])}
  return pick.map((x,i)=>this.make(town,x,spec,R,i))}
 make(town,x,spec,R,i=0){const km=x.len/1000,j={id:town+x.t.id+(R()*1e6|0),kind:spec.kind,from:town,to:x.t.id,len:x.len,toll:this.tolled(x.p)?spec.toll:0,stops:[]};
  // time allowance on the in-game clock, which runs 8 times faster than real time
  {const sp={exp:14.5,hwy:12,dist:9.5,rural:5.2,city:6,town:7},k=spec.kind==='truck'?.84:1;j.mins=Math.round((x.p.legs.reduce((t,l)=>t+Math.abs(l.s1-l.s0)/(sp[l.e.cls]*k),0)+150)/60*8)}
  if(spec.kind==='truck'){const[c,bn,t]=CARGO[R()*CARGO.length|0];j.cargo=c;j.cargoBn=bn;j.tons=Math.round(Math.min(spec.load/1000,t*(.75+R()*.5))*2)/2;j.pay=Math.round((j.tons*km*TONKM*(.95+R()*.25)+900+j.toll)/50)*50;j.rep=0}
  else{j.pax=Math.round(spec.seats*(.55+R()*.45));const m=this.stops(x.p,'bus',[town,x.t.id]);if(i%2===1&&m.length){const n=Math.min(2,m.length);for(let k=1;k<=n;k++)j.stops.push(m[Math.floor(k*m.length/(n+1))].town);j.stops=[...new Set(j.stops)]}j.pay=Math.round((j.pax*km*FARE*(.95+R()*.2)+500+j.stops.length*350+j.toll)/50)*50}
  return j}
 tolled(p){const T=this.w.toll;return !!T&&p.legs.some(l=>l.e===T.e&&T.s>=Math.min(l.s0,l.s1)&&T.s<=Math.max(l.s0,l.s1))}
}
export const CHALLENGES=[
 {id:'padma',name:'Across the Padma',from:'MAW',to:'BHA',veh:'coach',time:12*60,wx:'clear',gold:350,silver:400,bronze:530,text:'Mawa to Bhanga over the Padma Bridge in the intercity coach.'},
 {id:'night',name:'Night rain out of Dhaka',from:'DHA',to:'KER',veh:'minibus',time:21*60,wx:'heavy',gold:125,silver:150,bronze:200,text:'Leave Sayedabad after dark in heavy rain and reach Keraniganj.'},
 {id:'lanes',name:'Village lanes',from:'GAU',to:'TUN',veh:'minibus',time:16*60,wx:'cloudy',gold:700,silver:850,bronze:1100,text:'Narrow rural roads from Gaurnadi through Kotalipara to Tungipara.'},
 {id:'load',name:'Heavy load to Khulna',from:'GOP',to:'KHU',veh:'truck',time:8*60,wx:'fog',gold:540,silver:640,bronze:790,text:'A full truck, morning fog, and two big river bridges.'}];
export const TUTORIAL=[
 {k:'engine',t:'Start the engine.',h:'Press E, or tap the engine button.'},
 {k:'park',t:'Release the parking brake.',h:'Press P, or tap the P button.'},
 {k:'move',t:'Pull away gently and reach 20 km/h.',h:'Hold W or the up arrow, or press the right pedal.'},
 {k:'steer',t:'Follow the blue line for 150 metres. Keep to the left side of the road.',h:'Use A and D or the arrow keys, or turn the on-screen wheel.'},
 {k:'cam',t:'Change the camera view.',h:'Press C, or tap the camera button.'},
 {k:'horn',t:'Sound the horn.',h:'Press H, or tap the horn button.'},
 {k:'ind',t:'Switch on an indicator.',h:'Press Q for left or R for right, or tap the arrows.'},
 {k:'stop',t:'Brake to a complete stop.',h:'Hold S or the down arrow, or press the left pedal.'},
 {k:'rev',t:'Select reverse and back up a little.',h:'Press X for reverse, or tap R on the gear selector.'}];
// Live mission. phase: load, drive, exchange, done, failed
export class Mission{
 constructor(world,job,kind){this.w=world;this.job=job;this.mode=kind;this.leg=0;this.points=[job.from,...(job.stops||[]),job.to];this.phase=kind==='challenge'?'drive':'load';if(kind==='challenge')this.leg=1;this.prog=0;this.comfort=100;this.elapsed=0;this.real=0;this.pax=0;this.crashes=0;this.fines=0;this.over=0;this.msgs=[]}
 site(id=this.points[this.leg]){const t=this.w.towns.find(t=>t.id===id);return this.job.kind==='truck'?t.cargoSite:t.terminal}
 get target(){return this.site()}
 inBay(v){const S=this.target,b=v.box({}),[u,l]=this.w.siteLocal(S,b.x,b.z);return Math.abs(u)<S.len/2-1&&Math.abs(l)<S.depth/2-.5}
 step(dt,v,door,gm){if(this.phase==='done'||this.phase==='failed')return;
  if(this.phase==='drive'||this.phase==='exchange'){this.elapsed+=gm;this.real+=dt}
  const still=Math.abs(v.vx)<.25,bay=this.inBay(v);this.bay=bay;
  if(this.phase==='drive'){
   const hard=Math.max(0,Math.abs(v.ax)-3.1)*5.5+Math.max(0,Math.abs(v.ay)-3)*5.5+(v.jolt>9?1.6:0);this.comfort=clamp(this.comfort-(hard||(v.vx>4?-.07:0))*dt,0,100);if(hard>1)this.rough=(this.rough||0)+dt;
   if(bay&&still){if(this.mode==='challenge'){this.finish();return}this.phase='exchange';this.prog=0}}
  if(this.phase==='load'||this.phase==='exchange'){if(!bay||!still){this.wait='move';if(this.phase==='exchange'&&!bay&&this.prog===0)this.phase='drive';return}
   if(this.job.kind==='bus'&&!door){this.wait='door';return}this.wait='';const n=this.job.kind==='bus'?Math.max(4,this.job.pax*.32):7;this.prog+=dt/n;
   if(this.job.kind==='bus'){const last=this.leg===this.points.length-1,p=clamp(this.prog,0,1);if(this.phase==='load')this.pax=Math.round(this.job.pax*p);else if(last)this.pax=Math.round(this.job.pax*(1-p))}
   if(this.prog>=1){this.prog=0;if(this.phase==='load'){this.phase='drive';this.leg=1;this.msgs.push('go')}else if(this.leg===this.points.length-1)this.finish();else{this.leg++;this.phase='drive';this.msgs.push('go')}}}}
 crash(imp){if(imp<1.2||this.phase!=='drive')return;this.crashes++;this.comfort=clamp(this.comfort-imp*(this.job.kind==='truck'?2.2:3.2),0,100)}
 finish(){this.phase='done';const j=this.job;if(this.mode==='challenge'){const t=this.real+this.crashes*10,c=j.ch;this.time=t;this.medal=t<=c.gold?'gold':t<=c.silver?'silver':t<=c.bronze?'bronze':null;return}
  const late=Math.max(0,this.elapsed-j.mins);const lateF=clamp(late/j.mins,0,.5),q=this.comfort/100;this.late=late;this.pay=Math.round(j.pay*(.55+.45*q)*(1-lateF)/10)*10;this.bonus=late===0&&this.comfort>85?Math.round(j.pay*.12/10)*10:0;this.rep=Math.round((q*4+(late?-1.5:1.5)-this.crashes*1.2-this.fines*.7)*10)/10}
}
// one place for money, so that every change can be checked
export function settle(c,m){if(m.phase!=='done'||m.paid)return;m.paid=true;if(m.mode==='challenge'){const o=['bronze','silver','gold'],was=o.indexOf(c.medals[m.job.ch.id]),now=o.indexOf(m.medal);if(now>was){c.medals[m.job.ch.id]=m.medal;const r=[3000,6000,12000];m.pay=r[now]-(was>=0?r[was]:0);c.cash+=m.pay}else m.pay=0;return}
 c.cash+=m.pay+m.bonus;c.rep=clamp(c.rep+m.rep,0,100);c.done++;if(!m.crashes)c.safe++;c.town=m.job.to;c.log=[{to:m.job.to,from:m.job.from,pay:m.pay+m.bonus,c:Math.round(m.comfort)},...(c.log||[])].slice(0,12)}
export function buy(c,D,id){const s=D.vehicles[id];if(c.owned[id]||c.cash<s.price||c.rep<s.rep)return false;c.cash-=s.price;c.owned[id]=newCar(s);return true}
export const repairCost=(car,spec)=>Math.round(TOKENS.reduce((a,k)=>a+(1-car.cond[k])*({engine:.05,brakes:.02,tyres:.03,body:.05}[k]),0)*Math.max(spec.price,220000)/10)*10;
export function repair(c,spec){const car=c.owned[c.cur],p=repairCost(car,spec);if(c.cash<p)return false;c.cash-=p;for(const k of TOKENS)car.cond[k]=1;return true}
export const upCost=(spec,k,l)=>Math.round(Math.max(spec.price,220000)*({engine:.09,brakes:.06,tank:.04}[k])*(l+1)/100)*100;
export function upgrade(c,spec,k){const car=c.owned[c.cur],l=car.up[k];if(l>=3)return false;const p=upCost(spec,k,l);if(c.cash<p)return false;c.cash-=p;car.up[k]++;return true}
