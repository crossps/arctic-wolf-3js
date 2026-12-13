// the air between you and things: mist on the forest floor with the sun cut into it by trees and wolves
import * as THREE from 'three'; import { screen } from './gl.js'; import { L, LIGHT } from './light.js'; import { LAND } from './world.js';
export function makeAir(rt) {
  const U = { ...L, t: { value: rt.texture }, dep: { value: rt.depthTexture }, inv: { value: new THREE.Matrix4() }, uMist: { value: new THREE.Vector4(0, 2.2, .8, 120) }, uMistC: { value: new THREE.Vector3(.1, .14, .24) }, uMistS: { value: 1 }, uHalo: { value: 0 }, uChurn: { value: new THREE.Vector2() } };
  const mist = screen(`${LIGHT}${LAND} uniform sampler2D t, dep; uniform mat4 inv; uniform vec4 uMist; uniform vec3 uMistC; uniform float uMistS, uHalo; uniform vec2 uChurn;
    vec3 halo(vec3 v){ const float R=57.29578; float th=acos(clamp(dot(v,uSun),-1.,1.))*R, e0=asin(uSun.y), dy=(asin(clamp(v.y,-1.,1.))-e0)*R, az=atan(v.x,v.z)-atan(uSun.x,uSun.z); az-=TAU*floor(az/TAU+.5); az*=R; float ax=abs(az)*cos(e0), ph=atan(dy,ax);
      vec3 x=vec3(th)-vec3(21.45,21.80,22.25), ring=smoothstep(-.55,.75,x)*exp(-max(x,0.)/vec3(2.2,2.5,3.5)); ring*=.62+.85*pow(max(sin(ph),0.),9.)+.20*pow(abs(cos(ph)),10.); ring+=.035*smoothstep(0.,8.,x)*exp(-max(x,0.)/16.);
      vec3 d=vec3(ax)-vec3(22.6,23.0,23.6), dog=smoothstep(-.55,.75,d)*exp(-max(d,0.)/vec3(1.5,1.9,3.0))*exp(-dy*dy/1.5)*2.3+smoothstep(0.,2.,d)*exp(-max(d,0.)/10.)*exp(-dy*dy/.40)*.36;
      vec3 a=vec3(dy-.0135*az*az)-vec3(21.7,22.05,22.5), arc=smoothstep(-.35,.45,a)*exp(-max(a,0.)/vec3(.9,1.1,1.6))*exp(-az*az/190.)*.75; float circ=.085*exp(-dy*dy/.16)*smoothstep(2.,9.,abs(az)), pil=.22*exp(-ax*ax/.55)*exp(-abs(dy)/6.5);
      return ring+dog+arc+vec3(circ+pil)+vec3(1.,.96,.9)*(.60*exp(-th/1.1)+.16*exp(-th/5.)); }
    float body(vec3 p){ float h=p.y-land(p.xz); vec3 q=p*vec3(.16,.42,.16)+vec3(uT*.10,-uT*.03,uT*.05); float n=vnoise(q)*.62+vnoise(q*2.7+9.)*.38; return uMist.x*(exp(-max(h,0.)/uMist.y)*(1.-uMist.z+uMist.z*2.1*smoothstep(.22,.85,n))+.10); }
    void main(){ ivec2 I=ivec2(gl_FragCoord.xy); vec4 c=texelFetch(t,I,0); if(uMist.x<=0.){ o=c; return; } float d=texelFetch(dep,I,0).r; vec4 w=inv*vec4(uv*2.-1.,max(d,1e-7),1.); w/=w.w; vec3 v=w.xyz-uEye; float r=length(v); v/=r; float far=min(r,uMist.w), j=rnd(I,uSeed+41), T=1.; vec3 S=vec3(0.); float mu=dot(v,uSun), g=.78, hg=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.0796, g2=.35, hg2=(1.-g2*g2)/pow(1.+g2*g2-2.*g2*mu,1.5)*.0796; vec3 sc=uSunC*uMistS*(hg*.62+hg2*.38); if(uHalo>0.) sc+=uSunC*uHalo*halo(v); const int N=18; float a=0.;
      for(int i=0;i<N;i++){ float b=far*pow((float(i)+1.)/float(N),1.7), x=mix(a,b,j), dt=b-a; a=b; vec3 p=uEye+v*x; float k=body(p), e=exp(-k*dt); float sun=wood(p,.0,1,0.); if(sun>0.) sun*=thick(uShS,uShMS,p,.0,40.,.03,1,0.); float q=1.; if(uChurn.x>0.){ vec3 z=vec3(0.,0.,uChurn.y); float n=vnoise((p-z*.26)*vec3(.34,.42,.17)+3.)*.48+vnoise((p-z*.30)*vec3(.95,1.1,.40)+17.)*.32+vnoise((p-z*.40)*vec3(2.6,2.9,.9))*.20; q=mix(1.,.24+1.9*smoothstep(.28,.76,n),uChurn.x); } S+=T*(1.-e)*(sc*sun+uMistC*(.8+.2*v.y))*q; T*=e; if(T<.01) break; }
      o=vec4(c.rgb*T+S,c.a); }`, U);
  return { U, mist };
}
