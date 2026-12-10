export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const lerp = (a, b, t) => a + (b - a) * t;

/** Normalized progress of v inside [a, b], clamped to 0..1. */
export const range = (v, a, b) => clamp((v - a) / (b - a));

export const smoothstep = (t) => t * t * (3 - 2 * t);

export const easeOutCubic = (t) => 1 - (1 - t) ** 3;

/**
 * Progress through a tall section whose child is position: sticky.
 * 0 when section top meets viewport top, 1 when pinned child unpins.
 */
export function pinProgress(el) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  return {
    p: clamp(-rect.top / Math.max(1, rect.height - vh)),
    rect,
    vh,
  };
}
