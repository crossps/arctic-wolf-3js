// the wolf at rest: bones, flesh and coat. y up, z ahead, x to its left, metres. Used by tools/bake_wolf.mjs and by the page.
export const B = { pelvis: 0, l1: 1, l2: 2, thorax: 3, chest: 4, n1: 5, n2: 6, head: 7, jaw: 8, earL: 9, earR: 10, t1: 11, t2: 12, t3: 13, t4: 14, t5: 15, t6: 16,
  scL: 17, huL: 18, raL: 19, mcL: 20, pfL: 21, scR: 22, huR: 23, raR: 24, mcR: 25, pfR: 26, feL: 27, tiL: 28, mtL: 29, phL: 30, feR: 31, tiR: 32, mtR: 33, phR: 34 };
export const NBONE = 36;
const J = []; const set = (b, x, y, z) => { J[b] = [x, y, z]; };
set(B.pelvis, 0, .655, -.40); set(B.l1, 0, .672, -.27); set(B.l2, 0, .678, -.13); set(B.thorax, 0, .668, .02); set(B.chest, 0, .655, .19);
set(B.n1, 0, .650, .33); set(B.n2, 0, .715, .44); set(B.head, 0, .790, .545); set(B.jaw, 0, .770, .600); set(B.earL, .050, .858, .566); set(B.earR, -.050, .858, .566);
[[.640, -.500], [.590, -.565], [.530, -.620], [.465, -.665], [.400, -.700], [.335, -.725]].forEach((p, i) => set(B.t1 + i, 0, p[0], p[1]));
for (const [s, o] of [[1, 0], [-1, 5]]) { set(B.scL + o, s * .048, .700, .215); set(B.huL + o, s * .085, .520, .350); set(B.raL + o, s * .082, .385, .205); set(B.mcL + o, s * .076, .150, .230); set(B.pfL + o, s * .076, .046, .268); }
for (const [s, o] of [[1, 0], [-1, 4]]) { set(B.feL + o, s * .068, .600, -.425); set(B.tiL + o, s * .092, .402, -.300); set(B.mtL + o, s * .080, .215, -.475); set(B.phL + o, s * .080, .046, -.432); }
J[35] = [0, 0, 0];
export const JOINT = J;
export const PARENT = []; PARENT[B.thorax] = -1; PARENT[B.l2] = B.thorax; PARENT[B.l1] = B.l2; PARENT[B.pelvis] = B.l1; PARENT[B.chest] = B.thorax; PARENT[B.n1] = B.chest; PARENT[B.n2] = B.n1; PARENT[B.head] = B.n2; PARENT[B.jaw] = PARENT[B.earL] = PARENT[B.earR] = B.head;
PARENT[B.t1] = B.pelvis; for (let i = 1; i < 6; i++) PARENT[B.t1 + i] = B.t1 + i - 1;
for (const o of [0, 5]) { PARENT[B.scL + o] = B.chest; for (let i = 1; i < 5; i++) PARENT[B.scL + o + i] = B.scL + o + i - 1; }
for (const o of [0, 4]) { PARENT[B.feL + o] = B.pelvis; for (let i = 1; i < 4; i++) PARENT[B.feL + o + i] = B.feL + o + i - 1; }
PARENT[35] = -1;

export const M = { coat: 0, nose: 1, rim: 2, mouth: 3, pad: 4, ear: 5 };
/* a piece of flesh: bone (or chain), a capsule a..e with radii, blend k, squash sx sy sz (above 1 is thinner that way)
   coat: L length, up0 and up1 the angle off the skin at root and tip (degrees), c the way it lies, d density, w hair width (mm), q cream, g grey */
const P = (b, a, e, r0, r1, k, o = {}) => ({ b, a, e, r0, r1, k, sx: 1, sy: 1, sz: 1, m: M.coat, L: .05, up0: 48, up1: 18, c: [0, -.2, -1], d: 1, w: .55, q: .25, g: 0, cut: 0, ...o });
const spine = { chain: [B.pelvis, B.l1, B.l2, B.thorax, B.chest], axis: 2 }, neck = { chain: [B.chest, B.n1, B.n2, B.head], along: true };
const flip = b => typeof b !== 'number' ? b : b >= B.scL && b <= B.pfL ? b + 5 : b >= B.feL && b <= B.phL ? b + 4 : b === B.earL ? B.earR : b;
const mir = l => l.map(p => ({ ...p, b: flip(p.b), a: [-p.a[0], p.a[1], p.a[2]], e: [-p.e[0], p.e[1], p.e[2]], c: typeof p.c === 'string' ? p.c : [-p.c[0], p.c[1], p.c[2]] }));
const both = l => [...l, ...mir(l)];

