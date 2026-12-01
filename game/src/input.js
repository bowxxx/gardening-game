// Masukan pemain: klik mouse di petak dan panel, plus keyboard.
// Satu klik melakukan satu hal: tanam, siram, panen, usir hama, beli, jual,
// atau akhiri hari — sesuai zona yang diklik dan alat yang dipilih.
import { CROPS } from './crops.js';
import { uiHitZones } from './render.js';
import {
  buySeeds, endDay, harvestPlot, plantSeed, pushMessage, scarePest,
  sellHarvest, TOOLS, waterPlot,
} from './state.js';
import {
  playClick, playCoin, playHarvest, playPest, playPlant, playWater,
  toggleMute, unlockAudio,
} from './audio.js';

/** Keadaan UI: posisi mouse dan petak yang sedang disorot. */
export function createUi() {
  return { mouseX: null, mouseY: null, hoverPlot: null, muted: false };
}

/** Pasang pendengar mouse + keyboard pada canvas. */
export function attachInput(canvas, state, ui, audio, random, onRestart) {
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    ui.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    ui.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    ui.hoverPlot = plotAt(ui.mouseX, ui.mouseY, state);
  });
  canvas.addEventListener('mouseleave', () => {
    ui.mouseX = null;
    ui.mouseY = null;
    ui.hoverPlot = null;
  });
  canvas.addEventListener('mousedown', (event) => {
    unlockAudio(audio);
    if (event.button !== 0) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    handleClick(state, ui, audio, random, x, y, onRestart);
  });
  window.addEventListener('keydown', (event) => {
    unlockAudio(audio);
    handleKey(state, ui, audio, random, event.key, onRestart);
  });
}

/** Petak di koordinat kanvas, atau null. */
function plotAt(x, y, state) {
  for (const zone of uiHitZones(state)) {
    if (!zone.id.startsWith('plot:')) continue;
    if (x >= zone.x && x < zone.x + zone.w && y >= zone.y && y < zone.y + zone.h) {
      return Number(zone.id.slice('plot:'.length));
    }
  }
  return null;
}

/** Zona UI (tombol/kartu) di koordinat kanvas, atau null. */
function zoneAt(x, y, state) {
  for (const zone of uiHitZones(state)) {
    if (zone.id.startsWith('plot:')) continue;
    if (x >= zone.x && x < zone.x + zone.w && y >= zone.y && y < zone.y + zone.h) return zone.id;
  }
  return null;
}

/** Satu klik: panel dulu, lalu petak. */
function handleClick(state, ui, audio, random, x, y, onRestart) {
  if (state.over) return;
  const zone = zoneAt(x, y, state);
  if (zone === 'endDay') {
    endDay(state, random);
    playClick(audio);
    pushMessage(state, `Hari ${state.day} dimulai.`);
    return;
  }
  if (zone === 'mute') {
    ui.muted = toggleMute(audio);
    state.muted = ui.muted;
    return;
  }
  if (zone === 'can') {
    state.tool = TOOLS.CAN;
    playClick(audio);
    return;
  }
  if (zone === 'sell') {
    const message = sellHarvest(state);
    pushMessage(state, message);
    if (message.startsWith('Terjual')) playCoin(audio);
    else playClick(audio);
    return;
  }
  if (zone && zone.startsWith('seed:')) {
    state.selectedCropId = zone.slice('seed:'.length);
    state.tool = TOOLS.SEED;
    playClick(audio);
    return;
  }
  if (zone && zone.startsWith('buy:')) {
    const message = buySeeds(state, zone.slice('buy:'.length));
    pushMessage(state, message);
    if (message.startsWith('Beli')) playCoin(audio);
    else playClick(audio);
    return;
  }
  const plotIndex = plotAt(x, y, state);
  if (plotIndex === null) return;
  const plot = state.plots[plotIndex];
  if (plot.pest) {
    if (scarePest(state, plotIndex)) {
      playPest(audio);
      pushMessage(state, 'Hama diusir! Tanaman selamat.');
    }
    return;
  }
  if (plot.cropId !== null && plot.stage === 3) {
    const message = harvestPlot(state, plotIndex);
    pushMessage(state, message);
    playHarvest(audio);
    return;
  }
  if (state.tool === TOOLS.CAN) {
    const message = waterPlot(state, plotIndex);
    if (message === null) playWater(audio);
    else pushMessage(state, message);
    return;
  }
  const message = plantSeed(state, plotIndex);
  if (message && message.includes('ditanam')) playPlant(audio);
  else if (message) pushMessage(state, message);
}

/** Tombol keyboard: 1-6 benih, Q ember, Spasi akhiri hari, M bisu, R ulang. */
function handleKey(state, ui, audio, random, key, onRestart) {
  if (key === 'r' || key === 'R') {
    if (state.over) onRestart();
    return;
  }
  if (state.over) return;
  if (key === ' ') {
    endDay(state, random);
    playClick(audio);
    pushMessage(state, `Hari ${state.day} dimulai.`);
    return;
  }
  if (key === 'q' || key === 'Q') {
    state.tool = TOOLS.CAN;
    playClick(audio);
    return;
  }
  if (key === 'm' || key === 'M') {
    ui.muted = toggleMute(audio);
    state.muted = ui.muted;
    return;
  }
  const digit = Number(key);
  if (digit >= 1 && digit <= CROPS.length) {
    state.selectedCropId = CROPS[digit - 1].id;
    state.tool = TOOLS.SEED;
    playClick(audio);
  }
}
