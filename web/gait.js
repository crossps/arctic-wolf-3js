// How the wolf runs. Pure functions of distance run: a planted paw stays planted. Body space: y up, z ahead, x to its left.
import { B, JOINT, PARENT, NBONE, TAILTIP } from './anat.js';
const D = Math.PI / 180, TAU = Math.PI * 2, { sin, cos, atan2, hypot, floor, abs, min, max, sqrt, acos } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t, frac = x => x - floor(x), ss = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
// cubic through keys [x, v] with given end slopes
function curve(K, s0, s1) { const n = K.length, m = K.map((k, i) => i === 0 ? s0 : i === n - 1 ? s1 : (K[i + 1][1] - K[i - 1][1]) / (K[i + 1][0] - K[i - 1][0])); return x => { let i = 0; while (i < n - 2 && x > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], u = clamp((x - K[i][0]) / h), a = u * u, b = a * u; return (2 * b - 3 * a + 1) * K[i][1] + (b - 2 * a + u) * h * m[i] + (3 * a - 2 * b) * K[i + 1][1] + (b - a) * h * m[i + 1]; }; }
const rx = t => { const c = cos(t), s = sin(t); return [1, 0, 0, 0, c, -s, 0, s, c]; }, ry = t => { const c = cos(t), s = sin(t); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, rz = t => { const c = cos(t), s = sin(t); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const mm = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; };
const mv = (a, v) => [a[0] * v[0] + a[1] * v[1] + a[2] * v[2], a[3] * v[0] + a[4] * v[1] + a[5] * v[2], a[6] * v[0] + a[7] * v[1] + a[8] * v[2]];
export { rx, ry, rz, mm, mv, curve };

export const STRIDE = 4.25, DUTY = .20;
// when each paw comes down, in strides: left hind, right hind, (stretched flight), right fore, left fore, (gathered flight)
export const LAND = { hL: .00, hR: .085, fR: .405, fL: .535 };
export const PLANT = { hL: [.062, JOINT[B.feL][2] + .095], hR: [-.062, JOINT[B.feL][2] + .095], fR: [-.050, JOINT[B.huL][2] - .022], fL: [.050, JOINT[B.huL][2] - .022] }; // where a paw stands, from the body's origin, half way through its step
const REACH = STRIDE * DUTY, back = -STRIDE * (1 - DUTY);
const FZ = curve([[0, -.5 * REACH], [.075, -.5 * REACH - .105], [.22, -.40], [.48, .03], [.74, .40], [.90, .5 * REACH + .075], [1, .5 * REACH]], back, back * .55), FY = curve([[0, 0], [.10, .13], [.26, .285], [.46, .330], [.66, .270], [.84, .150], [.94, .052], [1, 0]], 1.0, -.7);
const HZ = curve([[0, -.5 * REACH], [.075, -.5 * REACH - .11], [.24, -.42], [.50, .02], [.76, .39], [.91, .5 * REACH + .065], [1, .5 * REACH]], back, back * .55), HY = curve([[0, 0], [.10, .105], [.26, .170], [.46, .150], [.66, .105], [.84, .075], [.94, .034], [1, 0]], .9, -.5);
const FA = curve([[0, 52], [.12, 92], [.30, 132], [.50, 112], [.70, 38], [.86, -22], [1, -34]], 240, -20), HA = curve([[0, 44], [.14, 62], [.32, 46], [.55, 2], [.78, -36], [1, -46]], 120, -20); // lean of the long foot bones

const seg = (JOINT, a, b) => { const p = JOINT[a], q = JOINT[b]; return { l: hypot(q[1] - p[1], q[2] - p[2]), t: atan2(q[2] - p[2], -(q[1] - p[1])) }; }; // angle from straight down, ahead positive
const rest = J => { const g = (a, b) => seg(J, a, b); return { hu: g(B.huL, B.raL), ra: g(B.raL, B.mcL), mc: g(B.mcL, B.pfL), fe: g(B.feL, B.tiL), ti: g(B.tiL, B.mtL), mt: g(B.mtL, B.phL), n1: g(B.n1, B.n2), n2: g(B.n2, B.head) }; };
/** a body the stride can move: its joints at rest, the tip of its tail, how far its back folds (wolf 1), how the head is carried */
export const creature = (J, TAIL, o = {}) => ({ J, TAIL, REST: rest(J), flex: 1, dip: 5.5, nod: 1, out: .058, tail: 1, wide: 1, ...o }); const WOLF = creature(JOINT, TAILTIP);
// two bones from (y,z) p to q; side +1 puts the middle joint ahead of the line, -1 behind
function two(py, pz, qy, qz, a, b, side) { let dy = qy - py, dz = qz - pz, d = hypot(dy, dz); const lim = (a + b) * .9985; if (d > lim) { dy *= lim / d; dz *= lim / d; d = lim; } d = max(d, abs(a - b) * 1.02 + .002); const base = atan2(dz, -dy), A = acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), t1 = base + side * A, my = py - cos(t1) * a, mz = pz + sin(t1) * a, ey = py + dy, ez = pz + dz; return { t1, t2: atan2(ez - mz, -(ey - my)), ey, ez }; }