const body = [
  P(spine, [0, .578, .230], [0, .592, -.02], .134, .122, .06, { sx: 1.26, L: .048, c: [0, -.42, -1], q: .12 }),                       // ribs
  P(spine, [0, .672, .240], [0, .652, -.06], .062, .056, .09, { L: .074, up0: 50, up1: 18, c: [0, -.10, -1], q: .46, g: .90, w: .62 }),   // withers and saddle
  P(spine, [0, .606, -.04], [0, .626, -.29], .106, .082, .07, { sx: 1.18, L: .046, c: [0, -.48, -1], q: .10 }),                        // belly, tucked
  P(spine, [0, .650, -.08], [0, .640, -.38], .055, .054, .07, { L: .058, c: [0, -.08, -1], q: .44, g: .72, w: .6 }),                   // loin
  P(B.pelvis, [0, .612, -.35], [0, .588, -.465], .092, .072, .07, { L: .052, c: [0, -.45, -1], q: .34, g: .30 }),                       // croup
  P(B.chest, [0, .538, .280], [0, .590, .325], .068, .078, .09, { L: .074, up0: 48, up1: 12, c: [0, -1, -.25], q: .05 }),              // breast
  P(neck, [0, .640, .270], [0, .775, .515], .108, .076, .08, { sx: 1.08, L: .094, up0: 56, up1: 22, c: [0, -.46, -.88], q: .30, g: .38, w: .62 }),  // neck and ruff
  P(neck, [0, .575, .325], [0, .712, .510], .078, .060, .07, { L: .094, up0: 46, up1: 12, c: [0, -.95, -.35], q: .04 }),               // throat
];
const fore = [
  P(B.scL, [.056, .665, .205], [.086, .525, .335], .050, .054, .08, { sx: 1.28, L: .046, up0: 38, c: [0, -.60, -.80], q: .16, g: .12 }),
  P(B.huL, [.088, .525, .342], [.083, .400, .215], .052, .041, .07, { sx: 1.18, L: .036, up0: 34, up1: 12, c: [0, -.80, -.62], q: .14 }),
  P(B.huL, [.074, .600, .180], [.082, .420, .190], .048, .034, .07, { sx: 1.25, L: .040, up0: 36, up1: 12, c: [0, -.80, -.60], q: .12 }),
  P(B.raL, [.083, .392, .205], [.080, .310, .215], .040, .0325, .045, { L: .025, up0: 32, up1: 12, c: [0, -1, -.12], d: 1.1, w: .45, q: .16 }),
  P(B.raL, [.080, .310, .215], [.076, .160, .229], .0315, .0200, .03, { sx: 1.06, L: .018, up0: 32, up1: 12, c: [0, -1, -.05], d: 1.3, w: .42, q: .22 }),
  P(B.mcL, [.076, .152, .229], [.076, .066, .262], .0225, .0245, .02, { sx: .88, L: .015, up0: 32, up1: 12, c: [0, -1, .25], d: 1.4, w: .4, q: .2 }),
  ...[[-.034, .268, .288, .0150], [-.0125, .276, .315, .0165], [.0125, .276, .315, .0165], [.034, .268, .288, .0150]].map(([x, z0, z1, r]) => P(B.pfL, [.076 + x * .8, .042, z0], [.076 + x * 1.08, .022, z1], r + .003, r, .008, { L: .0105, up0: 30, up1: 10, c: [0, -.3, 1], d: 1.7, w: .36, q: .2 })),
  P(B.pfL, [.076, .030, .262], [.076, .020, .284], .030, .026, .012, { sx: .82, sy: 1.3, L: .010, c: [0, -.5, 1], d: 1.4, w: .36, q: .2 }),
];
const hind = [
  P(B.feL, [.066, .600, -.415], [.090, .440, -.318], .096, .058, .08, { sx: 1.42, L: .040, up0: 36, up1: 14, c: [0, -.62, -.80], q: .2, g: .06 }),
  P(B.feL, [.066, .570, -.480], [.084, .420, -.392], .054, .038, .08, { sx: 1.35, L: .054, up0: 38, up1: 10, c: [0, -.80, -.62], q: .08 }),                      // breeches
  P(B.tiL, [.092, .415, -.305], [.084, .290, -.405], .051, .030, .07, { sx: 1.22, L: .026, up0: 28, up1: 14, c: [0, -.78, -.60], d: 1.1, w: .48, q: .18 }),
  P(B.tiL, [.084, .290, -.405], [.080, .225, -.470], .029, .0195, .035, { L: .0175, up0: 28, up1: 12, c: [0, -.80, -.58], d: 1.3, w: .42, q: .22 }),
  P(B.tiL, [.087, .360, -.395], [.080, .232, -.492], .024, .0105, .02, { sx: 1.2, L: .017, up0: 28, up1: 8, c: [0, -.85, -.5], d: 1.2, w: .44, q: .2 }),       // tendon
  P(B.mtL, [.080, .222, -.486], [.080, .200, -.474], .0185, .0185, .015, { L: .015, up0: 32, c: [0, -1, 0], d: 1.3, w: .4, q: .24 }),
  P(B.mtL, [.080, .205, -.474], [.080, .064, -.436], .0185, .0215, .02, { sx: .94, L: .0145, up0: 30, up1: 12, c: [0, -1, .2], d: 1.4, w: .4, q: .22 }),
  ...[[-.030, -.432, -.414, .0140], [-.0115, -.424, -.390, .0155], [.0115, -.424, -.390, .0155], [.030, -.432, -.414, .0140]].map(([x, z0, z1, r]) => P(B.phL, [.080 + x * .8, .040, z0], [.080 + x * 1.08, .021, z1], r + .003, r, .008, { L: .0105, up0: 30, up1: 10, c: [0, -.3, 1], d: 1.7, w: .36, q: .2 })),
  P(B.phL, [.080, .029, -.440], [.080, .020, -.418], .027, .024, .012, { sx: .84, sy: 1.3, L: .010, c: [0, -.5, 1], d: 1.4, w: .36, q: .2 }),
];
const tail = []; for (let i = 0; i < 6; i++) { const a = J[B.t1 + i], e = i < 5 ? J[B.t1 + i + 1] : [0, .275, -.742]; tail.push(P(B.t1 + i, a, e, [.044, .036, .029, .023, .018, .013][i], [.036, .029, .023, .018, .013, .009][i], i ? .0035 : .06, { L: [.064, .080, .094, .098, .092, .078][i], up0: 44, up1: 14, c: [0, e[1] - a[1], e[2] - a[2]], d: 1.15, w: .62, q: .22, g: i > 3 ? .35 : i === 1 ? .3 : .08 })); }

