import { SITE_CONTENT } from './content.js?v=2';
import { clamp, easeOutCubic, lerp, range } from './scroll-math.js?v=2';
import { drive, fitText, scrollToTarget, startScroll, watchReveals } from './scroll-engine.js?v=2';

const { brand, stage: stageCfg, pipeline: pipeCfg } = SITE_CONTENT;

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

function setupOpticalStage() {
  const stageEl = document.getElementById('stage');
  if (!stageEl) return;

  const layers = Object.fromEntries(
    [...stageEl.querySelectorAll('[data-layer]')].map((el) => [el.dataset.layer, el]),
  );
  const titleEl = stageEl.querySelector('.stage-title');
  const playerImg = stageEl.querySelector('[data-device-player]');
  const hudDepth = stageEl.querySelector('[data-stage-hud-r]');
  const beats = stageCfg.beats;

  drive(stageEl, (p) => {
    const settle = easeOutCubic(range(p, ...beats.settle));
    const titleIn = easeOutCubic(range(p, ...beats.titleIn));
    const titleOut = range(p, ...beats.titleOut);
    const rise = easeOutCubic(range(p, ...beats.deviceRise));
    const swap = easeOutCubic(range(p, ...beats.screenSwap));
    const exit = range(p, ...beats.exit);

    if (layers.backdrop) {
      const y = lerp(0, -6, p) - exit * 10;
      const scale = lerp(1.12, 1.0, settle);
      layers.backdrop.style.transform = `translate3d(0, ${y.toFixed(2)}vh, 0) scale(${scale.toFixed(4)})`;
    }

    if (titleEl) {
      titleEl.style.opacity = String(clamp(titleIn, 0.25, 1) * (1 - titleOut));
      titleEl.style.letterSpacing = `${lerp(0.22, -0.03, titleIn).toFixed(4)}em`;
      titleEl.style.filter = titleIn < 0.99 ? `blur(${((1 - titleIn) * 6).toFixed(2)}px)` : '';
    }

    if (layers.device) {
      const y = lerp(24, 0, rise) - exit * 38;
      const scale = lerp(0.92, 1, rise);
      layers.device.style.transform = `translate3d(0, ${y.toFixed(2)}vh, 0) scale(${scale.toFixed(4)})`;
      layers.device.style.opacity = String(clamp(rise * 1.4, 0.25, 1) * (1 - exit * 0.85));
    }

    if (playerImg) {
      playerImg.style.opacity = String(swap);
    }

    if (layers.ground) {
      layers.ground.style.transform = `translate3d(0, ${(-exit * 105).toFixed(2)}svh, 0)`;
    }

    if (hudDepth) {
      hudDepth.textContent = `STAGE DEPTH · ${Math.round(p * 100)}%`;
    }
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
          : `translate3d(${(off * -44).toFixed(1)}px, 0, 0) scale(1.12)`;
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
    const tag = data.tag_name || brand.versionFallback;
    const sizeKb = apk?.size ? Math.round(apk.size / 1024) : null;
    const sizeLabel = apk?.size ? `${sizeKb} KB (${apk.size.toLocaleString('en-US')} bytes)` : brand.sizeFallback;
    const url = apk?.browser_download_url || brand.apkUrlFallback;

    if (tagPill) tagPill.textContent = `${tag} · Android Release`;
    if (heroCta) heroCta.textContent = `Get APK · ${tag}`;
    if (heroLeft && sizeKb) heroLeft.textContent = `${sizeKb} KB SIGNED APK`;
    if (installCta) installCta.textContent = `Download MultiMovies ${tag} APK`;
    if (specTag) specTag.textContent = `${tag} (${brand.buildFallback})`;
    if (specSize) specSize.textContent = sizeLabel;
    if (notesTitle) notesTitle.textContent = `${tag} Build Manifest`;
    apkLinks.forEach((a) => (a.href = url));
    if (statusEl) statusEl.textContent = `GITHUB RELEASES · ${tag.toUpperCase()} VERIFIED`;
  } catch {
    if (statusEl) statusEl.textContent = `GITHUB RELEASES · ${brand.versionFallback.toUpperCase()} READY`;
  }
}

function init() {
  startScroll();
  watchReveals(document);
  setupNavigation();
  setupOpticalStage();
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
