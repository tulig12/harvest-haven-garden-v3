// draw-garden.js — semua yang terlihat: langit, bedengan, HUD, inventaris,
// pasar Pak Darma, ringkasan pagi, dan layar Festival Panen.
// Satu tugas: mengubah state menjadi gambar. Tidak ada logika permainan di sini.

import { CROPS, SEASONS, TOOLS, FESTIVAL_TARGET_SALES, COMPOST_PRICE } from './data.js';
import { growthStage, isMature, seasonOf, dayInSeason, harvestCount } from './state.js';
import { drawCrop, drawCropIcon } from './draw-plants.js';

export const W = 1280;
export const H = 480;
const TOP_H = 54;
const BOTTOM_Y = 344;
const BED_W = 303;
const BED_H = 128;
const BED_GAP = 12;
const BED_X0 = 16;
const BED_Y0 = 62;
const STAGE_NAMES = ['Kecambah', 'Daun muda', 'Berbunga', 'Siap panen'];

export function bedRect(i) {
  const col = i % 4;
  const row = Math.floor(i / 4);
  return { x: BED_X0 + col * (BED_W + BED_GAP), y: BED_Y0 + row * (BED_H + 14), w: BED_W, h: BED_H };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function soilColor(moisture) {
  // Kering = cokelat muda, lembap = cokelat gelap.
  const t = moisture / 100;
  const r = Math.round(172 - 72 * t);
  const g = Math.round(128 - 58 * t);
  const b = Math.round(90 - 40 * t);
  return `rgb(${r},${g},${b})`;
}

function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = '#f2c230';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9961a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'C', x, y + r * 0.4, `bold ${Math.round(r)}px system-ui, sans-serif`, '#8a6410', 'center');
}

