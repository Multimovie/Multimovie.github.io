import {
  BRAND_META,
  TIMELINE_CFG,
  SHELF_FILMS,
  AD_RULES,
  PIPELINE_STEPS,
  rankSources,
} from './content.js';
import { MOVIE_POSTERS } from './posters.js';

const COUNT = SHELF_FILMS.length;
const TOTAL = COUNT * 3;
const P = 1400;
const INK_CIRCLES = [
  [150, 330, 0],
  [340, 600, 120],
  [250, 120, 220],
  [90, 760, 300],
  [400, 250, 360],
  [260, 860, 420],
  [230, 470, 180],
];

const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

const stageEl = document.getElementById('stage');
const shelfEl = document.getElementById('shelf');
const probeEl = document.getElementById('h-probe');
const playRingEl = document.getElementById('play-ring');
const brandHomeEl = document.getElementById('brand-home');

const capTitleMask = document.getElementById('cap-title');
const capSubMask = document.getElementById('cap-sub');
const capMetaMask = document.getElementById('cap-meta');
const prevBtn = document.getElementById('arrow-prev');
const nextBtn = document.getElementById('arrow-next');

const tlEl = document.getElementById('timeline');
const tlTicksEl = document.getElementById('tl-ticks');
const tlDotEl = document.getElementById('tl-dot');
const cursorEl = document.getElementById('cursor');

const detailEl = document.getElementById('detail');
const apkSheetEl = document.getElementById('apk-sheet');
const sourcesSheetEl = document.getElementById('sources-sheet');
const catalogSheetEl = document.getElementById('catalog-sheet');
const mobileSheetEl = document.getElementById('mobile-sheet');

let H = 400;
let ws = 68;
let d = 210;
let gap = 14;
let U = 520;
let shelfCenterY = 300;
let XS = new Float32Array(2);

let T = TIMELINE_CFG.initialIndex + COUNT;
let s = T;
let T0 = T;
let activeMod = TIMELINE_CFG.initialIndex;
let dotYear = SHELF_FILMS[activeMod].yearNum;

let dragging = false;
let dragMoved = false;
let tlScrubbing = false;
let startX = 0;
let startY = 0;
let downTapeEl = null;
let wheelTimer = 0;

let mx = -999;
let my = -999;
let cx = -999;
let cy = -999;
let hoveredVirtual = -1;
let tiltY = 0;
let tiltX = 0;
let openOriginRect = null;
let openSheetEl = null;
let returnSheetEl = null;
let closeSafetyTimer = 0;

let inkStartAt = -1;
const inkCircles = [];
const tapes = [];

function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function rel(v, cur) {
  return (((v - cur) % TOTAL) + TOTAL + TOTAL / 2) % TOTAL - TOTAL / 2;
}

function measure() {
  H = probeEl?.getBoundingClientRect().height || window.innerHeight * 0.42;
  ws = (H * 142) / 840;
  d = (H * 474) / 900;
  gap = H * 0.035;
  U = window.innerWidth < 768 ? H * 1.05 : H * 1.3;

  document.documentElement.style.setProperty('--ws', `${ws.toFixed(2)}px`);
  document.documentElement.style.setProperty('--d', `${d.toFixed(2)}px`);

  const steps = Math.ceil((U * 3) / 2) + 2;
  XS = new Float32Array(steps);
  let acc = 0;
  for (let i = 1; i < steps; i += 1) {
    const u = i * 2;
    acc += 2 / (1 + Math.pow(u / U, 1.6));
    XS[i] = acc;
  }

  const cyRatio = window.innerWidth < 768 ? 0.37 : 0.40;
  shelfCenterY = window.innerHeight * cyRatio;
  if (playRingEl) {
    playRingEl.style.left = `${(window.innerWidth / 2 - d / 2 - 6).toFixed(1)}px`;
    playRingEl.style.top = `${(shelfCenterY + 0.36 * H).toFixed(1)}px`;
  }
}

function B(r) {
  if (Math.abs(r) < 1) {
    return (r + Math.sin(Math.PI * r) / Math.PI) / 2;
  }
  return r > 0 ? 0.5 : -0.5;
}

