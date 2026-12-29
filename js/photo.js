// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// Photographic surfaces, plants and clouds (CC0 pictures, prepared by tools/photo/build.py). If a file cannot be
// loaded, the game goes on with the painted textures.
import * as T from '../vendor/three.module.min.js';
export const LAYERS=['grass','sprouts','verge','dirt','mud','asphalt','plaster','concrete'];
export const PH={ok:false,img:{}};
const get=n=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(Error('picture '+n));i.src=`assets/photo/${n}.jpg`});
export async function loadPhotos(){const N=[...LAYERS,...LAYERS.map(l=>l+'-h'),'walls','leaves','leaves-a','sky'];const r=await Promise.all(N.map(get));N.forEach((n,i)=>PH.img[n]=r[i]);PH.ok=true}
export const px=(img,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,w,h);return g.getImageData(0,0,w,h).data};
// colour from one picture, alpha from a grey one
export function join(d,a,out,o){for(let i=0;i<d.length;i+=4){out[o+i]=d[i];out[o+i+1]=d[i+1];out[o+i+2]=d[i+2];out[o+i+3]=a[i]}}
// one array texture holds every surface; alpha is the height
export function surfaces(q){const S=q.lite?512:1024,D=new Uint8Array(S*S*4*LAYERS.length);LAYERS.forEach((l,i)=>join(px(PH.img[l],S,S),px(PH.img[l+'-h'],S,S),D,i*S*S*4));const t=new T.DataArrayTexture(D,S,S,LAYERS.length);t.format=T.RGBAFormat;t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=q.aniso;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t}
export function leafAtlas(q){const w=q.lite?1024:2048,h=w*3/4,D=new Uint8Array(w*h*4);join(px(PH.img.leaves,w,h),px(PH.img['leaves-a'],w,h),D,0);const t=new T.DataTexture(D,w,h,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=q.lite?1:4;t.needsUpdate=true;return t}
export function skyTex(){const t=new T.Texture(PH.img.sky);t.wrapS=T.RepeatWrapping;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
// shader part shared by ground, road and walls. The pictures have a mean of .35, so ph() is close to 1 on average.
// Two turned copies are mixed by noise, which hides the repeat.
export const PHOTO=lite=>`uniform highp sampler2DArray uS;
vec4 ph(float l,vec2 p,float k){p*=k;vec4 a=texture(uS,vec3(p,l));${lite?'':`vec4 b=texture(uS,vec3(mat2(.788,.616,-.616,.788)*p+.37,l));a=mix(a,b,smoothstep(.38,.62,vn(p*.83+l*7.)));`}return vec4(a.rgb/.35,a.a);}
vec3 bmp(vec3 N,vec3 P,float h){vec3 x=dFdx(P),y=dFdy(P),r1=cross(y,N),r2=cross(N,x);float d=dot(x,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g);}`;
