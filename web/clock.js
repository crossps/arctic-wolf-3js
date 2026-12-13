// the film's clock: film seconds in, world seconds and metres run out.
import { LIP } from './world.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ss = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
/** smooth through keys [t, v...], never past them */
export function key(K, t, c = 1) { const n = K.length; if (t <= K[0][0]) return K[0][c]; if (t >= K[n - 1][0]) return K[n - 1][c]; let i = 0; while (t > K[i + 1][0]) i++; const h = j => K[j + 1][0] - K[j][0], s = j => (K[j + 1][c] - K[j][c]) / h(j), m = j => { if (j === 0 || j === n - 1) return 0; const a = s(j - 1), b = s(j); return a * b <= 0 ? 0 : 3 * (h(j - 1) + h(j)) / ((2 * h(j) + h(j - 1)) / a + (h(j) + 2 * h(j - 1)) / b); }, H = h(i), u = (t - K[i][0]) / H, a = u * u, b = a * u; return (2 * b - 3 * a + 1) * K[i][c] + (b - 2 * a + u) * H * m(i) + (3 * a - 2 * b) * K[i + 1][c] + (b - a) * H * m(i + 1); }
export const DUR = 57, SEAM = 53, T_LIP = 14.5;
const RATE = [[-6, 1], [2.50, 1], [2.92, .15], [4.62, .15], [5.00, 1.18], [5.6, 1], [14.42, 1], [14.95, .27], [19.75, .27], [20.25, 1], [30.0, 1], [30.35, .30], [30.98, .30], [31.12, 1.1], [31.6, 1], [57, 1]], SPEED = [[-6, 15.8], [33, 15.8], [35, 16.6], [42.6, 16.2], [43.9, 0], [51.15, 0], [51.6, 1.6], [53, 15.8], [57, 15.8]];
export const rate = t => key(RATE, t), speed = t => key(SPEED, t);
const N = 1200 * 6, A = -6, D = (SEAM + 6 - A) / N, Tt = new Float64Array(N + 1), Zt = new Float64Array(N + 1); for (let i = 1; i <= N; i++) { const t = A + (i - .5) * D; Tt[i] = Tt[i - 1] + rate(t) * D; Zt[i] = Zt[i - 1] + rate(t) * speed(t) * D; }
const at = (a, t) => { const u = clamp((t - A) / D, 0, N - 1e-6), i = Math.floor(u); return a[i] + (a[i + 1] - a[i]) * (u - i); }, T0 = at(Tt, 0), Z0 = at(Zt, T_LIP) - (LIP - .5);
/** the last four seconds are the four before the first frame */
export const turn = t => t >= SEAM ? t - DUR : t;
export const world = t => at(Tt, t) - T0, run = t => at(Zt, t) - Z0;