function F(r) {
  return r * (ws + gap) + (d - ws + 1.4 * gap) * B(r);
}

function scl(u) {
  return 1 / (1 + Math.pow(Math.abs(u) / U, 1.6));
}

function xsc(u) {
  const idx = Math.min(XS.length - 1, Math.round(Math.abs(u) / 2));
  return Math.sign(u) * XS[idx];
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function activateTapeByVirtualIndex(v) {
  if (openSheetEl || Number.isNaN(v)) return;
  const r = rel(v, s);
  const targetTape = tapes[v];
  if (Math.abs(r) < 0.48 && Math.abs(T - s) < 0.48) {
    const rect = targetTape?.cv?.getBoundingClientRect() || getActiveCoverRect();
    openDetailForItem(SHELF_FILMS[v % COUNT], rect);
  } else {
    T = Math.round(T + rel(v, T));
  }
}

function buildShelf() {
  if (!stageEl) return;
  const frag = document.createDocumentFragment();
  for (let v = 0; v < TOTAL; v += 1) {
    const film = SHELF_FILMS[v % COUNT];
    const tapeEl = createEl('div', 'tape');
    tapeEl.dataset.v = String(v);
    tapeEl.setAttribute('aria-label', `${film.title} (${film.year})`);

    const sp = createEl('div', 'face sp');
    sp.style.background = film.spine.bg;
    sp.style.color = film.spine.ink;

    const thumb = document.createElement('img');
    thumb.className = 'sp-thumb';
    thumb.src = film.poster;
    thumb.alt = '';
    thumb.loading = 'eager';
    thumb.decoding = 'async';
    thumb.draggable = false;

    const spTitle = createEl('span', 'sp-title', film.title);
    const spBrand = createEl('span', 'sp-brand', film.rankedSources[0]?.provider || film.source);
    const spTag = createEl('span', 'sp-tag', film.quality.split(' ')[0]);
    spTag.style.borderColor = film.spine.band;

    sp.append(thumb, spTitle, spBrand, spTag);

    const cv = createEl('div', 'face cv');
    const cvHead = createEl('div', 'cv-head', `${film.rankedSources[0]?.provider || film.source} · MULTIMOVIES`);
    const cvArt = createEl('div', 'cv-art');
    const cvImg = document.createElement('img');
    cvImg.src = film.poster;
    cvImg.alt = `${film.title} poster`;
    cvImg.loading = 'eager';
    cvImg.decoding = 'async';
    cvImg.draggable = false;
    cvArt.appendChild(cvImg);

    const cvFoot = createEl('div', 'cv-foot');
    cvFoot.appendChild(createEl('span', 'mono', `${film.year} · ${film.sources.length} SRC`));
    cvFoot.appendChild(createEl('span', 'cv-badge', film.quality.split(' ')[0]));
    cv.append(cvHead, cvArt, cvFoot);

    tapeEl.append(sp, cv);

    tapeEl.addEventListener('pointerenter', () => {
      hoveredVirtual = v;
    });
    tapeEl.addEventListener('pointerleave', () => {
      if (hoveredVirtual === v) hoveredVirtual = -1;
    });
    // Handle keyboard/assistive activation only; pointer clicks are handled cleanly on pointerup
    tapeEl.addEventListener('click', (e) => {
      if (e.detail === 0) activateTapeByVirtualIndex(v);
    });

    frag.appendChild(tapeEl);
    tapes.push({ el: tapeEl, sp, cv, v, lift: 0 });
  }
  stageEl.replaceChildren(frag);
}

function scrubTimelineAtClientX(clientX) {
  if (!tlEl) return;
  const { startYear, endYear } = TIMELINE_CFG;
  const span = endYear - startYear;
  const rect = tlEl.getBoundingClientRect();
  const frac = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
  const targetYear = startYear + frac * span;

  let bestIdx = 0;
  let bestYearDist = Infinity;
  SHELF_FILMS.forEach((film, i) => {
    const yd = Math.abs(film.yearNum - targetYear);
    if (yd < bestYearDist) {
      bestYearDist = yd;
      bestIdx = i;
    }
  });

  const curMod = ((Math.round(T) % COUNT) + COUNT) % COUNT;
  let delta = bestIdx - curMod;
  if (delta > COUNT / 2) delta -= COUNT;
  if (delta < -COUNT / 2) delta += COUNT;
  T = Math.round(T) + delta;
}

function buildTimeline() {
  if (!tlTicksEl) return;
  const { startYear, endYear, majorYears } = TIMELINE_CFG;
  const span = endYear - startYear;
  const majSet = new Set(majorYears);
  const frag = document.createDocumentFragment();
  let majorCounter = 0;

  for (let y = startYear; y <= endYear; y += 1) {
    const pct = ((y - startYear) / span) * 100;
    const isMajor = majSet.has(y);
    const tick = createEl('div', `tl-tick ${isMajor ? 'is-major' : 'is-minor'}`);
    tick.style.left = `${pct.toFixed(3)}%`;
    frag.appendChild(tick);

    if (isMajor) {
      const cls = ['tl-label'];
      if (y === startYear) cls.push('is-first');
      else if (y === endYear) cls.push('is-last');
      if (majorCounter % 2 === 1 && y !== endYear) cls.push('is-alt');
      const label = createEl('span', cls.join(' '), String(y));
      label.style.left = `${pct.toFixed(3)}%`;
      frag.appendChild(label);
      majorCounter += 1;
    }
  }
  tlTicksEl.replaceChildren(frag);

  tlEl?.addEventListener('pointerdown', (e) => {
    if (openSheetEl) return;
    tlScrubbing = true;
    scrubTimelineAtClientX(e.clientX);
  });

  tlEl?.addEventListener('keydown', (e) => {
    if (openSheetEl) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      T = Math.round(T) - 1;
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      T = Math.round(T) + 1;
    }
  });
}

