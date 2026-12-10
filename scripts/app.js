import { SITE_CONTENT } from './content.js?v=9';
import { MOVIE_POSTERS } from './posters.js?v=9';
import { clamp, easeOutCubic, lerp, range } from './scroll-math.js?v=7';
import { drive, fitText, onFrame, scrollToTarget, startScroll, watchReveals } from './scroll-engine.js?v=7';
import { createRotundaWell } from './rotunda-well.js?v=7';

const { brand, pipeline: pipeCfg } = SITE_CONTENT;

function buildFallbackPosterRing() {
  const ring = document.querySelector('[data-hero-border]');
  if (!ring || !MOVIE_POSTERS.length) return;
  const count = 24;
  for (let i = 0; i < count; i += 1) {
    const item = MOVIE_POSTERS[i % MOVIE_POSTERS.length];
    const cell = document.createElement('div');
    cell.className = 'rotunda-preload-tile';
    cell.innerHTML = `<img src="${item.poster}" alt="" width="320" height="480" loading="eager" decoding="async" />`;
    ring.appendChild(cell);
  }
}

function setupNavigation() {
  const dockButtons = [...document.querySelectorAll('[data-nav]')];
  const sections = dockButtons
    .map((btn) => document.getElementById(btn.dataset.nav))
    .filter(Boolean);

  const setActive = (id) => {
    dockButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.nav === id);
    });
  };

  dockButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setActive(btn.dataset.nav);
      scrollToTarget(`#${btn.dataset.nav}`);
    });
  });

  document.querySelectorAll('[data-scroll-to]').forEach((el) => {
    el.addEventListener('click', () => scrollToTarget(el.dataset.scrollTo));
  });

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: '-38% 0px -48% 0px' },
    );
    sections.forEach((sec) => spy.observe(sec));
  }
}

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
    if (availability) availability.textContent = item.sources.length > 1
      ? 'Recommended: ' + item.source + '. Highest listed resolution, with HDPlay4u preferred on ties. Available: ' + item.sources.join(' / ')
      : 'Listed source: ' + item.sources[0];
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

