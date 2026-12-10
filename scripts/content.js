export const SITE_CONTENT = {
  brand: {
    name: 'MultiMovies',
    kicker: 'Android Cinema Well',
    packageId: 'com.multimovies.app',
    versionFallback: 'v2.7',
    buildFallback: 'Build 10',
    sizeFallback: '283 KB (290,070 bytes)',
    sha256Fallback: '91b5290fb64559cd2f3513e1dd405528d38267f06d57082a8bda3d9d30d471ea',
    apkUrlFallback: 'https://github.com/munnighosh965-droid/multimovies/releases/download/v2.7/MultiMovies.apk',
    apiUrl: 'https://api.github.com/repos/munnighosh965-droid/multimovies/releases/latest',
    repoUrl: 'https://github.com/munnighosh965-droid/multimovies',
    sourceUrl: 'https://movienation.bond',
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
    subtext: 'Direct MovieNation playback inside a 32dp Liquid Glass dock for Android — zero redirect traps, zero pop-ups.',
    primaryCta: 'Get APK · v2.7',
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
        title: 'Resolve MovieNation Catalogue',
        body: 'Fetches live poster shelves and direct stream URLs from movienation.bond without third-party scrapers.',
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