function swapMaskText(maskEl, nextText, dir) {
  if (!maskEl) return;
  const oldSpans = [...maskEl.children];
  const next = createEl('span', '', nextText);
  maskEl.appendChild(next);

  if (reducedMotion || !oldSpans.length || !next.animate) {
    oldSpans.forEach((el) => el.remove());
    return;
  }

  const sign = dir >= 0 ? 1 : -1;
  next.animate(
    [{ transform: `translateY(${sign * 105}%)` }, { transform: 'translateY(0%)' }],
    { duration: 650, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'both' },
  );

  oldSpans.forEach((old) => {
    const computed = getComputedStyle(old).transform;
    const anim = old.animate(
      [
        { transform: computed === 'none' ? 'translateY(0%)' : computed },
        { transform: `translateY(${-sign * 105}%)` },
      ],
      { duration: 650, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'both' },
    );
    anim.onfinish = () => old.remove();
  });
}

function updateCaption(film, dir) {
  swapMaskText(capTitleMask, film.title, dir);
  swapMaskText(capSubMask, film.tag, dir);
  swapMaskText(capMetaMask, `${film.year} — ${film.genre} · ${film.sources.length} SOURCE${film.sources.length > 1 ? 'S' : ''}`, dir);
}

function setupInkMask() {
  const maskGroup = document.getElementById('poster-ink-mask');
  if (!maskGroup) return;
  maskGroup.replaceChildren();
  inkCircles.length = 0;
  for (const [cx0, cy0, delay] of INK_CIRCLES) {
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', String(cx0));
    circle.setAttribute('cy', String(cy0));
    circle.setAttribute('r', '0');
    circle.setAttribute('fill', '#ffffff');
    maskGroup.appendChild(circle);
    inkCircles.push({ circle, delay });
  }
}

function clipStrFromRect(rect) {
  if (!rect || (!rect.width && !rect.height)) return 'inset(45% 40% 45% 40% round 3px)';
  const top = Math.max(0, rect.top).toFixed(1);
  const right = Math.max(0, window.innerWidth - rect.right).toFixed(1);
  const bottom = Math.max(0, window.innerHeight - rect.bottom).toFixed(1);
  const left = Math.max(0, rect.left).toFixed(1);
  return `inset(${top}px ${right}px ${bottom}px ${left}px round 3px)`;
}

