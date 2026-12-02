// market.js — lapak Pak Darma: harga harian, jual panen, beli benih dan kompos.
// Satu tugas: semua uang yang keluar-masuk kebun lewat sini.

import { CROPS, COMPOST_PRICE, priceToday } from './data.js';
import { seasonOf } from './state.js';

// Harga hari ini, digoyang acak tapi stabil sepanjang hari yang sama.
export function refreshPrices(state, rng) {
  const season = seasonOf(state);
  const prices = {};
  for (const c of CROPS) prices[c.id] = priceToday(c, season, 0.85 + rng() * 0.3);
  state.prices = prices;
  return prices;
}

export function sellCrop(state, cropId, qty) {
  const have = state.harvest[cropId] || 0;
  const n = Math.min(have, qty);
  if (n <= 0) return 0;
  const earned = n * (state.prices[cropId] || 0);
  state.harvest[cropId] -= n;
  state.coins += earned;
  state.totalSales += earned;
  return earned;
}

export function sellAll(state) {
  let earned = 0;
  for (const c of CROPS) earned += sellCrop(state, c.id, state.harvest[c.id]);
  return earned;
}

export function buySeed(state, cropId, qty) {
  const crop = CROPS.find((c) => c.id === cropId);
  if (!crop) return false;
  const cost = crop.seedCost * qty;
  if (state.coins < cost) return false;
  state.coins -= cost;
  state.seeds[cropId] += qty;
  return true;
}

export function buyCompost(state) {
  if (state.coins < COMPOST_PRICE) return false;
  state.coins -= COMPOST_PRICE;
  state.compost += 1;
  return true;
}

// Skor akhir: penjualan berbobot dua, panen berbobot sepuluh, sisa koin apa adanya.
export function finalScore(state) {
  return state.totalSales * 2 + state.harvestedTotal * 10 + state.coins;
}
