// state.js — keadaan kebun: satu objek, satu tugas.
// Semua yang berubah selama bermain tinggal di sini; tidak ada gambar,
// tidak ada input, tidak ada suara di file ini.

import { BED_COUNT, CROPS, SEASONS, START_COINS } from './data.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function emptyBed() {
  return { crop: null, growth: 0, moisture: 55, pest: false, wilted: false, dryDays: 0, boosted: 0 };
}

export function newGame() {
  const seeds = {};
  const harvest = {};
  for (const c of CROPS) { seeds[c.id] = 0; harvest[c.id] = 0; }
  seeds.wortel = 3; seeds.selada = 2; seeds.stroberi = 1;
  return {
    day: 1,
    coins: START_COINS,
    totalSales: 0,
    harvestedTotal: 0,
    seeds,
    harvest,
    compost: 1,
    beds: Array.from({ length: BED_COUNT }, () => emptyBed()),
    tool: 'water',
    selectedSeed: 'wortel',
    marketOpen: false,
    summary: null,       // { title, lines[] } — ringkasan pagi, null bila tidak tampil
    festival: null,      // { won, score, lines[] } — layar akhir, null bila belum
    weather: 'cerah',    // 'cerah' | 'hujan'
    prices: {},
    jitterSeed: 1,
    message: 'Selamat pagi, Mira. Kebun nenek Sari menunggumu.',
    messageUntil: 0,
    plantedToday: 0,
    rngState: 1234,
  };
}

export function seasonOf(state) {
  // Hari 1-6 Semi, 7-12 Panas, 13-18 Gugur.
  const idx = Math.min(2, Math.floor((state.day - 1) / SEASONS[0].days));
  return SEASONS[idx];
}

export function dayInSeason(state) {
  return ((state.day - 1) % SEASONS[0].days) + 1;
}

// Tahap tumbuh 0..3 dari jumlah hari lembap (growth) dan hari total tanaman.
export function growthStage(crop, growth) {
  if (!crop) return 0;
  if (growth >= crop.days) return 3;
  if (growth <= 0) return 0;
  return 1 + Math.floor(((growth - 1) * 2) / (crop.days - 1));
}

export function isMature(bed) {
  if (!bed.crop) return false;
  const crop = CROPS.find((c) => c.id === bed.crop);
  return crop && bed.growth >= crop.days;
}

export function countPlanted(state) {
  return state.beds.filter((b) => b.crop).length;
}

export function countMature(state) {
  return state.beds.filter((b) => isMature(b)).length;
}

export function harvestCount(state) {
  return Object.values(state.harvest).reduce((a, b) => a + b, 0);
}