function clearSheetAnimations(sheetEl) {
  if (!sheetEl) return;
  sheetEl.getAnimations?.().forEach((a) => a.cancel());
  sheetEl.style.clipPath = '';
}

function animateSheetOpen(sheetEl, originRect, parentToReturn = null) {
  if (!sheetEl) return;
  clearTimeout(closeSafetyTimer);

  if (openSheetEl && openSheetEl !== sheetEl) {
    clearSheetAnimations(openSheetEl);
    openSheetEl.hidden = true;
  }

  openSheetEl = sheetEl;
  openOriginRect = originRect;
  returnSheetEl = parentToReturn;

  clearSheetAnimations(sheetEl);
  sheetEl.hidden = false;
  sheetEl.scrollTop = 0;

  if (reducedMotion || !sheetEl.animate) return;

  const clipClosed = clipStrFromRect(originRect);
  const clipOpen = 'inset(0px 0px 0px 0px round 0px)';
  const anim = sheetEl.animate([{ clipPath: clipClosed }, { clipPath: clipOpen }], {
    duration: 720,
    easing: 'cubic-bezier(.22, 1, .36, 1)',
    fill: 'none',
  });
  anim.onfinish = () => {
    sheetEl.style.clipPath = '';
  };
}

function closeActiveSheet(forceAll = false) {
  const sheetEl = openSheetEl;
  if (!sheetEl) return;

  clearTimeout(closeSafetyTimer);
  const nextParent = forceAll ? null : returnSheetEl;
  returnSheetEl = null;

  const finalizeClose = () => {
    clearSheetAnimations(sheetEl);
    sheetEl.hidden = true;
    if (openSheetEl === sheetEl) {
      openSheetEl = null;
    }
    inkStartAt = -1;
    if (nextParent) {
      openSheetEl = nextParent;
      clearSheetAnimations(nextParent);
      nextParent.hidden = false;
    }
  };

  if (reducedMotion || !sheetEl.animate || nextParent) {
    finalizeClose();
    return;
  }

  const clipClosed = clipStrFromRect(openOriginRect);
  const clipOpen = 'inset(0px 0px 0px 0px round 0px)';
  clearSheetAnimations(sheetEl);
  const anim = sheetEl.animate([{ clipPath: clipOpen }, { clipPath: clipClosed }], {
    duration: 580,
    easing: 'cubic-bezier(.22, 1, .36, 1)',
    fill: 'none',
  });
  anim.onfinish = finalizeClose;
  closeSafetyTimer = window.setTimeout(finalizeClose, 640);
}

function openDetailForItem(item, originRect, parentToReturn = null) {
  const ranked = item.rankedSources || rankSources(item);
  const subEl = document.getElementById('d-sub');
  const titleEl = document.getElementById('d-title');
  const metaEl = document.getElementById('d-meta');
  const synEl = document.getElementById('d-syn');
  const sourcesEl = document.getElementById('d-sources');
  const svgImg = document.getElementById('detail-svg-img');

  if (subEl) subEl.textContent = item.tag || `${item.source.toUpperCase()} · ${item.quality.toUpperCase()}`;
  if (titleEl) titleEl.textContent = item.title;
  if (metaEl) {
    const kindText = item.kind === 'show' ? 'SERIES' : 'FEATURE';
    metaEl.textContent = `${item.year} / ${item.genre || kindText} / ${item.runtime || item.quality}`;
  }
  if (synEl) {
    synEl.textContent = item.synopsis
      || `Indexed across ${ranked.length} provider${ranked.length > 1 ? 's' : ''} inside MultiMovies Android (${ranked.map((r) => `${r.provider} ${r.quality}`).join(', ')}).`;
  }

  if (sourcesEl) {
    sourcesEl.replaceChildren();
    ranked.forEach((src, i) => {
      const row = createEl('div', 'd-src-row');
      row.appendChild(createEl('span', '', src.provider));
      row.appendChild(createEl('span', 'mono', src.quality));
      row.appendChild(createEl('span', i === 0 ? 'd-src-pick lbl' : 'lbl', i === 0 ? 'BEST MATCH' : 'FALLBACK'));
      sourcesEl.appendChild(row);
    });
  }

  if (svgImg) {
    svgImg.setAttribute('href', item.poster);
  }

  for (const entry of inkCircles) {
    entry.circle.setAttribute('r', reducedMotion ? '720' : '0');
  }

  animateSheetOpen(detailEl, originRect, parentToReturn);

  const lines = [...detailEl.querySelectorAll('.d-line')];
  lines.forEach((el, i) => {
    el.getAnimations?.().forEach((a) => a.cancel());
    if (!reducedMotion && el.animate) {
      el.animate(
        [{ transform: 'translateY(110%)' }, { transform: 'translateY(0%)' }],
        {
          duration: 720,
          delay: 320 + i * 65,
          easing: 'cubic-bezier(.2, .8, .2, 1)',
          fill: 'both',
        },
      );
    }
  });

  inkStartAt = reducedMotion ? performance.now() - 5000 : performance.now();
}

