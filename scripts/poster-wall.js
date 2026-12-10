import { MOVIE_POSTERS } from './posters.js';

/**
 * Mounts an interactive 3D curved poster dome with pinch-to-zoom, wheel zoom,
 * pointer drag inertia, keyboard arrows, and poster selection. Zero button overlays.
 */
export function mountPosterWall({ stage, posters = MOVIE_POSTERS, onSelect }) {
  if (!stage || !posters.length) return { refresh() {}, reset() {} };

  const cards = new Map();
  const activePointers = new Map();
  let column = 0;
  let row = 0;
  let zoom = 1;
  let velCol = 0;
  let velRow = 0;
  let lastX = 0;
  let lastY = 0;
  let pinchDist = 0;
  let dragging = false;
  let moved = false;
  let frame = 0;
  let driftRaf = 0;
  let reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  function clampZoom(z) {
    return Math.max(0.65, Math.min(2.0, z));
  }

  function paint() {
    frame = 0;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (w <= 0 || h <= 0) return;

    const baseW = Math.min(w * 0.29, h * 0.36) * zoom;
    const height = baseW * 1.46;
    const radius = Math.max(w * 0.7, baseW / 0.29 * 0.72);
    const step = 0.42 * zoom;
    const rows = Math.max(2, Math.ceil((h * 0.65) / Math.max(1, height * 1.11)) + 1);
    const cols = Math.ceil(1.38 / Math.max(0.15, step)) + 1;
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
          card.setAttribute('aria-label', `${item.title} (${item.source})`);
          const img = new Image();
          img.src = item.poster;
          img.alt = '';
          img.width = 320;
          img.height = 480;
          img.loading = 'eager';
          img.decoding = 'async';
          img.draggable = false;
          card.appendChild(img);
          card.addEventListener('click', (ev) => {
            if (ev.detail && moved) return;
            onSelect?.(idx, item);
          });
          stage.appendChild(card);
          cards.set(key, card);
        }

        const depth = Math.cos(angle);
        const x = w * 0.5 + Math.sin(angle) * radius;
        const y = h * 0.5 + (r - row) * height * 1.11 + (1 - depth) * h * 0.055;
        const rotY = -angle * 39;
        const rotX = (row - r) * 5.5;
        const scale = 0.82 + 0.24 * depth;

        card.style.width = `${baseW.toFixed(1)}px`;
        card.style.height = `${height.toFixed(1)}px`;
        card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) perspective(1100px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        card.style.filter = `brightness(${(0.62 + 0.38 * depth).toFixed(3)})`;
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

  stage.addEventListener('pointerdown', (e) => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    velCol = 0;
    velRow = 0;
    if (activePointers.size === 1) {
      dragging = true;
      moved = false;
      lastX = e.clientX;
      lastY = e.clientY;
    } else if (activePointers.size === 2) {
      moved = true;
      dragging = false;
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
    if (!moved && Math.hypot(dx, dy) < 4) return;
    if (!moved) {
      moved = true;
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic events without active pointer capture support.
      }
    }

    const w = Math.max(1, stage.clientWidth);
    const h = Math.max(1, stage.clientHeight);
    const dc = -(dx / (w * 0.29 * zoom));
    const dr = -(dy / (h * 0.25 * zoom));
    column += dc;
    row += dr;
    velCol = dc * 0.72;
    velRow = dr * 0.72;
    refresh();
  });

  const endPointer = (e) => {
    activePointers.delete(e.pointerId);
    if (activePointers.size === 1) {
      const [rem] = activePointers.values();
      lastX = rem.x;
      lastY = rem.y;
      dragging = true;
    } else if (activePointers.size === 0) {
      dragging = false;
      pinchDist = 0;
    }
  };

  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);

  stage.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || Math.abs(e.deltaY) > 0 && stage.closest('dialog[open]')) {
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
    const d = map[e.key];
    if (d) {
      e.preventDefault();
      column += d[0];
      row += d[1];
      refresh();
    } else if (e.key === '+' || e.key === '=') {
      zoom = clampZoom(zoom * 1.15);
      refresh();
    } else if (e.key === '-') {
      zoom = clampZoom(zoom * 0.87);
      refresh();
    }
  });

  if ('ResizeObserver' in window) {
    new ResizeObserver(refresh).observe(stage);
  }
  driftRaf = requestAnimationFrame(tickMotion);

  return {
    refresh,
    reset() {
      zoom = 1;
      column = 0;
      row = 0;
      velCol = 0;
      velRow = 0;
      refresh();
    },
  };
}
