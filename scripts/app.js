import { SITE_CONTENT } from './content.js?v=11';
import { MOVIE_POSTERS } from './posters.js?v=10';
import { clamp, range } from './scroll-math.js?v=7';
import { drive, fitText, startScroll, watchReveals } from './scroll-engine.js?v=7';
import { mountCurvedWall } from './poster-wall.js?v=13';

const { brand } = SITE_CONTENT;

function setupPosterInspector() {
  const modal = document.querySelector('[data-poster-modal]');
  const img = document.querySelector('[data-inspector-img]');
  const titleEl = document.querySelector('[data-inspector-title]');
  const metaEl = document.querySelector('[data-inspector-meta]');
  const closeBtn = document.querySelector('[data-inspector-close]');
  const prevBtn = document.querySelector('[data-inspector-prev]');
  const nextBtn = document.querySelector('[data-inspector-next]');
  if (!modal || !MOVIE_POSTERS.length) return () => {};

  let current = 0;

  const renderPoster = (idx) => {
    current = (idx + MOVIE_POSTERS.length) % MOVIE_POSTERS.length;
    const item = MOVIE_POSTERS[current];
    if (img) {
      img.src = item.poster;
      img.alt = `${item.title} (${item.year}) official poster`;
    }
    if (titleEl) titleEl.textContent = item.title;
    const availability = modal.querySelector('[data-inspector-sources]');
    if (availability) {
      availability.textContent = item.sources.length > 1
        ? `Recommended: ${item.source}. Highest listed resolution, with HDPlay4u preferred on ties. Available: ${item.sources.join(' / ')}`
        : `Listed source: ${item.sources[0]}`;
    }
    if (metaEl) {
      metaEl.textContent = `${String(current + 1).padStart(2, '0')} / ${MOVIE_POSTERS.length} · ${item.kind} · ${item.year} · ${item.quality}`;
    }
  };

  const openPoster = (idx = 0) => {
    renderPoster(idx);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  };

  const close = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  };

  closeBtn?.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  prevBtn?.addEventListener('click', () => renderPoster(current - 1));
  nextBtn?.addEventListener('click', () => renderPoster(current + 1));
  window.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') renderPoster(current - 1);
    if (e.key === 'ArrowRight') renderPoster(current + 1);
  });

  return openPoster;
}

function setupHeroExploreWall(openPoster) {
  const heroStage = document.querySelector('[data-hero-wall]');
  if (!heroStage) return;

  const lockedZoom = window.innerWidth < 768 ? 0.71 : 0.78;
  mountCurvedWall({
    stage: heroStage,
    posters: MOVIE_POSTERS,
    lockedZoom,
    onSelect: (_item, idx) => openPoster(idx),
  });
}

function buildReelCards(openPoster) {
  const track = document.querySelector('[data-reel-track]');
  const totalEl = document.querySelector('[data-reel-total]');
  if (!track || !MOVIE_POSTERS.length) return;

  const featured = MOVIE_POSTERS.slice(0, 12);
  if (totalEl) totalEl.textContent = String(featured.length).padStart(2, '0');

  featured.forEach((item, i) => {
    const li = document.createElement('li');
    li.className = 'reel__card';
    li.setAttribute('data-reel-card', '');
    li.innerHTML = `
      <button type="button" class="reel__card-btn" data-open-poster="${i}">
        <figure>
          <div class="reel__frame">
            <img src="${item.poster}" alt="" width="320" height="480" loading="eager" decoding="async" />
          </div>
          <figcaption class="reel__meta">
            <div class="reel__cap"></div>
            <p class="reel__metric hud">${item.year} · ${item.source}</p>
          </figcaption>
        </figure>
      </button>
    `;
    li.querySelector('.reel__cap').textContent = item.title;
    li.querySelector('img').alt = `${item.title} poster`;
    li.querySelector('[data-open-poster]')?.addEventListener('click', () => openPoster(i));
    track.appendChild(li);
  });
}

function setupReelStage() {
  const stageEl = document.getElementById('reel');
  if (!stageEl) return;

  const track = stageEl.querySelector('[data-reel-track]');
  const cards = [...stageEl.querySelectorAll('[data-reel-card]')];
  const imgs = cards.map((card) => card.querySelector('img'));
  const bar = stageEl.querySelector('[data-reel-bar]');
  const now = stageEl.querySelector('[data-reel-now]');

  drive(stageEl, (p, _rect, _vh, reduced) => {
    const vw = window.innerWidth;
    const focus = vw < 768 ? 0.5 : 0.62;
    const k = range(p, 0.04, 0.96);
    const lastW = cards[cards.length - 1]?.offsetWidth || 0;
    const travel = Math.max(0, track.offsetLeft + track.scrollWidth - lastW / 2 - vw * focus);
    track.style.transform = `translate3d(${(-k * travel).toFixed(1)}px, 0, 0)`;

    const rects = cards.map((card) => card.getBoundingClientRect());
    let nearest = 0;
    let best = Infinity;

    rects.forEach((rect, i) => {
      const off = (rect.left + rect.width / 2 - vw * focus) / vw;
      const absOff = Math.abs(off);
      const atten = clamp(absOff * 1.55);

      cards[i].style.opacity = String(1 - atten * 0.52);
      cards[i].style.transform = `scale(${(1 - atten * 0.07).toFixed(4)})`;

      if (imgs[i]) {
        imgs[i].style.transform = reduced
          ? 'none'
          : `translate3d(${(off * -42).toFixed(1)}px, 0, 0) scale(1.12)`;
      }

      if (absOff < best) {
        best = absOff;
        nearest = i;
      }
    });

    if (bar) bar.style.transform = `scaleX(${k.toFixed(4)})`;
    if (now) now.textContent = String(nearest + 1).padStart(2, '0');
  });
}

