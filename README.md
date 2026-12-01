# Kebun Empat Musim

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/bowxxx/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/bowxxx/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

https://make.fun/bounty/best-gardening-game-20261201-2200

Entri untuk bounty make.fun [best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200): **Kebun Empat Musim**, game berkebun 2D orisinal yang berjalan di browser dari file statis, tanpa permintaan jaringan.

## Cara bermain

Kamu punya 40 hari — satu tahun penuh empat musim — untuk mengumpulkan 1000 koin.

- **Tanam**: pilih benih (tombol 1–6 atau klik kartu benih), lalu klik petak kosong.
- **Siram**: pilih ember penyiram (Q atau klik kartu ember), lalu klik petak bertanaman. Tanaman hanya tumbuh di hari ia disiram.
- **Panen**: klik tanaman matang (bercincin emas) untuk memasukkannya ke lumbung.
- **Jual**: klik "Jual Panen" untuk menukar hasil panen dengan koin; beli benih baru di toko benih.
- **Akhiri hari**: Spasi atau tombol "Akhiri Hari". Hujan menyiram semua bedeng gratis; hama kumbang yang dibiarkan semalam merusak tanaman — klik untuk mengusirnya.
- **Musim**: tiap tanaman punya musim favorit — menanam di musim yang tepat tumbuh dua kali lebih cepat dan panennya lebih banyak. Kalender musim di atas kebun menunjukkan hari ini.

Enam tanaman orisinal: Wortel Jingga, Tomat Merah, Stroberi Manis, Jagung Manis, Labu Kuning, dan Bunga Surya. Semua seni digambar dari bentuk canvas, semua suara dan musik disintesis WebAudio — tanpa aset luar.

## Menjalankan

```sh
node serve.ts
# buka http://localhost:8080
```

Screenshot adegan (untuk pembuat entri): buka `?shot=start`, `?shot=play`, `?shot=harvest`, atau `?shot=end` dengan `&seed=1`.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