function getActiveCoverRect() {
  const curV = ((Math.round(s) % TOTAL) + TOTAL) % TOTAL;
  const activeTape = tapes[curV];
  if (activeTape) return activeTape.cv.getBoundingClientRect();
  return {
    left: window.innerWidth * 0.35,
    right: window.innerWidth * 0.65,
    top: window.innerHeight * 0.22,
    bottom: window.innerHeight * 0.62,
    width: window.innerWidth * 0.3,
    height: window.innerHeight * 0.4,
  };
}

function buildSourcesSheet() {
  const rulesBox = document.getElementById('sources-rules-list');
  const pipeBox = document.getElementById('sources-pipeline-list');
  if (rulesBox) {
    rulesBox.replaceChildren();
    AD_RULES.forEach((r) => {
      const row = createEl('div', 'ledger-row');
      row.appendChild(createEl('span', 'lbl', r.target));
      row.appendChild(createEl('span', 'ledger-val', r.action));
      rulesBox.appendChild(row);
    });
  }
  if (pipeBox) {
    pipeBox.replaceChildren();
    PIPELINE_STEPS.forEach((st) => {
      const row = createEl('div', 'ledger-row');
      row.appendChild(createEl('span', 'lbl', `${st.code} · ${st.title}`));
      row.appendChild(createEl('span', 'ledger-val', st.detail));
      pipeBox.appendChild(row);
    });
  }
}

function buildCatalogSheet() {
  const filtersEl = document.getElementById('cat-filters');
  const gridEl = document.getElementById('cat-grid');
  const countEl = document.getElementById('cat-count');
  if (!filtersEl || !gridEl) return;

  let activeFilter = 'all';

  const matches = (item) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'multi') return (item.sources || []).length > 1;
    if (activeFilter === 'movie' || activeFilter === 'show') return item.kind === activeFilter;
    return (item.sources || []).some((x) => x.startsWith(activeFilter)) || item.source === activeFilter;
  };

  function render() {
    const items = MOVIE_POSTERS.filter(matches);
    if (countEl) countEl.textContent = `${items.length} OF ${MOVIE_POSTERS.length} TITLES`;
    const frag = document.createDocumentFragment();
    items.forEach((item) => {
      const card = createEl('button', 'cat-item');
      card.type = 'button';
      const img = document.createElement('img');
      img.src = item.poster;
      img.alt = `${item.title} poster`;
      img.width = 320;
      img.height = 480;
      img.loading = 'lazy';
      img.decoding = 'async';

      card.appendChild(img);
      card.appendChild(createEl('span', 'cat-item-t', item.title));
      card.appendChild(createEl('span', 'cat-item-s mono', `${item.year} · ${item.source} · ${item.quality}`));

      card.addEventListener('click', () => {
        openDetailForItem({ ...item, rankedSources: rankSources(item) }, card.getBoundingClientRect(), catalogSheetEl);
      });
      frag.appendChild(card);
    });
    gridEl.replaceChildren(frag);
  }

  filtersEl.querySelectorAll('[data-cat-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.catFilter || 'all';
      filtersEl.querySelectorAll('[data-cat-filter]').forEach((o) => o.classList.toggle('is-active', o === btn));
      render();
    });
  });

  render();
}

