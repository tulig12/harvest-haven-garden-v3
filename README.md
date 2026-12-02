# Kebun Embun — Harvest Haven v3

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/tulig12/harvest-haven-garden-v3/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/tulig12/harvest-haven-garden-v3/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Mira pulang ke Lembah Embun membawa surat terakhir neneknya, Sari: *"Kebun ini sudah menunggumu tiga musim."* Enam bedengan kayu, sebuah kaleng penyiram berkarat, dan janji Festival Panen di akhir musim gugur — siapa pun yang membawa hasil panen terbanyak mendapat Pita Biru desa.

**Kebun Embun** adalah game berkebun lengkap yang berjalan offline di browser desktop:

- **Menanam, menyiram, memanen** — klik bedengan dengan sekop, kaleng siram, atau keranjang; kursor selalu membawa alat yang sedang dipegang.
- **Enam tanaman dengan jadwalnya sendiri** — wortel cepat, labu lambat tapi termahal, jagung hanya mau musim panas; tanaman hanya tumbuh bila tanahnya lembap saat hari berganti.
- **Air dan tanah terbawa antar hari** — tanah yang disiram menggelap dan menyimpan lembap; musim panas mengeringkannya lebih cepat; hujan menyiram gratis.
- **Pasar Pak Darma** — harga panen bergerak tiap pagi, tertinggi di musim gugur; koin membeli benih dan kompos.
- **Ulat, kompos, dan musim** — ulat datang diam-diam dan harus diusir; kompos menyuburkan bedengan tiga hari; kalender empat musim selalu di layar.
- **Festival Panen** — capai target penjualan 300 koin sebelum musim gugur berakhir untuk merebut Pita Biru, lalu lihat skor akhirmu.

## Cara menjalankan

```sh
node serve.ts
# buka http://localhost:8080/ di Chrome desktop
```

Kontrol: klik mouse untuk semua aksi, `1–6` pilih benih, `Z/X/C/V` ganti alat, `M` pasar, `Spasi` tidur (akhiri hari), `R` main lagi di layar festival.

## Struktur source

- `game/data.js` — tanaman, musim, dan ekonomi
- `game/state.js` — keadaan kebun
- `game/days.js` — pergantian hari: tumbuh, kering, hujan, ulat
- `game/market.js` — lapak Pak Darma: harga, jual, beli
- `game/draw-plants.js` — gambar tiap tanaman di tiap tahap tumbuh
- `game/draw-garden.js` — semua yang terlihat: kebun, HUD, pasar, festival
- `game/input.js` — klik dan keyboard
- `game/audio.js` — suara yang disintesis WebAudio
- `game/shots.js` — empat adegan siap foto (`?shot=cover|summer|market|festival`)
- `game/main.js` — titik masuk dan loop gambar

Semua gambar digambar dengan kode (canvas) dan semua suara disintesis — tanpa aset pinjaman.
