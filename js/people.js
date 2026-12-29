// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// People: eight figures with three levels of detail, posed in the vertex shader (walking, sitting, pedalling).
// Bodies and faces come from the CC0 MakeHuman data, prepared by tools/people. If the files cannot be loaded,
// actors.js keeps drawing its simple figures.
import * as T from '../vendor/three.module.min.js';
import {join,px} from './photo.js';
export const PP={ok:false,cast:[],img:{}};
export async function loadPeople(){const pic=n=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(Error('picture '+n));i.src=`assets/people/${n}.jpg`});
 const[b,c,a]=await Promise.all([fetch('assets/people/people.json').then(r=>{if(!r.ok)throw Error('people.json '+r.status);return r.json()}).then(j=>Uint8Array.from(atob(j.b64),c=>c.charCodeAt(0)).buffer),pic('people'),pic('people-a')]);
 const d=new DataView(b);if(d.getUint32(0)!==0x50504c31)throw Error('people.json');const n=d.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,n)));PP.base=8+n;PP.buf=b;PP.cast=h.cast;PP.img={c,a};PP.ok=true}
export function peopleTex(q){const s=q.lite?1024:2048,D=new Uint8Array(s*s*4);join(px(PP.img.c,s,s),px(PP.img.a,s,s),D,0);const t=new T.DataTexture(D,s,s,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=q.lite?1:4;t.needsUpdate=true;return t}
// one level of one figure. 'rig' = left leg, right leg, arm (+ left, - right), how far down the limb; 'pv' = pivots
export function figure(c,l){const L=c.lod[Math.min(l,c.lod.length-1)],B=PP.base,V=L.v,J=c.J,g=new T.BufferGeometry(),p=new Int16Array(PP.buf,B+L.p,V*4),r=new Int8Array(PP.buf,B+L.r,V*4),P=new Float32Array(V*3),W=new Float32Array(V),R=new Float32Array(V*4),pv=new Float32Array(V*4);
 for(let i=0;i<V;i++){for(let k=0;k<3;k++)P[i*3+k]=p[i*4+k]/32767*2;W[i]=p[i*4+3];for(let k=0;k<4;k++)R[i*4+k]=r[i*4+k]/127*(k>2?2:1);const arm=Math.abs(R[i*4+2])>.004,s=arm?(R[i*4+2]>0?'L':'R'):'',a=arm?J['sh'+s]:J.hipL,b=arm?J['elb'+s]:J.kneeL;pv.set([a[1],a[2],b[1],b[2]],i*4)}
 const f=(k,a,n)=>g.setAttribute(k,new T.BufferAttribute(a,n));f('position',P,3);f('paint',W,1);f('rig',R,4);f('pv',pv,4);g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(PP.buf,B+L.n,V*4),4),3,0,true));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(PP.buf,B+L.u,V*2),2,true));g.setIndex(new T.BufferAttribute(new Uint16Array(PP.buf,B+L.i,L.t*3),1));g.userData.hip=J.hipL[1];return g}
// poses: 0 standing, 1 walking, 2 passenger, 3 driver, 4 pedalling, 5 on a motorcycle
export const POSE=`attribute float paint;attribute vec4 rig,pv;attribute vec3 st;vec3 pN;
void tn(inout vec3 p,inout vec3 n,vec2 o,float a,float w){if(w<.004)return;float c=cos(a),s=sin(a);vec2 d=p.yz-o;p.yz=mix(p.yz,o+vec2(c*d.x-s*d.y,c*d.y+s*d.x),w);n.yz=mix(n.yz,vec2(c*n.y-s*n.z,c*n.z+s*n.y),w);}
void leg(inout vec3 p,inout vec3 n,float hip,float knee,float foot){tn(p,n,vec2(.085*pv.x,.02),foot,clamp(rig.w-1.,0.,1.));tn(p,n,pv.zw,-knee,clamp(rig.w,0.,1.));tn(p,n,pv.xy,hip,1.);}
vec3 pose(vec3 p,inout vec3 n){float k=st.y,ph=st.x,l=clamp(rig.x+rig.y,0.,1.),L=pv.x,lean=0.,drop=0.;vec2 h=vec2(.02),kn=vec2(.04),ft=vec2(0.);float sh=0.,shd=0.,el=.12;
 if(k<.5){lean=sin(uTime*.9+ph*7.)*.008;h=vec2(lean+.01);el=.14+.05*sin(uTime*.5+ph*3.);}
 else if(k<1.5){float s=sin(ph);h=vec2(s,-s)*.36+.05;kn=.10+.95*pow(max(vec2(cos(ph+.45),cos(ph+3.5916)),0.),vec2(1.6));ft=-(h-kn)*.45;shd=-s*.36;sh=.02;el=.30;lean=.035;drop=L*(1.-cos(.36*s))*.95;}
 else if(k<2.5){h=vec2(1.42);kn=vec2(1.42);sh=.42;el=.85;lean=-.10;}
 else if(k<3.5){h=vec2(1.36);kn=vec2(1.25);sh=1.16;el=.16;lean=.04;}
 else if(k<4.5){float s=sin(ph),c=cos(ph);h=vec2(s,-s)*.33+.98;kn=vec2(1.12+.36*sin(ph-.9),1.12-.36*sin(ph-.9));sh=.80;el=.10;lean=.30;}
 else{h=vec2(1.18);kn=vec2(1.65);sh=.93;el=.14;lean=.16;}
 float arm=abs(rig.z);if(arm>.004){float a=sh+sign(rig.z)*shd;tn(p,n,pv.zw,el,clamp(rig.w,0.,1.)*step(.0,1.));tn(p,n,pv.xy,a,arm);}
 if(l>.004){vec3 a=p,b=p,na=n,nb=n;leg(a,na,h.x,kn.x,ft.x);leg(b,nb,h.y,kn.y,ft.y);p=p*(1.-l)+a*rig.x+b*rig.y;n=n*(1.-l)+na*rig.x+nb*rig.y;}
 float up=(1.-l);if(up>.004)tn(p,n,vec2(.55*1.68,0.),-lean,up);
 if(k>.5&&k<1.5){float t=sin(ph)*.07*smoothstep(.95,1.3,p.y);p.xz+=vec2(-p.z,p.x)*t;}
 p.y-=drop;n=normalize(n);return p;}`;
