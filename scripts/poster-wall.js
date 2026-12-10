import { MOVIE_POSTERS } from './posters.js?v=7';

const wall = document.querySelector('#poster-wall');
const stage = wall.querySelector('.wall-stage');
const cards = new Map();
let column = 0;
let row = 0;
let drag;
let moved = false;
let frame = 0;

function paint() {
  frame = 0;
  if (!wall.open) return;
  const w = stage.clientWidth, h = stage.clientHeight;
  const width = Math.min(w * .305, h * .36);
  const height = width * 1.46;
  const radius = width / .305 * .72;
  const rows = Math.ceil(h / (height * 2.22)) + 1;
  const step = Math.min(.42, width / radius);
  const cols = Math.ceil(Math.min(1.38, Math.asin(Math.min(1, (w + width) / (2 * radius)))) / step) + 1;
  const visible = new Set();
  for (let r = Math.round(row) - rows; r <= Math.round(row) + rows; r++) {
    for (let c = Math.round(column) - cols; c <= Math.round(column) + cols; c++) {
      const angle = (c + (r & 1) * .5 - column) * step;
      if (Math.abs(angle) > 1.38) continue;
      const key = r + ',' + c;
      visible.add(key);
      let card = cards.get(key);
      if (!card) {
        const idx = ((r * 7 + c) % MOVIE_POSTERS.length + MOVIE_POSTERS.length) % MOVIE_POSTERS.length;
        const item = MOVIE_POSTERS[idx];
        card = document.createElement('button');
        card.className = 'wall-card';
        card.type = 'button';
        const image = new Image();
        image.src = item.poster;
        image.alt = item.title;
        image.draggable = false;
        card.append(image);
        card.addEventListener('click', e => {
          if (e.detail && moved) return;
          if (document.querySelector('[data-poster-modal]') && wall.dataset.inspectorReady) {
            wall.close();
            document.dispatchEvent(new CustomEvent('wall-select', { detail: idx }));
          } else {
            image.scrollIntoView({ block: 'nearest' });
            wall.querySelector('.wall-close').textContent = item.title + ' · Close';
          }
        });
        stage.append(card);
        cards.set(key, card);
      }
      const depth = Math.cos(angle);
      const x = w / 2 + Math.sin(angle) * radius;
      const y = h * .49 + (r - row) * height * 1.11 + (1 - depth) * h * .055;
      card.style.width = width + 'px';
      card.style.height = height + 'px';
      card.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) perspective(1100px) rotateY(${-angle * 39}deg) rotateX(${(row-r)*5.5}deg) scale(${.82+.24*depth})`;
      card.style.filter = `brightness(${.62+.38*depth})`;
    }
  }
  for (const [key, card] of cards) if (!visible.has(key)) { card.remove(); cards.delete(key); }
}
function refresh() { if (!frame) frame = requestAnimationFrame(paint); }
document.querySelector('[data-open-wall]').onclick = () => {
  wall.querySelector('.wall-close').textContent = 'Close';
  wall.showModal(); stage.focus(); refresh();
};
wall.querySelector('.wall-close').onclick = () => wall.close();
stage.onpointerdown = e => { if (e.isPrimary) { drag = { id:e.pointerId, x:e.clientX, y:e.clientY, column, row }; moved = false; } };
stage.onpointermove = e => {
  if (!drag || drag.id !== e.pointerId) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!moved && Math.hypot(dx,dy) < 6) return;
  moved = true;
  stage.setPointerCapture(e.pointerId);
  const width = Math.min(stage.clientWidth * .305, stage.clientHeight * .36);
  column = drag.column - dx / width; row = drag.row - dy / (width * 1.46 * 1.11);
  refresh();
};
window.addEventListener('pointerup', () => { drag = null; });
stage.onpointercancel = () => { drag = null; };
stage.onkeydown = e => {
  const delta = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }[e.key];
  if (delta) { e.preventDefault(); column += delta[0]; row += delta[1]; refresh(); }
};
new ResizeObserver(refresh).observe(stage);
