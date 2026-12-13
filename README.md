# First Tracks (three.js)

The complete source for a 57-second, 1080p60 looping single-shot film, seen through the eyes of the last wolf in an arctic pack: a frozen forest before sunrise, a red eye in slow motion, a leap into the light over 4,000 caribou, the stampede, an avalanche, and a howl into an ice halo.

Every frame is drawn by your GPU with three.js (WebGL2) from the code in this repo, with no downloaded models, textures or footage. The wolves are built from their anatomy up with about 520,000 hairs each, and the page is a pure function from frame number to picture, so any moment can be opened on its own.

## Run it

Needs Node.js, Python 3, Microsoft Edge, ffmpeg on your PATH and a recent GPU with WebGL2.

```
pip install -r requirements.txt
node tools/bake_wolf.mjs          # anatomy -> skin and hair, into web/bake/ (run this one first)
node tools/bake_deer.mjs          # caribou
node tools/bake_trees.mjs         # forest
node tools/bake_range.mjs         # mountains
node tools/bake_billow.mjs        # avalanche cloud noise
python tools/studio.py serve 8000
```

Open `http://127.0.0.1:8000/?live` to watch it move, or add `w=1920` for the render width. Without `live`, the page waits for a tool to ask it for frames.

## Render it

```
python tools/studio.py still 3.7,16,41.8 --w 1920 --spp 8 --sheet look.jpg            # chosen moments -> work/look/
python tools/studio.py clip 0 57 renders/film.mp4 --w 1920 --spp 10 --crf 13 --final  # all 3,420 frames
python tools/scan.py renders/film.mp4 --loop                                           # flashes, odd frames, the loop seam
```

`clip` works in 1.5-second pieces kept in `work/chunks/` and skips the finished ones, so an interrupted render resumes. After changing the picture, delete the pieces it touches (`cNNNNN` is the first frame) or pass `--fresh`.

## Shot list

| Time | Beat |
|---|---|
| 0 - 2.5 s | Dark frozen forest |
| 2.5 - 5 s | A red eye, in slow motion |
| 5 - 10 s | The pack and the first sun |
| 10 - 14.5 s | The open slope |
| 14.5 - 20.6 s | The leap over the herd, in slow motion |
| 20.6 - 31 s | Stampede |
| 31 - 43 s | The slope cracks and the avalanche comes down |
| 43 - 47.8 s | Alone under the ice halo |
| 47.8 - 51.7 s | The howl |
| 51.7 - 57 s | The alpha runs past, and you fall in behind it: frame 0 |

## Where things are

| File | What it does |
|---|---|
| `web/clock.js` | Film seconds to world seconds (the slow motions) and metres run. |
| `web/scene_film.js` | Paths, camera, light and lens over time. |
| `web/anat.js`, `gait.js`, `wolf.js` | The wolf's body, its gallop and its coat. |
| `web/anat_deer.js`, `flock.js`, `herd.js` | The caribou. |
| `web/world.js`, `forest.js`, `range.js`, `snow.js` | Land, trees, mountains, snow and tracks. |
| `web/slide.js`, `air.js`, `lens.js` | Avalanche, mist, blur, flares and halo. |
| `web/main.js` | Frame number in, picture out. |
| `web/vendor/` | [three.js](https://threejs.org) (MIT). |

## License

MIT, see `LICENSE`.