function drawRibbon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#3b6fd4';
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(-16, -16); ctx.lineTo(-16, 2); ctx.lineTo(0, -4); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(16, -16); ctx.lineTo(16, 2); ctx.lineTo(0, -4); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(-7, 16); ctx.lineTo(0, 10); ctx.lineTo(7, 16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2b4f9e';
  ctx.beginPath(); ctx.arc(0, -6, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7ea6f0';
  ctx.beginPath(); ctx.arc(-2, -8, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawDroplet(ctx, x, y, s, wet) {
  ctx.fillStyle = wet ? '#3a9bdc' : '#b9c4c9';
  ctx.beginPath();
  ctx.moveTo(x, y - 6 * s);
  ctx.quadraticCurveTo(x + 5 * s, y + 1 * s, x, y + 5 * s);
  ctx.quadraticCurveTo(x - 5 * s, y + 1 * s, x, y - 6 * s);
  ctx.fill();
}

function drawBed(ctx, state, i, ui) {
  const bed = state.beds[i];
  const r = bedRect(i);
  const hover = ui.mouse.inside && ui.mouse.x >= r.x && ui.mouse.x <= r.x + r.w && ui.mouse.y >= r.y && ui.mouse.y <= r.y + r.h;
  // Bingkai kayu bedengan.
  ctx.fillStyle = '#8a5a33';
  rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
  ctx.fillStyle = '#a9743f';
  rr(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 8); ctx.fill();
  // Tanah.
  ctx.fillStyle = soilColor(bed.moisture);
  rr(ctx, r.x + 9, r.y + 9, r.w - 18, r.h - 34, 6); ctx.fill();
  // Alur tanah.
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (let k = 1; k <= 3; k++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 14, r.y + 9 + (k * (r.h - 34)) / 4);
    ctx.lineTo(r.x + r.w - 14, r.y + 9 + (k * (r.h - 34)) / 4);
    ctx.stroke();
  }
  const groundY = r.y + r.h - 34;
  if (bed.crop) {
    const crop = CROPS.find((c) => c.id === bed.crop);
    const stage = growthStage(crop, bed.growth);
    for (let p = 0; p < 3; p++) {
      const cx = r.x + r.w * (0.22 + p * 0.28);
      drawCrop(ctx, crop, stage, cx, groundY, 1.05, bed.wilted);
    }
    if (bed.pest) {
      // Ulat hijau dengan tanda seru.
      const px = r.x + r.w - 30;
      const py = r.y + 26;
      ctx.fillStyle = '#7bc043';
      ctx.beginPath(); ctx.ellipse(px, py, 12, 7, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5da32e';
      ctx.beginPath(); ctx.arc(px - 10, py - 3, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(px - 11, py - 4, 1.6, 0, Math.PI * 2); ctx.fill();
      text(ctx, '!', px + 14, py + 4, 'bold 16px system-ui, sans-serif', '#d63c2f');
    }
    if (isMature(bed)) {
      ctx.fillStyle = 'rgba(242,194,48,0.95)';
      rr(ctx, r.x + r.w - 96, r.y + r.h - 28, 88, 20, 10); ctx.fill();
      text(ctx, 'SIAP PANEN', r.x + r.w - 52, r.y + r.h - 14, 'bold 11px system-ui, sans-serif', '#6b4a00', 'center');
    }
  } else {
    text(ctx, 'bedengan kosong — pilih benih, lalu klik', r.x + r.w / 2, r.y + 52, '12px system-ui, sans-serif', 'rgba(255,255,255,0.55)', 'center');
  }
  // Strip label: nama + tahap + kelembapan.
  ctx.fillStyle = 'rgba(60,40,20,0.55)';
  rr(ctx, r.x + 9, r.y + r.h - 26, r.w - 18, 20, 6); ctx.fill();
  const label = bed.crop
    ? `${CROPS.find((c) => c.id === bed.crop).name} • ${bed.wilted ? 'LAYU' : STAGE_NAMES[growthStage(CROPS.find((c) => c.id === bed.crop), bed.growth)]}`
    : `Bedengan ${i + 1}`;
  text(ctx, label, r.x + 18, r.y + r.h - 12, 'bold 12px system-ui, sans-serif', '#fff');
  if (!isMature(bed)) {
    drawDroplet(ctx, r.x + r.w - 34, r.y + r.h - 17, 1, bed.moisture > 20);
    if (bed.boosted > 0) text(ctx, '+subur', r.x + r.w - 78, r.y + r.h - 12, 'bold 11px system-ui, sans-serif', '#b8e986');
  }
  if (hover) {
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 3;
    rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12); ctx.stroke();
  }
}

function drawTopBar(ctx, state, ui) {
  ctx.fillStyle = '#3d2b1f';
  ctx.fillRect(0, 0, W, TOP_H);
  ctx.fillStyle = '#5b3f27';
  ctx.fillRect(0, TOP_H - 4, W, 4);
  text(ctx, 'KEBUN EMBUN', 16, 24, 'bold 20px Georgia, serif', '#ffe9a8');
  // Baris kedua judul: pesan permainan saat ada, kalau tidak tagline kebun.
  const subtitle = (state.message && ui.time < state.messageUntil) ? state.message : 'Harvest Haven • kebun nenek Sari';
  ctx.font = '11px system-ui, sans-serif';
  let sub = subtitle;
  while (sub.length > 4 && ctx.measureText(sub).width > 300) sub = sub.slice(0, -2);
  if (sub !== subtitle) sub = sub.slice(0, -1) + '…';
  text(ctx, sub, 16, 42, '11px system-ui, sans-serif', (state.message && ui.time < state.messageUntil) ? '#ffe9a8' : '#d8c3a5');
  // Kalender musim: 4 musim, titik hari di musim berjalan.
  const season = seasonOf(state);
  let cx = 330;
  for (const s of SEASONS) {
    const active = s.id === season.id;
    const w = 118;
    ctx.fillStyle = active ? '#ffe9a8' : 'rgba(255,255,255,0.12)';
    rr(ctx, cx, 8, w, 38, 8); ctx.fill();
    text(ctx, s.name, cx + w / 2, 24, `bold 12px system-ui, sans-serif`, active ? '#3d2b1f' : '#e8dcc8', 'center');
    if (s.days > 0) {
      for (let d = 0; d < s.days; d++) {
        const done = SEASONS.indexOf(s) < SEASONS.indexOf(season) || (active && d < dayInSeason(state) - 1);
        const cur = active && d === dayInSeason(state) - 1;
        ctx.fillStyle = cur ? '#d63c2f' : done ? '#3d2b1f' : 'rgba(61,43,31,0.35)';
        ctx.beginPath(); ctx.arc(cx + 16 + d * 15, 36, cur ? 5 : 4, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      text(ctx, 'tahun depan', cx + w / 2, 37, '10px system-ui, sans-serif', '#cbb894', 'center');
    }
    cx += w + 8;
  }
  // Koin, pita biru, cuaca.
  const rx = 872;
  drawCoin(ctx, rx + 10, 27, 11);
  text(ctx, `${state.coins}`, rx + 26, 32, 'bold 17px system-ui, sans-serif', '#ffe9a8');
  drawRibbon(ctx, rx + 92, 30, 0.8);
  const prog = Math.min(1, state.totalSales / FESTIVAL_TARGET_SALES);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  rr(ctx, rx + 108, 18, 96, 16, 8); ctx.fill();
  ctx.fillStyle = '#7ea6f0';
  rr(ctx, rx + 108, 18, Math.max(16, 96 * prog), 16, 8); ctx.fill();
  text(ctx, `Pita Biru ${state.totalSales}/${FESTIVAL_TARGET_SALES}`, rx + 108, 48, '10px system-ui, sans-serif', '#d8c3a5');
  text(ctx, state.weather === 'hujan' ? 'Hujan' : 'Cerah', rx + 222, 32, 'bold 13px system-ui, sans-serif', state.weather === 'hujan' ? '#9fd0f0' : '#ffe9a8');
  // Tombol Pasar dan Tidur (hotspot dicatat di render).
  ui.hotspots.push({ x: 1150, y: 9, w: 56, h: 36, action: 'market' });
  ctx.fillStyle = '#7a5a2e';
  rr(ctx, 1150, 9, 56, 36, 8); ctx.fill();
  text(ctx, 'Pasar', 1178, 32, 'bold 13px system-ui, sans-serif', '#fff', 'center');
  ui.hotspots.push({ x: 1212, y: 9, w: 56, h: 36, action: 'sleep' });
  ctx.fillStyle = '#d63c2f';
  rr(ctx, 1212, 9, 56, 36, 8); ctx.fill();
  text(ctx, 'Tidur', 1240, 32, 'bold 13px system-ui, sans-serif', '#fff', 'center');
}

function drawBottomBar(ctx, state, ui) {
  ctx.fillStyle = '#3d2b1f';
  ctx.fillRect(0, BOTTOM_Y, W, H - BOTTOM_Y);
  ctx.fillStyle = '#5b3f27';
  ctx.fillRect(0, BOTTOM_Y, W, 4);
  text(ctx, 'BENIH  (klik paket, lalu klik bedengan)', 16, BOTTOM_Y + 22, 'bold 11px system-ui, sans-serif', '#d8c3a5');
  // Paket benih.
  let px = 16;
  for (let i = 0; i < CROPS.length; i++) {
    const c = CROPS[i];
    const w = 88;
    const sel = state.selectedSeed === c.id;
    ui.hotspots.push({ x: px, y: BOTTOM_Y + 30, w, h: 88, action: 'seed', arg: c.id });
    ctx.fillStyle = sel ? '#ffe9a8' : '#5b3f27';
    rr(ctx, px, BOTTOM_Y + 30, w, 88, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#d63c2f'; ctx.lineWidth = 3; rr(ctx, px, BOTTOM_Y + 30, w, 88, 8); ctx.stroke(); }
    drawCropIcon(ctx, c, px + w / 2, BOTTOM_Y + 74, 0.9);
    text(ctx, c.name, px + w / 2, BOTTOM_Y + 52, 'bold 12px system-ui, sans-serif', sel ? '#3d2b1f' : '#fff', 'center');
    text(ctx, `x${state.seeds[c.id]}`, px + 10, BOTTOM_Y + 106, 'bold 12px system-ui, sans-serif', sel ? '#3d2b1f' : '#ffe9a8');
    text(ctx, `${c.seedCost} koin`, px + w - 8, BOTTOM_Y + 106, '11px system-ui, sans-serif', sel ? '#5b3f27' : '#d8c3a5', 'right');
    px += w + 6;
  }
  // Alat.
  const tx0 = 580;
  text(ctx, 'ALAT  (Z / X / C / V)', tx0, BOTTOM_Y + 22, 'bold 11px system-ui, sans-serif', '#d8c3a5');
  let tx = tx0;
  for (const t of TOOLS) {
    const sel = state.tool === t.id;
    const w = 62;
    ui.hotspots.push({ x: tx, y: BOTTOM_Y + 30, w, h: 88, action: 'tool', arg: t.id });
    ctx.fillStyle = sel ? '#ffe9a8' : '#5b3f27';
    rr(ctx, tx, BOTTOM_Y + 30, w, 88, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#d63c2f'; ctx.lineWidth = 3; rr(ctx, tx, BOTTOM_Y + 30, w, 88, 8); ctx.stroke(); }
    drawToolIcon(ctx, t.id, tx + w / 2, BOTTOM_Y + 66, 1);
    text(ctx, t.name, tx + w / 2, BOTTOM_Y + 92, 'bold 10px system-ui, sans-serif', sel ? '#3d2b1f' : '#fff', 'center');
    text(ctx, t.key, tx + w / 2, BOTTOM_Y + 108, '10px system-ui, sans-serif', sel ? '#5b3f27' : '#d8c3a5', 'center');
    tx += w + 6;
  }
  // Keranjang panen.
  const hx = 872;
  text(ctx, `KERANJANG PANEN  (${harvestCount(state)} buah)`, hx, BOTTOM_Y + 22, 'bold 11px system-ui, sans-serif', '#d8c3a5');
  let hx2 = hx;
  for (const c of CROPS) {
    const n = state.harvest[c.id];
    if (!n) continue;
    drawCropIcon(ctx, c, hx2 + 12, BOTTOM_Y + 66, 0.55);
    text(ctx, `x${n}`, hx2 + 24, BOTTOM_Y + 70, 'bold 12px system-ui, sans-serif', '#fff');
    hx2 += 62;
  }
  if (!harvestCount(state)) text(ctx, 'Masih kosong — panen tanaman matang.', hx, BOTTOM_Y + 62, '12px system-ui, sans-serif', '#b09a7a');
  text(ctx, `Kompos: ${state.compost} karung`, hx, BOTTOM_Y + 92, '12px system-ui, sans-serif', '#d8c3a5');
  text(ctx, 'Jual panen di Pasar (tombol di atas) — harga tertinggi di musim gugur.', hx, BOTTOM_Y + 112, '11px system-ui, sans-serif', '#b09a7a');
  // Tombol bisu.
  ui.hotspots.push({ x: 1224, y: BOTTOM_Y + 8, w: 40, h: 24, action: 'mute' });
  ctx.fillStyle = '#5b3f27';
  rr(ctx, 1224, BOTTOM_Y + 8, 40, 24, 6); ctx.fill();
  text(ctx, ui.muted ? 'Diam' : 'Suara', 1244, BOTTOM_Y + 25, '11px system-ui, sans-serif', '#fff', 'center');
}

function drawToolIcon(ctx, tool, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (tool === 'water') {
    ctx.fillStyle = '#5b8dbf';
    rr(ctx, -14, -8, 26, 18, 5); ctx.fill();
    ctx.strokeStyle = '#3f6a94'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(24, -10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, -4); ctx.quadraticCurveTo(-24, -4, -22, 6); ctx.stroke();
    ctx.fillStyle = '#3a9bdc';
    for (const [dx, dy] of [[18, -4], [24, 0], [28, -6]]) { ctx.beginPath(); ctx.arc(dx, dy, 2.4, 0, Math.PI * 2); ctx.fill(); }
  } else if (tool === 'plant') {
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-8, -16); ctx.lineTo(6, 8); ctx.stroke();
    ctx.fillStyle = '#9aa0a6';
    ctx.beginPath(); ctx.moveTo(6, 6); ctx.lineTo(16, 2); ctx.lineTo(12, 16); ctx.lineTo(2, 16); ctx.closePath(); ctx.fill();
  } else if (tool === 'harvest') {
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -2, 13, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#b07a3e';
    ctx.beginPath(); ctx.moveTo(-16, -2); ctx.lineTo(16, -2); ctx.lineTo(12, 14); ctx.lineTo(-12, 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d94f5c'; ctx.beginPath(); ctx.arc(-6, -4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e07840'; ctx.beginPath(); ctx.arc(5, -5, 4, 0, Math.PI * 2); ctx.fill();
  } else if (tool === 'compost') {
    ctx.fillStyle = '#7a5a2e';
    rr(ctx, -12, -12, 24, 26, 6); ctx.fill();
    ctx.fillStyle = '#5da24a';
    ctx.beginPath(); ctx.arc(-4, -12, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(5, -13, 5, 0, Math.PI * 2); ctx.fill();
    text(ctx, '+', 0, 8, 'bold 14px system-ui, sans-serif', '#ffe9a8', 'center');
  }
  ctx.restore();
}

// Kursor membawa alat yang sedang dipegang — kaleng selalu terlihat saat menyiram.
export function drawCursorTool(ctx, state, ui) {
  if (!ui.mouse.inside || state.marketOpen || state.summary || state.festival) return;
  const { x, y } = ui.mouse;
  ctx.save();
  ctx.globalAlpha = 0.95;
  drawToolIcon(ctx, state.tool, x + 14, y + 10, 1.15);
  const tool = TOOLS.find((t) => t.id === state.tool);
  text(ctx, tool.name, x + 34, y + 34, 'bold 11px system-ui, sans-serif', '#fff');
  ctx.restore();
  if (state.tool === 'water') {
    // Tetesan air jatuh dari kaleng ke bedengan di bawah kursor.
    const t = ui.time;
    ctx.fillStyle = 'rgba(58,155,220,0.85)';
    for (let i = 0; i < 3; i++) {
      const dy = ((t * 0.09 + i * 14) % 42);
      ctx.beginPath(); ctx.arc(x + 34 + i * 4, y + 22 + dy, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawMarket(ctx, state, ui) {
  ctx.fillStyle = 'rgba(30,20,10,0.6)';
  ctx.fillRect(0, 0, W, H);
  const px = 250, py = 44, pw = 780, ph = 420;
  ctx.fillStyle = '#fdf6e3';
  rr(ctx, px, py, pw, ph, 14); ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3;
  rr(ctx, px, py, pw, ph, 14); ctx.stroke();
  text(ctx, 'Pasar Desa — Lapak Pak Darma', px + pw / 2, py + 34, 'bold 20px Georgia, serif', '#3d2b1f', 'center');
  text(ctx, `${seasonOf(state).name}, hari ke-${dayInSeason(state)} — “Harga berubah tiap pagi. Saya tidak pernah menawar dua kali.”`, px + pw / 2, py + 56, '12px system-ui, sans-serif', '#7a5a2e', 'center');
  const colX = [px + 24, px + 220, px + 330, px + 430, px + 560];
  text(ctx, 'Tanaman', colX[0], py + 86, 'bold 12px system-ui, sans-serif', '#5b3f27');
  text(ctx, 'Harga', colX[1], py + 86, 'bold 12px system-ui, sans-serif', '#5b3f27');
  text(ctx, 'Panen', colX[2], py + 86, 'bold 12px system-ui, sans-serif', '#5b3f27');
  text(ctx, 'Jual', colX[3], py + 86, 'bold 12px system-ui, sans-serif', '#5b3f27');
  text(ctx, 'Beli benih', colX[4], py + 86, 'bold 12px system-ui, sans-serif', '#5b3f27');
  let ry = py + 96;
  for (const c of CROPS) {
    const y = ry + 18;
    drawCropIcon(ctx, c, colX[0] + 14, y + 8, 0.6);
    text(ctx, c.name, colX[0] + 30, y + 6, 'bold 13px system-ui, sans-serif', '#3d2b1f');
    text(ctx, `${state.prices[c.id] || c.sell} koin`, colX[1], y + 6, '13px system-ui, sans-serif', '#3d2b1f');
    text(ctx, `x${state.harvest[c.id]}`, colX[2], y + 6, '13px system-ui, sans-serif', '#3d2b1f');
    if (state.harvest[c.id] > 0) {
      ui.hotspots.push({ x: colX[3] - 6, y: ry, w: 84, h: 28, action: 'sell', arg: c.id });
      ctx.fillStyle = '#5da24a'; rr(ctx, colX[3] - 6, ry, 84, 28, 7); ctx.fill();
      text(ctx, `Jual x${state.harvest[c.id]}`, colX[3] + 36, y + 6, 'bold 12px system-ui, sans-serif', '#fff', 'center');
    } else {
      text(ctx, '—', colX[3] + 10, y + 6, '13px system-ui, sans-serif', '#b09a7a');
    }
    const afford = state.coins >= c.seedCost;
    ui.hotspots.push({ x: colX[4] - 6, y: ry, w: 110, h: 28, action: 'buySeed', arg: c.id });
    ctx.fillStyle = afford ? '#7a5a2e' : '#cbb894';
    rr(ctx, colX[4] - 6, ry, 110, 28, 7); ctx.fill();
    text(ctx, `Beli 1 (${c.seedCost})`, colX[4] + 49, y + 6, 'bold 12px system-ui, sans-serif', '#fff', 'center');
    ry += 36;
  }
  // Kompos + jual semua + tutup.
  const fy = py + 96 + 6 * 36 + 12;
  text(ctx, `Kompos: ${state.compost} karung — menyuburkan bedengan 3 hari (+1 tahap tumbuh).`, px + 24, fy + 6, '12px system-ui, sans-serif', '#3d2b1f');
  ui.hotspots.push({ x: px + 560, y: fy - 12, w: 130, h: 30, action: 'buyCompost' });
  ctx.fillStyle = state.coins >= COMPOST_PRICE ? '#7a5a2e' : '#cbb894';
  rr(ctx, px + 560, fy - 12, 130, 30, 7); ctx.fill();
  text(ctx, `Beli kompos (${COMPOST_PRICE})`, px + 625, fy + 8, 'bold 12px system-ui, sans-serif', '#fff', 'center');
  ui.hotspots.push({ x: px + 24, y: fy + 26, w: 170, h: 34, action: 'sellAll' });
  ctx.fillStyle = '#5da24a'; rr(ctx, px + 24, fy + 26, 170, 34, 8); ctx.fill();
  text(ctx, 'Jual Semua Panen', px + 109, fy + 49, 'bold 13px system-ui, sans-serif', '#fff', 'center');
  ui.hotspots.push({ x: px + pw - 130, y: fy + 26, w: 106, h: 34, action: 'closeMarket' });
  ctx.fillStyle = '#d63c2f'; rr(ctx, px + pw - 130, fy + 26, 106, 34, 8); ctx.fill();
  text(ctx, 'Tutup (Esc)', px + pw - 77, fy + 49, 'bold 13px system-ui, sans-serif', '#fff', 'center');
  text(ctx, `Koinmu: ${state.coins}  •  Penjualan menuju Pita Biru: ${state.totalSales}/${FESTIVAL_TARGET_SALES}`, px + 24, fy + 84, 'bold 12px system-ui, sans-serif', '#3d2b1f');
}

function drawSummary(ctx, state, ui) {
  const s = state.summary;
  ctx.fillStyle = 'rgba(30,20,10,0.55)';
  ctx.fillRect(0, 0, W, H);
  const pw = 720, ph = 250;
  const px = (W - pw) / 2, py = 100;
  ctx.fillStyle = '#fdf6e3';
  rr(ctx, px, py, pw, ph, 14); ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3;
  rr(ctx, px, py, pw, ph, 14); ctx.stroke();
  text(ctx, s.title, px + pw / 2, py + 38, 'bold 19px Georgia, serif', '#3d2b1f', 'center');
  s.lines.slice(0, 6).forEach((line, i) => {
    text(ctx, '•  ' + line, px + 36, py + 76 + i * 24, '13px system-ui, sans-serif', '#3d2b1f');
  });
  ui.hotspots.push({ x: px + pw / 2 - 90, y: py + ph - 52, w: 180, h: 36, action: 'closeSummary' });
  ctx.fillStyle = '#5da24a'; rr(ctx, px + pw / 2 - 90, py + ph - 52, 180, 36, 8); ctx.fill();
  text(ctx, 'Ke Kebun (Spasi)', px + pw / 2, py + ph - 28, 'bold 14px system-ui, sans-serif', '#fff', 'center');
}

function drawFestival(ctx, state, ui) {
  const f = state.festival;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  if (f.won) { grad.addColorStop(0, '#ffe9a8'); grad.addColorStop(1, '#f7c98b'); }
  else { grad.addColorStop(0, '#dfe9f2'); grad.addColorStop(1, '#c3cedb'); }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // Konfeti bila menang.
  if (f.won) {
    const colors = ['#d63c2f', '#f2c230', '#5da24a', '#3b6fd4', '#d94f9e'];
    for (let i = 0; i < 90; i++) {
      const x = (i * 137.5) % W;
      const y = (i * 89.3 + ui.time * 0.05) % H;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(x, y, 7, 4);
    }
    drawRibbon(ctx, W / 2, 108, 3.2);
    text(ctx, 'PITA BIRU DESA!', W / 2, 190, 'bold 34px Georgia, serif', '#2b4f9e', 'center');
    text(ctx, 'Festival Panen — Kebun Embun juara', W / 2, 222, '16px Georgia, serif', '#3d2b1f', 'center');
  } else {
    text(ctx, 'Festival Panen', W / 2, 120, 'bold 34px Georgia, serif', '#3d2b1f', 'center');
    text(ctx, 'Pita biru belum diraih tahun ini — tapi tanahnya sudah hidup lagi.', W / 2, 156, '15px Georgia, serif', '#5b3f27', 'center');
  }
  f.lines.forEach((line, i) => text(ctx, line, W / 2, 258 + i * 26, '14px system-ui, sans-serif', '#3d2b1f', 'center'));
  text(ctx, `Skor akhir: ${f.score}`, W / 2, 326, 'bold 22px system-ui, sans-serif', '#3d2b1f', 'center');
  text(ctx, `Panen total ${state.harvestedTotal} buah  •  Penjualan ${state.totalSales} koin  •  Sisa koin ${state.coins}`, W / 2, 356, '13px system-ui, sans-serif', '#5b3f27', 'center');
  ui.hotspots.push({ x: W / 2 - 110, y: 384, w: 220, h: 44, action: 'restart' });
  ctx.fillStyle = '#5da24a'; rr(ctx, W / 2 - 110, 384, 220, 44, 10); ctx.fill();
  text(ctx, 'Main Lagi (R)', W / 2, 412, 'bold 16px system-ui, sans-serif', '#fff', 'center');
  text(ctx, 'Kebun Embun — untuk nenek Sari, yang percaya tanah selalu menjawab tangan yang merawatnya.', W / 2, 458, '12px Georgia, serif', '#7a5a2e', 'center');
}

function drawSky(ctx, state, ui) {
  const season = seasonOf(state);
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, season.sky[0]);
  grad.addColorStop(1, season.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // Matahari pagi tidak terlihat dari balik bedengan, jadi langitnya rumput:
  // pagar kayu di tepi atas kebun, bunga liar di celah antar baris bedengan.
  ctx.fillStyle = '#8fce6e';
  ctx.fillRect(0, TOP_H, W, BOTTOM_Y - TOP_H);
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(0, TOP_H, W, 8);
  ctx.fillStyle = '#8a5a33';
  for (let x = 8; x < W; x += 46) ctx.fillRect(x, TOP_H + 2, 6, 10);
  ctx.fillRect(0, TOP_H + 4, W, 3);
  // Bunga liar di celah antar baris bedengan.
  const flowerColors = ['#fff', '#f7e05a', '#e88bb0', '#fff'];
  for (let i = 0; i < 8; i++) {
    const fx = 40 + i * 170;
    ctx.fillStyle = flowerColors[i % flowerColors.length];
    ctx.beginPath(); ctx.arc(fx, 197, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c230';
    ctx.beginPath(); ctx.arc(fx, 197, 2, 0, Math.PI * 2); ctx.fill();
  }
  // Kupu-kupu dan lebah yang beterbangan di celah antar baris.
  for (let i = 0; i < 3; i++) {
    const bx = 200 + i * 380 + Math.sin(ui.time * 0.001 + i * 2) * 40;
    const by = 197 + Math.cos(ui.time * 0.0013 + i) * 3;
    ctx.fillStyle = i === 1 ? '#f2c230' : '#fff';
    ctx.beginPath(); ctx.ellipse(bx - 4, by, 5, 3, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(bx + 4, by, 5, 3, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  // Hujan: garis-garis miring.
  if (state.weather === 'hujan') {
    ctx.strokeStyle = 'rgba(90,140,190,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const x = (i * 53 + ui.time * 0.25) % (W + 40) - 20;
      const y = (i * 97 + ui.time * 0.5) % (BOTTOM_Y - TOP_H) + TOP_H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 14); ctx.stroke();
    }
  }
}

export function render(state, ctx, ui) {
  ui.hotspots.length = 0;
  drawSky(ctx, state, ui);
  for (let i = 0; i < state.beds.length; i++) {
    drawBed(ctx, state, i, ui);
    const r = bedRect(i);
    ui.hotspots.push({ x: r.x, y: r.y, w: r.w, h: r.h, action: 'bed', arg: i });
  }
  drawTopBar(ctx, state, ui);
  drawBottomBar(ctx, state, ui);
  if (state.marketOpen) drawMarket(ctx, state, ui);
  if (state.summary) drawSummary(ctx, state, ui);
  if (state.festival) drawFestival(ctx, state, ui);
  drawCursorTool(ctx, state, ui);
}
