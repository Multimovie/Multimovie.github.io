export const SITE_CONTENT = {
  brand: {
    name: 'MultiMovies',
    kicker: 'Android Streaming APK',
    packageId: 'com.multimovies.app',
    versionFallback: 'v3.20',
    buildFallback: 'Build 33',
    sizeFallback: '12.4 MB (12,978,541 bytes)',
    sha256Fallback: 'ee712851b5459eb2c2188282f16c33e3bd5f549b1ece68b77af984d58ca0ea84',
    apkUrlFallback: 'https://github.com/munnighosh965-droid/multimovies/releases/download/v3.20/MultiMovies.apk',
    apiUrl: 'https://api.github.com/repos/munnighosh965-droid/multimovies/releases/latest',
    repoUrl: 'https://github.com/munnighosh965-droid/multimovies',
    sourceUrl: 'https://hdplay4u.tv',
    creditsNote: '355 starter posters offline in v3.20; merged catalogs from HDPlay4u, MultiMovies, and MovieNation.',
  },

  nav: [
    { id: 'rotunda', label: 'Explore' },
    { id: 'reel', label: 'Posters' },
    { id: 'pipeline', label: 'Path' },
    { id: 'install', label: 'APK' },
  ],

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
        title: 'Browse all three catalogs offline-first',
        body: 'v3.20 bundles 355 WebP posters in APK assets so Home shelves and the Explore 3D wall open without waiting.',
      },
      {
        code: 'LEG 02',
        title: 'Strip Ad & Pop-Up Vectors',
        body: 'Intercepts third-party ad hosts and blocks popunder scripts before video embeds load.',
      },
      {
        code: 'LEG 03',
        title: 'Render Inside Liquid Glass UI',
        body: 'Pinch-to-zoom 3D Explore wall with 18 priority loader threads and 48 MB RAM + 48 MB disk caching.',
      },
      {
        code: 'LEG 04',
        title: 'Verify Pushed GitHub APK Updates',
        body: 'Polls GitHub Releases with HTTP 504 retry fallback and downloads verified APK builds in-app.',
      },
    ],
  },
};
