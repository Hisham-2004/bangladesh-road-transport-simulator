// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// A small cube camera beside the player's vehicle. It draws one of its six faces at a time, so the cost is spread
// over several frames, and feeds the paint, glass and chrome of that vehicle and the road while it is wet.
import * as T from '../vendor/three.module.min.js';
export class Probe{
 // q.probe: face size in pixels, q.probeGap: frames between faces, q.probeEvery: seconds between complete sets
 constructor(renderer,scene,q){this.r=renderer;this.scene=scene;this.gap=q.probeGap;this.every=q.probeEvery;this.rt=new T.WebGLCubeRenderTarget(q.probe,{type:T.HalfFloatType,generateMipmaps:false});this.cube=new T.CubeCamera(.4,Math.min(q.view,q.probeFar),this.rt);this.cube.coordinateSystem=renderer.coordinateSystem;this.cube.updateCoordinateSystem();scene.add(this.cube);this.face=6;this.n=0;this.age=1e9;this.at=new T.Vector3(1e9,0,0);this.ready=false;this.sets=0}
 dispose(){this.scene.remove(this.cube);this.rt.dispose()}
 // p: centre of the vehicle, hide: objects that must not see themselves. Returns true when a set has just been completed
 step(dt,p,hide){this.age+=dt;if(this.face>5){const far=this.at.distanceToSquared(p)>400;if(this.age<this.every&&!(far&&this.age>this.every*.35))return false;this.face=0;this.age=0;this.at.copy(p);this.cube.position.copy(p);this.cube.updateMatrixWorld(true)}
  if(++this.n%this.gap)return false;const r=this.r,s=r.shadowMap.autoUpdate,o=r.getRenderTarget(),v=hide.map(h=>h.visible);r.shadowMap.autoUpdate=false;hide.forEach(h=>h.visible=false);r.setRenderTarget(this.rt,this.face);r.clear();r.render(this.scene,this.cube.children[this.face]);r.setRenderTarget(o);hide.forEach((h,i)=>h.visible=v[i]);r.shadowMap.autoUpdate=s;
  if(++this.face<6)return false;this.rt.texture.needsPMREMUpdate=true;this.ready=true;this.sets++;return true}
}
