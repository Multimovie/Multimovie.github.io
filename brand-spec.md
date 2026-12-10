# MultiMovies Curved Archive Specification

- **Modified Prompt**: [archive-prompt.md](archive-prompt.md)
- **Design System**: Warm off-white archive paper (`#ECE8E0`), detail sheet paper (`#F3F0EA`), ink (`#141414`), cobalt accent (`#1F3FB0`), and inline SVG `feTurbulence` paper grain.
- **Typography**: `Inter Tight` (500, 600), `Newsreader` (roman & italic 400), `Noto Sans JP` (500 + `800` vertical halftone subset `映画の記憶`).
- **3D Curved Shelf**: Single `requestAnimationFrame` spring loop placing 36 virtual tape spines/covers (`12` real titles from `scripts/posters.js` repeated 3x) along an inverse-scale curved depth arc with bowl drop, neighbor spread, edge shading, pointer proximity cover tilt, WAAPI caption mask slides, and timeline ruler scrubbing (`2004–2026`).
- **Expanding Detail Sheet**: `clip-path` expansion directly out of active poster bounds with 7-circle `feTurbulence`/`feDisplacementMap` ink blot mask reveal, full multi-source rankings (`HDPlay4u`, `MovieNation`, `MultiMovies`), and live GitHub release metadata (`v3.20`).
