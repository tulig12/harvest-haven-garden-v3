// input.js — tangan pemain: klik, alat, benih, pasar, tidur.
// Satu tugas: mengubah klik dan tombol menjadi aksi permainan.

import { CROPS } from './data.js';
import { plantSeed, waterBed, harvestBed, applyCompost, sleepUntilMorning } from './days.js';
import { buySeed, buyCompost, sellCrop, sellAll } from './market.js';
import { sfx, ensureAudio, toggleMute, isMuted } from './audio.js';

export function showMessage(state, msg, ui, ms = 2600) {
  state.message = msg;
  state.messageUntil = ui.time + ms;
}

function actOnBed(state, ui, i) {
  const bed = state.beds[i];
  if (bed.pest) {
    bed.pest = false;
    sfx.harvest();
    showMessage(state, 'Ulat diusir sebelum sempat memakan daun.', ui);
    return;
  }
  let msg = '';
  if (state.tool === 'plant') { msg = plantSeed(state, i); sfx.plant(); }
  else if (state.tool === 'water') { msg = waterBed(state, i); sfx.water(); }
  else if (state.tool === 'harvest') { msg = harvestBed(state, i); sfx.harvest(); }
  else if (state.tool === 'compost') { msg = applyCompost(state, i); sfx.plant(); }
  if (msg) showMessage(state, msg, ui);
}

// Cari hotspot dari yang paling atas (terakhir digambar menang).
function hitHotspot(ui, x, y) {
  for (let i = ui.hotspots.length - 1; i >= 0; i--) {
    const h = ui.hotspots[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function handleClick(state, ui, x, y) {
  ensureAudio();
  if (state.festival) {
    const h = hitHotspot(ui, x, y);
    if (h && h.action === 'restart') return 'restart';
    return null;
  }
  if (state.summary) {
    const h = hitHotspot(ui, x, y);
    if (h && h.action === 'closeSummary') { state.summary = null; sfx.morning(); }
    return null;
  }
  if (state.marketOpen) {
    const h = hitHotspot(ui, x, y);
    if (!h) return null;
    if (h.action === 'closeMarket') { state.marketOpen = false; sfx.click(); }
    else if (h.action === 'sell') {
      const earned = sellCrop(state, h.arg, state.harvest[h.arg]);
      if (earned > 0) { sfx.coin(); showMessage(state, `Terjual! Pak Darma membayar ${earned} koin.`, ui); }
    } else if (h.action === 'sellAll') {
      const earned = sellAll(state);
      if (earned > 0) { sfx.coin(); showMessage(state, `Semua panen terjual: ${earned} koin.`, ui); }
      else { sfx.error(); showMessage(state, 'Keranjang masih kosong — belum ada yang bisa dijual.', ui); }
    } else if (h.action === 'buySeed') {
      const crop = CROPS.find((c) => c.id === h.arg);
      if (buySeed(state, h.arg, 1)) { sfx.coin(); showMessage(state, `Benih ${crop.name} dibeli (${crop.seedCost} koin).`, ui); }
      else { sfx.error(); showMessage(state, 'Koin tidak cukup untuk benih itu.', ui); }
    } else if (h.action === 'buyCompost') {
      if (buyCompost(state)) { sfx.coin(); showMessage(state, 'Kompos dibeli — klik bedengan bertanaman untuk menggunakannya.', ui); }
      else { sfx.error(); showMessage(state, 'Koin tidak cukup untuk kompos.', ui); }
    }
    return null;
  }
  const h = hitHotspot(ui, x, y);
  if (!h) return null;
  if (h.action === 'bed') { actOnBed(state, ui, h.arg); }
  else if (h.action === 'seed') {
    state.selectedSeed = h.arg;
    state.tool = 'plant';
    sfx.click();
    const crop = CROPS.find((c) => c.id === h.arg);
    showMessage(state, `${crop.name} dipilih — ${crop.desc}`, ui);
  } else if (h.action === 'tool') {
    state.tool = h.arg;
    sfx.click();
  } else if (h.action === 'market') {
    state.marketOpen = true;
    sfx.click();
    showMessage(state, 'Selamat pagi, Mira. Lihat harga hari ini.', ui);
  } else if (h.action === 'sleep') {
    sfx.sleep();
    sleepUntilMorning(state);
    if (!state.festival) sfx.morning();
    else sfx.ribbon();
  } else if (h.action === 'mute') {
    const m = toggleMute();
    showMessage(state, m ? 'Suara dimatikan.' : 'Suara dinyalakan.', ui);
  }
  return null;
}

export function handleKey(state, ui, key) {
  ensureAudio();
  const k = key.toLowerCase();
  if (state.festival) {
    if (k === 'r') return 'restart';
    return null;
  }
  if (state.summary) {
    if (k === ' ' || k === 'enter') { state.summary = null; sfx.morning(); }
    return null;
  }
  if (k === 'escape') {
    if (state.marketOpen) { state.marketOpen = false; sfx.click(); }
    return null;
  }
  if (state.marketOpen) return null;
  if (k >= '1' && k <= '6') {
    const crop = CROPS[Number(k) - 1];
    if (crop) { state.selectedSeed = crop.id; state.tool = 'plant'; sfx.click(); }
    return null;
  }
  if (k === 'z') { state.tool = 'plant'; sfx.click(); }
  else if (k === 'x') { state.tool = 'water'; sfx.click(); }
  else if (k === 'c') { state.tool = 'harvest'; sfx.click(); }
  else if (k === 'v') { state.tool = 'compost'; sfx.click(); }
  else if (k === 'm') { state.marketOpen = true; sfx.click(); }
  else if (k === ' ' || k === 'n') {
    sfx.sleep();
    sleepUntilMorning(state);
    if (!state.festival) sfx.morning();
    else sfx.ribbon();
  }
  return null;
}

export function mutedState(ui) { return isMuted(); }
