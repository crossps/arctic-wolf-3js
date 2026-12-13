"""The film's darkroom.  python tools/studio.py still T[,T..] [--w 1280 --spp 8 --js "look.az=30" --sheet x.jpg]
                          python tools/studio.py shots "js 1" "js 2" ...      one picture per line of JS
                          python tools/studio.py clip T0 T1 out.mp4 [--w 1920 --spp 12 --step 1]     in chunks: run it again to go on where it stopped
                          python tools/studio.py serve"""
import argparse, base64, http.server, io, json, os, sys, threading, time, mimetypes
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); WEB = os.path.join(ROOT, 'web')
mimetypes.add_type('text/javascript', '.js')
class Desk(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'; take = None
    def log_message(self, *a): pass
    def reply(self, code, body=b'', kind='text/plain'):
        self.send_response(code); self.send_header('Content-Type', kind); self.send_header('Content-Length', str(len(body))); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        rel = self.path.split('?')[0].lstrip('/') or 'index.html'; full = os.path.realpath(os.path.join(WEB, rel))
        if not full.startswith(os.path.realpath(WEB) + os.sep) or not os.path.isfile(full): return self.reply(404)
        with open(full, 'rb') as f: self.reply(200, f.read(), mimetypes.guess_type(full)[0] or 'application/octet-stream')
    def do_POST(self):
        n = int(self.headers['Content-Length']); body = self.rfile.read(n)
        if self.take and len(body) == n: self.take(body); self.reply(200)
        else: self.reply(500)
def desk(take=None, port=0):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', port), type('D', (Desk,), {'take': staticmethod(take) if take else None})); s.daemon_threads = True; threading.Thread(target=s.serve_forever, daemon=True).start(); return s, 'http://127.0.0.1:%d/' % s.server_address[1]
def open_page(pw, url, w, spp, scene, extra=''):
    scene, _, more = scene.partition('+'); extra += '&' + more if more else ''
    b = pw.chromium.launch(channel='msedge', headless=True, args=['--use-angle=vulkan', '--enable-features=Vulkan', '--ignore-gpu-blocklist', '--disable-gpu-watchdog', '--force-color-profile=srgb'])
    p = b.new_page(); seen = []
    def said(m):
        if m.type in ('error', 'warning') and len(seen) < 8: seen.append(1); print('[page]', m.text[:1800])
    p.on('console', said); p.on('pageerror', lambda e: print('[error]', str(e)[:1500])); p.goto(url + '?w=%d&spp=%d&scene=%s%s' % (w, spp, scene, extra)); p.wait_for_function('window.film||window.filmError', timeout=180000)
    if p.evaluate('window.filmError||null'): raise SystemExit(1)
    return b, p
SNAP = "n => { film.frame(n); film.r.setRenderTarget(null); return document.getElementById('c').toDataURL('image/png'); }"
def clip(a):
    import subprocess; from playwright.sync_api import sync_playwright
    t0, t1, out = float(a.what[0]), float(a.what[1]), os.path.abspath(a.what[2]); H = a.w * 9 // 16; fps = 60 // a.step; frames = list(range(round(t0 * 60), round(t1 * 60), a.step)); CH = 90; box = os.path.join(ROOT, 'work', 'chunks', '%s_%d_%d_%d' % (a.scene, a.w, a.spp, a.step)); os.makedirs(box, exist_ok=True); os.makedirs(os.path.dirname(out), exist_ok=True)
    todo = [(os.path.join(box, 'c%05d_%d.mkv' % (frames[i], len(frames[i:i + CH]))), frames[i:i + CH]) for i in range(0, len(frames), CH)]
    if a.fresh:
        for f, _ in todo:
            if os.path.exists(f): os.remove(f)
    left = [q for q in todo if not os.path.exists(q[0])]; pipe = {}; s, u = desk(lambda body: pipe['p'].stdin.write(body)); done = 0; n = sum(len(q[1]) for q in left); t = time.time()
    while left:
        with sync_playwright() as pw:
            b, p = open_page(pw, u, a.w, a.spp, a.scene); p.set_default_timeout(0)
            if a.js: p.evaluate('() => { const look = film.look, L = film.L; %s }' % a.js)
            for k in range(8):
                if not left: break
                f, fr = left[0]; tmp = f[:-4] + '.part.mkv'; pipe['p'] = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '%dx%d' % (a.w, H), '-r', str(fps), '-i', '-', '-vf', 'vflip', '-c:v', 'libx264rgb', '-qp', '0' if a.final else '8', '-preset', 'ultrafast', tmp], stdin=subprocess.PIPE)
                for q in range(0, len(fr), 10): p.evaluate('async ([l,u]) => { for (const n of l) await film.ship(n,u); }', [fr[q:q + 10], u + 'frame'])
                pipe['p'].stdin.close()
                if pipe['p'].wait() != 0: raise SystemExit('ffmpeg failed')
                os.replace(tmp, f); left.pop(0); done += len(fr); print('%d/%d %.2fs a frame' % (done, n, (time.time() - t) / done), flush=True)
            b.close()
    lst = os.path.join(box, 'list.txt'); open(lst, 'w', encoding='utf-8').write(''.join("file '%s'\n" % f.replace('\\', '/') for f, _ in todo))
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst] + ['-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', str(a.crf), '-preset', 'slow', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart'] + [out]
    subprocess.run(cmd, check=True); print(out)
def main():
    from playwright.sync_api import sync_playwright; from PIL import Image, ImageDraw
    a = argparse.ArgumentParser(); a.add_argument('cmd'); a.add_argument('what', nargs='*'); a.add_argument('--w', type=int, default=1280); a.add_argument('--spp', type=int, default=8); a.add_argument('--scene', default='film'); a.add_argument('--js', default=''); a.add_argument('--sheet', default='sheet.jpg'); a.add_argument('--cols', type=int, default=3); a.add_argument('--tw', type=int, default=640); a.add_argument('--step', type=int, default=1); a.add_argument('--crf', type=int, default=16); a.add_argument('--fresh', action='store_true'); a.add_argument('--final', action='store_true'); a = a.parse_args()
    if a.cmd == 'clip': return clip(a)
    if a.cmd == 'serve':
        s, u = desk(port=int(a.what[0]) if a.what else 0); print(u); threading.Event().wait()
    out = os.path.join(ROOT, 'work', 'look'); os.makedirs(out, exist_ok=True); s, u = desk(); jobs = [(0, j, '%d' % i) for i, j in enumerate(a.what)] if a.cmd == 'shots' else [(round(float(t) * 60), '', t) for t in ','.join(a.what).split(',')]
    with sync_playwright() as pw:
        t0 = time.time(); b, p = open_page(pw, u, a.w, a.spp, a.scene); print('ready %.1fs' % (time.time() - t0), p.evaluate('film.gpu')); pics = []
        if a.js: p.evaluate('() => { const look = film.look, L = film.L; %s }' % a.js)
        for n, js, name in jobs:
            t1 = time.time()
            if js: p.evaluate('() => { const look = film.look, L = film.L; %s }' % js)
            im = Image.open(io.BytesIO(base64.b64decode(p.evaluate(SNAP, n).split(',')[1]))).convert('RGB'); im.save(os.path.join(out, a.sheet.rsplit('.', 1)[0] + '_' + name + '.png')); pics.append(im); print(name, '%.2fs' % (time.time() - t1))
        b.close()
    c = min(a.cols, len(pics)); th = a.tw * 9 // 16; sh = Image.new('RGB', (c * a.tw, -(-len(pics) // c) * th))
    for i, im in enumerate(pics): sh.paste(im.resize((a.tw, th), Image.LANCZOS), (i % c * a.tw, i // c * th))
    sh.save(os.path.join(out, a.sheet), quality=93); print(os.path.join(out, a.sheet))
if __name__ == '__main__': main()