export function peopleMats(q,tex,patch){const m=patch(new T.MeshStandardMaterial({map:tex,roughness:.82,alphaTest:.34,side:T.DoubleSide}),{vh:POSE+'varying float vH;',fh:'varying float vH;',v:'transformed=pP;vH=fract(st.z*7.31);',color:'diffuseColor.rgb*=.86+.30*vH;diffuseColor.rgb*=mix(1.,.72,uWet*.6);',spec:'material.specularColor*=.55;'},'people');
 const inst=s=>s.replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;vec3 pP=pose(position,objectNormal);').replace('#include <color_vertex>',`#ifdef USE_INSTANCING_COLOR\nvColor.rgb=mix(vec3(1.),instanceColor.rgb,paint);\n#endif`);
 const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.vertexShader=inst(s.vertexShader)};m.envMapIntensity=.8;
 const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tex,alphaTest:.5});d.onBeforeCompile=s=>{s.uniforms.uTime=m.userData.uTime;s.vertexShader='uniform float uTime;\n'+POSE+'\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 qN=normal;vec3 transformed=pose(position,qN);')};d.customProgramCacheKey=()=>'peopleD';return{m,d}}
// how far each level reaches, in metres
export const reach=q=>q.lite?[0,16]:q.view<800?[9,30]:[16,48];
export class Crowd{
 constructor(scene,mats,q,n){this.scene=scene;this.R=reach(q);this.sets=PP.cast.map(c=>[0,1,2].map(l=>{if(l===0&&!this.R[0])return null;const g=figure(c,l),m=new T.InstancedMesh(g,mats.people,n);m.frustumCulled=false;m.castShadow=q.shadow>0&&l<2;m.customDepthMaterial=mats.peopleDepth;m.receiveShadow=true;m.count=0;m.setColorAt(0,new T.Color(1,1,1));m.st=new T.InstancedBufferAttribute(new Float32Array(n*3),3);g.setAttribute('st',m.st);m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);return m}));this.men=[];this.women=[];PP.cast.forEach((c,i)=>(c.kind==='man'?this.men:this.women).push(i));this.all=this.sets.flat().filter(Boolean)}
 begin(cam){this.cam=cam;for(const m of this.all)m.count=0}
 // k = figure, M = matrix of the feet, h = personal number 0..1
 add(k,M,color,ph,pose,h){const e=M.elements,d=Math.hypot(e[12]-this.cam.x,e[13]-this.cam.y,e[14]-this.cam.z),S=this.sets[k],m=d<this.R[0]&&S[0]?S[0]:d<this.R[1]?S[1]:S[2],i=m.count;if(i>=m.instanceMatrix.count)return;M.toArray(m.instanceMatrix.array,i*16);color.toArray(m.instanceColor.array,i*3);m.st.array[i*3]=ph;m.st.array[i*3+1]=pose;m.st.array[i*3+2]=h;m.count++}
 end(){for(const m of this.all){m.visible=m.count>0;if(m.count)for(const b of[m.instanceMatrix,m.instanceColor,m.st]){b.clearUpdateRanges();b.addUpdateRange(0,m.count*b.itemSize);b.needsUpdate=true}}}
 dispose(){for(const m of this.all){this.scene.remove(m);m.geometry.dispose();m.dispose()}}}
