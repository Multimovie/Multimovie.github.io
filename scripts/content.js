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
    creditsNote: 'Hero motion by Google Flow (Omni 1.2 Flash); cinema architectural scenes by Google Flow (Nano Banana 3); live poster catalogue fetched from MovieNation.',
  },

  nav: [
    { id: 'cinema', label: 'Home' },
    { id: 'rotunda', label: 'Well' },
    { id: 'reel', label: 'Posters' },
    { id: 'pipeline', label: 'Path' },
    { id: 'install', label: 'APK' },
  ],

  hero: {
    headlineTop: 'Twenty posters.',
    headlineEmphasis: 'One well.',
    subtext: 'Descend into MultiMovies for Android — direct MovieNation playback with WebView ad suppression and a 32dp Liquid Glass dock.',
    primaryCta: 'Get APK · v2.7',
    secondaryCta: 'Descend the rotunda',
    footerLeft: '283 KB SIGNED APK',
    footerCenterLead: 'Scroll',
    footerCenterTail: 'To Descend Shaft',
    footerRight: 'ANDROID 5.0+ · API 21',
  },

  rotunda: {
    eyebrow: '01 · Cylindrical Gallery',
    headlineTop: 'Fall down',
    headlineEmphasis: 'the shaft.',
    hudLeft: '32 SCREENS · MOVIENATION LIVE',
    hudPrompt: 'TAP ANY POSTER ON THE CURVED WALL TO PULL IT OFF',
  },

  reel: {
    eyebrow: '02 · Now Playing Catalogue',
    headline: 'Pull any release from the wall.',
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
        body: 'Fetches live poster feeds and direct watch links straight from movienation.bond without third-party aggregators.',
      },
      {
        code: 'LEG 02',
        title: 'Strip Ad & Pop-Up Vectors',
        body: 'Blocks pop-under scripts, betting overlays, and redirect chains before stream embeds paint.',
      },
      {
        code: 'LEG 03',
        title: 'Render Inside Liquid Glass UI',
        body: 'Pins Home, Explore, Search, and Library inside the 32dp translucent thumb-zone dock.',
      },
      {
        code: 'LEG 04',
        title: 'Verify Pushed GitHub APK Updates',
        body: 'Checks GitHub Releases from the in-app Update tab and pulls signed APK builds directly.',
      },
    ],
  },
};
