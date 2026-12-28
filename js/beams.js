// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// Light hanging in dust, fog and rain: cones in front of headlights and under street lamps. Not used on Low.
import * as T from '../vendor/three.module.min.js';
// unit cone: tip at the origin, opening along -z, radius 1 and length 1
function cone(seg=18){const p=[],n=[],a=[],i=[];for(let j=0;j<=1;j++)for(let k=0;k<=seg;k++){const t=k/seg*6.28319,c=Math.cos(t),s=Math.sin(t),r=j?1:.06;p.push(c*r,s*r,-j);n.push(c,s,.9);a.push(j)}for(let k=0;k<seg;k++){const b=seg+1;i.push(k,k+b,k+1,k+1,k+b,k+b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('al',new T.Float32BufferAttribute(a,1));g.setIndex(i);return g}
const _m=new T.Matrix4(),_e=new T.Euler(0,0,0,'YXZ'),_q=new T.Quaternion(),_p=new T.Vector3(),_s=new T.Vector3(),_o=new T.Matrix4();
export class Beams{
 constructor(scene,q){this.scene=scene;this.q=q;this.u={k:{value:0},fogD:{value:0},rain:{value:0},t:{value:0}};
  this.mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:this.u,vertexShader:`attribute float al;attribute vec4 tone;varying float vA,vE,vD;varying vec3 vC,vW;void main(){vA=al;vC=tone.rgb*tone.a;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;vec3 ax=normalize((modelMatrix*instanceMatrix*vec4(0.,0.,-1.,0.)).xyz);vec3 n=(modelMatrix*instanceMatrix*vec4(normal.xy,0.,0.)).xyz;n=normalize(n);vec3 v=normalize(cameraPosition-w.xyz);vec3 side=normalize(cross(ax,v)+1e-5);float s=abs(dot(n,side));vE=1.-s;vD=length(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`uniform float k,fogD,rain,t;varying float vA,vE,vD;varying vec3 vC,vW;void main(){float a=pow(1.-vA,1.7)*smoothstep(0.,.05,vA);a*=smoothstep(0.,.75,vE);a*=smoothstep(1.2,7.,vD);a*=exp(-fogD*fogD*vD*vD);a*=.86+.14*sin(vW.x*.7+vW.y*1.3+t*.6)*sin(vW.z*.8-t*.4);gl_FragColor=vec4(vC*a*k,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});this.g=cone();this.n=q.beams;const g=this.g;g.setAttribute('tone',this.tone=new T.InstancedBufferAttribute(new Float32Array(this.n*4),4));this.mesh=new T.InstancedMesh(g,this.mat,this.n);this.mesh.frustumCulled=false;this.mesh.renderOrder=5;this.mesh.count=0;this.mesh.visible=false;scene.add(this.mesh)}
 dispose(){this.scene.remove(this.mesh);this.g.dispose();this.mat.dispose();this.mesh.dispose()}
 #add(m,c,a){const i=this.mesh.count;if(i>=this.n)return;m.toArray(this.mesh.instanceMatrix.array,i*16);const d=this.tone.array;d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=a;this.mesh.count++}
 // sky: weather and night, body: the player's vehicle body, spec, lights 0..2, cars and lamps near the camera
 update(sky,cam,model,lights,cars,lamps,inside){const w=sky.wx,dark=Math.max(sky.night,w.fog>.6?.35:0),thick=.10+.55*w.fog+.35*w.rain+.35*(w.haze||0);const M=this.mesh;M.count=0;const k=this.u.k.value=dark*thick;M.visible=k>.012;if(!M.visible)return;this.u.fogD.value=sky.scene.fog.density;this.u.rain.value=w.rain;this.u.t.value=sky.u.t.value;
  if(lights){const b=model.body,S=model.spec;b.updateWorldMatrix(true,false);const L=lights>1?34:22;for(const d of[-1,1]){_e.set(lights>1?-.01:-.05,-d*.015,0);_o.compose(_p.set(d*(S.wid/2-.42),S.model==='truck'?1.05:.85,model.zf-.05),_q.setFromEuler(_e),_s.set(L*.17,L*.085,L));_m.multiplyMatrices(b.matrixWorld,_o);this.#add(_m,[1,.93,.80],inside?.35:.75)}}
  for(const c of cars){if(c.T?.slow&&c.type!=='cng'&&c.type!=='moto')continue;const dx=c.x-cam.x,dz=c.z-cam.z;if(dx*dx+dz*dz>26000)continue;const f=c.T.len/2,s=Math.sin(c.yaw),q=Math.cos(c.yaw);_e.set(-.05+(c.pitch||0),-c.yaw,0);_m.compose(_p.set(c.x+s*f,c.y+(c.T.high>2.5?.85:.62),c.z-q*f),_q.setFromEuler(_e),_s.set(3.1,1.25,15));this.#add(_m,[1,.93,.78],.55)}
  for(const l of lamps){const dx=l[0]-cam.x,dz=l[2]-cam.z;if(dx*dx+dz*dz>14500)continue;_e.set(-Math.PI/2,0,0);_m.compose(_p.set(l[0],l[1],l[2]),_q.setFromEuler(_e),_s.set(3.6,3.6,7.4));this.#add(_m,[1,.66,.30],.42)}
  M.instanceMatrix.needsUpdate=true;this.tone.needsUpdate=true}
}
