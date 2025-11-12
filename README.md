# Happy Birthday Website

A sweet, single‑page site to wish your partner a happy birthday — with animations, a memories carousel, a cute cake, and confetti.

## Customize
- Edit the name shown: open `index.html` and change the `<span id="name">Sayang</span>` to her name.
- Replace the letter text in the "A Letter To You" section.
- Replace photos: put your images as `photo1.jpg`, `photo2.jpg`, `photo3.jpg` in `assets/images/` and adjust captions or count as you like.
- Background music: add an MP3 at `assets/audio/song.mp3`. If you have a different file name, update the `src` of `#bg-music` in `index.html`.
- Typewriter lines: edit the `LINES` array in `js/script.js`.

### Use a 3D cake (Spline)
This project includes an optional Spline 3D viewer. To use the sprinkle cake you shared or any Spline scene:
1. Open your Spline scene and export a public web URL (Export > Web > Public URL). You should get a link ending with `scene.splinecode`.
2. In `index.html`, find the `<spline-viewer id="splineCake" ...>` tag and set its `data-spline-url` to your `scene.splinecode` URL.
3. Alternatively, update `actualURL` in `init3DCake()` inside `js/script.js` with your URL.
4. The CSS cake will automatically hide when the Spline viewer loads successfully. If offline or the URL is missing, the CSS cake appears as a fallback.

## Run locally
Just open `index.html` in your browser. For best results (and to avoid some autoplay restrictions), use a simple local server.

### Optional: run a local server (Windows PowerShell)
```powershell
# If you have Python installed
python -m http.server 8080
# then open http://localhost:8080
```

## Notes
- The confetti script here is a tiny custom snippet. For fancier confetti, you can swap `js/confetti.min.js` with the popular `canvas-confetti` library and change `window.confetti` usage accordingly.
- The modal "Play Music" button is there to satisfy browser autoplay policies.
- All styles are in `css/style.css`; keep it simple or go wild.
 - The Spline component is loaded from a CDN. If you're offline, you'll see the fallback 2D cake.