// the head, mouth a little open at rest so that panting never stretches it far
const face = { c: 'nose', w: .34, d: 2.0, q: .2 }, hp = (a, e, r0, r1, k, o) => P(B.head, a, e, r0, r1, k, { ...face, ...o }), jp = (a, e, r0, r1, k, o) => P(B.jaw, a, e, r0, r1, k, { ...face, q: .03, ...o });
/* the eye: a ball under an almond of lids. look: out of the socket; out: towards the outer corner, which sits higher; up: across both */
const unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, crossv = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const look = unit([.56, .22, .80]), out = (() => { const o = [.74, .50, -.50], d = o[0] * look[0] + o[1] * look[1] + o[2] * look[2]; return unit(o.map((v, i) => v - look[i] * d)); })();
export const EYE = { p: [.0262, .8085, .6700], r: .0142, look, out, up: crossv(look, out), a: .0130, hi: .0050, lo: .0054 };
/** 1 on the edge of the lids, growing outwards; u towards the outer corner, v up */
export const almond = (u, v) => { const x = u / EYE.a, h = v > 0 ? EYE.hi : EYE.lo, skew = v > 0 ? .22 : -.18, y = v / (h * (1 + skew * -x)); return Math.pow(Math.pow(Math.abs(x), 1.55) + Math.pow(Math.abs(y), 1.75), 1 / 1.65); };
const head = [
  hp([0, .812, .560], [0, .818, .602], .0560, .0500, .03, { sx: .96, L: .034, up0: 38, up1: 12, d: 1.7, w: .42, g: .42, q: .42 }),        // braincase
  hp([0, .8170, .622], [0, .8075, .675], .0450, .0290, .03, { sx: .92, L: .0140, up0: 24, up1: 8, g: .40, q: .40 }),                         // brow
  hp([0, .7885, .668], [0, .7840, .772], .0300, .0245, .018, { sx: 1.18, sy: 1.02, L: .0085, up0: 22, up1: 7, d: 2.6, w: .28, q: .34, g: .10 }), // muzzle
  ...both([
    hp([.040, .7860, .598], [.0275, .7800, .672], .0340, .0215, .03, { L: .040, up0: 40, up1: 16, d: 1.7, w: .42, q: .08 }),                  // cheek
    hp([.050, .7760, .562], [.046, .7560, .588], .0340, .0260, .04, { L: .088, up0: 64, up1: 38, c: [.62, -.50, -.60], d: 1.5, w: .52, q: .10, g: .10 }), // the fan of the ruff behind it
    hp([.0140, .7690, .690], [.0108, .7680, .780], .0175, .0150, .012, { L: .0070, up0: 24, up1: 8, d: 2.6, w: .28, q: .03 }),                // lips
    hp([.0240, .8275, .668], [.0350, .8285, .652], .0105, .0115, .014, { L: .012, up0: 30, up1: 12, d: 2.2, w: .32, q: .06 }),                // brow ridge, pale
    P({ pair: [B.head, B.jaw, .55] }, [.0285, .7660, .630], [.0200, .7590, .692], .0185, .0110, .016, { ...face, L: .022, up0: 32, up1: 12, d: 1.9, w: .36, q: .03 }), // corner of the mouth
  ]),
];
const jaw = [
  ...both([jp([.028, .752, .620], [.0100, .7205, .750], .0175, .0108, .012, { L: .012, up0: 28, up1: 10, w: .32 })]),
  jp([0, .7190, .735], [0, .7175, .762], .0120, .0110, .010, { L: .0075, up0: 26, up1: 10, d: 2.2, w: .30 }),
  jp([0, .742, .600], [0, .7180, .735], .0280, .0150, .02, { L: .030, up0: 34, up1: 12, d: 1.6, w: .4 }),
];
const cuts = [
  P(B.head, [0, .7430, .712], [0, .7400, .840], .0125, .0190, .006, { sx: .52, m: M.mouth, cut: 1, d: 0 }),          // the open mouth
  ...both([P(B.head, [.0098, .7935, .8100], [.0078, .7915, .8010], .0040, .0026, .0028, { m: M.nose, cut: 1, d: 0 }), P(B.head, [.0128, .7905, .8060], [.0155, .7895, .7985], .0020, .0015, .002, { m: M.nose, cut: 1, d: 0 })]), // nostrils and their slits
];
const nose = [P(B.head, [.0052, .7925, .7945], [-.0052, .7925, .7945], .0110, .0110, .004, { sy: .98, m: M.nose, L: 0, d: 0 }), P(B.head, [0, .7830, .7950], [0, .7755, .7930], .0026, .0016, .003, { m: M.nose, L: 0, d: 0 })];
// the ears are shells, rolled at the root and opening upwards: a place on one from height u (0..1) and across v (-1..1), before the skull is grown
export const EAR = { H: .092, W: .0375 };
export function earAt(u, v, t) { const w = EAR.W * Math.pow(Math.max(0, 1 - Math.pow(u, 2.3)), .80) * (1 - .10 * Math.exp(-u * 9)) + .0004, F = 1.75 - 1.02 * Math.pow(u, .65), rho = w / Math.sin(Math.min(F, 1.5708)) + t, a = v * F, x = Math.sin(a) * rho, f = (1 - Math.cos(a)) * (rho - t) * .92 - t * Math.cos(a), lean = .020 * u + .006 * u * u; return [.0455 + x * .93 + lean + f * .28, .842 + u * EAR.H - x * .10 - f * .10, .553 - .010 * u + .012 * u * u + f * .95 + x * -.22]; }
export const FLESH = [...body, ...both(fore), ...both(hind), ...tail, ...head, ...jaw, ...nose, ...cuts];
export const NOSE = [0, .790, .803];