function initInteractions() {
  brandHomeEl?.addEventListener('click', (e) => {
    if (openSheetEl) {
      e.preventDefault();
      closeActiveSheet(true);
    }
  });

  prevBtn?.addEventListener('click', () => {
    if (!openSheetEl) T = Math.round(T) - 1;
  });
  nextBtn?.addEventListener('click', () => {
    if (!openSheetEl) T = Math.round(T) + 1;
  });

  playRingEl?.addEventListener('click', () => {
    if (openSheetEl) return;
    const mod = ((Math.round(s) % COUNT) + COUNT) % COUNT;
    openDetailForItem(SHELF_FILMS[mod], getActiveCoverRect());
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openSheetEl) {
      closeActiveSheet(false);
      return;
    }
    if (openSheetEl) return;
    if (e.key === 'ArrowLeft') T = Math.round(T) - 1;
    else if (e.key === 'ArrowRight') T = Math.round(T) + 1;
    else if (e.key === 'Enter') {
      const mod = ((Math.round(s) % COUNT) + COUNT) % COUNT;
      openDetailForItem(SHELF_FILMS[mod], getActiveCoverRect());
    }
  });

  shelfEl?.addEventListener('pointerdown', (e) => {
    if (openSheetEl) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragging = true;
    dragMoved = false;
    startX = e.clientX;
    startY = e.clientY;
    downTapeEl = e.target.closest('.tape');
    T0 = T;
  });

  window.addEventListener('pointermove', (e) => {
    mx = e.clientX;
    my = e.clientY;

    if (tlScrubbing) {
      scrubTimelineAtClientX(e.clientX);
      return;
    }

    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const threshold = e.pointerType === 'touch' ? 14 : 6;
    if (!dragMoved && Math.hypot(dx, dy) > threshold) {
      dragMoved = true;
    }
    if (dragMoved) {
      T = T0 - dx / (ws + gap);
    }
  });

  const handlePointerFinish = (e, cancelled) => {
    if (tlScrubbing) {
      tlScrubbing = false;
      return;
    }
    if (!dragging) return;
    dragging = false;

    if (dragMoved) {
      T = Math.round(T);
    } else if (!cancelled && downTapeEl && !openSheetEl) {
      activateTapeByVirtualIndex(Number(downTapeEl.dataset.v));
    }

    dragMoved = false;
    downTapeEl = null;
  };

  window.addEventListener('pointerup', (e) => handlePointerFinish(e, false));
  window.addEventListener('pointercancel', (e) => handlePointerFinish(e, true));

  window.addEventListener(
    'wheel',
    (e) => {
      if (openSheetEl) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 1) return;
      T += (delta / (ws + gap)) * 0.5;
      clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        T = Math.round(T);
      }, 160);
    },
    { passive: true },
  );

  document.querySelectorAll('[data-open-sheet]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById(btn.dataset.openSheet);
      if (target) animateSheetOpen(target, btn.getBoundingClientRect(), null);
    });
  });

  document.querySelectorAll('[data-sheet-close]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      closeActiveSheet(false);
    });
  });
}

function initCopySha() {
  const btn = document.getElementById('apk-copy-sha');
  const shaEl = document.querySelector('[data-live-sha]');
  if (!btn || !shaEl) return;
  btn.addEventListener('click', async () => {
    const sha = (shaEl.textContent || '').trim();
    if (!sha) return;
    try {
      await navigator.clipboard.writeText(sha);
      btn.textContent = 'COPIED SHA-256';
      window.setTimeout(() => {
        btn.textContent = 'COPY SHA-256';
      }, 1800);
    } catch {
      btn.textContent = 'SELECT CHECKSUM ABOVE';
    }
  });
}

