// The lie of the land, written once for the page and once for the GPU from the same numbers. You run along +z; +x is to your left.
const { sin, exp, log, min, max } = Math;
const W = [[.021, .013, .90, .4], [-.017, .031, .50, 2.1], [.058, -.039, .17, 4.0], [.047, .083, .12, 1.2], [.131, .060, .045, 3.3], [-.090, .170, .030, 5.1]];
// along the run: forest floor, a climb that hides the sun (it falls away far to the right), the lip, the long fall to the valley: [where, how much the slope turns, how softly]
export const LIP = 212; const UP = .135, TURN = [[LIP, -.36, .35], [254, .08, 8], [282, .14, 10], [306, .14, 12]], DROP = 4.2;
const sp = (x, k) => { const u = x / k; return u > 30 ? x : u < -30 ? 0 : k * log(1 + exp(u)); }, S = (a, b, x) => { const u = min(1, max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
export const warp = x => 1.5 * sin(x * .11 + .6) - .84696 + .0016 * x * x; // the lip is not a ruler
export const lipAt = x => LIP - warp(x);
export const trail = z => (2.1 * sin(z * .045) + 1.1 * sin(z * .021 + 1.)) * (1 - S(130, 188, z)); // the wolves' way through the trees
export const height = (x, z) => { let h = 0; for (const [a, b, k, p] of W) h += k * sin(x * a + z * b + p); const q = z + warp(x); if (q > 100) { h += UP * S(-56, -28, x) * (sp(q - 150, 6) - sp(q - LIP, .35)); for (const [a, m, k] of TURN) h += m * sp(q - a, k); h -= DROP * S(LIP + .25, LIP + 2.4, q); } const f = 1 - S(120, 176, z); if (f > 0) { const c = x - trail(z); h += f * .62 * (1 - exp(-c * c / 26)); } return h; };
const g = x => { const s = x.toFixed(5); return x < 0 ? `(${s})` : s; };
export const LAND = `float sp(float x,float k){ float u=x/k; return u>30.?x:u<-30.?0.:k*log(1.+exp(u)); } float S3(float a,float b,float x){ float u=clamp((x-a)/(b-a),0.,1.); return u*u*(3.-2.*u); }
float trail(float z){ return (2.1*sin(z*.045)+1.1*sin(z*.021+1.))*(1.-S3(130.,188.,z)); }
float land(vec2 p){ float h=${W.map(([a, b, k, q]) => `${g(k)}*sin(p.x*${g(a)}+p.y*${g(b)}+${g(q)})`).join('+')}; float q=p.y+1.5*sin(p.x*.11+.6)-.84696+.0016*p.x*p.x; if(q>100.) h+=${g(UP)}*S3(-56.,-28.,p.x)*(sp(q-150.,6.)-sp(q-${g(LIP)},.35))+${TURN.map(([a, m, k]) => `${g(m)}*sp(q-${g(a)},${g(k)})`).join('+')}-${g(DROP)}*S3(${g(LIP + .25)},${g(LIP + 2.4)},q);
  if(p.y<176.){ float c=p.x-trail(p.y); h+=(1.-S3(120.,176.,p.y))*.62*(1.-exp(-c*c/26.)); } return h; }
// wind has cut the crust into low scales lying across its path; under the trees the snow lies soft and lumped
float crust(vec2 p){ float w=1.-S3(130.,185.,p.y); float open=0., wood=0.; if(w<1.){ vec2 q=mat2(.94,.34,-.34,.94)*p; float a=fbm(q*vec2(1.5,.50)+vec2(0.,fbm(q*.7,2)*1.4),4), b=fbm(q*vec2(5.5,1.9)+7.,3); open=(a-.5)*.085+abs(b-.45)*.020+(vnoise(q*vec2(26.,14.))-.5)*.0045; float t=S3(246.,262.,p.y)*(1.-S3(560.,600.,p.y)); if(t>0.){ vec2 h=mat2(.89,.45,-.45,.89)*p; float k=(vnoise(p*6.1+9.)-.5)*.018; for(int i=0;i<2;i++){ vec2 g=h*(i==0?1.45:2.15)+float(i)*7.3, r=rnd2(ivec2(floor(g)),77+i), f=fract(g)-.5-(r-.5)*.40; float d=length(f*vec2(1.12,.86))/(i==0?.21:.25); if(fract(r.x*7.+r.y*13.)<.72) k+=-.050*smoothstep(1.,.45,d)+.015*smoothstep(.70,1.02,d)*smoothstep(1.28,1.04,d); } open+=t*k; } } if(w>0.){ float m=vnoise(p*.8+3.)*.6+vnoise(p*2.1+9.)*.3, l=vnoise(p*4.7); wood=(m-.45)*.13+l*l*l*.10+(vnoise(p*19.)-.5)*.012; } return mix(open,wood,w); }`;
