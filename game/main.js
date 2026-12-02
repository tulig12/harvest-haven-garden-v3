// main.js — titik masuk game: kanvas, loop gambar, dan pengait input.
// Satu tugas: menghidupkan semua modul lain dan menjaga satu frame tetap utuh.

import { newGame } from './state.js';
import { render, W, H } from './draw-garden.js';
import { handleClick, handleKey } from './input.js';
import { shotState, isShotName } from './shots.js';
import { refreshPrices } from './market.js';
import { mulberry32 } from './state.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

let state;
let isShot = false;
if (shotName && isShotName(shotName)) {
  state = shotState(shotName, seed);
  isShot = true;
} else {
  state = newGame();
  refreshPrices(state, mulberry32(11));
}

const ui = {
  mouse: { x: 0, y: 0, inside: false },
  time: 0,
  hotspots: [],
  muted: false,
};

// Untuk playtest lewat konsol: window.__kebun.state, .click(x, y), .key(k).
window.__kebun = {
  state,
  ui,
  click(x, y) { return handleClick(state, ui, x, y); },
  key(k) { return handleKey(state, ui, k); },
  restart() { state = newGame(); refreshPrices(state, mulberry32(11)); window.__kebun.state = state; },
};

function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height };
}

canvas.addEventListener('mousemove', (e) => {
  const p = toCanvas(e);
  ui.mouse.x = p.x;
  ui.mouse.y = p.y;
  ui.mouse.inside = true;
});
canvas.addEventListener('mouseleave', () => { ui.mouse.inside = false; });
canvas.addEventListener('click', (e) => {
  const p = toCanvas(e);
  const res = handleClick(state, ui, p.x, p.y);
  if (res === 'restart') {
    state = newGame();
    refreshPrices(state, mulberry32(Date.now() % 100000));
    window.__kebun.state = state;
  }
});
window.addEventListener('keydown', (e) => {
  if (e.key === ' ') e.preventDefault();
  const res = handleKey(state, ui, e.key);
  if (res === 'restart') {
    state = newGame();
    refreshPrices(state, mulberry32(Date.now() % 100000));
    window.__kebun.state = state;
  }
});

let last = performance.now();
let birdTimer = 0;
function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  ui.time = now;
  // Kicau burung sesekali di pagi yang cerah.
  birdTimer += dt;
  if (!isShot && birdTimer > 9000 && state.weather === 'cerah' && !state.marketOpen) {
    birdTimer = 0;
    import('./audio.js').then((m) => m.sfx.bird());
  }
  if (isShot && state.shotCursor) {
    ui.mouse.x = state.shotCursor.x;
    ui.mouse.y = state.shotCursor.y;
    ui.mouse.inside = true;
  }
  render(state, ctx, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
document.title = 'Kebun Embun — Harvest Haven';
