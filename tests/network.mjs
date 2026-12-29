// Validates the road graph: connectivity, crossings, grades, sites. Run: node tests/network.mjs
import fs from 'fs';const J=f=>JSON.parse(fs.readFileSync(new URL('../data/'+f,import.meta.url)));const world=()=>({...J('world.json'),roads:J('roads.json')});import {Network} from '../js/network.js';
const t0=performance.now();const w=new Network(world());
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m)};
const seen=new Set(['D0']),q=['D0'];while(q.length){const n=w.nodes[q.pop()];for(const{e}of n.ends)for(const o of[e.a,e.b])if(!seen.has(o)){seen.add(o);q.push(o)}}
ok(seen.size===Object.keys(w.nodes).length,`all ${seen.size} nodes connected`);
const km=w.edges.reduce((a,e)=>a+e.len,0)/1000;console.log('INFO total road km',km.toFixed(1),'edges',w.edges.length,'canals',w.canals.length,'sites',w.sites.length,'build ms',(performance.now()-t0).toFixed(0));
let g=0,ge='',cv=1e9,ce='';for(const E of w.edges)for(let k=1;k<E.n;k++){const s=Math.abs(E.h[k]-E.h[k-1])/E.step;if(s>g){g=s;ge=E.id+'@'+(k*E.step|0)}const a=Math.acos(Math.min(1,E.tx[k]*E.tx[k-1]+E.tz[k]*E.tz[k-1]));const r=E.step/(a||1e-9);if(r<cv){cv=r;ce=E.id+'@'+(k*E.step|0)}}
ok(g<.105,`max grade ${(g*100).toFixed(1)}% at ${ge}`);ok(cv>28,`min curve radius ${cv.toFixed(0)} m at ${ce}`);
for(const t of w.towns)ok(t.terminal&&t.cargoSite,`${t.name}: terminal ${t.terminal?.e.id}@${t.terminal?.s|0} depot ${t.cargoSite?.e.id}@${t.cargoSite?.s|0}`);
for(const r of w.rivers){const x=w.edges.filter(E=>E.crossings.some(c=>c.name.startsWith(r.name)));console.log('INFO river',r.name,'crossed by',x.map(E=>E.id+':'+E.crossings.filter(c=>c.name.startsWith(r.name)).map(c=>`${c.s|0}±${c.flat|0} top ${Math.max(...E.h).toFixed(1)}`)).join(', '))}
for(const N of Object.values(w.nodes)){if(N.R>60||N.ends.length<2)console.log('INFO node',N.id,'R',N.R.toFixed(0),'deg',N.ends.length,N.ends.map(e=>(e.ang*57|0)))}
// roads must not cross each other away from a junction
let xs=0;for(const E of w.edges)for(let k=4;k<E.n-4;k+=2){for(const p of w.near(E.x[k],E.z[k])){if(p.e===E)continue;if(p.d<E.half+p.e.half){const N=w.nodeNear(E.x[k],E.z[k],45);if(!N){xs++;if(xs<9)console.log('  overlap',E.id,p.e.id,k*E.step|0)}}}}
ok(xs===0,'no road overlaps outside junctions: '+xs);
let wet=0;for(const E of w.edges)for(let k=0;k<E.n;k++){const t=w.terrain(E.x[k],E.z[k]);if(t<-2.7&&!E.bridge[k]){wet++;if(wet<9)console.log('  unbridged water',E.id,k*E.step|0)}if(t>E.h[k]-.05){wet++;if(wet<9)console.log('  terrain above road',E.id,k*E.step|0,t)}}
ok(wet===0,'every water crossing is bridged, terrain below road: '+wet);
for(const S of w.sites){const b=w.terrain(S.cx,S.cz);if(b<-.5||b>0)ok(false,'site ground '+S.id+' '+b)}
// roads made from OpenStreetMap: which edges have a real shape, and is every via point still close to the driven line?
{const R=w.data.roads,real=w.edges.filter(e=>e.real),km=a=>a.reduce((t,e)=>t+e.len,0)/1000,out=w.edges.filter(e=>!e.real&&!['city','town'].includes(e.cls));console.log(`INFO real shapes: ${real.length} of ${w.edges.length} roads, ${km(real).toFixed(1)} of ${km(w.edges).toFixed(1)} km; approximate outside towns: ${out.map(e=>e.id)}`);
 ok(Object.keys(R.edges).every(k=>w.edges.some(e=>e.id===k))&&Object.keys(R.nodes).every(k=>w.nodes[k]),'every real road and junction is used');
 let m=0,at='';for(const E of real){const v=R.edges[E.id];for(let k=2;k<v.length-2;k+=2){const[x,z]=w.project(v[k],v[k+1]);let d=1e9;for(let j=0;j<E.n;j++)d=Math.min(d,Math.hypot(E.x[j]-x,E.z[j]-z));if(d>m){m=d;at=E.id}}}ok(m<4,`driven line passes within ${m.toFixed(1)} m of every map point (${at})`)}
console.log(bad?bad+' FAILED':'ALL PASSED');process.exit(bad?1:0);
