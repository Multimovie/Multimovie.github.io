# MultiMovies: Curved Catalog Archive (Modified Recreation Prompt)

Rebuild the **MultiMovies Android** website (`multimovie.github.io`) as a single-screen tactile **3D curved poster & VHS archive** pairing warm off-white paper aesthetics (`#ECE8E0` / `#F3F0EA` / `#141414` / `#1F3FB0`) with real bundled posters (`assets/posters/`), multi-source resolution matching (`HDPlay4u`, `MovieNation`, `MultiMovies`), and live GitHub APK release synchronization (`v3.20`).

## Architecture & Visual Rules

- **Single-screen curved shelf:** Across the vertical middle (`--cy: 41%` desktop, `43%` phones), 36 virtual tape boxes (12 real chronological MultiMovies titles rendered 3x) sit on a shallow 3D arc receding into depth (`perspective: 1400px`). Neighboring spines turn toward the center, sink slightly to form a curved bowl, pack tighter in screen space, and darken progressively via `--shade`.
- **Active center cover:** The active tape pivots `90°` smoothly in 3D so its framed front poster cover faces the viewer over an elliptical floor shadow, paired with a `42px` lower-left cobalt play ring and subtle pointer parallax tilt.
- **Background halftone typography:** Two fixed vertical English columns (`MULTI` left at `2.4vw, 14vh`; `MOVIES` right at `2.4vw, 10vh`) in `Inter Tight 800` dotted with a `3px` halftone radial screen and pale cobalt wash.
- **Caption, Hero APK CTA & timeline:** Directly beneath the cover sit WAAPI mask-slid title lines (`Inter Tight 600`), source/quality subtitle, cobalt rule, year + genre + provider count line, a direct **`DOWNLOAD APK · v3.20`** primary action button alongside `RELEASE INFO`, flanking prev/next arrow buttons, and a clickable timeline ruler spanning `2004–2026` with a smooth-gliding cobalt dot.
- **Detail sheets & ink blot reveal:** Clicking the active cover expands an off-white paper sheet (`--sheet: #F3F0EA`) out of the cover's `getBoundingClientRect()` via `clip-path: inset(...)` over `1050ms` (`cubic-bezier(.76,0,.18,1)`). Inside, an SVG-clipped poster (`feTurbulence` + `feDisplacementMap` scale `120`) bleeds in through 7 staggered white circles alongside full multi-source rankings (`HDPlay4u` > `MovieNation` > `MultiMovies`), synopsis, and a direct `Download APK` CTA.
- **Top bar sheets:** `CATALOG · 126`, `SOURCES`, and `APK · v3.20` (plus the burger button) expand matching archival sheets from the top bar for browsing all `126` catalog titles, reading AdBlocker & provider ranking rules, and downloading/verifying the live GitHub Release APK (`12.4 MB / 12,978,541 bytes`, SHA-256 copy).
- **Zero opacity fades:** All motion runs inside one `requestAnimationFrame` spring loop (`k = 5.2` release / `18` drag, `1 - e^(-k*dt)`) and Web Animations API mask/clip/scale reveals, respecting `@media (prefers-reduced-motion: reduce)`.

## Palette, Grain & Typography Tokens

```css
--paper: #ECE8E0;
--sheet: #F3F0EA;
--ink: #141414;
--muted: #6D6A63;
--cobalt: #1F3FB0;
--rule: rgba(20, 20, 20, .9);
--ease: cubic-bezier(.2, .8, .2, 1);
--H: min(47vh, 33vw);   /* min(68vw, 40svh) on <= 767px */
--cy: 41%;              /* 43% on <= 767px */
```

- **Paper grain:** Fixed full-screen layer (`z-index: 40`, `pointer-events: none`, `mix-blend-mode: multiply`, `opacity: 0.6`), `220px` SVG `feTurbulence` `fractalNoise` (`baseFrequency=".85"`, `3` octaves, stitched) + `feColorMatrix`.
- **Fonts:** `Inter Tight` (500, 600, 800) + `Newsreader` (400 roman & italic). English-only labels throughout.

## Curated 12-Title Chronological Shelf (`2004–2026`)

Each `.sp` spine renders weathered vertical tape typography + micro top poster vignette on aged cardstock tones; each `.cv` front cover frames the real `assets/posters/*` artwork inside a sleeve border with provider + resolution stamp. Default launch focuses on index `9` (`How to Rob a Bank`, `2026`, 3-source showcase).

| # | id | Title | Year | Genre / Kind | Top Source & Quality | Poster Asset |
|---|---|---|---|---|---|---|
| 0 | `catalog-7` | Koffee with Karan | 2004 | Talk Show | MultiMovies | `assets/posters/catalog-007.jpg` |
| 1 | `catalog-55` | Mr. & Mrs. Smith | 2005 | Action · Movie | HDPlay4u · 1080p | `assets/posters/catalog-055.jpg` |
| 2 | `catalog-81` | Before I Go to Sleep | 2014 | Thriller · Movie | MovieNation · 1080p HD (+1) | `assets/posters/p43.webp` |
| 3 | `catalog-6` | Dark | 2017 | Sci-Fi · Series | HDPlay4u · 1080p (+1) | `assets/posters/catalog-006.jpg` |
| 4 | `catalog-52` | Mr. Robot | 2019 | Thriller · Series | HDPlay4u · 1080p | `assets/posters/catalog-052.jpg` |
| 5 | `catalog-78` | Spider-Man: No Way Home | 2021 | Action · Movie | HDPlay4u · 1080p | `assets/posters/catalog-078.jpg` |
| 6 | `catalog-68` | Peaky Blinders | 2022 | Crime · Series | HDPlay4u · 1080p | `assets/posters/catalog-068.jpg` |
| 7 | `catalog-83` | Month of Madhu | 2023 | Drama · Movie | MovieNation · 1080p HD | `assets/posters/p32.webp` |
| 8 | `catalog-14` | The Luminous Life | 2025 | Drama · Movie | MultiMovies | `assets/posters/catalog-014.jpg` |
| 9 | `catalog-3` | How to Rob a Bank | 2026 | Crime · Movie | HDPlay4u · 1080p (3 sources) | `assets/posters/p17.webp` |
| 10 | `catalog-5` | Eetha | 2026 | Drama · Movie | MovieNation · 1080p HD (+1) | `assets/posters/p02.webp` |
| 11 | `catalog-9` | Scene | 2026 | Thriller · Movie | HDPlay4u · 4K (3 sources) | `assets/posters/p04.webp` |
