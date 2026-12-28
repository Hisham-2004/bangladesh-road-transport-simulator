// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// Small maths, random and noise helpers. No engine dependency.
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const approach=(v,to,step)=>v<to?Math.min(to,v+step):Math.max(to,v-step);
export const angDiff=(a,b)=>{let d=(a-b)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d};
export function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function hash2(x,y,s=0){let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
export function noise2(x,y,s=0){const xi=Math.floor(x),yi=Math.floor(y);let fx=x-xi,fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
 return lerp(lerp(hash2(xi,yi,s),hash2(xi+1,yi,s),fx),lerp(hash2(xi,yi+1,s),hash2(xi+1,yi+1,s),fx),fy)}
export const fbm=(x,y,s=0)=>noise2(x,y,s)*.55+noise2(x*2.1,y*2.1,s+1)*.3+noise2(x*4.3,y*4.3,s+2)*.15;
export function segDist(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz;const t=l?clamp(((px-ax)*dx+(pz-az)*dz)/l,0,1):0;const x=ax+dx*t-px,z=az+dz*t-pz;return{d:Math.sqrt(x*x+z*z),t}}