/** which part of the step a paw is in: n whole strides, u 0..1, down or w through the air */
export function paw(ph, off) { const p = ph - off, n = floor(p), u = p - n; return u < DUTY ? { n, down: true, u: u / DUTY, w: 0 } : { n, down: false, u: 1, w: (u - DUTY) / (1 - DUTY) }; }

/** ph strides run; o: { gallop 0..1, yaw, look:[yaw,pitch], jaw, ear, lean, sink, y, seed, t }. Returns bones as 3x4 rows in body space (origin on the ground under the chest). */
export function pose(ph, o = {}, out = new Float32Array(NBONE * 12), info = null) { const S = o.body ?? WOLF, JOINT = S.J, REST = S.REST, TAILTIP = S.TAIL;
  const R = new Array(NBONE), T = new Array(NBONE), k = o.gallop ?? 1, sd = o.seed ?? 0, f = frac(ph), c1 = a => cos(TAU * (f - a)), c2 = a => cos(2 * TAU * (f - a));
  const put = (b, rot, at) => { R[b] = rot; T[b] = at; }, joint = (b, p) => { const q = mv(R[p], [JOINT[b][0] - JOINT[p][0], JOINT[b][1] - JOINT[p][1], JOINT[b][2] - JOINT[p][2]]); return [T[p][0] + q[0], T[p][1] + q[1], T[p][2] + q[2]]; }, hang = (b, loc) => { const p = PARENT[b]; put(b, loc ? mm(R[p], loc) : R[p], joint(b, p)); };
  // trunk: folds in the gathered flight, opens in the stretched one
  const fold = k * (.50 + .50 * c1(.885) + .07 * c2(.90)), pitch = k * (3.6 * c1(.17) + .8 * c2(.1)) * D, rise = k * (.026 * c2(.335) + .012 * c1(.86)) - .052 * k - (o.sink ?? 0), yawT = (o.lean ?? 0) * .10, roll = k * 2.4 * D * c1(.47) + (o.lean ?? 0) * .22;
  put(B.thorax, mm(rz(roll), mm(ry(k * 1.4 * D * c1(.3)), rx(-pitch - .03 * k * fold))), [k * .008 * c1(.47), JOINT[B.thorax][1] + rise + .028 * fold * k, JOINT[B.thorax][2] - .015]);
  const bend = k * (fold * 15.5 - 3.2) * D * S.flex; hang(B.l2, mm(ry(yawT * .6), rx(-bend * .85))); hang(B.l1, mm(ry(yawT * .6), rx(-bend * 1.05))); hang(B.pelvis, rx(-bend * 1.05)); hang(B.chest, mm(ry(-yawT), rx(k * (2.5 - 5.5 * fold) * D)));
  // head: rides the stride. It reaches up and out as the hind legs drive, then drops and the nose dips as the fore paws take the weight
  const bob = k * (o.bob ?? 1), look = o.look ?? [0, 0], hy = JOINT[B.head][1] - .026 * k + rise * .65 + bob * (.047 * c1(.13) + .011 * c2(.08)) + (o.headUp ?? 0), hz = JOINT[B.head][2] + S.out * k + bob * .030 * c1(.33) + (o.headOut ?? 0), dip = (S.dip * k + S.nod * bob * (7.2 * c1(.55) + 1.8 * c2(.50))) * D, N = joint(B.n1, B.chest), yw = look[0], nk = two(N[1], N[2], hy, hz, REST.n1.l, REST.n2.l, -1), rootYaw = ry(yw * .30);
  put(B.n1, mm(rootYaw, rx(-(nk.t1 - REST.n1.t))), N); T[B.n2] = joint(B.n2, B.n1); R[B.n2] = mm(ry(yw * .62), rx(-(nk.t2 - REST.n2.t))); T[B.head] = joint(B.head, B.n2); R[B.head] = mm(rz(roll * .25 + (o.tilt ?? 0)), mm(ry(yw), rx(dip - look[1])));
  const pant = o.jaw ?? (-.115 + .055 * c1(.62)); hang(B.jaw, rx(pant)); const ear = o.ear ?? .55 * k; for (const [b, s] of [[B.earL, 1], [B.earR, -1]]) hang(b, mm(mm(ry(s * (.42 + ear * .5)), rz(-s * (.04 + ear * .28))), rx(-ear + k * .05 * sin(TAU * (ph * 2 + s * .1 + sd)))));
  // tail streams, each joint a little later than the one before
  for (let i = 0; i < 6; i++) { const b = B.t1 + i, a = JOINT[b], e = i < 5 ? JOINT[b + 1] : TAILTIP, er = atan2(e[1] - a[1], -(e[2] - a[2])), lagf = cos(TAU * (f - .05 - i * .085)), el = S.tail ? mix(er, (-16 + 3 * i + (o.tail ?? 0) * 40 + lagf * (9 + i * 3.2)) * D, k) : er + k * (.9 + .1 * lagf), sway = k * (.05 + i * .022) * sin(TAU * (ph * .5 + sd) - i * .7) + (o.lean ?? 0) * -.12; T[b] = joint(b, PARENT[b]); R[b] = mm(ry(sway * (i + 1) * .5), rx(el - er)); }
  // legs
  const G = o.ground || (() => 0);
  for (const [s, name, off] of [[1, 'fL', 0], [-1, 'fR', 5]]) {
    const st = paw(ph, LAND[name]), w = st.w, j0 = JOINT[B.pfL], cz = JOINT[B.huL][2] - .022; let z, y, a, curl;
    if (st.down) { const u = st.u; z = cz + REACH * (.5 - u); y = .060 * ss(.66, 1, u) * u; a = mix(-34, 52, u + .10 * sin(TAU * u) * -.4); curl = -62 * ss(.62, 1, u); } else { z = cz + FZ(w); y = FY(w) + .060 * (1 - ss(0, .12, w)); a = FA(w); curl = mix(-62, 0, ss(.55, .92, w)) + 34 * ss(.05, .3, w) * (1 - ss(.55, .85, w)); }
    const zr = j0[2], ar = REST.mc.t / D * -1; z = mix(zr, z, k); y = j0[1] + y * k - .012 * k * (st.down ? ss(0, .2, st.u) : 0); a = mix(atan2(JOINT[B.mcL][2] - j0[2], JOINT[B.mcL][1] - j0[1]) / D, a, k) * D; const x = s * mix(JOINT[B.pfL][0], .050, k);
    const prot = k * (st.down ? mix(27, -19, st.u) : mix(-19, 27, ss(.12, .86, w))) * D, sc = B.scL + off; T[sc] = joint(sc, B.chest); const meet = st.down ? 1 - ss(0, .45, st.u) : ss(.72, .97, w); T[sc][1] += k * ((st.down ? .016 * sin(Math.PI * st.u) : -.006) - .034 * meet); T[sc][2] += k * .034 * meet; R[sc] = mm(R[B.chest], rx(-prot));
    const S = joint(sc + 1, sc), L = REST.mc.l, r = two(S[1], S[2], y + cos(a) * L, z + sin(a) * L, REST.hu.l, REST.ra.l, -1), sp = t => rz(atan2(x - S[0], S[1] - y) * t);
    put(sc + 1, mm(sp(.55), rx(-(r.t1 - REST.hu.t))), S); T[sc + 2] = joint(sc + 2, sc + 1); R[sc + 2] = mm(sp(.9), rx(-(r.t2 - REST.ra.t))); T[sc + 3] = joint(sc + 3, sc + 2); R[sc + 3] = rx(-(atan2(-sin(a), cos(a)) - REST.mc.t)); T[sc + 4] = joint(sc + 4, sc + 3);
    R[sc + 4] = rx((st.down ? -curl * .0 : 0) + (st.down ? 60 * ss(.62, 1, st.u) : mix(60, 0, ss(.0, .3, w)) + (a / D > 60 ? (a / D - 60) * .95 : 0)) * D * k);
    if (info) info[name] = { down: st.down, n: st.n, u: st.u, w, p: [T[sc + 4][0], T[sc + 4][1], T[sc + 4][2]], want: [x, y, z] };
  }
  for (const [s, name, off] of [[1, 'hL', 0], [-1, 'hR', 4]]) {
    const st = paw(ph, LAND[name]), w = st.w, j0 = JOINT[B.phL], cz = JOINT[B.feL][2] + .095; let z, y, a;
    if (st.down) { const u = st.u; z = cz + REACH * (.5 - u); y = .065 * ss(.62, 1, u) * u; a = mix(-46, 44, u); } else { z = cz + HZ(w); y = HY(w) + .065 * (1 - ss(0, .12, w)); a = HA(w); }
    z = mix(j0[2], z, k); y = j0[1] + y * k - .012 * k * (st.down ? ss(0, .2, st.u) : 0); a = mix(atan2(JOINT[B.mtL][2] - j0[2], JOINT[B.mtL][1] - j0[1]) / D, a, k) * D; const x = s * mix(JOINT[B.phL][0], .062, k) + s * k * .02 * (st.down ? 0 : sin(Math.PI * w)), fe = B.feL + off;
    const H = joint(fe, B.pelvis), L = REST.mt.l, r = two(H[1], H[2], y + cos(a) * L, z + sin(a) * L, REST.fe.l, REST.ti.l, 1), sp = t => rz(atan2(x - H[0], H[1] - y) * t);
    put(fe, mm(sp(.7), rx(-(r.t1 - REST.fe.t))), H); T[fe + 1] = joint(fe + 1, fe); R[fe + 1] = mm(sp(.9), rx(-(r.t2 - REST.ti.t))); T[fe + 2] = joint(fe + 2, fe + 1); R[fe + 2] = rx(-(atan2(-sin(a), cos(a)) - REST.mt.t)); T[fe + 3] = joint(fe + 3, fe + 2); R[fe + 3] = rx((st.down ? 62 * ss(.60, 1, st.u) : mix(62, 12, ss(0, .35, w)) * (1 - ss(.7, .95, w)) + (a / D > 55 ? (a / D - 55) : 0)) * D * k);
    if (info) info[name] = { down: st.down, n: st.n, u: st.u, w, p: [T[fe + 3][0], T[fe + 3][1], T[fe + 3][2]], want: [x, y, z] };
  }
  put(35, [1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]);
  for (let b = 0; b < NBONE; b++) { const r = R[b], t = T[b], j = JOINT[b], q = mv(r, j), i = b * 12; out[i] = r[0]; out[i + 1] = r[1]; out[i + 2] = r[2]; out[i + 3] = t[0] - q[0]; out[i + 4] = r[3]; out[i + 5] = r[4]; out[i + 6] = r[5]; out[i + 7] = t[1] - q[1]; out[i + 8] = r[6]; out[i + 9] = r[7]; out[i + 10] = r[8]; out[i + 11] = t[2] - q[2]; }
  if (info) { info.R = R; info.T = T; }
  return out;
}