async function hydrateReleaseMetadata() {
  try {
    const res = await fetch(BRAND_META.apiUrl, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) return;
    const relData = await res.json();
    const apk = (relData.assets || []).find((a) => String(a.name || '').toLowerCase().endsWith('.apk'));

    if (relData.tag_name) {
      document.querySelectorAll('[data-live-version]').forEach((el) => {
        el.textContent = relData.tag_name;
      });
    }

    const buildMatch = `${relData.name || ''} ${relData.body || ''}`.match(/Build\s+(\d+)/i);
    if (buildMatch) {
      document.querySelectorAll('[data-live-build]').forEach((el) => {
        el.textContent = `Build ${buildMatch[1]}`;
      });
    }

    if (apk) {
      if (apk.size) {
        const mb = (apk.size / (1024 * 1024)).toFixed(1);
        const text = `${mb} MB (${apk.size.toLocaleString('en-US')} bytes)`;
        document.querySelectorAll('[data-live-size]').forEach((el) => {
          el.textContent = text;
        });
      }
      if (apk.browser_download_url) {
        document.querySelectorAll('[data-live-apk-link]').forEach((el) => {
          el.href = apk.browser_download_url;
        });
      }
      const digest = String(apk.digest || '').replace(/^sha256:/i, '').trim();
      if (digest) {
        document.querySelectorAll('[data-live-sha]').forEach((el) => {
          el.textContent = digest;
        });
      }
    }

    const notesEl = document.querySelector('[data-live-notes]');
    if (notesEl && relData.body) {
      const lines = String(relData.body)
        .split(/\r?\n/)
        .map((line) => line.replace(/^\s*[-*•]\s*/, '').trim())
        .filter((line) => line && !/^#{1,6}\s*$/.test(line) && !/^SHA-?256[:\s]/i.test(line))
        .map((line) => line.replace(/^#{1,6}\s+/, ''))
        .slice(0, 6);
      if (lines.length) {
        notesEl.replaceChildren(...lines.map((line) => createEl('li', '', line)));
      }
    }
  } catch {
    // Offline fallback stays active in DOM.
  }
}

let prevFrameTime = performance.now();

function tick(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - prevFrameTime) / 1000));
  prevFrameTime = now;

  if (reducedMotion) {
    s = T;
  } else {
    const k = dragging ? 18 : 5.2;
    s += (T - s) * (1 - Math.exp(-k * dt));
  }

  if (s > TOTAL * 2) {
    s -= TOTAL;
    T -= TOTAL;
    T0 -= TOTAL;
  } else if (s < -TOTAL * 2) {
    s += TOTAL;
    T += TOTAL;
    T0 += TOTAL;
  }

  const nextMod = ((Math.round(s) % COUNT) + COUNT) % COUNT;
  if (nextMod !== activeMod) {
    const dir = T >= s ? 1 : -1;
    activeMod = nextMod;
    updateCaption(SHELF_FILMS[activeMod], dir);
  }

  if (tlDotEl) {
    const lo = Math.floor(s);
    const hi = lo + 1;
    const frac = s - lo;
    const y0 = SHELF_FILMS[((lo % COUNT) + COUNT) % COUNT].yearNum;
    const y1 = SHELF_FILMS[((hi % COUNT) + COUNT) % COUNT].yearNum;
    const targetY = y1 < y0 ? (frac < 0.5 ? y0 : y1) : y0 + (y1 - y0) * frac;

    if (Math.abs(targetY - dotYear) > 6 || reducedMotion) {
      dotYear = targetY;
    } else {
      dotYear += (targetY - dotYear) * (1 - Math.exp(-14 * dt));
    }
    const pct = ((dotYear - TIMELINE_CFG.startYear) / (TIMELINE_CFG.endYear - TIMELINE_CFG.startYear)) * 100;
    tlDotEl.style.left = `${Math.max(0, Math.min(100, pct)).toFixed(3)}%`;
  }

  const settled = Math.abs(T - s) < 0.3 && !openSheetEl;
  const W = window.innerWidth;
  const onCover = settled
    && Math.abs(mx - W / 2) <= 0.55 * d
    && Math.abs(my - shelfCenterY) <= 0.55 * H;

  const targetTiltY = onCover
    ? ((mx - W / 2) / Math.max(1, 0.55 * d)) * 8
    : mx >= 0
      ? ((mx - W / 2) / Math.max(1, W)) * 4
      : 0;
  const targetTiltX = onCover ? -((my - shelfCenterY) / Math.max(1, H / 2)) * 5 : 0;
  const tiltEase = reducedMotion ? 1 : 1 - Math.exp(-7 * dt);
  tiltY += (targetTiltY - tiltY) * tiltEase;
  tiltX += (targetTiltX - tiltX) * tiltEase;

  for (const item of tapes) {
    const r = rel(item.v, s);
    const u = F(r);
    if (Math.abs(u) > U * 1.95) {
      item.el.style.display = 'none';
      continue;
    }
    item.el.style.display = 'block';

    const o = smoothstep(1 - Math.abs(r));
    const sc = scl(u);
    const kInv = 1 / sc;

    const targetLift = hoveredVirtual === item.v && Math.abs(r) > 0.5 ? 1 : 0;
    item.lift += (targetLift - item.lift) * (reducedMotion ? 1 : 1 - Math.exp(-12 * dt));

    const z = P * (1 - kInv) + o * H * 0.1;
    const x = xsc(u) * kInv;
    const y = (H * 0.5 * (1 - sc) * 0.42 + o * H * 0.012 - item.lift * H * 0.05) * kInv;
    const rotY = Math.sign(u) * Math.min(1, Math.abs(u) / U) * 26 * (1 - o) - 90 * o + tiltY * o;
    const rotX = tiltX * o;

    item.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    item.el.style.zIndex = String(Math.round(3000 + z));

    item.sp.style.pointerEvents = o > 0.5 ? 'none' : 'auto';
    item.cv.style.pointerEvents = o < 0.5 ? 'none' : 'auto';

    const spShade = Math.min(0.6, o * 0.55 + (1 - sc) * 0.32);
    const cvShade = (1 - o) * 0.82;
    item.sp.style.setProperty('--shade', spShade.toFixed(3));
    item.cv.style.setProperty('--shade', cvShade.toFixed(3));
  }

  if (playRingEl) {
    const prScale = openSheetEl ? 0 : smoothstep(1 - Math.abs(T - s) * 3);
    playRingEl.style.transform = `translate(-50%, -50%) scale(${prScale.toFixed(3)})`;
    playRingEl.style.pointerEvents = prScale > 0.45 ? 'auto' : 'none';
  }

  if (cursorEl && mx >= 0) {
    const curEase = reducedMotion ? 1 : 1 - Math.exp(-16 * dt);
    if (cx < 0) {
      cx = mx;
      cy = my;
    } else {
      cx += (mx - cx) * curEase;
      cy += (my - cy) * curEase;
    }
    cursorEl.style.transform = `translate(${(cx - 29).toFixed(1)}px, ${(cy - 29).toFixed(1)}px)`;

    const hitEl = document.elementFromPoint(mx, my);
    const onBtn = Boolean(hitEl?.closest('button, a, .timeline, .play-ring'));
    const onSpine = !onCover && !onBtn && Boolean(hitEl?.closest('.tape')) && !openSheetEl;

    cursorEl.classList.toggle('is-open', onCover && !onBtn);
    cursorEl.classList.toggle('is-btn', onBtn);
    cursorEl.classList.toggle('is-spine', onSpine);
  }

  if (inkStartAt > 0 && openSheetEl === detailEl) {
    const elapsed = now - inkStartAt;
    let done = true;
    for (const entry of inkCircles) {
      const local = elapsed - (260 + entry.delay);
      if (local <= 0) {
        done = false;
        entry.circle.setAttribute('r', '0');
      } else if (local >= 1150) {
        entry.circle.setAttribute('r', '720');
      } else {
        done = false;
        const p = local / 1150;
        const easeOut = 1 - Math.pow(1 - p, 3);
        entry.circle.setAttribute('r', (720 * easeOut).toFixed(1));
      }
    }
    if (done) inkStartAt = -1;
  }

  requestAnimationFrame(tick);
}

window.addEventListener('resize', measure);
window.addEventListener('orientationchange', () => window.setTimeout(measure, 120));

measure();
buildShelf();
buildTimeline();
setupInkMask();
buildSourcesSheet();
buildCatalogSheet();
initInteractions();
initCopySha();
updateCaption(SHELF_FILMS[activeMod], 1);
hydrateReleaseMetadata();
requestAnimationFrame(tick);
