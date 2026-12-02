// data.js — data tanaman, musim, dan ekonomi Kebun Embun.
// Satu tugas: semua angka yang mengatur permainan tinggal di sini,
// supaya penyeimbangannya bisa diubah tanpa menyentuh logika atau gambar.

// Musim dalam satu tahun kebun. Festival Panen jatuh di akhir musim Gugur.
export const SEASONS = [
  { id: 'semi',   name: 'Musim Semi',  short: 'Semi',   days: 6, dry: 30, rainChance: 0.22, priceMult: 0.95, sky: ['#bfe3f2', '#eaf7ee'], leaf: '#7fb069' },
  { id: 'panas',  name: 'Musim Panas', short: 'Panas',  days: 6, dry: 48, rainChance: 0.10, priceMult: 1.0,  sky: ['#ffe9a8', '#fff6d8'], leaf: '#5da24a' },
  { id: 'gugur',  name: 'Musim Gugur', short: 'Gugur',  days: 6, dry: 30, rainChance: 0.28, priceMult: 1.35, sky: ['#f7c98b', '#fdf0d5'], leaf: '#c97b2d' },
  { id: 'dingin', name: 'Musim Dingin', short: 'Dingin', days: 0, dry: 0,  rainChance: 0.0,  priceMult: 1.0,  sky: ['#dfe9f2', '#f4f8fb'], leaf: '#8fa8b8' },
];

export const FESTIVAL_DAY = 18;          // akhir hari ke-18 = akhir musim Gugur
export const FESTIVAL_TARGET_SALES = 300; // koin penjualan demi Pita Biru
export const START_COINS = 40;
export const BED_COUNT = 8;
export const COMPOST_PRICE = 8;

// Tanaman: days = hari lembap yang dibutuhkan sampai matang.
// seasons = musim tempat tanaman mau tumbuh; di luar itu benih layu saat ditanam.
export const CROPS = [
  { id: 'wortel',   name: 'Wortel',    days: 2, seasons: ['semi', 'gugur'],  seedCost: 4,  sell: 9,  color: '#e07840', leafColor: '#4e9a51', desc: 'Cepat panen, murah, teman musim semi.' },
  { id: 'selada',   name: 'Selada',    days: 2, seasons: ['semi', 'panas'],  seedCost: 5,  sell: 10, color: '#8fce6e', leafColor: '#6db356', desc: 'Daun segar dua hari, suka matahari pagi.' },
  { id: 'stroberi', name: 'Stroberi',  days: 3, seasons: ['semi', 'panas'],  seedCost: 8,  sell: 18, color: '#d94f5c', leafColor: '#3f8f4f', desc: 'Manis dan mahal, butuh tiga hari lembap.' },
  { id: 'tomat',    name: 'Tomat',     days: 4, seasons: ['panas', 'gugur'], seedCost: 10, sell: 26, color: '#d63c2f', leafColor: '#3e7d3a', desc: 'Kesukaan nenek Sari: siram pagi, panen sore.' },
  { id: 'jagung',   name: 'Jagung',    days: 4, seasons: ['panas'],          seedCost: 12, sell: 30, color: '#f2c230', leafColor: '#5a9e3f', desc: 'Menjulang tinggi, hanya mau musim panas.' },
  { id: 'labu',     name: 'Labu',      days: 5, seasons: ['gugur'],          seedCost: 15, sell: 45, color: '#e07b24', leafColor: '#4c7a35', desc: 'Raja musim gugur: lambat, besar, termahal.' },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

// Harga jual hari ini: harga dasar x pengali musim x goyangan harian.
export function priceToday(crop, season, jitter) {
  const fav = crop.seasons.includes(season.id) ? 1.15 : 0.9;
  return Math.max(1, Math.round(crop.sell * season.priceMult * fav * jitter));
}

export const TOOLS = [
  { id: 'plant',   name: 'Sekop',      key: 'Z', desc: 'Tanam benih' },
  { id: 'water',   name: 'Kaleng Siram', key: 'X', desc: 'Siram bedengan' },
  { id: 'harvest', name: 'Keranjang',  key: 'C', desc: 'Panen tanaman matang' },
  { id: 'compost', name: 'Kompos',     key: 'V', desc: 'Suburkan bedengan' },
];
