# Something Phone

Run `python -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000. Publish `index.html`, `design.html`, `explore.html`, `specs.html`, `configure.html`, `style.css`, `phone.js`, `viewer.js` and `assets/` together. No build step or backend.

The configurator uses illustrative USD pricing and keeps choices in session storage for the current tab. It does not place orders. The horizontal split uses native cross-document View Transitions; browsers without support navigate directly.

## Development

- The 3D viewer uses CSS perspective and `viewer.js` to join the front, back, rails and camera barrels. Drag horizontally to spin, drag vertically with a mouse to tilt, or focus the viewer and use the arrow keys. Vertical touch gestures still scroll the page.

- Run `python test_page.py` with Python Playwright and Chrome installed to check navigation, finish selection, storage pricing, mobile layouts and the spec animations with and without reduced motion. Screenshots go to `.impeccable/review/`.
- `assets/titanium.webp` is an original procedural render. To regenerate it, run `python render.py` with NumPy and Pillow installed. The light strips and perforations are SVG layers in `index.html`.
- Manrope is self-hosted under the SIL Open Font License; see `assets/fonts/OFL.txt`.
