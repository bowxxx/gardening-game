// Definisi enam tanaman orisinal Kebun Empat Musim.
// Setiap tanaman: berapa hari tumbuh, musim apa yang disukainya, harga benih
// dan harga jual, serta warna dan bentuk buahnya untuk digambar.
// Tahap tumbuh: 0 benih, 1 tunas, 2 tumbuh, 3 matang (siap panen).
export const GROWTH_STAGES = 4;
export const STAGE_NAMES = ['Benih', 'Tunas', 'Tumbuh', 'Matang'];

export const CROPS = [
  {
    id: 'wortel',
    name: 'Wortel Jingga',
    short: 'Wortel',
    daysToGrow: 3,
    // 0 Semi, 1 Panas, 2 Gugur, 3 Dingin. Di luar musim favorit tumbuh setengah cepat.
    favouriteSeasons: [0, 1, 2, 3],
    seedPrice: 2,
    sellPrice: 6,
    leaf: '#3f9e4d',
    fruit: '#ff7f2a',
    fruitShape: 'carrot',
    blurb: 'Tumbuh di semua musim.',
  },
  {
    id: 'tomat',
    name: 'Tomat Merah',
    short: 'Tomat',
    daysToGrow: 4,
    favouriteSeasons: [0, 1],
    seedPrice: 4,
    sellPrice: 10,
    leaf: '#2f7d3a',
    fruit: '#e63b2e',
    fruitShape: 'round',
    blurb: 'Suka Semi dan Panas.',
  },
  {
    id: 'stroberi',
    name: 'Stroberi Manis',
    short: 'Stroberi',
    daysToGrow: 5,
    favouriteSeasons: [0, 1],
    seedPrice: 5,
    sellPrice: 14,
    leaf: '#2e8b57',
    fruit: '#ff4d6d',
    fruitShape: 'berry',
    blurb: 'Manis di Semi & Panas.',
  },
  {
    id: 'jagung',
    name: 'Jagung Manis',
    short: 'Jagung',
    daysToGrow: 5,
    favouriteSeasons: [1],
    seedPrice: 5,
    sellPrice: 12,
    leaf: '#4c9a3f',
    fruit: '#ffd94d',
    fruitShape: 'corn',
    blurb: 'Rajanya musim Panas.',
  },
  {
    id: 'labu',
    name: 'Labu Kuning',
    short: 'Labu',
    daysToGrow: 6,
    favouriteSeasons: [2],
    seedPrice: 6,
    sellPrice: 18,
    leaf: '#3a7d44',
    fruit: '#ff9f1c',
    fruitShape: 'pumpkin',
    blurb: 'Besar di musim Gugur.',
  },
  {
    id: 'bunga',
    name: 'Bunga Surya',
    short: 'Bunga Surya',
    daysToGrow: 4,
    favouriteSeasons: [0, 1, 2, 3],
    seedPrice: 3,
    sellPrice: 9,
    leaf: '#3f9e4d',
    fruit: '#ffcf3f',
    fruitShape: 'flower',
    blurb: 'Mekar di semua musim.',
  },
];

/** Tanaman berdasarkan id; undefined bila tidak ada. */
export function cropById(id) {
  return CROPS.find((crop) => crop.id === id);
}

/** True bila musim ini salah satu musim favorit tanaman. */
export function isFavouriteSeason(crop, seasonIndex) {
  return crop.favouriteSeasons.includes(seasonIndex);
}

/**
 * Berapa tahap tanaman naik dalam satu hari yang disiram.
 * Di musim favorit naik 1 tahap; di luar musim favorit butuh dua hari
 * tersiram untuk naik 1 tahap (disimpan sebagai setengah kemajuan).
 */
export function growthPerWateredDay(crop, seasonIndex) {
  return isFavouriteSeason(crop, seasonIndex) ? 1 : 0.5;
}
