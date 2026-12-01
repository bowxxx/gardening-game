// Kebun Empat Musim — titik masuk.
// Memasang kanvas, keadaan awal, masukan, dan loop gambar; mendukung
// ?shot=start|play|harvest|end untuk adegan screenshot yang bisa diulang.
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { createState } from './state.js';
import { createAudio } from './audio.js';
import { attachInput, createUi } from './input.js';
import { renderGame } from './render.js';
import { stageShot } from './shots.js';
import { makeRandom } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isInteger(seedParam) && seedParam > 0 ? seedParam : 20261202;
const shotName = params.get('shot');

let state = createState(seed);
let random = makeRandom(seed);
const audio = createAudio();
const ui = createUi();

function restartGame() {
  // Mutasi keadaan yang sama, bukan ganti objek: pendengar input di
  // input.js memegang referensi objek keadaan yang pertama dipasang.
  const fresh = createState(seed);
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
  random = makeRandom(seed);
  ui.hoverPlot = null;
  ui.mouseX = null;
  ui.mouseY = null;
}

attachInput(canvas, state, ui, audio, random, restartGame);

// Adegan screenshot: susun keadaan dari aturan sungguhan, lalu tandai siap.
if (shotName) {
  stageShot(shotName, state);
  window.__shotReady = true;
  window.__shotMode = 'play';
}

function announceStatus() {
  if (!statusLine) return;
  statusLine.textContent = state.over
    ? `Permainan selesai. Koin ${state.coins}, total panen ${state.harvestedTotal}.`
    : `Hari ${state.day}, koin ${state.coins}, ${state.messages[0] ?? ''}`;
}

let lastAnnouncedDay = -1;
function frame(timeMs) {
  renderGame(ctx, state, ui, timeMs);
  if (state.day !== lastAnnouncedDay || state.over) {
    lastAnnouncedDay = state.day;
    announceStatus();
  }
  window.requestAnimationFrame(frame);
}

// Pegangan untuk pengujian otomatis (klik dan smoke test dari luar).
window.__game = { get state() { return state; }, ui, audio };
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
window.requestAnimationFrame(frame);