// longer in the leg: the trunk rides higher and everything between paw and elbow stretches
const tall = y => y < .06 ? y : y < .385 ? .06 + (y - .06) * (1 + .038 / .325) : y + .038;
// a wolf carries a big head: everything on the skull grows about its hinge
const HS = 1.17, HO = [...JOINT[B.head]]; export const HEAD_SCALE = HS; export const grow = p => p.map((v, i) => HO[i] + (v - HO[i]) * HS + (i === 1 ? .038 : 0));
const skullBone = b => b === B.head || b === B.jaw || b === B.earL || b === B.earR || !!b.pair;
for (const p of FLESH) if (skullBone(p.b)) { p.a = grow(p.a); p.e = grow(p.e); p.r0 *= HS; p.r1 *= HS; p.k *= HS; } else { p.a = [p.a[0], tall(p.a[1]), p.a[2]]; p.e = [p.e[0], tall(p.e[1]), p.e[2]]; }
for (let b = 0; b < 35; b++) J[b] = b === B.jaw || b === B.earL || b === B.earR ? grow(J[b]) : [J[b][0], tall(J[b][1]), J[b][2]];
EYE.p = grow(EYE.p); for (const k of ['r', 'a', 'hi', 'lo']) EYE[k] *= HS; NOSE.splice(0, 3, ...grow(NOSE)); export const TAILTIP = [0, tall(.275), -.742];
