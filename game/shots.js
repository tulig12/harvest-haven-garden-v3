// shots.js — empat adegan siap foto untuk ?shot=.
// Satu tugas: menyiapkan state yang sama setiap kali seed yang sama dipakai,
// supaya screenshot deterministik dan tiap adegan menunjukkan sisi terbaik kebun.

import { CROPS } from './data.js';
import { newGame, mulberry32 } from './state.js';
import { refreshPrices } from './market.js';

// Susun bedengan dari daftar [cropId, growth, moisture].
function layBeds(state, spec) {
  for (let i = 0; i < spec.length && i < state.beds.length; i++) {
    const [cropId, growth, moisture] = spec[i];
    if (!cropId) continue;
    state.beds[i].crop = cropId;
    state.beds[i].growth = growth;
    state.beds[i].moisture = moisture;
  }
}

function baseState(day, coins, totalSales, harvestedTotal) {
  const state = newGame();
  state.day = day;
  state.coins = coins;
  state.totalSales = totalSales;
  state.harvestedTotal = harvestedTotal;
  state.tool = 'water';
  state.weather = 'cerah';
  refreshPrices(state, mulberry32(day * 7919 + 13));
  return state;
}

export function shotState(name, seed) {
  const rng = mulberry32(seed * 1000 + 7);
  void rng;
  if (name === 'cover') {
    // Pagi musim semi: bedengan campuran di semua tahap, kaleng di tangan.
    const s = baseState(3, 86, 120, 9);
    layBeds(s, [
      ['wortel', 1, 90], ['selada', 2, 45], ['stroberi', 3, 80], [null, 0, 60],
      ['tomat', 1, 70], ['jagung', 2, 35], ['labu', 0, 55], ['wortel', 3, 85],
    ]);
    s.seeds = { wortel: 4, selada: 3, stroberi: 2, tomat: 2, jagung: 1, labu: 1 };
    s.harvest = { wortel: 3, selada: 2, stroberi: 1, tomat: 0, jagung: 0, labu: 0 };
    s.compost = 2;
    s.tool = 'water';
    s.message = 'Siram bedengan sebelum matahari meninggi.';
    s.messageUntil = Infinity;
    s.shotCursor = { x: 700, y: 118 };
    return s;
  }
  if (name === 'summer') {
    // Musim panas yang rimbun: tomat dan jagung matang, keranjang penuh.
    const s = baseState(9, 142, 210, 17);
    layBeds(s, [
      ['tomat', 4, 60], ['jagung', 4, 55], ['stroberi', 3, 70], ['selada', 2, 40],
      ['tomat', 4, 65], ['jagung', 3, 50], ['wortel', 2, 75], ['tomat', 3, 60],
    ]);
    s.seeds = { wortel: 2, selada: 2, stroberi: 1, tomat: 3, jagung: 2, labu: 0 };
    s.harvest = { wortel: 4, selada: 3, stroberi: 4, tomat: 2, jagung: 1, labu: 0 };
    s.compost = 1;
    s.tool = 'harvest';
    s.message = 'Tomat dan jagung matang serentak — panen!';
    s.messageUntil = Infinity;
    s.shotCursor = { x: 430, y: 118 };
    return s;
  }
  if (name === 'market') {
    // Pasar musim gugur: labu matang, lapak Pak Darma terbuka.
    const s = baseState(14, 96, 248, 22);
    layBeds(s, [
      ['labu', 5, 70], ['tomat', 4, 60], ['labu', 4, 55], ['wortel', 2, 80],
      ['labu', 5, 65], ['selada', 2, 50], ['tomat', 3, 60], ['wortel', 3, 75],
    ]);
    s.seeds = { wortel: 3, selada: 1, stroberi: 0, tomat: 1, jagung: 0, labu: 2 };
    s.harvest = { wortel: 5, selada: 2, stroberi: 3, tomat: 4, jagung: 0, labu: 2 };
    s.compost = 1;
    s.marketOpen = true;
    s.message = '';
    s.messageUntil = 0;
    return s;
  }
  if (name === 'festival') {
    // Layar akhir: Pita Biru diraih, skor terpampang.
    const s = baseState(19, 74, 342, 31);
    layBeds(s, [
      ['labu', 5, 70], ['tomat', 4, 60], ['wortel', 3, 80], [null, 0, 60],
      ['stroberi', 3, 70], ['jagung', 4, 55], ['selada', 2, 50], ['labu', 4, 65],
    ]);
    s.festival = {
      won: true,
      score: 342 * 2 + 31 * 10 + 74,
      lines: [
        'Penjualanmu 342 koin — melewati target 300.',
        'Pak Darma mengangkat pita biru di atas kepalamu. Kebun Sari selamat.',
      ],
    };
    s.message = '';
    s.messageUntil = 0;
    return s;
  }
  return null;
}

export function isShotName(name) {
  return ['cover', 'summer', 'market', 'festival'].includes(name);
}

export function shotList() {
  return [
    { name: '1-cover.jpg', query: '?shot=cover&seed=1' },
    { name: '2-summer.jpg', query: '?shot=summer&seed=1' },
    { name: '3-market.jpg', query: '?shot=market&seed=1' },
    { name: '4-festival.jpg', query: '?shot=festival&seed=1' },
  ];
}

export { CROPS };
