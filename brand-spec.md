# MultiMovies Website Specification

## Design System
- **Tokens (`styles/tokens.css`)**: Neutral dark obsidian-graphite ramp (`#121214`, `#18181b`, `#1d1d21`, `#25252a`), `1px` neutral hairlines (`rgba(244, 244, 246, 0.08)`), 3 neutral ink levels (`#f4f4f6`, `#a1a1aa`, `#787882`), and 1 muted crimson brand accent (`#d92d3a`), using a strict `4px` spacing ramp and nested border radii (`outer - padding = inner >= 4px`).
- **Typography**: `Plus Jakarta Sans` (weights `400`, `500`, `600`) paired with `JetBrains Mono` (`tabular-nums`) for technical telemetry, file byte counts, and SHA-256 digests.
- **Reference Calibration**: Built from scratch incorporating [unslop](https://github.com/heydamir/unslop) (CC BY 4.0 by `@heydamir`), [taste-skill](https://github.com/Leonxlnx/taste-skill), [open-design](https://github.com/nexu-io/open-design), Launchpad, Recordmee, and Kesai.

## Media Assets
- **Merged Catalog Deck (126 titles, 320x480 WebP/JPEG)**: `assets/posters/p01.webp`–`p48.webp` and `assets/posters/catalog-*.jpg` mapped in `scripts/posters.js`.
- **Android UI Captures**: `assets/screen-home.webp` (`720x1600`), `assets/screen-player.webp` (`1600x720`), `assets/rotunda-chamber.webp` (`1280x720`).
- **Icons**: `assets/app-icon.png`, `assets/app-icon-512.png`.