function setupRotundaHeroStage(openPoster) {
  const stageEl = document.getElementById('rotunda');
  if (!stageEl) return;

  const canvas = stageEl.querySelector('[data-rotunda-canvas]');
  const heroCore = stageEl.querySelector('[data-hero-core]');
  const chamberFloor = stageEl.querySelector('[data-chamber-floor]');
  const apron = stageEl.querySelector('[data-well-apron]');
  const depthEl = stageEl.querySelector('[data-well-depth]');
  const pullBtn = stageEl.querySelector('[data-pull-featured]');

  const well = canvas
    ? createRotundaWell({
        canvas,
        posters: MOVIE_POSTERS,
        onSelectPoster: (_item, index) => openPoster(index),
      })
    : null;

  if (canvas && well) {
    canvas.classList.add('is-ready');
  }

  let currentP = 0;

  pullBtn?.addEventListener('click', () => {
    const idx = Math.floor(clamp(currentP, 0, 0.99) * MOVIE_POSTERS.length);
    openPoster(idx);
  });

  drive(stageEl, (p, _rect, _vh, reduced) => {
    currentP = p;
    well?.update(p, reduced);

    if (heroCore) {
      const heroOut = range(p, 0.04, 0.2);
      heroCore.style.opacity = String(1 - heroOut);
      heroCore.style.transform = `translate3d(0, ${lerp(0, -32, heroOut).toFixed(1)}px, 0)`;
      heroCore.style.pointerEvents = heroOut > 0.7 ? 'none' : '';
    }

    if (depthEl) {
      const meters = Math.round(clamp(range(p, 0, 0.85)) * 120);
      depthEl.textContent = `WELL DEPTH · ${meters}M / 120M`;
    }

    if (chamberFloor) {
      const baseOp = easeOutCubic(range(p, 0.68, 0.88));
      chamberFloor.style.opacity = String(baseOp * 0.78);
    }

    if (apron) {
      const exit = range(p, 0.84, 1.0);
      apron.style.transform = `translate3d(0, ${(-exit * 105).toFixed(2)}svh, 0)`;
    }
  });

  onFrame((_time, reduced) => {
    if (reduced || !well) return;
    const rect = stageEl.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      well.update(currentP, false);
    }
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
    li.querySelector('img').alt = item.title + ' poster';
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

function setupPipelineStage() {
  const stageEl = document.getElementById('pipeline');
  if (!stageEl) return;

  const legs = [...stageEl.querySelectorAll('[data-leg]')];
  const rider = stageEl.querySelector('[data-rider]');
  const pct = stageEl.querySelector('[data-pipeline-pct]');
  const stepTitle = stageEl.querySelector('[data-step-title]');
  const stepBody = stageEl.querySelector('[data-step-body]');
  const stepBars = [...stageEl.querySelectorAll('[data-step-bar]')];
  const steps = pipeCfg.steps;

  let activeIndex = -1;

  drive(stageEl, (p) => {
    const u = range(p, ...pipeCfg.window) * legs.length;
    const active = clamp(Math.floor(u), 0, legs.length - 1);

    legs.forEach((path, i) => {
      const k = easeOutCubic(clamp(u - i));
      path.style.strokeDashoffset = String(1 - k);
      if (i === active && rider) {
        const pt = path.getPointAtLength(path.getTotalLength() * k);
        rider.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      }
    });

    if (pct) {
      pct.textContent = String(Math.round(clamp(u / legs.length) * pipeCfg.maxFilteredPercent));
    }

    if (active !== activeIndex && steps[active]) {
      activeIndex = active;
      if (stepTitle) stepTitle.textContent = steps[active].title;
      if (stepBody) stepBody.textContent = steps[active].body;
      stepBars.forEach((barEl, idx) => {
        barEl.classList.toggle('is-active', idx === active);
        barEl.classList.toggle('is-done', idx < active);
      });
    }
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

async function hydrateReleaseMetadata() {
  const statusEl = document.querySelector('[data-live-status]');
  const tagPill = document.querySelector('[data-live-tag-pill]');
  const heroCta = document.querySelector('[data-hero-cta-label]');
  const heroLeft = document.querySelector('[data-hero-left]');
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
    const sizeKb = apk?.size ? Math.round(apk.size / 1024) : null;
    const sizeLabel = apk?.size ? `${sizeKb} KB (${apk.size.toLocaleString('en-US')} bytes)` : brand.sizeFallback;
    const url = apk?.browser_download_url || brand.apkUrlFallback;

    if (tagPill) tagPill.textContent = `${tag} · Android Cinema Well`;
    if (heroCta) heroCta.textContent = `Get APK · ${tag}`;
    if (heroLeft && sizeKb) heroLeft.textContent = `${MOVIE_POSTERS.length} FILMS · ${sizeKb} KB APK`;
    if (installCta) installCta.textContent = `Download MultiMovies ${tag} APK`;
    if (specTag) specTag.textContent = tag === brand.versionFallback ? `${tag} (${brand.buildFallback})` : tag;
    if (specSize) specSize.textContent = sizeLabel;
    if (notesTitle) notesTitle.textContent = `${tag} Liquid Glass Shell`;
    apkLinks.forEach((a) => (a.href = url));
    if (statusEl) statusEl.textContent = `GITHUB RELEASES · ${tag.toUpperCase()} VERIFIED`;
  } catch {
    if (statusEl) statusEl.textContent = `GITHUB RELEASES · ${brand.versionFallback.toUpperCase()} READY`;
  }
}

function init() {
  startScroll();
  watchReveals(document);
  buildFallbackPosterRing();
  setupNavigation();
  const openPoster = setupPosterInspector();
  document.addEventListener('wall-select', event => openPoster(event.detail));
  document.querySelector('#poster-wall').dataset.inspectorReady = 'true';
  buildReelCards(openPoster);
  setupRotundaHeroStage(openPoster);
  setupReelStage();
  setupPipelineStage();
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
