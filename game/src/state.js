// Keadaan permainan: petak bedeng, dompet, inventaris, dan jalannya hari.
// Semua aturan perubahan keadaan tinggal di sini; render hanya membaca.
import {
  DAYS_PER_SEASON, GOAL_COINS, PEST_CHANCE_PER_PLOT, PLOT_COLS, PLOT_ROWS,
  START_COINS, TOTAL_DAYS,
} from './config.js';
import { CROPS, cropById, growthPerWateredDay, isFavouriteSeason } from './crops.js';
import { rollWeather, seasonOfDay } from './seasons.js';
import { pickRandom, randomInt } from './random.js';

export const TOOLS = { CAN: 'can', SEED: 'seed' };

/** Petak kosong: tanpa tanaman, tanah kering, tanpa hama. */
export function emptyPlot() {
  return { cropId: null, stage: 0, progress: 0, watered: false, pest: false };
}

/** Keadaan awal permainan dari seed. */
export function createState(seed) {
  const plots = [];
  for (let index = 0; index < PLOT_COLS * PLOT_ROWS; index += 1) plots.push(emptyPlot());
  const state = {
    seed,
    day: 1,
    coins: START_COINS,
    weather: 'sunny',
    // Benih awal: cukup untuk menanam bedeng pertama.
    seeds: { wortel: 4, tomat: 2, stroberi: 2, jagung: 0, labu: 0, bunga: 3 },
    harvest: { wortel: 0, tomat: 0, stroberi: 0, jagung: 0, labu: 0, bunga: 0 },
    harvestedTotal: 0,
    soldTotal: 0,
    selectedCropId: 'wortel',
    tool: TOOLS.CAN,
    plots,
    messages: ['Selamat datang di Kebun Empat Musim!'],
    over: false,
    won: false,
    dayFlash: 0,
  };
  return state;
}

/** Baris/kolom petak dari indeksnya. */
export function plotRowCol(index) {
  return { row: Math.floor(index / PLOT_COLS), col: index % PLOT_COLS };
}

/** Tanam benih di petak kosong. Mengembalikan pesan atau null bila gagal. */
export function plantSeed(state, plotIndex) {
  const plot = state.plots[plotIndex];
  const crop = cropById(state.selectedCropId);
  if (!crop) return null;
  if (plot.cropId !== null) return 'Petak sudah ditanami.';
  if ((state.seeds[crop.id] ?? 0) <= 0) return `Benih ${crop.name} habis — beli dulu di toko benih.`;
  state.seeds[crop.id] -= 1;
  plot.cropId = crop.id;
  plot.stage = 0;
  plot.progress = 0;
  plot.watered = false;
  plot.pest = false;
  return `${crop.name} ditanam. Siram supaya tumbuh!`;
}

/** Siram petak bertanaman. Mengembalikan pesan atau null bila gagal. */
export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (plot.cropId === null) return 'Tidak ada tanaman untuk disiram.';
  if (plot.watered) return 'Petak ini sudah disiram hari ini.';
  plot.watered = true;
  return null;
}

/** Panen tanaman matang. Mengembalikan pesan atau null bila gagal. */
export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (plot.cropId === null) return null;
  if (plot.stage < 3) return 'Belum matang — tunggu sampai buahnya muncul.';
  const crop = cropById(plot.cropId);
  const season = seasonOfDay(state.day);
  const bonus = isFavouriteSeason(crop, season) ? 1 : 0;
  const yieldCount = 1 + bonus;
  state.harvest[crop.id] += yieldCount;
  state.harvestedTotal += yieldCount;
  state.plots[plotIndex] = emptyPlot();
  return `Panen ${yieldCount}x ${crop.name}! Jual di pasar untuk koin.`;
}

/** Usir hama dari petak. Mengembalikan true bila ada hama yang diusir. */
export function scarePest(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot.pest) return false;
  plot.pest = false;
  return true;
}

/** Beli 3 benih dari toko. Mengembalikan pesan hasil. */
export function buySeeds(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return null;
  const cost = crop.seedPrice * 3;
  if (state.coins < cost) return `Koin kurang: 3 benih ${crop.name} butuh ${cost} koin.`;
  state.coins -= cost;
  state.seeds[cropId] += 3;
  return `Beli 3 benih ${crop.name} (-${cost} koin).`;
}

/** Jual semua hasil panen. Mengembalikan pesan hasil. */
export function sellHarvest(state) {
  let earned = 0;
  let count = 0;
  for (const crop of CROPS) {
    const amount = state.harvest[crop.id];
    if (amount > 0) {
      earned += amount * crop.sellPrice;
      count += amount;
      state.harvest[crop.id] = 0;
    }
  }
  if (count === 0) return 'Belum ada hasil panen untuk dijual.';
  state.coins += earned;
  state.soldTotal += earned;
  return `Terjual ${count} hasil panen: +${earned} koin!`;
}

/** Dorong pesan ke log (paling baru di depan, maksimal 3). */
export function pushMessage(state, text) {
  if (!text) return;
  state.messages.unshift(text);
  if (state.messages.length > 3) state.messages.length = 3;
}

/**
 * Akhiri hari: tanaman yang disiram tumbuh, hama merusak, cuaca diundi,
 * lalu hari (dan musim) maju. Dipanggil sekali per hari.
 */
export function endDay(state, random) {
  if (state.over) return;
  const season = seasonOfDay(state.day);
  for (const plot of state.plots) {
    if (plot.cropId === null) continue;
    if (plot.pest) {
      // Hama yang dibiarkan semalam merusak tanaman satu tahap.
      plot.stage = Math.max(0, plot.stage - 1);
      plot.progress = 0;
      plot.pest = false;
      pushMessage(state, 'Hama merusak tanaman semalam!');
      continue;
    }
    if (plot.watered) {
      const crop = cropById(plot.cropId);
      plot.progress += growthPerWateredDay(crop, season);
      while (plot.progress >= 1 && plot.stage < 3) {
        plot.progress -= 1;
        plot.stage += 1;
      }
      if (plot.stage >= 3) plot.progress = 0;
    }
    plot.watered = false;
  }
  // Hama baru bisa muncul di petak bertanaman.
  for (const plot of state.plots) {
    if (plot.cropId !== null && !plot.pest && random() < PEST_CHANCE_PER_PLOT) {
      plot.pest = true;
    }
  }
  // Hujan menyiram semua petak untuk esok hari.
  state.weather = rollWeather(random);
  if (state.weather === 'rainy') {
    for (const plot of state.plots) {
      if (plot.cropId !== null) plot.watered = true;
    }
    pushMessage(state, 'Hujan turun — semua bedeng tersiram!');
  }
  state.day += 1;
  state.dayFlash = 1;
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    state.won = state.coins >= GOAL_COINS;
  }
}

/** Musim favorit acak untuk adegan: pilih tanaman yang sedang musimnya. */
export function randomInSeasonCrop(random, season) {
  const fitting = CROPS.filter((crop) => isFavouriteSeason(crop, season));
  return pickRandom(random, fitting.length > 0 ? fitting : CROPS);
}

/** Angka acak 0..max-1 — dipakai adegan screenshot. */
export function randomIndex(random, max) {
  return randomInt(random, max);
}
