import { MOVIE_POSTERS } from './posters.js';

export const BRAND_META = {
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
  minAndroid: 'Android 8.0+',
};

export const TIMELINE_CFG = {
  startYear: 2004,
  endYear: 2026,
  majorYears: [2004, 2009, 2014, 2018, 2022, 2026],
  initialIndex: 9,
};

const CURATED_SPEC = [
  {
    posterId: 'catalog-7',
    tag: 'MULTIMOVIES · TALK SERIES',
    genre: 'SERIES',
    runtime: '8 SEASONS',
    spine: { bg: '#DDD6C7', ink: '#141414', band: '#1F3FB0' },
    synopsis: 'Long-running celebrity interview series indexed inside the MultiMovies show catalog alongside classic multi-season archives.',
  },
  {
    posterId: 'catalog-55',
    tag: 'HDPLAY4U · 1080P ACTION',
    genre: 'ACTION',
    runtime: '120 MIN',
    spine: { bg: '#21252E', ink: '#ECE8E0', band: '#8E2A23' },
    synopsis: 'A married suburban couple discovers they are both covert operatives hired by competing agencies to eliminate one another.',
  },
  {
    posterId: 'catalog-81',
    tag: 'DUAL SOURCE · MOVIENATION + MULTIMOVIES',
    genre: 'THRILLER',
    runtime: '92 MIN',
    spine: { bg: '#C9BFA9', ink: '#141414', band: '#2B4C7E' },
    synopsis: 'A woman who wakes each morning with total amnesia reconstructs the truth through hidden video logs. Indexed across MovieNation and MultiMovies.',
  },
  {
    posterId: 'catalog-6',
    tag: 'DUAL SOURCE · HDPLAY4U + MULTIMOVIES',
    genre: 'SCI-FI SERIES',
    runtime: '26 EPISODES',
    spine: { bg: '#1B1E24', ink: '#ECE8E0', band: '#4B5563' },
    synopsis: 'When children vanish in a quiet German forest town, four families uncover an intertwined conspiracy spanning three generations. Matched on HDPlay4u (1080p) and MultiMovies.',
  },
  {
    posterId: 'catalog-52',
    tag: 'HDPLAY4U · 1080P SERIES',
    genre: 'THRILLER SERIES',
    runtime: '45 EPISODES',
    spine: { bg: '#1D1D1B', ink: '#EAE5DA', band: '#9E332B' },
    synopsis: 'A security engineer battling social anxiety is recruited by an underground hacktivist group targeting global corporate debt records.',
  },
  {
    posterId: 'catalog-78',
    tag: 'HDPLAY4U · 1080P FEATURE',
    genre: 'ACTION',
    runtime: '148 MIN',
    spine: { bg: '#8B2622', ink: '#F3F0EA', band: '#1F3FB0' },
    synopsis: 'After his identity becomes public knowledge, Peter Parker asks Doctor Strange to restore secrecy, tearing open parallel universes.',
  },
  {
    posterId: 'catalog-68',
    tag: 'HDPLAY4U · CRIME SERIES',
    genre: 'CRIME SERIES',
    runtime: '36 EPISODES',
    spine: { bg: '#322E2A', ink: '#ECE8E0', band: '#7D6846' },
    synopsis: 'Set in post-war Birmingham, the Shelby crime family expands from illegal betting shops into national political rackets.',
  },
  {
    posterId: 'catalog-83',
    tag: 'MOVIENATION · 1080P HD',
    genre: 'DRAMA',
    runtime: '144 MIN',
    spine: { bg: '#D4CBBA', ink: '#141414', band: '#2D5A4C' },
    synopsis: 'Two estranged individuals cross paths in Visakhapatnam over a single turbulent evening of reckoning. Available in 1080p HD on MovieNation.',
  },
  {
    posterId: 'catalog-14',
    tag: 'MULTIMOVIES · 2025 FEATURE',
    genre: 'DRAMA',
    runtime: '1080P STREAM',
    spine: { bg: '#D9CDB8', ink: '#141414', band: '#1F3FB0' },
    synopsis: 'It is springtime in Lisbon and Nicolau turns 24, still living in his parents house and searching for independence.',
  },
  {
    posterId: 'catalog-3',
    tag: 'ALL 3 SOURCES · 1080P RANKED',
    genre: 'CRIME THRILLER',
    runtime: '1080P RANKED',
    spine: { bg: '#1E2D58', ink: '#F3F0EA', band: '#C4322B' },
    synopsis: 'Flagship triple-source release matched automatically across HDPlay4u (1080p), MovieNation (1080p HD), and MultiMovies fallback.',
  },
  {
    posterId: 'catalog-5',
    tag: 'DUAL SOURCE · MOVIENATION + MULTIMOVIES',
    genre: 'DRAMA',
    runtime: '1080P HD',
    spine: { bg: '#7E2E26', ink: '#F3F0EA', band: '#D9C7A3' },
    synopsis: 'Dual-provider feature streaming cleanly on MovieNation (1080p HD) and MultiMovies with third-party embed popups intercepted.',
  },
  {
    posterId: 'catalog-9',
    tag: 'ALL 3 SOURCES · 4K FLAGSHIP',
    genre: 'THRILLER',
    runtime: '4K PRIORITY',
    spine: { bg: '#181A1F', ink: '#ECE8E0', band: '#1F3FB0' },
    synopsis: 'Highest-ranked catalog stream in MultiMovies: auto-selects 4K UHD from HDPlay4u ahead of MovieNation 1080p HD and MultiMovies.',
  },
];

