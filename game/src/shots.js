// Adegan screenshot di balik ?shot=start|play|harvest|end.
// Setiap adegan memainkan aturan sungguhan maju dari keadaan segar,
// memakai state.js yang sama dengan permainan, supaya frame yang
// tertangkap adalah seperti apa permainan itu sungguh terlihat.
// Adegan memakai seed tetap, jadi frame yang sama selalu terulang.
import { CROPS } from './crops.js';
import { seasonOfDay } from './seasons.js';
import {
  buySeeds, createState, endDay, harvestPlot, plantSeed, pushMessage,
  sellHarvest, TOOLS, waterPlot,
} from './state.js';
import { makeRandom, randomInt } from './random.js';

/** Tanam satu tanaman di petak, lalu atur tahapnya secara langsung. */
function stagePlot(state, plotIndex, cropId, stage, watered) {
  state.selectedCropId = cropId;
  state.tool = TOOLS.SEED;
  state.seeds[cropId] = Math.max(state.seeds[cropId], 1);
  plantSeed(state, plotIndex);
  const plot = state.plots[plotIndex];
  plot.stage = stage;
  plot.progress = 0;
  plot.watered = watered;
}

/**
 * Susun keadaan untuk adegan bernama (start, play, harvest, end;
 * nama lain = start) dan kembalikan layar yang digambar di atasnya.
 * 'end' menjalankan permainan sampai tahun habis supaya layar akhirnya nyata.
 */
export function stageShot(name, state) {
  const random = makeRandom(state.seed);
  if (name === 'play') return stagePlay(state, random);
  if (name === 'harvest') return stageHarvest(state, random);
  if (name === 'end') return stageEnd(state, random);
  return stageStart(state, random);
}

/** Awal musim Semi: beberapa benih baru ditanam dan mulai bertunas. */
function stageStart(state, random) {
  state.day = 3;
  state.tool = TOOLS.SEED;
  state.selectedCropId = 'tomat';
  stagePlot(state, 0, 'wortel', 1, true);
  stagePlot(state, 1, 'wortel', 1, true);
  stagePlot(state, 2, 'tomat', 1, false);
  stagePlot(state, 3, 'bunga', 2, true);
  stagePlot(state, 8, 'stroberi', 1, true);
  stagePlot(state, 9, 'wortel', 0, false);
  stagePlot(state, 10, 'tomat', 2, true);
  stagePlot(state, 17, 'bunga', 1, false);
  state.plots[10].pest = true;
  pushMessage(state, 'Hari ke-3 musim Semi — benih mulai bertunas!');
  return { screen: 'play' };
}

/** Tengah permainan di musim Panas: bedeng penuh di semua tahap tumbuh. */
function stagePlay(state, random) {
  state.day = 14;
  state.coins = 86;
  state.weather = 'sunny';
  state.tool = TOOLS.CAN;
  state.harvest = { wortel: 4, tomat: 3, stroberi: 0, jagung: 2, labu: 0, bunga: 5 };
  state.harvestedTotal = 14;
  state.seeds = { wortel: 3, tomat: 2, stroberi: 4, jagung: 3, labu: 1, bunga: 2 };
  const plan = [
    [0, 'wortel', 3, true], [1, 'tomat', 2, true], [2, 'jagung', 3, false], [3, 'bunga', 1, true],
    [4, 'stroberi', 2, true], [5, 'wortel', 0, false], [6, 'tomat', 3, true], [7, 'jagung', 1, true],
    [8, 'bunga', 3, true], [9, 'wortel', 2, false], [10, 'stroberi', 3, true], [11, 'tomat', 1, true],
    [12, 'jagung', 2, true], [13, 'wortel', 3, true], [14, 'bunga', 0, false], [15, 'stroberi', 1, true],
    [16, 'tomat', 2, false], [17, 'wortel', 1, true], [18, 'jagung', 3, true], [19, 'bunga', 2, true],
    [24, 'stroberi', 3, true], [25, 'wortel', 2, true], [26, 'tomat', 0, false],
  ];
  for (const [index, cropId, stage, watered] of plan) stagePlot(state, index, cropId, stage, watered);
  state.plots[11].pest = true;
  pushMessage(state, 'Musim Panas — jagung dan tomat sedang jaya!');
  return { screen: 'play' };
}

/** Musim Gugur: labu matang, panen besar, lumbung penuh. */
function stageHarvest(state, random) {
  state.day = 26;
  state.coins = 214;
  state.weather = 'cloudy';
  state.tool = TOOLS.CAN;
  state.harvest = { wortel: 6, tomat: 4, stroberi: 5, jagung: 3, labu: 2, bunga: 4 };
  state.harvestedTotal = 31;
  state.soldTotal = 148;
  state.seeds = { wortel: 2, tomat: 1, stroberi: 2, jagung: 0, labu: 3, bunga: 1 };
  const plan = [
    [0, 'labu', 3, true], [1, 'labu', 3, true], [2, 'wortel', 3, false], [3, 'tomat', 3, true],
    [4, 'stroberi', 2, true], [5, 'jagung', 3, true], [6, 'bunga', 3, false], [7, 'labu', 2, true],
    [8, 'wortel', 3, true], [9, 'labu', 3, true], [10, 'tomat', 2, false], [11, 'stroberi', 3, true],
    [16, 'labu', 3, true], [17, 'wortel', 1, true], [18, 'jagung', 2, true],
  ];
  for (const [index, cropId, stage, watered] of plan) stagePlot(state, index, cropId, stage, watered);
  pushMessage(state, 'Panen labu musim Gugur — jual sebelum Dingin tiba!');
  return { screen: 'play' };
}

/** Akhir tahun: mainkan 40 hari dengan autopilot sederhana sampai selesai. */
function stageEnd(state, random) {
  state.tool = TOOLS.CAN;
  let guard = 0;
  while (!state.over && guard < 60) {
    guard += 1;
    // Autopilot: tanam di petak kosong, siram semua, jual bila ada panen.
    for (let index = 0; index < state.plots.length; index += 1) {
      const plot = state.plots[index];
      if (plot.pest) continue;
      if (plot.cropId !== null && plot.stage === 3) harvestPlot(state, index);
    }
    for (let index = 0; index < state.plots.length; index += 1) {
      const plot = state.plots[index];
      if (plot.cropId === null) {
        const season = seasonOfDay(state.day);
        const fitting = CROPS.filter((crop) => crop.favouriteSeasons.includes(season));
        const crop = fitting[randomInt(random, fitting.length)];
        state.selectedCropId = crop.id;
        state.tool = TOOLS.SEED;
        if (state.seeds[crop.id] <= 0) buySeeds(state, crop.id);
        plantSeed(state, index);
      }
    }
    state.tool = TOOLS.CAN;
    for (let index = 0; index < state.plots.length; index += 1) {
      waterPlot(state, index);
    }
    if (guard % 3 === 0) sellHarvest(state);
    endDay(state, random);
  }
  return { screen: 'play' };
}
