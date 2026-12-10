export const SITE_CONTENT = {
  brand: {
    name: 'MultiMovies',
    packageId: 'com.multimovies.app',
    versionFallback: 'v3.20',
    buildFallback: 'Build 33',
    sizeFallback: '12.4 MB (12,978,541 bytes)',
    sha256Fallback: 'ee712851b5459eb2c2188282f16c33e3bd5f549b1ece68b77af984d58ca0ea84',
    apkUrlFallback: 'https://github.com/munnighosh965-droid/multimovies/releases/download/v3.20/MultiMovies.apk',
    apiUrl: 'https://api.github.com/repos/munnighosh965-droid/multimovies/releases/latest',
    repoUrl: 'https://github.com/munnighosh965-droid/multimovies',
    releasesUrl: 'https://github.com/munnighosh965-droid/multimovies/releases',
  },

  metrics: [
    { value: '3', label: 'Live catalog sources' },
    { value: '355', label: 'Offline starter posters' },
    { value: '48 MB', label: 'RAM + 48 MB disk cache' },
    { value: '18', label: 'Priority loader workers' },
  ],

  heroViews: [
    {
      id: 'home',
      label: 'Home feed',
      image: 'assets/screen-home.webp',
      alt: 'MultiMovies Android Home feed with source badges and watch dock',
      portrait: true,
      note: 'Combined HDPlay4u, MultiMovies, and MovieNation shelves with offline-bundled posters',
    },
    {
      id: 'player',
      label: 'Ad-free player',
      image: 'assets/screen-player.webp',
      alt: 'MultiMovies fullscreen player streaming Eetha with provider switcher and no ads',
      portrait: false,
      note: 'Top bar provider switcher with popup windows and third-party ad hosts blocked',
    },
    {
      id: 'wall',
      label: '3D Explore well',
      image: 'assets/rotunda-chamber.webp',
      alt: 'MultiMovies 3D cylindrical poster wall overview',
      portrait: false,
      note: 'Pinch to zoom between 65% and 200% across all merged catalogs',
    },
  ],

  adRules: [
    {
      target: 'window.open & target="_blank"',
      action: 'Blocked in WebChromeClient.onCreateWindow',
    },
    {
      target: 'DisableDevtool & inline gtag scripts',
      action: 'Stripped before HTML parses',
    },
    {
      target: 'adsboosters, stokedroster, mysmartprice, 4rabet',
      action: 'Dropped at request intercept with 204',
    },
    {
      target: 'Off-host main-frame redirects',
      action: 'Rejected by isAllowedPlayerNav allowlist',
    },
  ],

  pipelineSteps: [
    {
      num: '01',
      title: 'Instant cold-start catalogs',
      detail: '355 compressed WebP posters and feed snapshots ship inside APK assets for zero-wait launch.',
    },
    {
      num: '02',
      title: 'Resolution-aware source ranking',
      detail: 'Matches duplicate titles across providers, selects 4K/1080p first, and breaks ties with HDPlay4u.',
    },
    {
      num: '03',
      title: 'Sanitized WebView playback',
      detail: 'Filters ad domains, popunder scripts, and off-host redirects before embed frames execute.',
    },
    {
      num: '04',
      title: 'Resilient GitHub APK updates',
      detail: 'Retries browser release URLs cleanly and falls back to the GitHub API asset endpoint on HTTP 504.',
    },
  ],
};