function setupCopyChecksum() {
  const btn = document.querySelector('[data-copy-sha]');
  const label = document.querySelector('[data-copy-label]');
  const shaEl = document.querySelector('[data-sha-text]');
  if (!btn || !shaEl) return;

  btn.addEventListener('click', async () => {
    const value = shaEl.textContent.trim();
    try {
      await navigator.clipboard.writeText(value);
      if (label) label.textContent = 'SHA-256 Copied';
    } catch {
      if (label) label.textContent = 'Select SHA Below';
    }
    setTimeout(() => {
      if (label) label.textContent = 'Copy SHA-256';
    }, 1800);
  });
}

function formatApkSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return brand.sizeFallback;
  if (bytes >= 1048576) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB (${bytes.toLocaleString('en-US')} bytes)`;
  }
  return `${Math.round(bytes / 1024)} KB (${bytes.toLocaleString('en-US')} bytes)`;
}

async function hydrateReleaseMetadata() {
  const statusEl = document.querySelector('[data-live-status]');
  const heroCta = document.querySelector('[data-hero-cta-label]');
  const installCta = document.querySelector('[data-install-cta]');
  const specTag = document.querySelector('[data-spec-tag]');
  const specSize = document.querySelector('[data-spec-size]');
  const notesTitle = document.querySelector('[data-notes-title]');
  const apkLinks = [...document.querySelectorAll('[data-live-apk-link]')];

  try {
    const res = await fetch(brand.apiUrl, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const apk = (data.assets || []).find((a) => a.name && a.name.endsWith('.apk'));
    if (!apk?.browser_download_url || !/^sha256:[a-f0-9]{64}$/i.test(apk.digest || '')) {
      throw new Error('Incomplete APK metadata');
    }

    const shaText = document.querySelector('[data-sha-text]');
    if (shaText) shaText.textContent = apk.digest.slice(7);
    const tag = data.tag_name || brand.versionFallback;
    const sizeLabel = apk?.size ? formatApkSize(apk.size) : brand.sizeFallback;
    const buildMatch = `${data.name || ''} ${data.body || ''}`.match(/Build\s+(\d+)/i);
    const buildLabel = buildMatch ? `Build ${buildMatch[1]}` : brand.buildFallback;
    const url = apk?.browser_download_url || brand.apkUrlFallback;

    if (heroCta) heroCta.textContent = `Download APK · ${tag}`;
    if (installCta) installCta.textContent = `Download MultiMovies ${tag} APK`;
    if (specTag) specTag.textContent = `${tag} (${buildLabel})`;
    if (specSize) specSize.textContent = sizeLabel;
    if (notesTitle) notesTitle.textContent = `${tag} Liquid Glass Shell`;
    apkLinks.forEach((a) => (a.href = url));
    if (statusEl) statusEl.textContent = `GITHUB RELEASES · ${tag.toUpperCase()} VERIFIED`;
  } catch {
    if (statusEl) statusEl.textContent = `GITHUB RELEASES · ${brand.versionFallback.toUpperCase()} READY`;
  }
}

function lockZoomGestures() {
  const preventDefault = (e) => e.preventDefault();

  // iOS/iPadOS Safari gesture events and trackpad pinch (reported as ctrl+wheel).
  document.addEventListener('gesturestart', preventDefault, { passive: false });
  document.addEventListener('gesturechange', preventDefault, { passive: false });
  document.addEventListener('gestureend', preventDefault, { passive: false });
  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) e.preventDefault();
    },
    { passive: false },
  );

  // Safety net for browsers that ignore the viewport lock.
  document.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length > 1) e.preventDefault();
    },
    { passive: false },
  );
}

function init() {
  lockZoomGestures();
  startScroll();
  watchReveals(document);
  const openPoster = setupPosterInspector();
  setupHeroExploreWall(openPoster);
  buildReelCards(openPoster);
  setupReelStage();
  setupCopyChecksum();
  hydrateReleaseMetadata();

  const wordmark = document.querySelector('[data-fit-wordmark]');
  if (wordmark) fitText(wordmark);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
