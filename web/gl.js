// small GPU toolkit for this film
import * as THREE from 'three';
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const HEAD = `precision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D; precision highp sampler3D;
const float PI=3.14159265359; const float TAU=6.28318530718;
float sat(float x){ return clamp(x,0.,1.); } vec3 sat(vec3 x){ return clamp(x,0.,1.); }
uint mixbits(uint x){ x^=x>>16u; x*=0x7feb352du; x^=x>>15u; x*=0x846ca68bu; x^=x>>16u; return x; }
float rnd(uint a){ return float(mixbits(a))*2.3283064e-10; }
float rnd(ivec2 p,int s){ return rnd(uint(p.x)*73856093u^uint(p.y)*19349663u^uint(s)*83492791u); }
vec2 rnd2(ivec2 p,int s){ uint h=mixbits(uint(p.x)*73856093u^uint(p.y)*19349663u^uint(s)*83492791u); return vec2(float(h&0xffffu),float(h>>16u))/65535.; }
float vnoise(vec2 p){ ivec2 i=ivec2(floor(p)); vec2 f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(rnd(i,1),rnd(i+ivec2(1,0),1),f.x),mix(rnd(i+ivec2(0,1),1),rnd(i+ivec2(1,1),1),f.x),f.y); }
float vnoise(vec3 p){ ivec3 i=ivec3(floor(p)); vec3 f=fract(p); f=f*f*(3.-2.*f); float a=mix(mix(rnd(i.xy,i.z),rnd(i.xy+ivec2(1,0),i.z),f.x),mix(rnd(i.xy+ivec2(0,1),i.z),rnd(i.xy+ivec2(1,1),i.z),f.x),f.y), b=mix(mix(rnd(i.xy,i.z+1),rnd(i.xy+ivec2(1,0),i.z+1),f.x),mix(rnd(i.xy+ivec2(0,1),i.z+1),rnd(i.xy+ivec2(1,1),i.z+1),f.x),f.y); return mix(a,b,f.z); }
float fbm(vec2 p,int n){ float a=.5,s=0.; for(int i=0;i<n;i++){ s+=a*vnoise(p); p=mat2(1.62,1.18,-1.18,1.62)*p+17.3; a*=.5; } return s; }
`;
export function target(w, h, o = {}) {
  const t = new THREE.WebGLRenderTarget(w, h, { type: o.type ?? THREE.HalfFloatType, format: o.format ?? THREE.RGBAFormat, samples: o.samples ?? 0, depthBuffer: !!o.depth, stencilBuffer: false, minFilter: o.filter ?? THREE.LinearFilter, magFilter: o.filter ?? THREE.LinearFilter, generateMipmaps: false });
  t.texture.wrapS = t.texture.wrapT = o.wrap ?? THREE.ClampToEdgeWrapping;
  if (o.depth === 'texture') { const d = new THREE.DepthTexture(w, h, THREE.FloatType); d.minFilter = d.magFilter = THREE.NearestFilter; t.depthTexture = d; }
  return t;
}
const cover = new THREE.BufferGeometry(); cover.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const flat = new THREE.OrthographicCamera();
export const PLUS = { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor };
export const OVER = { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
export function screen(frag, uniforms = {}, opt = {}) {
  const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, depthTest: false, depthWrite: false, vertexShader: 'in vec3 position; out vec2 uv; void main(){ uv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: HEAD + 'in vec2 uv; layout(location=0) out vec4 o;\n' + frag, ...opt });
  const s = new THREE.Scene(), q = new THREE.Mesh(cover, m); q.frustumCulled = false; s.add(q); return { u: uniforms, draw(r, t) { r.setRenderTarget(t); r.render(s, flat); } };
}
export const shader = (vs, fs, uniforms, opt = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, vertexShader: HEAD + 'uniform mat4 projectionMatrix, viewMatrix;\n' + vs, fragmentShader: HEAD + 'layout(location=0) out vec4 o;\n' + fs, ...opt });
