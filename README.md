# MultiMovies Official Website

Mobile-first 3D curved poster wall and `v3.33` APK download page for **MultiMovies for Android** (`com.multimovies.app`), published at [https://multimovie.github.io/](https://multimovie.github.io/).

## Highlights
- **3D gallery ([gallery.js](scripts/gallery.js))** uses Three.js and GSAP ScrollTrigger to carry 126 indexed titles from a curved wall into a filmstrip. Drag in any direction or use the arrow keys and Enter. On touchscreens, swipe on the lower scroll strip or tap Scroll down to reach the reel. Pinch zoom and vertical scrolling remain native. Reduced motion and unavailable WebGL use scrollable HTML galleries.
- **Corner Download APK Button (`index.html`, `styles/main.css`)**: Fixed top-right accent pill (`Download APK v3.33`, hydrated with the live GitHub release tag) accessible across mobile and desktop screens.
- **Interactive Tap-to-Inspect Poster Sheet & Sideways Reel (`#reel`)**: Tap any curved poster or sideways reel card to compare listed stream qualities across providers.
- **Verified v3.33 APK Release (`#install`)**: Synced live with GitHub Releases (`munnighosh965-droid/multimovies`), bundling `v3.33` (`Build 46`, `95.85 MB / 95,845,201 bytes`, SHA-256) and real in-app screenshots.

## Local preview

Run `python -m http.server 8056 --bind 127.0.0.1` from this directory and visit http://127.0.0.1:8056/. No build step is required. Serve the repository root on GitHub Pages. Three.js 0.160.1 and GSAP 3.13.0 are local in `vendor/`. Google Fonts and release metadata use network requests with local fallbacks.
