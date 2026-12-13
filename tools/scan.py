"""python tools/scan.py film.mp4 [--loop]   flashes (swings of brightness over a tenth, how many in any second), frames that stick out from both neighbours, and the loop's seam"""
import subprocess, sys, numpy as np
f = sys.argv[1]; W, H = 96, 54; fps = eval(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', f], text=True).strip())
a = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-vf', 'scale=%d:%d:flags=area' % (W, H), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']), np.uint8).reshape(-1, H, W, 3).astype(float) / 255; lin = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); Y = lin @ [.2126, .7152, .0722]; n = len(Y); print(n, 'frames at', fps)
# general flashes as in WCAG: a pair of opposing changes of 10% or more of full brightness, darker side under .80, over a quarter of the picture
tiles = Y.reshape(n, 6, 9, 8, 12).mean((2, 4)).reshape(n, -1); ev = [[] for _ in range(tiles.shape[1])]
for k in range(tiles.shape[1]):
    y = tiles[:, k]; ref = y[0]; d = 0
    for i in range(1, n):
        if d >= 0 and y[i] > ref and d: ref = y[i]
        elif d <= 0 and y[i] < ref and d: ref = y[i]
        if abs(y[i] - ref) >= .10 and min(y[i], ref) < .80:
            s = np.sign(y[i] - ref)
            if s != d: ev[k].append((i, s))
            d = s; ref = y[i]
worst = (0, 0); w = int(round(fps))
for i in range(0, n, max(1, w // 10)):
    c = sorted((sum(1 for e in q if i <= e[0] < i + w) for q in ev), reverse=True); v = c[len(c) // 4] / 2
    if v > worst[0]: worst = (v, i / fps)
print('worst second: %.1f flashes over a quarter of the picture, from %.2f s (limit 3)' % worst)
d1 = np.abs(np.diff(a, axis=0)).mean((1, 2, 3)); d2 = np.abs(a[2:] - a[:-2]).mean((1, 2, 3)); odd = np.minimum(d1[:-1], d1[1:]) - d2; i = np.argsort(-odd)[:8]; print('frames unlike both neighbours:', ', '.join('%.2fs %.4f' % ((j + 1) / fps, odd[j]) for j in i))
med = np.array([np.median(d1[max(0, j - 12):j + 13]) for j in range(len(d1))]); r = d1 / (med + .004); i = np.argsort(-r)[:10]; print('jumps against the second around them:', ', '.join('%.2fs x%.1f (%.3f)' % ((j + 1) / fps, r[j], d1[j]) for j in sorted(i)))
if '--loop' in sys.argv: e = np.abs(a[0] - a[-1]).mean(); print('last to first %.4f, steps beside it %.4f %.4f' % (e, d1[-1], d1[0]))
m = Y.mean((1, 2)); print('brightness each second:', ' '.join('%.2f' % m[int(s * fps)] for s in range(int(n / fps))))
