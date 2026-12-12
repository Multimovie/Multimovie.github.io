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
  let lastWidth = parent.clientWidth;
  const ro = new ResizeObserver(() => {
    if (lastWidth === parent.clientWidth) return;
    lastWidth = parent.clientWidth;
    requestAnimationFrame(fit);
  });
  ro.observe(parent);
  return () => ro.disconnect();
}
