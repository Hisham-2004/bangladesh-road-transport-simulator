// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// Soft contact shade where surfaces meet (High and Ultra): under vehicles, at the foot of walls, inside tree crowns.
// Worked out from the depth picture at half size, smoothed, then multiplied into the scene before glow and tone mapping.
import * as T from '../vendor/three.module.min.js';
import {Pass,FullScreenQuad} from '../vendor/postprocessing/Pass.js';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}';
const COMMON=`precision highp float;varying vec2 vUv;uniform highp sampler2D tD;uniform vec2 px;uniform vec4 pj;uniform vec2 nf;
float vz(vec2 u){float d=texture2D(tD,u).x;return nf.x*nf.y/((nf.y-nf.x)*d-nf.y);}vec3 vp(vec2 u){float z=vz(u);return vec3((u*2.-1.)*pj.xy*-z,z);}`;
export class AOPass extends Pass{
 constructor(cam,taps=10){super();this.cam=cam;const mk=(f,u,d={})=>new FullScreenQuad(new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,defines:d,depthTest:false,depthWrite:false,toneMapped:false}));const o={minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false};this.a=new T.WebGLRenderTarget(4,4,o);this.b=new T.WebGLRenderTarget(4,4,o);
  const u=()=>({tD:{value:null},px:{value:new T.Vector2()},pj:{value:new T.Vector4()},nf:{value:new T.Vector2()}});
  this.q1=mk(COMMON+`void main(){vec3 P=vp(vUv);if(P.z<-140.){gl_FragColor=vec4(1.);return;}vec3 r=vp(vUv+vec2(px.x,0.))-P,l=P-vp(vUv-vec2(px.x,0.)),u=vp(vUv+vec2(0.,px.y))-P,d=P-vp(vUv-vec2(0.,px.y));vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(u.z)<abs(d.z)?u:d,N=normalize(cross(dx,dy));
   float R=clamp(-P.z*.045,.45,1.5),s=R/(-P.z*pj.y*2.),n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),o=0.;s=min(s,.16);for(int i=0;i<TAPS;i++){float f=(float(i)+n)/float(TAPS),a=(float(i)+n)*2.39996;vec2 q=vUv+vec2(cos(a)*pj.y/pj.x,sin(a))*s*sqrt(f);vec3 v=vp(q)-P;float w=dot(v,v);o+=max(0.,dot(v,N)-.02+P.z*.0012)/(w+.06*R)*max(0.,1.-w/(R*R*1.6));}
   o=clamp(1.-o*1.5*R/float(TAPS)*1.9,0.,1.);gl_FragColor=vec4(mix(o,1.,smoothstep(70.,140.,-P.z)));}`,u(),{TAPS:taps});
  this.q2=mk(COMMON+`uniform sampler2D tA;void main(){float z=vz(vUv),s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 q=vUv+(vec2(float(i),float(j))+.5)*px;float k=exp(-abs(vz(q)-z)*8./(1.-z*.05));s+=texture2D(tA,q).r*k;w+=k;}gl_FragColor=vec4(s/max(w,1e-3));}`,{...u(),tA:{value:null}});
  this.q3=mk(`varying vec2 vUv;uniform sampler2D tC,tA;uniform float k;void main(){vec4 c=texture2D(tC,vUv);float a=mix(1.,texture2D(tA,vUv).r,k),l=dot(c.rgb,vec3(.3,.6,.1));a=mix(a,1.,smoothstep(1.2,4.,l));gl_FragColor=vec4(c.rgb*mix(vec3(a),vec3(sqrt(a),a,a*a*.4+a*.6),.18),c.a);}`,{tC:{value:null},tA:{value:null},k:{value:.85}})}
 setSize(w,h){this.w=Math.max(2,w>>1);this.h=Math.max(2,h>>1);this.a.setSize(this.w,this.h);this.b.setSize(this.w,this.h)}
 render(r,wb,rb){const c=this.cam,t=Math.tan(c.fov*Math.PI/360);for(const q of[this.q1,this.q2]){const u=q.material.uniforms;u.tD.value=rb.depthTexture;u.px.value.set(1/this.w,1/this.h);u.pj.value.set(t*c.aspect,t,0,0);u.nf.value.set(c.near,c.far)}r.setRenderTarget(this.a);this.q1.render(r);this.q2.material.uniforms.tA.value=this.a.texture;r.setRenderTarget(this.b);this.q2.render(r);const u=this.q3.material.uniforms;u.tC.value=rb.texture;u.tA.value=this.b.texture;r.setRenderTarget(this.renderToScreen?null:wb);this.q3.render(r)}
 dispose(){this.a.dispose();this.b.dispose();for(const q of[this.q1,this.q2,this.q3]){q.material.dispose();q.dispose()}}}
