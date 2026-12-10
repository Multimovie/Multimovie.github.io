import { SITE_CONTENT } from './content.js';
import { MOVIE_POSTERS } from './posters.js';
import { mountPosterWall } from './poster-wall.js';

const QUALITY_RANK = new Map([
  ['4K', 5],
  ['2160P', 5],
  ['1080P', 4],
  ['720P', 3],
  ['HD', 2],
  ['WEB-DL', 2],
  ['HDCAM', 1],
  ['CAM', 1],
]);

function parseSourceEntry(entry) {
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
  const tieBonus = provider === 'HDPlay4u' ? 0.5 : 0;
  return { provider, quality, score: score + tieBonus };
}

function rankSources(item) {
  const raw = Array.isArray(item.sources) && item.sources.length
    ? item.sources
    : [`${item.source} · ${item.quality}`];
  return raw
    .map(parseSourceEntry)
    .sort((a, b) => b.score - a.score);
}

function initHeaderNav() {
  const btn = document.querySelector('[data-menu-btn]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  if (!btn || !drawer) return;

  const closeDrawer = () => {
    drawer.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  };

  btn.addEventListener('click', () => {
    const open = drawer.hidden;
    drawer.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) {
      closeDrawer();
      btn.focus();
    }
  });
}

function initHeroPreview() {
  const tabsWrap = document.querySelector('[data-hero-tabs]');
  const img = document.querySelector('[data-hero-img]');
  const note = document.querySelector('[data-hero-note]');
  if (!tabsWrap || !img || !note) return;

  const tabs = [...tabsWrap.querySelectorAll('[data-view-id]')];
  const views = new Map(SITE_CONTENT.heroViews.map((v) => [v.id, v]));

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const view = views.get(tab.dataset.viewId);
      if (!view) return;
      tabs.forEach((b) => {
        const active = b === tab;
        b.setAttribute('aria-selected', String(active));
        b.classList.toggle('is-active', active);
      });
      img.src = view.image;
      img.alt = view.alt;
      img.classList.toggle('is-portrait', Boolean(view.portrait));
      img.classList.toggle('is-landscape', !view.portrait);
      note.textContent = view.note;
    });
  });
}

function initSplitComparator() {
  const frame = document.querySelector('[data-split-frame]');
  const range = document.querySelector('[data-split-range]');
  const readout = document.querySelector('[data-split-readout]');
  if (!frame || !range) return;

  const update = () => {
    const val = `${range.value}%`;
    frame.style.setProperty('--split', val);
    if (readout) {
      readout.textContent = val;
    }
  };

  range.addEventListener('input', update);
  update();
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function initPosterInspector() {
  const dialog = document.querySelector('[data-poster-modal]');
  if (!dialog) {
    return { openByIndex() {} };
  }

  const posterImg = dialog.querySelector('[data-modal-poster]');
  const titleEl = dialog.querySelector('[data-modal-title]');
  const metaEl = dialog.querySelector('[data-modal-meta]');
  const tableEl = dialog.querySelector('[data-modal-sources]');
  const prevBtn = dialog.querySelector('[data-modal-prev]');
  const nextBtn = dialog.querySelector('[data-modal-next]');
  const closeBtn = dialog.querySelector('[data-modal-close]');

  let currentIdx = 0;

  function render(idx) {
    const total = MOVIE_POSTERS.length;
    currentIdx = ((idx % total) + total) % total;
    const item = MOVIE_POSTERS[currentIdx];

    if (posterImg) {
      posterImg.src = item.poster;
      posterImg.alt = `${item.title} poster`;
    }
    if (titleEl) titleEl.textContent = item.title;
    if (metaEl) {
      const kindLabel = item.kind === 'show' ? 'Series' : 'Movie';
      metaEl.textContent = `${item.year} · ${kindLabel} · ${item.quality}`;
    }

    if (tableEl) {
      tableEl.replaceChildren();
      const ranked = rankSources(item);
      ranked.forEach((entry, i) => {
        const row = createEl('div', `source-row${i === 0 ? ' is-winner' : ''}`);
        row.appendChild(createEl('span', 'source-name', entry.provider));
        row.appendChild(createEl('span', 'source-quality', entry.quality));
        row.appendChild(
          createEl('span', i === 0 ? 'badge-ok' : 'badge-alt', i === 0 ? 'Recommended' : 'Fallback'),
        );
        tableEl.appendChild(row);
      });
    }
  }

  prevBtn?.addEventListener('click', () => render(currentIdx - 1));
  nextBtn?.addEventListener('click', () => render(currentIdx + 1));
  closeBtn?.addEventListener('click', () => dialog.close());

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') render(currentIdx - 1);
    if (e.key === 'ArrowRight') render(currentIdx + 1);
  });

  return {
    openByIndex(idx) {
      render(idx);
      if (!dialog.open) dialog.showModal();
    },
  };
}

