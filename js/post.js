// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// Colour grading. One function is used in two places: inside the tone mapping step when the picture is drawn
// straight to the screen (Low, Medium), and as a last pass with a vignette after bloom (High, Ultra).
import * as T from '../vendor/three.module.min.js';
// lift, gamma, gain, then vibrance (dull colours gain more than strong ones) and a limit on saturation
const GRADE=`vec3 brtsGrade(vec3 c,vec3 lift,vec3 gam,vec3 gain,float vib){c=clamp(c,0.,1.);c=c*gain+lift*(1.-c);c=pow(max(c,vec3(0.)),1./gam);float l=dot(c,vec3(.2126,.7152,.0722)),hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),s=hi-lo;c=mix(vec3(l),c,1.+vib*(1.-smoothstep(0.,.55,s)));c=mix(c,mix(vec3(l),c,.80),smoothstep(.45,.85,s));return clamp(c,0.,1.);}`;
const BASE={lift:[.0015,.0018,.003],gam:[1.0,1.0,.985],gain:[1.015,1.0,.975],vib:.02};
const v3=a=>`vec3(${a.map(x=>x.toFixed(4)).join(',')})`;
export function installGrade(){const S=T.ShaderChunk;if(S.tonemapping_pars_fragment.includes('brtsGrade'))return;S.tonemapping_pars_fragment+=`\n#ifndef BRTS_GRADE\n#define BRTS_GRADE\n${GRADE}\n#endif\n`;S.tonemapping_fragment=`#if defined( TONE_MAPPING )\n gl_FragColor.rgb=brtsGrade(toneMapping(gl_FragColor.rgb),${v3(BASE.lift)},${v3(BASE.gam)},${v3(BASE.gain)},${BASE.vib.toFixed(3)});\n#else\n gl_FragColor.rgb=clamp(gl_FragColor.rgb,vec3(0.),vec3(48.)); // one bad pixel must not spread through the glow\n#endif`}
export const GradeShader={name:'GradeShader',uniforms:{tDiffuse:{value:null},lift:{value:new T.Vector3(...BASE.lift)},gam:{value:new T.Vector3(...BASE.gam)},gain:{value:new T.Vector3(...BASE.gain)},vib:{value:BASE.vib},vig:{value:.20}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform vec3 lift,gam,gain;uniform float vib,vig;varying vec2 vUv;
#ifndef BRTS_GRADE
#define BRTS_GRADE
${GRADE}
#endif
vec3 toL(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}vec3 toS(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec4 t=texture2D(tDiffuse,vUv);vec3 c=toS(brtsGrade(toL(clamp(t.rgb,0.,1.)),lift,gam,gain,vib));vec2 q=vUv-.5;c*=1.-vig*smoothstep(.18,.62,dot(q,q)*1.35);float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(c+(n-.5)/255.,1.);}`};
// a small shift with the light: cooler at night, warmer near sunrise and sunset, flatter in haze and rain
export function tuneGrade(u,sky){const n=sky.night,g=sky.golden||0,h=Math.max(sky.wx.haze||0,sky.wx.rain*.7);u.gain.value.set(BASE.gain[0]+.02*g-.03*n,BASE.gain[1],BASE.gain[2]-.02*g+.04*n);u.lift.value.set(BASE.lift[0]+.002*h,BASE.lift[1]+.002*h,BASE.lift[2]+.003*h+.002*n);u.vib.value=BASE.vib-.07*h;u.vig.value=.16+.08*n}
