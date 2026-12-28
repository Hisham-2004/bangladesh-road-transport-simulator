// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// Shortest path on the road graph, turn instructions, rerouting. Distances follow the road, never a straight line.
import {clamp,angDiff} from './util.js';
export class Navigator{
 constructor(world){this.w=world;this.route=null}
 cost(E){return E.len/({exp:1.35,hwy:1.15,dist:.95,rural:.62,city:.9,town:.75}[E.cls])}
 // from {e,s} to {e,s}: list of legs {e,dir,s0,s1}
 path(A,B){if(A.e===B.e){return{legs:[{e:A.e,dir:B.s>=A.s?1:-1,s0:A.s,s1:B.s}],len:Math.abs(B.s-A.s)}}
  const D={},P={},Q=new Set(),N=this.w.nodes,f=this.cost(A.e)/A.e.len;D[A.e.a]=A.s*f;D[A.e.b]=(A.e.len-A.s)*f;P[A.e.a]={e:A.e,dir:-1};P[A.e.b]={e:A.e,dir:1};Q.add(A.e.a).add(A.e.b);const done=new Set();
  while(Q.size){let u=null;for(const q of Q)if(u===null||D[q]<D[u])u=q;Q.delete(u);done.add(u);for(const{e,dir}of N[u].ends){if(e===A.e)continue;const v=dir>0?e.b:e.a,c=D[u]+this.cost(e);if(!done.has(v)&&(D[v]===undefined||c<D[v])){D[v]=c;P[v]={e,dir,from:u};Q.add(v)}}}
  const g=this.cost(B.e)/B.e.len,ca=(D[B.e.a]??1e12)+B.s*g,cb=(D[B.e.b]??1e12)+(B.e.len-B.s)*g;let n=ca<cb?B.e.a:B.e.b;const legs=[{e:B.e,dir:ca<cb?1:-1,s0:ca<cb?0:B.e.len,s1:B.s}];
  while(n){const p=P[n];if(!p.from){legs.unshift({e:A.e,dir:p.dir,s0:A.s,s1:p.dir>0?A.e.len:0});break}legs.unshift({e:p.e,dir:p.dir,s0:p.dir>0?0:p.e.len,s1:p.dir>0?p.e.len:0});n=p.from}
  return{legs,len:legs.reduce((a,l)=>a+Math.abs(l.s1-l.s0),0)}}
 set(from,site){this.dest=site;this.route=this.path(from,{e:site.e,s:site.s});this.off=0;return this.route}
 clear(){this.route=this.dest=null}
 // q: nearest-road hit for the vehicle. Returns guidance.
 update(q,dt){if(!this.route||!q)return this.info||null;const L=this.route.legs;let i=L.findIndex(l=>l.e===q.e);
  if(i<0||(i>0&&this.i!==undefined&&i<this.i-1)){this.off+=dt;if(this.off>2.5&&q.d<q.e.half+3){this.set(q,this.dest);this.rerouted=true;i=0;this.i=0}else return this.info}
  if(i<0)return this.info;this.off=0;this.i=i;const l=L[i],s=clamp(q.s,Math.min(l.s0,l.s1),Math.max(l.s0,l.s1));let rem=Math.abs(l.s1-s),turn=null,acc=rem;
  for(let k=i;k<L.length-1;k++){if(k>i)acc+=Math.abs(L[k].s1-L[k].s0);const nid=L[k].dir>0?L[k].e.b:L[k].e.a,n=this.w.nodes[nid];if(n.ends.length>2&&!turn){const a=this.heading(L[k],1),b=this.heading(L[k+1],0),d=angDiff(b,a);turn={dist:acc,node:n,type:Math.abs(d)<.42?'straight':d>0?'right':'left',sharp:Math.abs(d)>1.9,road:L[k+1].e.name}}}
  let tot=rem;for(let k=i+1;k<L.length;k++)tot+=Math.abs(L[k].s1-L[k].s0);
  // wrong way on the current leg
  const info={total:tot,turn,arrive:tot,leg:l,index:i};return this.info=info}
 heading(l,end){const E=l.e,s=end?(l.dir>0?E.len-30:30):(l.dir>0?30:E.len-30),p=this.w.at(E,s);return Math.atan2(p.tx*l.dir,-p.tz*l.dir)}
}