const POSTER_BY_ID = new Map(MOVIE_POSTERS.map((m) => [m.id, m]));

export const QUALITY_RANK = new Map([
  ['4K', 5],
  ['2160P', 5],
  ['1080P', 4],
  ['720P', 3],
  ['HD', 2],
  ['WEB-DL', 2],
  ['HDCAM', 1],
  ['CAM', 1],
]);

export function parseSourceEntry(entry) {
  const parts = String(entry || '').split('·');
  const provider = (parts[0] || '').trim();
  const quality = (parts[1] || 'HD').trim();
  const qUpper = quality.toUpperCase();
  let score = 0;
  for (const [token, rank] of QUALITY_RANK) {
    if (qUpper.includes(token)) {
      score = Math.max(score, rank);
    }
  }
  return {
    provider,
    quality,
    score: score + (provider === 'HDPlay4u' ? 0.5 : 0),
  };
}

export function rankSources(item) {
  const raw = Array.isArray(item?.sources) && item.sources.length
    ? item.sources
    : [`${item?.source || 'MultiMovies'} · ${item?.quality || 'HD'}`];
  return raw.map(parseSourceEntry).sort((a, b) => b.score - a.score);
}

export const SHELF_FILMS = CURATED_SPEC.map((spec) => {
  const base = POSTER_BY_ID.get(spec.posterId) || MOVIE_POSTERS[0];
  return {
    ...base,
    ...spec,
    yearNum: Number(base.year) || 2026,
    rankedSources: rankSources(base),
  };
});

export const AD_RULES = [
  { target: 'window.open & target="_blank"', action: 'Blocked in WebChromeClient.onCreateWindow' },
  { target: 'DisableDevtool & inline gtag scripts', action: 'Stripped before embed HTML parses' },
  { target: 'adsboosters, stokedroster, mysmartprice, 4rabet', action: 'Dropped at request intercept with HTTP 204' },
  { target: 'Off-host main-frame redirects', action: 'Rejected by isAllowedPlayerNav allowlist' },
];

export const PIPELINE_STEPS = [
  { code: '01', title: '355 bundled posters at launch', detail: 'Starter WebP covers and shelf indexes load from APK assets with zero cold-start delay.' },
  { code: '02', title: 'Resolution-aware merging', detail: 'Normalizes duplicate titles across HDPlay4u, MovieNation, and MultiMovies, prioritizing 4K and 1080p.' },
  { code: '03', title: 'Sanitized WebView player', detail: 'Blocks third-party popup windows and betting overlays while preserving the top-bar source switcher.' },
  { code: '04', title: 'Resilient GitHub APK updates', detail: 'Retries release URLs automatically and falls back to the GitHub API asset endpoint on HTTP 504.' },
];
