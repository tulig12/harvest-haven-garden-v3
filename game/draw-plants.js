// draw-plants.js — menggambar tiap tanaman di tiap tahap tumbuh, dengan kode.
// Satu tugas: bagaimana wortel, selada, stroberi, tomat, jagung, dan labu terlihat
// sebagai kecambah, daun muda, semak berbunga, lalu buah yang siap dipetik.

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, ang, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.22, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y0, y1, color, w = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y0);
  ctx.lineTo(x, y1);
  ctx.stroke();
}

function flower(ctx, x, y, r, petal, center) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ellipse(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.62, r * 0.62, petal);
  }
  ellipse(ctx, x, y, r * 0.55, r * 0.55, center);
}

// Gambar satu tanaman. cx = tengah alas, groundY = permukaan tanah,
// s = skala, stage 0..3, wilted = layu (cokelat, terkulai).
export function drawCrop(ctx, crop, stage, cx, groundY, s, wilted = false) {
  const leafC = wilted ? '#8a6d3b' : crop.leafColor;
  const dark = wilted ? '#6d5630' : '#2f6b33';
  ctx.save();
  if (wilted) { ctx.translate(cx, groundY); ctx.rotate(0.18); ctx.translate(-cx, -groundY); }
  const L = crop.leafColor;
  if (crop.id === 'wortel') {
    if (stage === 0) { leaf(ctx, cx - 4, groundY, 10 * s, -0.5, leafC); leaf(ctx, cx + 4, groundY, 10 * s, 0.5, leafC); }
    else if (stage === 1) { for (const a of [-0.9, -0.3, 0.3, 0.9]) leaf(ctx, cx, groundY, 16 * s, a, leafC); }
    else if (stage === 2) { for (const a of [-1.1, -0.6, 0, 0.6, 1.1]) leaf(ctx, cx, groundY, 22 * s, a, leafC); ellipse(ctx, cx, groundY - 2 * s, 7 * s, 4 * s, crop.color); }
    else { for (const a of [-1.2, -0.7, -0.2, 0.3, 0.8, 1.2]) leaf(ctx, cx, groundY, 26 * s, a, leafC); ctx.fillStyle = crop.color; ctx.beginPath(); ctx.moveTo(cx - 8 * s, groundY - 2 * s); ctx.lineTo(cx + 8 * s, groundY - 2 * s); ctx.lineTo(cx, groundY + 12 * s); ctx.closePath(); ctx.fill(); }
  } else if (crop.id === 'selada') {
    if (stage === 0) { ellipse(ctx, cx, groundY - 3 * s, 5 * s, 3 * s, leafC); }
    else { const r = [10, 15, 20][stage - 1] * s; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; ellipse(ctx, cx + Math.cos(a) * r * 0.55, groundY - r * 0.4 + Math.sin(a) * r * 0.25, r * 0.55, r * 0.4, i % 2 ? leafC : '#a5d68a'); } ellipse(ctx, cx, groundY - r * 0.5, r * 0.6, r * 0.45, '#c9e8a8'); }
  } else if (crop.id === 'stroberi') {
    if (stage === 0) { leaf(ctx, cx - 3, groundY, 9 * s, -0.6, leafC); leaf(ctx, cx + 3, groundY, 9 * s, 0.6, leafC); }
    else if (stage === 1) { for (const a of [-0.8, -0.2, 0.4, 1.0]) leaf(ctx, cx, groundY, 14 * s, a, leafC); }
    else if (stage === 2) { for (const a of [-0.9, -0.3, 0.3, 0.9]) leaf(ctx, cx, groundY, 18 * s, a, leafC); flower(ctx, cx - 10 * s, groundY - 16 * s, 4 * s, '#fdfdfd', '#f2c230'); flower(ctx, cx + 10 * s, groundY - 20 * s, 4 * s, '#fdfdfd', '#f2c230'); }
    else { for (const a of [-0.9, -0.3, 0.3, 0.9]) leaf(ctx, cx, groundY, 18 * s, a, leafC); for (const [dx, dy] of [[-11, -8], [0, -14], [11, -8]]) { ellipse(ctx, cx + dx * s, groundY + dy * s, 6 * s, 7 * s, crop.color); ellipse(ctx, cx + dx * s, groundY + (dy - 5) * s, 3 * s, 2 * s, leafC); } }
  } else if (crop.id === 'tomat') {
    if (stage === 0) { stem(ctx, cx, groundY, groundY - 10 * s, dark, 2); leaf(ctx, cx, groundY - 6 * s, 8 * s, -0.7, leafC); leaf(ctx, cx, groundY - 6 * s, 8 * s, 0.7, leafC); }
    else if (stage === 1) { stem(ctx, cx, groundY, groundY - 22 * s, dark, 3); for (const [dx, dy, a] of [[-6, -8, -0.9], [6, -12, 0.9], [-5, -16, -0.6], [5, -20, 0.6]]) leaf(ctx, cx + dx * s, groundY + dy * s, 11 * s, a, leafC); }
    else if (stage === 2) { stem(ctx, cx, groundY, groundY - 30 * s, dark, 3); for (const [dx, dy, a] of [[-8, -10, -0.9], [8, -14, 0.9], [-7, -22, -0.6], [7, -26, 0.6]]) leaf(ctx, cx + dx * s, groundY + dy * s, 13 * s, a, leafC); flower(ctx, cx - 8 * s, groundY - 26 * s, 3.5 * s, '#f7e05a', '#d99a1f'); flower(ctx, cx + 9 * s, groundY - 30 * s, 3.5 * s, '#f7e05a', '#d99a1f'); }
    else { stem(ctx, cx, groundY, groundY - 34 * s, dark, 3); for (const [dx, dy, a] of [[-9, -10, -0.9], [9, -14, 0.9], [-8, -24, -0.6], [8, -28, 0.6]]) leaf(ctx, cx + dx * s, groundY + dy * s, 14 * s, a, leafC); for (const [dx, dy] of [[-10, -18], [8, -24], [0, -12]]) ellipse(ctx, cx + dx * s, groundY + dy * s, 7 * s, 7 * s, crop.color); }
  } else if (crop.id === 'jagung') {
    if (stage === 0) { stem(ctx, cx, groundY, groundY - 12 * s, dark, 2); leaf(ctx, cx, groundY - 8 * s, 9 * s, -0.8, leafC); leaf(ctx, cx, groundY - 8 * s, 9 * s, 0.8, leafC); }
    else if (stage === 1) { stem(ctx, cx, groundY, groundY - 30 * s, dark, 3); for (const [dx, dy, a] of [[-4, -10, -1.0], [4, -16, 1.0], [-4, -22, -0.7], [4, -26, 0.7]]) leaf(ctx, cx + dx * s, groundY + dy * s, 16 * s, a, leafC); }
    else if (stage === 2) { stem(ctx, cx, groundY, groundY - 42 * s, dark, 3); for (const [dx, dy, a] of [[-5, -12, -1.0], [5, -18, 1.0], [-5, -26, -0.7], [5, -32, 0.7], [-4, -38, -0.5]]) leaf(ctx, cx + dx * s, groundY + dy * s, 18 * s, a, leafC); ctx.strokeStyle = '#e8c96a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, groundY - 42 * s); ctx.lineTo(cx - 5 * s, groundY - 52 * s); ctx.moveTo(cx, groundY - 42 * s); ctx.lineTo(cx + 5 * s, groundY - 52 * s); ctx.stroke(); }
    else { stem(ctx, cx, groundY, groundY - 48 * s, dark, 3); for (const [dx, dy, a] of [[-6, -14, -1.0], [6, -20, 1.0], [-6, -30, -0.7], [6, -36, 0.7]]) leaf(ctx, cx + dx * s, groundY + dy * s, 20 * s, a, leafC); ctx.fillStyle = crop.color; ctx.beginPath(); ctx.ellipse(cx + 9 * s, groundY - 22 * s, 6 * s, 11 * s, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#7fae4e'; ctx.beginPath(); ctx.ellipse(cx + 5 * s, groundY - 22 * s, 5 * s, 10 * s, 0.25, 0, Math.PI * 2); ctx.fill(); }
  } else if (crop.id === 'labu') {
    if (stage === 0) { leaf(ctx, cx - 3, groundY, 9 * s, -0.6, leafC); leaf(ctx, cx + 3, groundY, 9 * s, 0.6, leafC); }
    else if (stage === 1) { stem(ctx, cx, groundY, groundY - 6 * s, dark, 3); for (const a of [-1.0, -0.4, 0.2, 0.8]) leaf(ctx, cx, groundY - 4 * s, 16 * s, a, leafC); }
    else if (stage === 2) { for (const a of [-1.1, -0.5, 0.1, 0.7, 1.2]) leaf(ctx, cx, groundY - 4 * s, 20 * s, a, leafC); flower(ctx, cx + 12 * s, groundY - 14 * s, 6 * s, '#f7c948', '#e07b24'); }
    else { for (const a of [-1.1, -0.5, 0.1, 0.7, 1.2]) leaf(ctx, cx, groundY - 4 * s, 20 * s, a, leafC); ellipse(ctx, cx, groundY - 8 * s, 15 * s, 12 * s, crop.color); ctx.strokeStyle = '#c25e14'; ctx.lineWidth = 2; for (const dx of [-7, 0, 7]) { ctx.beginPath(); ctx.moveTo(cx + dx * s, groundY - 19 * s); ctx.quadraticCurveTo(cx + dx * s, groundY - 8 * s, cx + dx * s, groundY + 3 * s); ctx.stroke(); } stem(ctx, cx, groundY - 18 * s, groundY - 24 * s, dark, 3); }
  }
  ctx.restore();
}

// Ikon kecil tanaman untuk paket benih dan keranjang panen.
export function drawCropIcon(ctx, crop, x, y, s) {
  drawCrop(ctx, crop, 3, x, y, s * 0.8);
}