function initSourceComparator(inspector) {
  const chipsWrap = document.querySelector('[data-compare-chips]');
  const titleEl = document.querySelector('[data-compare-title]');
  const metaEl = document.querySelector('[data-compare-meta]');
  const tableEl = document.querySelector('[data-compare-table]');
  const posterImg = document.querySelector('[data-compare-poster]');
  const posterBtn = document.querySelector('[data-compare-inspect]');
  const winnerEl = document.querySelector('[data-compare-winner]');
  if (!chipsWrap || !tableEl) return;

  const multiItems = MOVIE_POSTERS
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => Array.isArray(item.sources) && item.sources.length > 1);

  if (!multiItems.length) return;
  let activePos = 0;

  function selectPos(pos) {
    activePos = pos;
    const { item, idx } = multiItems[pos];
    const ranked = rankSources(item);
    const kindLabel = item.kind === 'show' ? 'Series' : 'Movie';

    chipsWrap.querySelectorAll('.chip-btn').forEach((btn, i) => {
      const active = i === pos;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (titleEl) titleEl.textContent = item.title;
    if (metaEl) metaEl.textContent = `${item.year} · ${kindLabel} · ${ranked.length} sources matched`;
    if (posterImg) {
      posterImg.src = item.poster;
      posterImg.alt = `${item.title} poster`;
    }
    if (winnerEl && ranked[0]) {
      winnerEl.textContent = `${ranked[0].provider} (${ranked[0].quality})`;
    }
    if (posterBtn) {
      posterBtn.dataset.posterIdx = String(idx);
    }

    tableEl.replaceChildren();
    ranked.forEach((entry, i) => {
      const row = createEl('div', `source-row${i === 0 ? ' is-winner' : ''}`);
      row.appendChild(createEl('span', 'source-name', entry.provider));
      row.appendChild(createEl('span', 'source-quality', entry.quality));
      row.appendChild(
        createEl('span', i === 0 ? 'badge-ok' : 'badge-alt', i === 0 ? 'Recommended' : 'Fallback'),
      );
      tableEl.appendChild(row);
    });
  }

  chipsWrap.replaceChildren();
  multiItems.forEach(({ item }, pos) => {
    const btn = createEl('button', 'chip-btn', item.title);
    btn.type = 'button';
    btn.setAttribute('aria-pressed', pos === 0 ? 'true' : 'false');
    btn.addEventListener('click', () => selectPos(pos));
    chipsWrap.appendChild(btn);
  });

  posterBtn?.addEventListener('click', () => {
    const idx = Number(posterBtn.dataset.posterIdx || 0);
    inspector.openByIndex(idx);
  });

  selectPos(activePos);
}

function initCatalogAndWalls(inspector) {
  const filtersWrap = document.querySelector('[data-catalog-filters]');
  const gridEl = document.querySelector('[data-poster-grid]');
  const gridWrap = document.querySelector('[data-grid-wrap]');
  const moreBtn = document.querySelector('[data-grid-more]');
  const countEl = document.querySelector('[data-catalog-count]');

  const inlineWrap = document.querySelector('[data-wall-embed-wrap]');
  const inlineStage = document.querySelector('[data-inline-wall-stage]');
  const modeButtons = [...document.querySelectorAll('[data-catalog-mode]')];

  const fullDialog = document.getElementById('poster-wall');
  const fullStage = document.querySelector('[data-fullscreen-wall-stage]');
  const fullOpenBtn = document.querySelector('[data-open-fullscreen-wall]');
  const fullCloseBtn = document.querySelector('[data-close-fullscreen-wall]');

  let activeFilter = 'all';
  let visibleLimit = 18;
  let inlineWallApi = null;
  let fullWallApi = null;

  const indexed = MOVIE_POSTERS.map((item, idx) => ({ item, idx }));

  function matchesFilter(item) {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'multi') return Array.isArray(item.sources) && item.sources.length > 1;
    if (activeFilter === 'movie' || activeFilter === 'show') return item.kind === activeFilter;
    return (item.sources || []).some((s) => s.startsWith(activeFilter)) || item.source === activeFilter;
  }

  function renderGrid() {
    if (!gridEl) return;
    const matched = indexed.filter(({ item }) => matchesFilter(item));
    const slice = matched.slice(0, visibleLimit);

    if (countEl) {
      countEl.textContent = `${matched.length} of ${indexed.length} titles`;
    }

    const frag = document.createDocumentFragment();
    slice.forEach(({ item, idx }) => {
      const card = createEl('button', 'poster-card');
      card.type = 'button';
      card.setAttribute('aria-label', `Inspect ${item.title} (${item.quality})`);

      const img = document.createElement('img');
      img.className = 'poster-thumb';
      img.src = item.poster;
      img.alt = '';
      img.width = 320;
      img.height = 480;
      img.loading = 'lazy';
      img.decoding = 'async';

      const meta = createEl('span', 'poster-meta');
      meta.appendChild(createEl('span', 'poster-title', item.title));
      meta.appendChild(createEl('span', 'poster-sub', `${item.year} · ${item.quality}`));

      card.append(img, meta);
      card.addEventListener('click', () => inspector.openByIndex(idx));
      frag.appendChild(card);
    });

    gridEl.replaceChildren(frag);

    if (moreBtn) {
      const remaining = matched.length - slice.length;
      moreBtn.hidden = remaining <= 0;
      if (remaining > 0) {
        moreBtn.textContent = `Show ${Math.min(24, remaining)} more (${remaining} left)`;
      }
    }
  }

  filtersWrap?.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter || 'all';
      visibleLimit = 18;
      filtersWrap.querySelectorAll('[data-filter]').forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      renderGrid();
    });
  });

  moreBtn?.addEventListener('click', () => {
    visibleLimit += 24;
    renderGrid();
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.catalogMode;
      modeButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      const showWall = mode === 'wall3d';
      if (gridWrap) gridWrap.hidden = showWall;
      if (inlineWrap) inlineWrap.hidden = !showWall;

      if (showWall && inlineStage) {
        if (!inlineWallApi) {
          inlineWallApi = mountPosterWall({
            stage: inlineStage,
            posters: MOVIE_POSTERS,
            onSelect: (idx) => inspector.openByIndex(idx),
          });
        }
        inlineWallApi.refresh();
      }
    });
  });

  fullOpenBtn?.addEventListener('click', () => {
    if (!fullDialog) return;
    fullDialog.showModal();
    if (fullStage && !fullWallApi) {
      fullWallApi = mountPosterWall({
        stage: fullStage,
        posters: MOVIE_POSTERS,
        onSelect: (idx) => inspector.openByIndex(idx),
      });
    }
    fullWallApi?.refresh();
  });

  fullCloseBtn?.addEventListener('click', () => {
    fullDialog?.close();
  });

  renderGrid();
}

