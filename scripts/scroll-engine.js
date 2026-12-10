import { pinProgress } from './scroll-math.js?v=4';

const subscribers = new Set();
let lenis = null;
let reducedMotion = false;

/**
 * Starts the single requestAnimationFrame loop driving Lenis + all scroll sections.
 * Honors prefers-reduced-motion by disabling smooth wheel interpolation while preserving
 * scroll-to-progress mappings.
 */
export function startScroll() {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  reducedMotion = mq.matches;

  const initLenis = () => {
    if (reducedMotion || lenis || typeof window.Lenis !== 'function') return;
    lenis = new window.Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      anchors: false,
    });
  };

  initLenis();

  const onMotionChange = (e) => {
    reducedMotion = e.matches;
    if (reducedMotion && lenis) {
      lenis.destroy();
      lenis = null;
    } else if (!reducedMotion) {
      initLenis();
    }
  };
  mq.addEventListener?.('change', onMotionChange);

  let raf = 0;
  const flush = (time = performance.now()) => {
    subscribers.forEach((fn) => fn(time, reducedMotion));
  };

  const loop = (time) => {
    if (!lenis && !reducedMotion && typeof window.Lenis === 'function') {
      initLenis();
    }
    lenis?.raf(time);
    flush(time);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  const onViewportMove = () => flush();
  window.addEventListener('scroll', onViewportMove, { passive: true });
  window.addEventListener('resize', onViewportMove, { passive: true });

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('scroll', onViewportMove);
    window.removeEventListener('resize', onViewportMove);
    mq.removeEventListener?.('change', onMotionChange);
    lenis?.destroy();
    lenis = null;
  };
}

export function onFrame(fn) {
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}

/**
 * Drives a sticky stage section only while visible and only when progress delta is meaningful.
 * Forces an initial draw immediately so above-the-fold or mid-load jumps render cleanly.
 */
export function drive(section, render) {
  let last = -1;
  const update = (_time, reduced) => {
    const { p, rect, vh } = pinProgress(section);
    if (rect.bottom < 0 || rect.top > vh) {
      if (last !== -1 && (rect.bottom < 0 || rect.top > vh)) {
        const edge = rect.top > vh ? 0 : 1;
        if (Math.abs(edge - last) >= 0.0005) {
          last = edge;
          render(edge, rect, vh, reduced);
        }
      }
      return;
    }
    if (Math.abs(p - last) < 0.00005) return;
    last = p;
    render(p, rect, vh, reduced);
  };

  const initial = pinProgress(section);
  render(initial.p, initial.rect, initial.vh, reducedMotion);
  last = initial.p;

  return onFrame(update);
}

/** Smoothly scrolls to a selector or vertical pixel coordinate via Lenis. */
export function scrollToTarget(hashOrY) {
  const target = typeof hashOrY === 'number' ? hashOrY : document.querySelector(hashOrY);
  if (target == null) return;
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.4 });
  } else if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: reducedMotion ? 'auto' : 'smooth' });
  } else {
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  }
}

/** Observes [data-reveal] blocks outside sticky stages and reveals once in view. */
export function watchReveals(root = document) {
  const markAll = () => {
    root.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    markAll();
    return () => {};
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -2% 0px' },
  );

  const scan = () => {
    root.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));
  };
  scan();

  const mo = new MutationObserver(scan);
  mo.observe(root === document ? document.body : root, { childList: true, subtree: true });

  // Fail-safe so nothing stays hidden if observer timing stalls.
  const safety = setTimeout(markAll, 2400);

  return () => {
    clearTimeout(safety);
    mo.disconnect();
    io.disconnect();
  };
}

/** Fits an edge-to-edge display wordmark to its parent container without guessing vw units. */
export function fitText(el) {
  if (!el || !el.parentElement) return () => {};
  const parent = el.parentElement;
  const PROBE = 100;

  const fit = () => {
    el.style.fontSize = `${PROBE}px`;
    const cs = getComputedStyle(parent);
    const available = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const natural = el.offsetWidth;
    if (natural > 0 && available > 0) {
      el.style.fontSize = `${(PROBE * available) / natural}px`;
    }
  };

  fit();
  document.fonts?.ready.then(fit);
  const ro = new ResizeObserver(fit);
  ro.observe(parent);
  return () => ro.disconnect();
}
