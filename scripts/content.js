export const SITE_CONTENT = {
  brand: {
    name: 'MultiMovies',
    kicker: 'Android Cinema Well',
    packageId: 'com.multimovies.app',
    versionFallback: 'v3.11',
    buildFallback: 'Build 24',
    sizeFallback: '311 KB (318,742 bytes)',
    sha256Fallback: '2969c3bcaf5601bff70c0ec37df06d67fd1315050e262f97bd3e790fd66908ad',
    apkUrlFallback: 'https://github.com/munnighosh965-droid/multimovies/releases/download/v3.11/MultiMovies.apk',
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
    eyebrow: 'Poster Well · 126 Titles',
    headlineTop: '126 titles.',
    headlineEmphasis: 'One round wall.',
    subtext: 'Browse movies and shows from HDPlay4u, MultiMovies, and MovieNation. Tap a poster to compare listed sources.',
    primaryCta: 'Get APK · v3.11',
    hudLeft: '80 CURVED SCREENS · MOVIENATION',
    hudPrompt: 'TAP ANY POSTER IN THE RING TO INSPECT',
  },

  reel: {
    eyebrow: '02 · Movies and shows · All sources',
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
        title: 'Browse all three catalogs',
        body: 'Home combines matching titles and recommends a source using its listed resolution.',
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