function parseReleaseNotes(body) {
  if (!body) return [];
  return String(body)
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*[-*•]\s*/, '').trim())
    .filter((line) => line && !/^#{1,6}\s*$/.test(line) && !/^SHA-?256[:\s]/i.test(line))
    .map((line) => line.replace(/^#{1,6}\s+/, ''))
    .slice(0, 6);
}

function formatApkSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return SITE_CONTENT.brand.sizeFallback;
  const mb = (bytes / (1024 * 1024)).toFixed(1);
  return `${mb} MB (${bytes.toLocaleString('en-US')} bytes)`;
}

function initCopySha() {
  const btn = document.querySelector('[data-copy-sha]');
  const shaEl = document.querySelector('[data-live-sha]');
  if (!btn || !shaEl) return;

  btn.addEventListener('click', async () => {
    const val = (shaEl.textContent || '').trim();
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      btn.textContent = 'Copied SHA-256';
      window.setTimeout(() => {
        btn.textContent = 'Copy SHA-256';
      }, 1800);
    } catch {
      btn.textContent = 'Select text above';
    }
  });
}

async function hydrateReleaseMetadata() {
  const versionEls = document.querySelectorAll('[data-live-version]');
  const buildEls = document.querySelectorAll('[data-live-build]');
  const sizeEls = document.querySelectorAll('[data-live-size]');
  const shaEls = document.querySelectorAll('[data-live-sha]');
  const apkLinks = document.querySelectorAll('[data-live-apk-link]');
  const notesEl = document.querySelector('[data-live-notes]');

  try {
    const res = await fetch(SITE_CONTENT.brand.apiUrl, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) return;
    const rel = await res.json();
    const apk = (rel.assets || []).find((a) => String(a.name || '').toLowerCase().endsWith('.apk'));

    if (rel.tag_name) {
      versionEls.forEach((el) => {
        el.textContent = rel.tag_name;
      });
    }

    const buildMatch = `${rel.name || ''} ${rel.body || ''}`.match(/Build\s+(\d+)/i);
    if (buildMatch) {
      buildEls.forEach((el) => {
        el.textContent = `Build ${buildMatch[1]}`;
      });
    }

    if (apk) {
      if (apk.size) {
        const sizeText = formatApkSize(apk.size);
        sizeEls.forEach((el) => {
          el.textContent = sizeText;
        });
      }
      if (apk.browser_download_url) {
        apkLinks.forEach((el) => {
          el.href = apk.browser_download_url;
        });
      }
      const rawDigest = String(apk.digest || '').replace(/^sha256:/i, '').trim();
      if (rawDigest) {
        shaEls.forEach((el) => {
          el.textContent = rawDigest;
        });
      }
    }

    const parsedNotes = parseReleaseNotes(rel.body);
    if (notesEl && parsedNotes.length) {
      const frag = document.createDocumentFragment();
      parsedNotes.forEach((line) => {
        frag.appendChild(createEl('li', '', line));
      });
      notesEl.replaceChildren(frag);
    }
  } catch {
    // Offline or API rate-limited: verified fallback metadata in HTML remains intact.
  }
}

initHeaderNav();
initHeroPreview();
initSplitComparator();
const inspector = initPosterInspector();
initSourceComparator(inspector);
initCatalogAndWalls(inspector);
initCopySha();
hydrateReleaseMetadata();
