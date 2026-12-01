// Suara dan musik Kebun Empat Musim: semuanya disintesis WebAudio,
// tanpa satu pun file audio luar. Bunyi: tanam, siram, panen, koin,
// klik, hama, dan melodi latar pentatonik yang tenang.
const MUSIC_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33];
const NOTE_SECONDS = 0.42;

export function createAudio() {
  return {
    context: null,
    enabled: true,
    musicTimer: null,
    musicStep: 0,
    muted: false,
  };
}

/** Buka AudioContext saat interaksi pertama pengguna (aturan autoplay browser). */
export function unlockAudio(audio) {
  if (audio.context) {
    if (audio.context.state === 'suspended') audio.context.resume().catch(() => {});
    return;
  }
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    audio.context = new Ctor();
    startMusic(audio);
  } catch {
    audio.context = null;
  }
}

function tone(audio, frequency, seconds, type, volume, when = 0) {
  if (!audio.context || audio.muted) return;
  try {
    const start = audio.context.currentTime + when;
    const osc = audio.context.createOscillator();
    const gain = audio.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(audio.context.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  } catch {
    // Suara tidak pernah boleh mematikan permainan.
  }
}

function noiseSplash(audio) {
  if (!audio.context || audio.muted) return;
  try {
    const ctx = audio.context;
    const length = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1200;
    const gain = ctx.createGain();
    gain.gain.value = 0.25;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
  } catch {
    // Abaikan.
  }
}

export function playPlant(audio) {
  tone(audio, 220, 0.12, 'sine', 0.25);
  tone(audio, 330, 0.14, 'sine', 0.2, 0.07);
}

export function playWater(audio) {
  noiseSplash(audio);
  tone(audio, 520, 0.2, 'sine', 0.08, 0.05);
}

export function playHarvest(audio) {
  tone(audio, 660, 0.12, 'triangle', 0.25);
  tone(audio, 880, 0.16, 'triangle', 0.25, 0.09);
  tone(audio, 1320, 0.2, 'sine', 0.15, 0.18);
}

export function playCoin(audio) {
  tone(audio, 988, 0.1, 'square', 0.1);
  tone(audio, 1319, 0.18, 'square', 0.1, 0.08);
}

export function playClick(audio) {
  tone(audio, 440, 0.06, 'sine', 0.15);
}

export function playPest(audio) {
  tone(audio, 180, 0.15, 'sawtooth', 0.12);
  tone(audio, 140, 0.18, 'sawtooth', 0.12, 0.1);
}

export function playDayEnd(audio) {
  tone(audio, 392, 0.15, 'triangle', 0.2);
  tone(audio, 523, 0.2, 'triangle', 0.2, 0.12);
}

/** Melodi latar: nada pentatonik berputar pelan, satu nada tiap 0.42 detik. */
function startMusic(audio) {
  if (audio.musicTimer !== null || !audio.context) return;
  audio.musicTimer = window.setInterval(() => {
    if (audio.muted || !audio.context || audio.context.state !== 'running') return;
    const note = MUSIC_NOTES[audio.musicStep % MUSIC_NOTES.length];
    tone(audio, note, NOTE_SECONDS * 0.9, 'sine', 0.05);
    audio.musicStep += 1;
  }, NOTE_SECONDS * 1000);
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  return audio.muted;
}
