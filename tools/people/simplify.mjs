// Reduces build.py's people to the game's levels of detail: node simplify.mjs DIR MESHOPT_JS OUT.bin
import fs from 'fs';import {pathToFileURL} from 'url';
const [,,dir,mo,out]=process.argv;const {MeshoptSimplifier:S}=await import(pathToFileURL(mo));await S.ready;
const meta=JSON.parse(fs.readFileSync(dir+'/people.json')),raw=fs.readFileSync(dir+'/people.raw');const LV=[3000,1100,300],K=15;
const chunks=[],cast=[];let off=0;const add=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),p=(4-b.length%4)%4;chunks.push(b,Buffer.alloc(p));const o=off;off+=b.length+p;return o};
for(const c of meta){const A=new Float32Array(raw.buffer.slice(raw.byteOffset+c.off,raw.byteOffset+c.off+c.nv*K*4)),I=new Uint32Array(raw.buffer.slice(raw.byteOffset+c.off+c.nv*K*4,raw.byteOffset+c.off+c.nv*K*4+c.ni*4));
 const P=new Float32Array(c.nv*3),T=new Float32Array(c.nv*9),lod=[];for(let i=0;i<c.nv;i++){for(let k=0;k<3;k++){P[i*3+k]=A[i*K+k];T[i*9+k]=A[i*K+3+k]}T[i*9+3]=A[i*K+6];T[i*9+4]=A[i*K+7];for(let k=0;k<4;k++)T[i*9+5+k]=A[i*K+8+k]}
 const head=1.42*c.h/1.68;const Q=P.slice();for(let i=0;i<c.nv;i++)if(P[i*3+1]>head){for(const k of[0,1,2])Q[i*3+k]=[0,head,0][k]+(P[i*3+k]-[0,head,0][k])*2.4} // the head counts for more
 const E=c.J.eye;for(let i=0;i<c.nv;i++)for(const s of[-1,1]){const d=[P[i*3]-E[0]*s,P[i*3+1]-E[1],P[i*3+2]-E[2]];if(Math.abs(d[0])<.024&&Math.abs(d[1])<.016&&d[2]<.03)for(const k of[0,1,2])Q[i*3+k]+=d[k]*7} // eyelids stay open
 for(const n of LV){const w=n>2000?[.3,.3,.3,7,7,.25,.25,.25,.15]:n>500?[.2,.2,.2,4,4,.2,.2,.2,.1]:[.08,.08,.08,1,1,.1,.1,.1,.05];
  let [ix,err]=S.simplifyWithAttributes(I,Q,3,T,9,w,null,n*3,1,n>500?['Prune']:['Permissive','Prune']);
  if(n>500&&(ix.length>n*3*1.15||ix.length<n*3*.8))[ix,err]=S.simplifyWithAttributes(I,Q,3,T,9,w,null,n*3,1,['Permissive']);
  if(ix.length>n*3*1.25||ix.length<n*1.5)[ix,err]=S.simplifySloppy(I,Q,3,null,n*3,1);
  const map=new Map(),idx=new Uint16Array(ix.length),vs=[];ix.forEach((v,j)=>{let m=map.get(v);if(m===undefined){m=vs.length;map.set(v,m);vs.push(v)}idx[j]=m});
  const N=vs.length,p=new Int16Array(N*4),q=new Int8Array(N*4),u=new Uint16Array(N*2),r=new Int8Array(N*4);
  vs.forEach((v,j)=>{const a=v*K;for(let k=0;k<3;k++){p[j*4+k]=Math.round(A[a+k]/2*32767);q[j*4+k]=Math.round(A[a+3+k]*127)}p[j*4+3]=A[a+12]>0?1:0;u[j*2]=Math.round(A[a+6]*65535);u[j*2+1]=Math.round(A[a+7]*65535);r[j*4]=Math.round(A[a+8]*127);r[j*4+1]=Math.round(A[a+9]*127);r[j*4+2]=Math.round(A[a+10]*127);r[j*4+3]=Math.round(A[a+11]/2*127)});
  lod.push({v:N,t:ix.length/3,p:add(p),n:add(q),u:add(u),r:add(r),i:add(idx)})}
 console.log(c.id,lod.map(l=>l.t+'t/'+l.v+'v').join('  '));cast.push({id:c.id,kind:c.kind,h:+c.h.toFixed(3),J:c.J,lod})}
const h=Buffer.from(JSON.stringify({cast}));const pad=(4-(8+h.length)%4)%4;const H=Buffer.alloc(8);H.write('PPL1');H.writeUInt32LE(h.length+pad,4);fs.writeFileSync(out,JSON.stringify({b64:Buffer.concat([H,h,Buffer.alloc(pad,32),...chunks]).toString('base64')}));console.log(fs.statSync(out).size);
