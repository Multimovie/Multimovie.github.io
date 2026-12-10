export const SITE_CONTENT = {
  brand: {
    name: 'MultiMovies',
    kicker: 'Presents',
    packageId: 'com.multimovies.app',
    versionFallback: 'v2.7',
    buildFallback: 'Build 10',
    sizeFallback: '283 KB (290,070 bytes)',
    sha256Fallback: '91b5290fb64559cd2f3513e1dd405528d38267f06d57082a8bda3d9d30d471ea',
    apkUrlFallback: 'https://github.com/munnighosh965-droid/multimovies/releases/download/v2.7/MultiMovies.apk',
    apiUrl: 'https://api.github.com/repos/munnighosh965-droid/multimovies/releases/latest',
    repoUrl: 'https://github.com/munnighosh965-droid/multimovies',
    sourceUrl: 'https://movienation.bond',
    creditsNote: 'Hero visuals composed with Google Flow (Nano Banana 3); interface captures recorded on MultiMovies Android v2.7.',
  },

  nav: [
    { id: 'cinema', label: 'Home' },
    { id: 'stage', label: 'Glass' },
    { id: 'reel', label: 'Reel' },
    { id: 'pipeline', label: 'Path' },
    { id: 'install', label: 'APK' },
  ],

  hero: {
    headlineTop: 'Pocket cinema,',
    headlineEmphasis: 'unfiltered.',
    subtext: 'Direct MovieNation playback framed inside a 32dp Liquid Glass dock for Android.',
    primaryCta: 'Get APK · v2.7',
    secondaryCta: 'Explore the frame',
    footerLeft: '283 KB SIGNED APK',
    footerCenterLead: 'Scroll',
    footerCenterTail: 'To Enter Theatre',
    footerRight: 'ANDROID 5.0+ · API 21',
  },

  /**
   * Windows of progress inside #stage (height: 300svh)
   * 0.00–0.44  backdrop prism settles into optical alignment
   * 0.06–0.48  stage title tightens tracking from 0.36em to -0.03em and clears blur
   * 0.08–0.56  Android handset frame rises from +24vh into center lock
   * 0.42–0.70  handset preview crossfades Home Liquid Glass Dock -> Fullscreen Stream Player
   * 0.72–1.00  layers part at differential exit speeds; ground apron fills viewport into #reel
   */
  stage: {
    beats: {
      settle: [0.0, 0.44],
      titleIn: [0.06, 0.28],
      titleOut: [0.68, 0.84],
      deviceRise: [0.08, 0.56],
      screenSwap: [0.42, 0.66],
      exit: [0.72, 1.0],
    },
    eyebrow: '01 · Optical Framing',
    titleLine1: 'One glass shell.',
    titleEmphasis: 'Zero',
    titleLine2: 'noise.',
    hudLeft: 'DOCK HEIGHT · 32DP',
    hudRight: 'BITRATE · ADAPTIVE HLS',
  },

  /**
   * Sideways gallery reel (#reel, height: 340svh -> ~85svh per card)
   */
  reel: {
    eyebrow: '02 · Interface Cuts',
    headline: 'Four cuts of a quiet theatre.',
    items: [
      {
        index: '01',
        title: 'Liquid Glass Dock',
        metric: '32dp capsule · 24px blur',
        copy: 'Thumb-zone pill dock floats cleanly above system gesture bars without clipping posters or text.',
        image: 'assets/screen-home.webp',
        alt: 'MultiMovies Android home screen featuring The Luminous Life hero and floating Liquid Glass bottom dock.',
        ratio: 'portrait',
      },
      {
        index: '02',
        title: 'Ad-Stripped Stream',
        metric: '0 pop-ups · injected DOM rules',
        copy: 'MovieNation embeds launch directly into playback with redirect traps, banners, and fake overlays blocked.',
        image: 'assets/screen-player.webp',
        alt: 'MultiMovies landscape fullscreen player with dark glass header bar and clean playback controls.',
        ratio: 'portrait',
      },
      {
        index: '03',
        title: 'Featherweight Footprint',
        metric: '283 KB APK · 0 native libs',
        copy: 'Ships without bulky bundled codecs or trackers, keeping cold launch fast on mid-range Android devices.',
        image: 'assets/flow-prism-m.webp',
        alt: 'Optical glass prism refracting a crimson projection beam across dark obsidian stone.',
        ratio: 'portrait',
      },
      {
        index: '04',
        title: 'Edge-to-Edge Darkroom',
        metric: '100svh immersive mode',
        copy: 'System navigation hides during fullscreen video and summons back only with a deliberate edge swipe.',
        image: 'assets/flow-hero-m.webp',
        alt: 'Nocturnal obsidian cinema hall illuminated by a warm crimson gallery cove.',
        ratio: 'portrait',
      },
    ],
  },

  /**
   * Self-drawing playback & release path (#pipeline, height: 300svh)
   */
  pipeline: {
    window: [0.06, 0.92],
    maxFilteredPercent: 100,
    eyebrow: '03 · Playback Path',
    headline: 'Request to stream, distilled.',
    steps: [
      {
        code: 'LEG 01',
        title: 'Resolve MovieNation Catalogue',
        body: 'Fetches direct catalog cards and latest release shelves without external scraper hops.',
      },
      {
        code: 'LEG 02',
        title: 'Strip Ad & Pop-Up Vectors',
        body: 'Intercepts third-party ad requests and blocks new-window redirect traps before paint.',
      },
      {
        code: 'LEG 03',
        title: 'Render Inside Liquid Glass UI',
        body: 'Maps Home, Explore, Search, and Library into the frosted 32dp thumb dock.',
      },
      {
        code: 'LEG 04',
        title: 'Verify Pushed GitHub APK Updates',
        body: 'Compares installed build tag against GitHub Releases and fetches signed APK packages in-app.',
      },
    ],
  },

  install: {
    eyebrow: '04 · Verified Release',
    headline: 'Install straight from GitHub.',
    subtext: 'Every build is compiled, v2+v3 APK-signed, and served straight from GitHub Releases with an auditable SHA-256 fingerprint.',
    notesTitle: 'v2.7 Build Manifest',
    notes: [
      'Direct movienation.bond stream playback inside WebView without external downloaders.',
      'Request & DOM filter strips pop-up overlays, redirect scripts, and injected player ads.',
      'Rebuilt translucent 32dp Liquid Glass dock synced across Home, Explore, Search, and Library.',
      'Fullscreen player hides Chrome/Android system bars cleanly until edge-swiped.',
      'Built-in Update Tab polls GitHub Releases API to download signed upgrades in-app.',
    ],
    specs: [
      { label: 'Package ID', value: 'com.multimovies.app' },
      { label: 'Release Tag', value: 'v2.7 (Build 10)', dynamicKey: 'tag' },
      { label: 'Signed Binary', value: '283 KB (290,070 bytes)', dynamicKey: 'size' },
      { label: 'Minimum Android', value: 'Android 5.0 · API 21+' },
      { label: 'Stream Source', value: 'movienation.bond' },
      { label: 'Signing Scheme', value: 'v2 + v3 APK Signature' },
    ],
  },
};
