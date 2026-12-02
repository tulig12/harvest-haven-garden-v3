// days.js — pergantian hari: tumbuh, kering, hujan, ulat, lalu pagi baru.
// Satu tugas: semua yang terjadi saat Mira tidur dan bangun lagi.

import { CROPS, FESTIVAL_DAY, FESTIVAL_TARGET_SALES, SEASONS } from './data.js';
import { growthStage, isMature, seasonOf, dayInSeason, emptyBed } from './state.js';
import { finalScore, refreshPrices } from './market.js';

function rngFor(state) {
  // RNG harian yang stabil: hari yang sama selalu memberi cuaca dan harga sama.
  let a = (state.day * 2654435761 + 97) >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Menanam benih ke bedengan kosong. Mengembalikan pesan untuk pemain.
export function plantSeed(state, bedIdx) {
  const bed = state.beds[bedIdx];
  const crop = CROPS.find((c) => c.id === state.selectedSeed);
  if (!bed || bed.crop) return 'Bedengan ini sudah terisi.';
  if (!crop) return 'Pilih benih dulu.';
  if (state.seeds[crop.id] <= 0) return `Benih ${crop.name} habis — beli di pasar.`;
  const season = seasonOf(state);
  if (!crop.seasons.includes(season.id)) {
    return `${crop.name} tidak mau tumbuh di ${season.name} — ia layu.`;
  }
  state.seeds[crop.id] -= 1;
  bed.crop = crop.id;
  bed.growth = 0;
  bed.wilted = false;
  bed.dryDays = 0;
  bed.pest = false;
  state.plantedToday += 1;
  return `${crop.name} ditanam. Siram supaya ia tumbuh besok.`;
}

export function waterBed(state, bedIdx) {
  const bed = state.beds[bedIdx];
  if (!bed) return '';
  bed.moisture = Math.min(100, bed.moisture + 55);
  if (bed.wilted) { bed.wilted = false; bed.dryDays = 0; return 'Tanaman layu itu segar lagi setelah disiram.'; }
  return bed.crop ? 'Tanah jadi gelap dan lembap.' : 'Tanah disiram, siap ditanami.';
}

export function harvestBed(state, bedIdx) {
  const bed = state.beds[bedIdx];
  if (!bed || !bed.crop) return 'Tidak ada yang bisa dipanen di sini.';
  if (!isMature(bed)) {
    const crop = CROPS.find((c) => c.id === bed.crop);
    const stage = growthStage(crop, bed.growth);
    const names = ['kecambah', 'daun muda', 'semak berbunga', 'matang'];
    return `${crop.name} masih ${names[stage]} — sabar, Mira.`;
  }
  const crop = CROPS.find((c) => c.id === bed.crop);
  state.harvest[crop.id] += 1;
  state.harvestedTotal += 1;
  state.beds[bedIdx] = { ...emptyBed(), moisture: bed.moisture };
  if (state.harvestedTotal % 5 === 0) {
    state.compost += 1;
    return `${crop.name} dipanen! Sisa panen jadi kompos (+1).`;
  }
  return `${crop.name} dipanen dan masuk keranjang.`;
}

export function applyCompost(state, bedIdx) {
  const bed = state.beds[bedIdx];
  if (!bed || !bed.crop) return 'Kompos hanya berguna untuk tanaman yang sedang tumbuh.';
  if (state.compost <= 0) return 'Kompos habis — beli di pasar Pak Darma.';
  if (bed.boosted > 0) return 'Bedengan ini sudah subur.';
  state.compost -= 1;
  bed.boosted = 3;
  bed.growth = Math.min(CROPS.find((c) => c.id === bed.crop).days, bed.growth + 1);
  bed.moisture = Math.min(100, bed.moisture + 30);
  return 'Kompos meresap — tanaman ini tumbuh lebih cepat tiga hari.';
}

// Tidur: tutup pagar, lewati malam, bangun dengan ringkasan pagi.
export function sleepUntilMorning(state) {
  if (state.festival) return;
  const rng = rngFor(state);
  const season = seasonOf(state);
  const lines = [];
  const grown = [];
  const wilted = [];
  let pestBed = -1;

  // Hujan malam ini?
  const rain = rng() < season.rainChance;
  state.weather = rain ? 'hujan' : 'cerah';
  if (rain) lines.push('Hujan turun semalaman — semua bedengan basah gratis.');

  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (!bed.crop) continue;
    const crop = CROPS.find((c) => c.id === bed.crop);
    if (rain) bed.moisture = 100;
    const wasStage = growthStage(crop, bed.growth);
    if (bed.pest) {
      bed.growth = Math.max(0, bed.growth - 1);
      lines.push(`Ulat memakan daun ${crop.name} di bedengan ${i + 1}.`);
      bed.pest = false;
    } else if (bed.moisture > 20) {
      bed.growth += bed.boosted > 0 ? 2 : 1;
      const nowStage = growthStage(crop, bed.growth);
      if (nowStage > wasStage && nowStage < 3) grown.push(`${crop.name} (bedengan ${i + 1})`);
      if (nowStage === 3 && wasStage < 3) lines.push(`${crop.name} di bedengan ${i + 1} sudah matang — siap panen!`);
    } else {
      bed.dryDays += 1;
      if (bed.dryDays >= 2 && !bed.wilted) {
        bed.wilted = true;
        wilted.push(`${crop.name} (bedengan ${i + 1})`);
      } else {
        lines.push(`${crop.name} di bedengan ${i + 1} tidak tumbuh — tanahnya kering.`);
      }
    }
    if (bed.boosted > 0) bed.boosted -= 1;
    bed.moisture = Math.max(0, bed.moisture - (rain ? 0 : season.dry) * (bed.boosted > 0 ? 0.5 : 1));
  }
  if (grown.length) lines.unshift(`Tumbuh semalam: ${grown.join(', ')}.`);
  if (wilted.length) lines.push(`Layu karena dua hari kering: ${wilted.join(', ')} — siram segera.`);
  // Ulat baru datang diam-diam?
  const planted = state.beds.map((b, i) => (b.crop ? i : -1)).filter((i) => i >= 0);
  if (planted.length && rng() < 0.3) {
    pestBed = planted[Math.floor(rng() * planted.length)];
    state.beds[pestBed].pest = true;
    const crop = CROPS.find((c) => c.id === state.beds[pestBed].crop);
    lines.push(`Seekor ulat hinggap di ${crop.name} (bedengan ${pestBed + 1}) — klik untuk mengusirnya.`);
  }

  state.day += 1;
  state.plantedToday = 0;
  refreshPrices(state, rngFor(state));

  if (state.day > FESTIVAL_DAY) {
    const won = state.totalSales >= FESTIVAL_TARGET_SALES;
    const festLines = won
      ? [`Penjualanmu ${state.totalSales} koin — melewati target ${FESTIVAL_TARGET_SALES}.`, 'Pak Darma mengangkat pita biru di atas kepalamu. Kebun Sari selamat.']
      : [`Penjualanmu ${state.totalSales} koin — target pita biru ${FESTIVAL_TARGET_SALES} belum tercapai.`, 'Tanah di ujung lembah masih menunggu. Tahun depan, kebun ini pasti lebih subur.'];
    state.festival = { won, score: finalScore(state), lines: festLines };
    state.summary = null;
    return;
  }

  const next = seasonOf(state);
  const seasonChanged = next.id !== season.id;
  state.summary = {
    title: seasonChanged
      ? `Pagi hari ${state.day} — ${next.name} tiba`
      : `Pagi hari ${state.day} — ${next.name}, hari ke-${dayInSeason(state)}`,
    lines: lines.length ? lines : ['Malam yang tenang. Tidak ada yang berubah di kebun.'],
  };
  void SEASONS;
}
