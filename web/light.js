// the light of the place: low sun, sky, haze, and two looks down on the animals (from the sun, from the zenith) that make their shadows
import * as THREE from 'three'; import { v3 } from './gl.js';
export const L = { uT: { value: 0 }, uSeed: { value: 0 }, uEye: { value: v3(0, 0, 0) }, uSun: { value: v3(0, .12, 1).normalize() }, uSunC: { value: v3(8.6, 4.9, 2.2) }, uZen: { value: v3(.045, .135, .40) }, uHor: { value: v3(.30, .38, .56) }, uWarm: { value: v3(1.30, .60, .22) }, uBelt: { value: v3(.42, .22, .34) }, uBounce: { value: v3(.42, .40, .50) }, uHaze: { value: new THREE.Vector4(.00009, .0011, -23, 34) },
  uShS: { value: null }, uShZ: { value: null }, uShMS: { value: new THREE.Matrix4() }, uShMZ: { value: new THREE.Matrix4() }, uShR: { value: 4 }, uN: { value: null },
  uShT: { value: null }, uShMT: { value: new THREE.Matrix4() }, uShTS: { value: new THREE.Vector2() }, uWood: { value: 0 }, uCan: { value: null }, uCanAt: { value: new THREE.Vector4(0, 0, 1, 1) }, uDisc: { value: 1 }, uOrb: { value: 0 }, uShade: { value: 1 }, uLeak: { value: 0 }, uDeep: { value: 260 } };
export const LIGHT = `
uniform float uT, uShR; uniform int uSeed; uniform vec3 uEye, uSun, uSunC, uZen, uHor, uWarm, uBelt, uBounce; uniform vec4 uHaze; uniform sampler2D uShS, uShZ; uniform mat4 uShMS, uShMZ; uniform sampler2D uShT; uniform mat4 uShMT; uniform vec2 uShTS; uniform float uWood, uDisc, uLeak, uOrb, uShade; uniform sampler2D uCan; uniform vec4 uCanAt;
// how much of the sky the boughs leave open over a place
float sky(vec2 p){ if(uWood<.5) return 1.; return textureLod(uCan,(p-uCanAt.xy)*uCanAt.zw,0.).r; }
vec3 skyc(vec3 d){ float y=max(d.y,0.), m=dot(d,uSun), g=exp(-y*5.2), w=exp(-y*11.); vec2 a=normalize(d.xz+1e-5), b=vec2(-.5,.866); float az=dot(a,b);
  vec3 c=mix(uZen,uHor,pow(g,.85)); c+=uWarm*w*(.80*pow(.5+.5*az,6.)+.12*pow(.5+.5*az,2.)); c+=uBelt*exp(-pow((y-.13)/.085,2.))*pow(max(.5-.5*az,0.),1.5)*.42; c+=uDisc*uWarm*(.30*pow(max(m,0.),14.)+.55*pow(max(m,0.),90.)); return c; }
vec3 sunDisc(vec3 d){ float m=dot(d,uSun); return (uDisc+uOrb)*uSunC*(26.*smoothstep(.99988,.99993,m)+1.6*pow(max(m,0.),2600.)); }
// clear air that thickens towards the ground (uHaze: clear, ground, level, depth). Far things take the colour of the sky behind them
vec3 hazed(vec3 c,vec3 p){ vec3 v=p-uEye; float r=length(v); vec3 d=v/r; float k=(p.y-uEye.y)/uHaze.w, m=abs(k)<1e-3?1.:(1.-exp(-k))/k, low=uHaze.y*exp(-(uEye.y-uHaze.z)/uHaze.w)*m*r, t=exp(-r*uHaze.x-low); vec3 a=skyc(normalize(vec3(d.x,max(d.y,.0)*.5+.035,d.z))); return mix(a,c,t); }
// metres of animal between a point and a light: sun (s=0) or zenith (s=1)
float depthIn(sampler2D m,vec3 q){ return q.z-textureLod(m,q.xy,0.).r; }
vec3 toLight(mat4 M,vec3 p){ vec4 q=M*vec4(p,1.); return vec3(q.xy*.5+.5,q.z); }
vec2 disc(int i,int n,float a){ float r=sqrt((float(i)+.5)/float(n)), t=a+float(i)*2.399963; return r*vec2(cos(t),sin(t)); }
float thick(sampler2D m,mat4 M,vec3 p,float rad,float sig,float bias,int n,float a){ vec3 q=toLight(M,p); if(any(greaterThan(abs(q.xy-.5),vec2(.495)))) return 1.; float s=0.; for(int i=0;i<n;i++){ float d=q.z-textureLod(m,q.xy+disc(i,n,a)*rad/(2.*uShR),0.).r-bias; s+=exp(-max(d,0.)*sig); } return s/float(n); }
// moonlight finds the animals even among trees: enough to draw their edge when they are near
float rimAt(float d){ return smoothstep(.28,.75,d)*smoothstep(13.,3.,d); }
// what trees and hills leave of the sun
float wood(vec3 p,float rad,int n,float a){ if(uWood<.5) return uShade; vec3 q=toLight(uShMT,p); if(any(greaterThan(abs(q.xy-.5),vec2(.498)))) return uShade; float s=0.; for(int i=0;i<n;i++){ float d=q.z-textureLod(uShT,q.xy+disc(i,n,a)*rad*uShTS,0.).r; s+=d<.45?1.:0.; } return uShade*s/float(n); }
`;
/** two orthographic depth pictures, in metres from the light's plane */
export function shadowRoom(renderer, size = 4096) {
  const mk = s => { const t = new THREE.WebGLRenderTarget(s, s, { type: THREE.FloatType, format: THREE.RedFormat, depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); return t; }, S = mk(size), Z = mk(size >> 1), cams = [new THREE.OrthographicCamera(), new THREE.OrthographicCamera()]; L.uShS.value = S.texture; L.uShZ.value = Z.texture; const far = new THREE.Color(1e4, 1e4, 1e4);
  return { render(scene, at, half) { L.uShR.value = half; for (const [i, t, dir, M] of [[0, S, L.uSun.value, L.uShMS], [1, Z, v3(.02, 1, .03).normalize(), L.uShMZ]]) { const c = cams[i]; c.left = c.bottom = -half; c.right = c.top = half; c.near = 0; c.far = 120; c._reversedDepth = true; c.position.copy(at).addScaledVector(dir, 60); c.up.set(0, i ? 0 : 1, i ? 1 : 0); c.lookAt(at); c.updateMatrixWorld(true); c.updateProjectionMatrix();
      // x,y in clip space, z in metres: the animals write the same number
      const V = c.matrixWorldInverse.elements, m = M.value.elements; for (let k = 0; k < 4; k++) { m[k * 4] = V[k * 4] / half; m[k * 4 + 1] = V[k * 4 + 1] / half; m[k * 4 + 2] = -V[k * 4 + 2]; m[k * 4 + 3] = k === 3 ? 1 : 0; }
      renderer.setRenderTarget(t); renderer.setClearColor(far, 1); renderer.clear(true, true, false); renderer.render(scene, c); } renderer.setClearColor(0, 1); } };
}
