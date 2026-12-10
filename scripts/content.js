export const SITE_CONTENT = {
  brand: {
    name: 'MultiMovies',
    kicker: 'Android Cinema Well',
    packageId: 'com.multimovies.app',
    versionFallback: 'v3.10',
    buildFallback: 'Build 23',
    sizeFallback: '311 KB (318,742 bytes)',
    sha256Fallback: '1d89aa99b273892bcf5215ebb1284a0d3342f053d1873262cf8b26820fab9e95',
    apkUrlFallback: 'https://github.com/munnighosh965-droid/multimovies/releases/download/v3.10/MultiMovies.apk',
    apiUrl: 'https://api.github.com/repos/munnighosh965-droid/multimovies/releases/latest',
    repoUrl: 'https://github.com/munnighosh965-droid/multimovies',
    sourceUrl: 'https://hdplay4u.tv',
    creditsNote: 'Sanctuary motion by Google Flow (Omni 1.2 Flash); optical imagery by Google Flow (Nano Banana 3); 48 live posters fetched from MovieNation.',
  },

  nav: [
    { id: 'rotunda', label: 'Well' },
    { id: 'reel', label: 'Posters' },
    { id: 'pipeline', label: 'Path' },
    { id: 'install', label: 'APK' },
  ],

  rotunda: {
    eyebrow: 'Live Poster Well · 48 Films',
    headlineTop: '48 films.',
    headlineEmphasis: 'One round wall.',
    subtext: 'Browse featured HDPlay4u movies and series on Home, then tap a poster to watch on Android.',
    primaryCta: 'Get APK · v3.10',
    hudLeft: '80 CURVED SCREENS · MOVIENATION',
    hudPrompt: 'TAP ANY POSTER IN THE RING TO INSPECT',
  },

  reel: {
    eyebrow: '02 · Live MovieNation Catalogue',
    headline: 'Pull any poster off the curve.',
  },

  pipeline: {
    window: [0.06, 0.92],
    maxFilteredPercent: 100,
    eyebrow: '03 · Playback Path',
    headline: 'Request to stream, distilled.',
    steps: [
      {
        code: 'LEG 01',
        title: 'Browse HDPlay4u on Home',
        body: 'Home features HDPlay4u movies and series. Switch sources to browse other catalogs.',
      },
      {
        code: 'LEG 02',
        title: 'Strip Ad & Pop-Up Vectors',
        body: 'Intercepts third-party ad requests and blocks pop-under redirects before embeds load.',
      },
      {
        code: 'LEG 03',
        title: 'Render Inside Liquid Glass UI',
        body: 'Frames Home, Explore, Search, and Library cleanly inside the 32dp thumb-zone dock.',
      },
      {
        code: 'LEG 04',
        title: 'Verify Pushed GitHub APK Updates',
        body: 'Polls GitHub Releases from the built-in Update tab and downloads signed APK upgrades in-app.',
      },
    ],
  },
};
