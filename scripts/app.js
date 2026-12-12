import { SITE_CONTENT } from './content.js?v=43';
import { MOVIE_POSTERS } from './posters.js?v=10';
import { fitText } from './scroll-engine.js?v=16';
const $ = (q) => document.querySelector(q);
const wall = $('[data-hero-wall]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let scene, origin;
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
      availability.textContent =
        item.sources.length > 1 ? `Available: ${item.sources.join(' / ')}` : `Available: ${item.sources[0]}`;
    }
    if (metaEl) {
      metaEl.textContent = `${current + 1} of ${MOVIE_POSTERS.length} — ${item.kind}, ${item.year}`;
    }
  };

  function openPoster(idx, button) {
    origin = button;
    renderPoster(idx);
    modal.inert = false;
    $('main').inert = true;
    $('footer').inert = true;
    document.documentElement.style.overflow = 'hidden';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    closeBtn.focus({ preventScroll: true });
    scene?.lift(idx);
  }

  function close() {
    if (modal.inert) return;
    scene?.returnCard();
    modal.inert = true;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    $('main').inert = $('footer').inert = false;
    document.documentElement.style.overflow = '';
    (scene ? wall : origin)?.focus({ preventScroll: true });
  }

  function step(dir) {
    renderPoster(current + dir);
    scene?.step(dir);
    if (!reduced.matches) {
      img.getAnimations().forEach((a) => a.cancel());
      img.animate(
        [
          { transform: 'translateX(' + dir * 45 + '%)', opacity: 0.25 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 240 },
      );
    }
  }
  closeBtn.onclick = close;
  modal.onclick = (e) => {
    if (e.target === modal) close();
  };
  prevBtn.onclick = () => step(-1);
  nextBtn.onclick = () => step(1);
  window.addEventListener('keydown', (e) => {
    if (modal.inert) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'Tab') {
      const nodes = [...modal.querySelectorAll('button,a')];
      e.preventDefault();
      nodes[
        (nodes.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + nodes.length) % nodes.length
      ].focus();
    }
  });
  return openPoster;
}

function buildReelCards(openPoster) {
  const track = document.querySelector('[data-reel-track]');
  if (!track || !MOVIE_POSTERS.length) return;

  const featured = MOVIE_POSTERS.slice(0, 12);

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
            <p class="reel__metric">${item.year} — ${item.source}</p>
          </figcaption>
        </figure>
      </button>
    `;
    li.querySelector('.reel__cap').textContent = item.title;
    li.querySelector('img').alt = `${item.title} poster`;
    li.querySelector('[data-open-poster]')?.addEventListener('click', (e) => openPoster(i, e.currentTarget));
    track.appendChild(li);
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
      const range = document.createRange();
      range.selectNodeContents(shaEl);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      if (label) label.textContent = 'SHA-256 selected';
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

    if (heroCta) heroCta.textContent = `Download APK ${tag}`;
    if (installCta) installCta.textContent = `Download MultiMovies ${tag} APK`;
    if (specTag) specTag.textContent = `${tag} (${buildLabel})`;
    if (specSize) specSize.textContent = sizeLabel;
    if (notesTitle) notesTitle.textContent = `${tag} interface`;
    apkLinks.forEach((a) => (a.href = url));
  } catch {
    // Keep the static HTML fallback release info.
  }
}

const open = setupPosterInspector();
buildReelCards(open);
setupCopyChecksum();
hydrateReleaseMetadata();
fitText($('[data-fit-wordmark]'));
MOVIE_POSTERS.forEach((item, i) => {
  const button = document.createElement('button');
  button.innerHTML = '<img loading="lazy" alt="">';
  button.firstChild.src = item.poster;
  button.firstChild.alt = item.title;
  button.onclick = () => open(i, button);
  wall.append(button);
});
const hint = $('.hint');
hint.onclick = () => (hint.hidden = true);
wall.addEventListener('pointerdown', hint.onclick);
reduced.onchange = () => location.reload();
if (!reduced.matches && window.ScrollTrigger && window.gsap) {
  import('./gallery.js?v=43')
    .then(({ mount }) => {
      scene = mount(MOVIE_POSTERS, open, () => {
        scene = null;
      });
    })
    .catch(() => document.documentElement.classList.remove('cinema'));
}
