import { MOVIE_POSTERS } from './posters.js?v=10';

/**
 * Mounts an interactive pinch/swipe 3D curved poster wall matching the Android
 * Explore screen: zoomed edge-to-edge rounded poster deck, 2-finger pinch zoom,
 * 1:1 swipe inertia, idle ambient drift, and tap-to-inspect without overlay controls.
 */
export function mountCurvedWall({
  stage,
  posters = MOVIE_POSTERS,
  initialZoom = 0.82,
  wheelZoomAll = false,
  onSelect,
}) {
  if (!stage || !posters.length) {
    return { refresh() {}, reset() {} };
  }

  const cards = new Map();
  const activePointers = new Map();
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  let column = 0;
  let row = 0;
  let zoom = initialZoom;
  let velCol = 0;
  let velRow = 0;
  let downX = 0;
  let downY = 0;
  let lastX = 0;
  let lastY = 0;
  let pinchDist = 0;
  let dragging = false;
  let moved = false;
  let downIdx = -1;
  let frame = 0;
  let driftRaf = 0;

  const clampZoom = (z) => Math.max(0.55, Math.min(2.1, z));

  function layoutMetrics() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const baseW = Math.min(w * 0.305, h * 0.36) * zoom;
    const height = baseW * 1.46;
    const radius = (baseW / 0.305) * 0.72;
    const step = Math.min(0.42, baseW / Math.max(1, radius));
    return { w, h, baseW, height, radius, step };
  }

  function paint() {
    frame = 0;
    const { w, h, baseW, height, radius, step } = layoutMetrics();
    if (w <= 0 || h <= 0) return;

    const rows = Math.max(2, Math.ceil((h * 0.44) / Math.max(1, height * 1.11)) + 1);
    const cols = Math.ceil(1.38 / step) + 1;
    const visible = new Set();

    const cCenter = Math.round(column);
    const rCenter = Math.round(row);

    for (let r = rCenter - rows; r <= rCenter + rows; r += 1) {
      const stagger = (r & 1) !== 0 ? 0.5 : 0;
      for (let c = cCenter - cols; c <= cCenter + cols; c += 1) {
        const angle = (c + stagger - column) * step;
        if (Math.abs(angle) > 1.38) continue;

        const key = `${r},${c}`;
        visible.add(key);
        let card = cards.get(key);
        const idx = (((r * 7 + c) % posters.length) + posters.length) % posters.length;

        if (!card) {
          const item = posters[idx];
          card = document.createElement('button');
          card.type = 'button';
          card.className = 'wall-card';
          card.dataset.idx = String(idx);
          card.setAttribute('aria-label', `Inspect ${item.title} (${item.source})`);

          const img = new Image();
          img.src = item.poster;
          img.alt = item.title;
          img.width = 320;
          img.height = 480;
          img.loading = 'eager';
          img.decoding = 'async';
          img.draggable = false;

          card.append(img);
          card.addEventListener('click', (e) => {
            // Assistive / keyboard activation only; pointer taps trigger on pointerup
            if (e.detail === 0) onSelect?.(item, idx);
          });
          stage.append(card);
          cards.set(key, card);
        }

        const depth = Math.cos(angle);
        const x = w * 0.5 + Math.sin(angle) * radius;
        const y = h * 0.5 + (r - row) * height * 1.09 + (1 - depth) * h * 0.055;
        const scale = 0.82 + 0.24 * depth;

        card.style.width = `${baseW.toFixed(1)}px`;
        card.style.height = `${height.toFixed(1)}px`;
        card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) perspective(1100px) rotateY(${(-angle * 39).toFixed(2)}deg) rotateX(${((row - r) * 5.5).toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        card.style.filter = `brightness(${(0.56 + 0.44 * depth).toFixed(3)})`;
        card.style.zIndex = String(Math.round(depth * 100));
      }
    }

    for (const [key, card] of cards) {
      if (!visible.has(key)) {
        card.remove();
        cards.delete(key);
      }
    }
  }

  function refresh() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function tickMotion() {
    driftRaf = 0;
    const isVisible = stage.offsetParent !== null;
    if (isVisible && activePointers.size === 0) {
      if (Math.abs(velCol) > 0.0008 || Math.abs(velRow) > 0.0008) {
        column += velCol;
        row += velRow;
        velCol *= 0.92;
        velRow *= 0.92;
        refresh();
      } else if (!reducedMotion && !stage.matches(':hover')) {
        velCol = 0;
        velRow = 0;
        column += 0.0022;
        refresh();
      }
    }
    driftRaf = requestAnimationFrame(tickMotion);
  }

  function pairDistance() {
    const pts = [...activePointers.values()];
    if (pts.length < 2) return 0;
    return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  }

  // Allow vertical scroll past the hero wall while keeping multi-touch pinch zoom crisp
  stage.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length >= 2) e.preventDefault();
    },
    { passive: false },
  );
  stage.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length >= 2) e.preventDefault();
    },
    { passive: false },
  );

  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    velCol = 0;
    velRow = 0;

    if (activePointers.size === 1) {
      dragging = true;
      moved = false;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      const hit = e.target.closest('.wall-card');
      downIdx = hit ? Number(hit.dataset.idx) : -1;
    } else if (activePointers.size === 2) {
      moved = true;
      dragging = false;
      downIdx = -1;
      pinchDist = pairDistance();
    }
  });

  stage.addEventListener('pointermove', (e) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size >= 2) {
      const nextDist = pairDistance();
      if (pinchDist > 8 && nextDist > 8) {
        zoom = clampZoom(zoom * (nextDist / pinchDist));
        refresh();
      }
      pinchDist = nextDist;
      return;
    }

    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    const threshold = e.pointerType === 'touch' ? 12 : 6;
    if (!moved && Math.hypot(e.clientX - downX, e.clientY - downY) < threshold) {
      return;
    }
    if (!moved) {
      moved = true;
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {
        // Ignore when capture is unavailable.
      }
    }

    const { baseW, height } = layoutMetrics();
    const dc = -(dx / Math.max(1, baseW * 1.04));
    const dr = -(dy / Math.max(1, height * 1.09));
    column += dc;
    row += dr;
    velCol = dc * 0.72;
    velRow = dr * 0.72;
    refresh();
  });

  const endPointer = (e, cancelled) => {
    const wasSingle = activePointers.size === 1;
    activePointers.delete(e.pointerId);

    if (activePointers.size === 1) {
      const [rem] = activePointers.values();
      lastX = rem.x;
      lastY = rem.y;
      dragging = true;
    } else if (activePointers.size === 0) {
      if (wasSingle && !moved && !cancelled && downIdx >= 0) {
        const idx = downIdx;
        const item = posters[idx];
        if (item) onSelect?.(item, idx);
      }
      dragging = false;
      moved = false;
      downIdx = -1;
      pinchDist = 0;
    }
  };

  stage.addEventListener('pointerup', (e) => endPointer(e, false));
  stage.addEventListener('pointercancel', (e) => endPointer(e, true));

  stage.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || wheelZoomAll) {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.07 : 0.93;
        zoom = clampZoom(zoom * factor);
        refresh();
      }
    },
    { passive: false },
  );

  stage.addEventListener('keydown', (e) => {
    const map = {
      ArrowLeft: [-0.45, 0],
      ArrowRight: [0.45, 0],
      ArrowUp: [0, -0.45],
      ArrowDown: [0, 0.45],
    };
    const delta = map[e.key];
    if (delta) {
      e.preventDefault();
      column += delta[0];
      row += delta[1];
      refresh();
    } else if (e.key === '+' || e.key === '=') {
      zoom = clampZoom(zoom * 1.12);
      refresh();
    } else if (e.key === '-') {
      zoom = clampZoom(zoom * 0.89);
      refresh();
    }
  });

  if ('ResizeObserver' in window) {
    new ResizeObserver(refresh).observe(stage);
  }
  refresh();
  driftRaf = requestAnimationFrame(tickMotion);

  return {
    refresh,
    reset() {
      zoom = initialZoom;
      column = 0;
      row = 0;
      velCol = 0;
      velRow = 0;
      refresh();
    },
  };
}
