// Semua gambar Kebun Empat Musim di atas satu canvas 2D.
// Tata letak: bilah atas (koin/hari/musim/cuaca), strip kalender musim,
// bedeng kebun di kiri, panel peralatan + inventaris di kanan, tukang kebun
// berember di kiri bawah, dan pesan di bawah. Tidak ada gambar luar:
// semua tanaman, ember, dan tokoh digambar dari bentuk kanvas.
import {
  CANVAS_HEIGHT, CANVAS_WIDTH, GARDEN_X, GARDEN_Y, PANEL_WIDTH, PANEL_X,
  PLOT_COLS, PLOT_GAP, PLOT_ROWS, PLOT_SIZE, GOAL_COINS, TOTAL_DAYS,
} from './config.js';
import { cropById, CROPS, STAGE_NAMES } from './crops.js';
import { calendarDays, SEASONS, WEATHERS, dayInSeason, seasonOfDay } from './seasons.js';
import { plotRowCol, TOOLS } from './state.js';

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Zona klik yang digambar frame ini; input.js memakainya untuk hit-test. */
export function uiHitZones(state) {
  const zones = [];
  zones.push({ id: 'endDay', x: 1088, y: 10, w: 152, h: 36 });
  zones.push({ id: 'mute', x: 1032, y: 10, w: 44, h: 36 });
  // Kartu benih di panel kanan: satu baris per tanaman.
  CROPS.forEach((crop, index) => {
    const y = 236 + index * 52;
    zones.push({ id: `seed:${crop.id}`, x: PANEL_X + 12, y, w: 260, h: 46 });
    zones.push({ id: `buy:${crop.id}`, x: PANEL_X + 282, y: y + 7, w: 128, h: 32 });
  });
  zones.push({ id: 'can', x: PANEL_X + 12, y: 168, w: 200, h: 52 });
  zones.push({ id: 'sell', x: PANEL_X + 222, y: 168, w: 188, h: 52 });
  // Petak bedeng.
  for (let index = 0; index < state.plots.length; index += 1) {
    const { row, col } = plotRowCol(index);
    zones.push({
      id: `plot:${index}`,
      x: GARDEN_X + col * (PLOT_SIZE + PLOT_GAP),
      y: GARDEN_Y + row * (PLOT_SIZE + PLOT_GAP),
      w: PLOT_SIZE,
      h: PLOT_SIZE,
    });
  }
  return zones;
}

/** Gambar satu frame penuh dari keadaan permainan. */
export function renderGame(ctx, state, ui, timeMs) {
  const season = SEASONS[seasonOfDay(state.day)];
  drawBackground(ctx, season);
  drawTopBar(ctx, state, season);
  drawSeasonCalendar(ctx, state);
  drawGarden(ctx, state, ui, timeMs);
  drawGardener(ctx, state, ui, timeMs);
  drawSidePanel(ctx, state);
  drawBottomBar(ctx, state, ui);
  drawCursor(ctx, state, ui);
  if (state.over) drawGameOver(ctx, state);
}

/** Langit dan tanah berubah warna mengikuti musim yang sedang berjalan. */
function drawBackground(ctx, season) {
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(0.55, '#cfe8b0');
  sky.addColorStop(1, season.ground);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Matahari atau bulan kecil di pojok langit.
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(60, 34, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7d774';
  ctx.beginPath();
  ctx.arc(60, 34, 13, 0, Math.PI * 2);
  ctx.fill();
}

function drawTopBar(ctx, state, season) {
  ctx.fillStyle = 'rgba(31, 59, 32, 0.92)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 56);
  ctx.fillStyle = '#fff8e7';
  ctx.font = `800 24px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌻 Kebun Empat Musim', 96, 29);
  // Koin.
  drawCoin(ctx, 412, 28, 11);
  ctx.font = `800 22px ${FONT}`;
  ctx.fillText(`${state.coins}`, 430, 29);
  ctx.font = `600 15px ${FONT}`;
  ctx.fillStyle = '#cfe8b0';
  ctx.fillText('koin', 430 + ctx.measureText(`${state.coins}`).width + 8, 30);
  // Hari dan musim.
  ctx.fillStyle = '#fff8e7';
  ctx.font = `800 20px ${FONT}`;
  ctx.fillText(`Hari ${Math.min(state.day, TOTAL_DAYS)} / ${TOTAL_DAYS}`, 545, 29);
  ctx.fillStyle = season.color;
  roundRect(ctx, 668, 12, 140, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#1f3b20';
  ctx.font = `800 17px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${season.icon} ${season.name}`, 738, 29);
  // Cuaca.
  const weather = WEATHERS[state.weather];
  ctx.fillStyle = '#fff8e7';
  ctx.textAlign = 'left';
  ctx.font = `700 17px ${FONT}`;
  ctx.fillText(`${weather.icon} ${weather.name}`, 818, 29);
  ctx.textAlign = 'left';
  // Target koin.
  ctx.fillStyle = '#fff8e7';
  ctx.font = `700 14px ${FONT}`;
  ctx.fillText(`Target: ${GOAL_COINS}`, 924, 20);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 924, 30, 104, 10, 5);
  ctx.fill();
  ctx.fillStyle = state.coins >= GOAL_COINS ? '#ffd94d' : '#7ec850';
  roundRect(ctx, 924, 30, Math.min(104, (104 * state.coins) / GOAL_COINS), 10, 5);
  ctx.fill();
  // Tombol bisu dan akhiri hari.
  ctx.fillStyle = '#3f6b3a';
  roundRect(ctx, 1032, 10, 44, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = '18px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? '🔇' : '🔊', 1054, 29);
  ctx.fillStyle = '#e8862e';
  roundRect(ctx, 1088, 10, 152, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `800 16px ${FONT}`;
  ctx.fillText('Akhiri Hari ⏎', 1164, 29);
  ctx.textAlign = 'left';
}

/** Strip kalender: 40 hari dalam 4 blok musim, hari ini ditandai emas. */
function drawSeasonCalendar(ctx, state) {
  ctx.fillStyle = 'rgba(255, 248, 231, 0.92)';
  roundRect(ctx, 40, 64, 720, 62, 10);
  ctx.fill();
  ctx.fillStyle = '#1f3b20';
  ctx.font = `800 14px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('Kalender Musim', 54, 82);
  const days = calendarDays();
  const cell = 16;
  const startX = 54;
  const startY = 92;
  days.forEach((entry) => {
    const x = startX + (entry.day - 1) * (cell + 1.6);
    const season = SEASONS[entry.season];
    ctx.fillStyle = entry.day < state.day ? '#b9c9a8' : season.color;
    ctx.globalAlpha = entry.day < state.day ? 0.45 : 1;
    roundRect(ctx, x, startY, cell, cell, 3);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (entry.day === state.day && !state.over) {
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 3;
      ctx.strokeRect(x - 2, startY - 2, cell + 4, cell + 4);
    }
  });
  // Nama musim di bawah tiap blok 10 hari.
  ctx.font = `700 12px ${FONT}`;
  ctx.textAlign = 'center';
  SEASONS.forEach((season, index) => {
    const x = startX + index * 10 * (cell + 1.6) + 4.5 * (cell + 1.6);
    ctx.fillStyle = '#1f3b20';
    ctx.fillText(`${season.icon} ${season.name}`, x, 122);
  });
  ctx.textAlign = 'left';
  // Keterangan hari ini.
  ctx.fillStyle = '#1f3b20';
  ctx.font = `700 13px ${FONT}`;
  ctx.fillText(`Hari ke-${dayInSeason(state.day)} musim ${SEASONS[seasonOfDay(state.day)].name}`, 560, 82);
}

/** Bedeng: bingkai kayu + petak tanah + tanaman di tiap tahap tumbuh. */
function drawGarden(ctx, state, ui, timeMs) {
  const gardenW = PLOT_COLS * PLOT_SIZE + (PLOT_COLS - 1) * PLOT_GAP;
  const gardenH = PLOT_ROWS * PLOT_SIZE + (PLOT_ROWS - 1) * PLOT_GAP;
  // Bingkai kayu bedeng.
  ctx.fillStyle = '#8a5a2b';
  roundRect(ctx, GARDEN_X - 14, GARDEN_Y - 14, gardenW + 28, gardenH + 28, 12);
  ctx.fill();
  ctx.fillStyle = '#6e4520';
  roundRect(ctx, GARDEN_X - 8, GARDEN_Y - 8, gardenW + 16, gardenH + 16, 9);
  ctx.fill();
  state.plots.forEach((plot, index) => {
    const { row, col } = plotRowCol(index);
    const x = GARDEN_X + col * (PLOT_SIZE + PLOT_GAP);
    const y = GARDEN_Y + row * (PLOT_SIZE + PLOT_GAP);
    drawPlot(ctx, state, plot, x, y, ui.hoverPlot === index, timeMs);
  });
}

function drawPlot(ctx, state, plot, x, y, hovered, timeMs) {
  // Tanah: lebih gelap saat lembap habis disiram.
  ctx.fillStyle = plot.watered ? '#5a3a22' : '#7a5230';
  roundRect(ctx, x, y, PLOT_SIZE, PLOT_SIZE, 8);
  ctx.fill();
  ctx.fillStyle = plot.watered ? '#4a2f1c' : '#6b4526';
  for (let i = 0; i < 3; i += 1) {
    ctx.fillRect(x + 8, y + 18 + i * 24, PLOT_SIZE - 16, 4);
  }
  if (plot.cropId !== null) {
    const crop = cropById(plot.cropId);
    drawCrop(ctx, crop, plot.stage, x + PLOT_SIZE / 2, y + PLOT_SIZE / 2 + 6, timeMs, plot.stage === 3);
  }
  if (plot.watered && plot.cropId !== null) {
    // Tetes air di sudut petak.
    ctx.fillStyle = '#4db2ff';
    ctx.beginPath();
    ctx.arc(x + PLOT_SIZE - 14, y + 14, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (plot.pest) drawPest(ctx, x + PLOT_SIZE / 2, y + 18, timeMs);
  if (hovered) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    roundRect(ctx, x - 2, y - 2, PLOT_SIZE + 4, PLOT_SIZE + 4, 10);
    ctx.stroke();
  }
}

/** Tanaman digambar dari bentuk: benih, tunas, tumbuh, lalu buah khasnya. */
function drawCrop(ctx, crop, stage, cx, cy, timeMs, mature) {
  if (stage === 0) {
    ctx.fillStyle = '#f2e3c6';
    for (const [dx, dy] of [[-12, 8], [0, 12], [12, 8]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const sway = Math.sin(timeMs / 600 + cx) * 2;
  const scale = stage === 1 ? 0.55 : stage === 2 ? 0.85 : 1.15;
  ctx.save();
  ctx.translate(cx + sway, cy);
  ctx.scale(scale, scale);
  // Batang dan daun.
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.quadraticCurveTo(2, -2, 0, -14);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  leaf(ctx, -12, -2, -24, -12);
  leaf(ctx, 12, -4, 24, -14);
  if (stage === 1) {
    leaf(ctx, -6, -12, -14, -22);
    leaf(ctx, 6, -12, 14, -22);
  }
  if (stage >= 2) {
    leaf(ctx, -10, -14, -22, -26);
    leaf(ctx, 10, -14, 22, -26);
  }
  if (stage === 3) drawFruit(ctx, crop, mature, timeMs);
  ctx.restore();
  if (mature) {
    // Cincin emas berdenyut: tanaman siap panen.
    const pulse = 0.5 + 0.5 * Math.sin(timeMs / 300);
    ctx.strokeStyle = `rgba(255, 217, 77, ${0.45 + 0.4 * pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 30 + pulse * 3, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function leaf(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.ellipse((x1 + x2) / 2, (y1 + y2) / 2, 9, 4.5, Math.atan2(y2 - y1, x2 - x1), 0, Math.PI * 2);
  ctx.fill();
}

/** Buah khas tiap tanaman, digambar dari bentuk kanvas. */
function drawFruit(ctx, crop, mature, timeMs) {
  ctx.fillStyle = crop.fruit;
  ctx.strokeStyle = '#1f3b20';
  ctx.lineWidth = 1;
  switch (crop.fruitShape) {
    case 'carrot': {
      // Wortel: pucuk hijau di atas, umbi jingga menembus tanah.
      ctx.fillStyle = '#ff7f2a';
      ctx.beginPath();
      ctx.moveTo(-7, 10);
      ctx.lineTo(7, 10);
      ctx.lineTo(0, 26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3f9e4d';
      leaf(ctx, -4, 8, -12, -4);
      leaf(ctx, 4, 8, 12, -4);
      break;
    }
    case 'round': {
      for (const [dx, dy] of [[-9, -12], [9, -10], [0, -20]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'berry': {
      for (const [dx, dy] of [[-10, -8], [8, -14], [0, -4]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(dx - 1.5, dy - 1.5, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.fruit;
      }
      break;
    }
    case 'corn': {
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.ellipse(0, -16, 7, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c9a227';
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * 2.5, -28);
        ctx.lineTo(i * 2.5, -4);
        ctx.stroke();
      }
      ctx.fillStyle = '#4c9a3f';
      leaf(ctx, -6, -6, -16, 6);
      leaf(ctx, 6, -6, 16, 6);
      break;
    }
    case 'pumpkin': {
      ctx.fillStyle = '#ff9f1c';
      ctx.beginPath();
      ctx.ellipse(0, -6, 15, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d97b2f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -6, 7, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'flower': {
      const petals = 8;
      for (let i = 0; i < petals; i += 1) {
        const angle = (i / petals) * Math.PI * 2 + timeMs / 4000;
        ctx.fillStyle = '#ffcf3f';
        ctx.beginPath();
        ctx.ellipse(Math.cos(angle) * 11, -16 + Math.sin(angle) * 11, 6, 4, angle, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7a4a21';
      ctx.beginPath();
      ctx.arc(0, -16, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    default:
      break;
  }
}

/** Hama kumbang: oval gelap berkaki dengan tanda seru. */
function drawPest(ctx, cx, cy, timeMs) {
  const wiggle = Math.sin(timeMs / 150) * 2;
  ctx.save();
  ctx.translate(cx + wiggle, cy);
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 2;
  for (const side of [-1, 1]) {
    for (const leg of [-4, 0, 4]) {
      ctx.beginPath();
      ctx.moveTo(side * 10, leg);
      ctx.lineTo(side * 16, leg + 4);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#ff4d4d';
  ctx.font = `800 16px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', 0, -16);
  ctx.restore();
}

/** Tukang kebun Sari berdiri di kiri bawah, memegang ember penyiram. */
function drawGardener(ctx, state, ui, timeMs) {
  const x = 150;
  const y = 600;
  const bob = Math.sin(timeMs / 500) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  // Bayangan.
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.ellipse(0, 52, 52, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Kaki dan overall hijau.
  ctx.fillStyle = '#3f6b3a';
  ctx.fillRect(-16, 8, 12, 42);
  ctx.fillRect(4, 8, 12, 42);
  ctx.fillStyle = '#4c9a3f';
  roundRect(ctx, -20, -22, 40, 34, 8);
  ctx.fill();
  // Lengan ke ember.
  ctx.strokeStyle = '#e8b98a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(16, -12);
  ctx.lineTo(44, 4);
  ctx.stroke();
  // Kepala dan topi jerami.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -34, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c94d';
  ctx.beginPath();
  ctx.ellipse(0, -44, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -56, 24, 13);
  // Mata dan senyum.
  ctx.fillStyle = '#1f3b20';
  ctx.beginPath();
  ctx.arc(-5, -36, 2, 0, Math.PI * 2);
  ctx.arc(5, -36, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1f3b20';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -30, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Ember penyiram di tangan — air menetes saat alat ember dipilih.
  drawWateringCan(ctx, 56, 8, state.tool === TOOLS.CAN);
  ctx.restore();
  // Gelembung kata.
  ctx.fillStyle = 'rgba(255, 248, 231, 0.95)';
  roundRect(ctx, 220, 546, 440, 56, 10);
  ctx.fill();
  ctx.fillStyle = '#1f3b20';
  ctx.font = `700 14px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const tip = state.tool === TOOLS.CAN
    ? 'Ember di tangan! Klik petak untuk menyiram.'
    : `Benih ${cropById(state.selectedCropId)?.name ?? ''} dipilih — klik petak kosong.`;
  ctx.fillText('Sari si tukang kebun:', 232, 560);
  ctx.font = `400 14px ${FONT}`;
  ctx.fillText(tip, 232, 582);
}

/** Ember penyiram biru dengan gagang dan pancuran. */
function drawWateringCan(ctx, x, y, active) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = active ? '#2f8fd0' : '#5a7a8a';
  roundRect(ctx, -16, -12, 34, 26, 6);
  ctx.fill();
  ctx.strokeStyle = '#2f6b9a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.quadraticCurveTo(-30, -14, -26, 2);
  ctx.lineTo(-16, 6);
  ctx.stroke();
  // Pancuran miring ke kanan bawah.
  ctx.beginPath();
  ctx.moveTo(18, -4);
  ctx.lineTo(34, 8);
  ctx.stroke();
  ctx.fillStyle = '#2f6b9a';
  ctx.beginPath();
  ctx.arc(36, 10, 4, 0, Math.PI * 2);
  ctx.fill();
  if (active) {
    // Tetesan air jatuh dari pancuran.
    ctx.fillStyle = '#4db2ff';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(38 + i * 3, 18 + i * 8, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Panel kanan: ember, toko benih, hasil panen, dan tombol jual. */
function drawSidePanel(ctx, state) {
  ctx.fillStyle = 'rgba(255, 248, 231, 0.94)';
  roundRect(ctx, PANEL_X, 136, PANEL_WIDTH, 484, 12);
  ctx.fill();
  ctx.fillStyle = '#1f3b20';
  ctx.font = `800 18px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🧺 Peralatan & Inventaris', PANEL_X + 14, 158);
  // Kartu ember.
  const canSelected = state.tool === TOOLS.CAN;
  ctx.fillStyle = canSelected ? '#ffe9a8' : '#e8e0c8';
  roundRect(ctx, PANEL_X + 12, 168, 200, 52, 8);
  ctx.fill();
  if (canSelected) {
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 3;
    roundRect(ctx, PANEL_X + 12, 168, 200, 52, 8);
    ctx.stroke();
  }
  drawWateringCan(ctx, PANEL_X + 40, 196, true);
  ctx.fillStyle = '#1f3b20';
  ctx.font = `800 15px ${FONT}`;
  ctx.fillText('Ember Penyiram [Q]', PANEL_X + 66, 186);
  ctx.font = `400 13px ${FONT}`;
  ctx.fillText('Klik petak = siram', PANEL_X + 84, 206);
  // Tombol jual.
  const totalHarvest = Object.values(state.harvest).reduce((a, b) => a + b, 0);
  ctx.fillStyle = totalHarvest > 0 ? '#2f8f4d' : '#9aa58f';
  roundRect(ctx, PANEL_X + 222, 168, 188, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `800 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`Jual Panen (${totalHarvest})`, PANEL_X + 316, 188);
  ctx.font = `400 12px ${FONT}`;
  ctx.fillText('klik untuk tukar koin', PANEL_X + 316, 206);
  ctx.textAlign = 'left';
  // Daftar benih.
  ctx.fillStyle = '#1f3b20';
  ctx.font = `800 15px ${FONT}`;
  ctx.fillText('🌱 Benih — klik untuk memilih, Beli +3', PANEL_X + 14, 232);
  CROPS.forEach((crop, index) => {
    const y = 236 + index * 52;
    const selected = state.tool === TOOLS.SEED && state.selectedCropId === crop.id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#f4ecd4';
    roundRect(ctx, PANEL_X + 12, y, 260, 46, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 2;
      roundRect(ctx, PANEL_X + 12, y, 260, 46, 8);
      ctx.stroke();
    }
    // Ikon tanaman mini.
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(PANEL_X + 32, y + 23, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f3b20';
    ctx.font = `700 14px ${FONT}`;
    const fav = crop.favouriteSeasons.includes(seasonOfDay(state.day));
    ctx.fillText(`${index + 1}. ${crop.name}${fav ? ' ★' : ''}`, PANEL_X + 48, y + 16);
    ctx.font = `400 12px ${FONT}`;
    ctx.fillStyle = '#4a5a3a';
    ctx.fillText(crop.blurb, PANEL_X + 48, y + 34);
    ctx.fillStyle = '#1f3b20';
    ctx.font = `800 15px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`x${state.seeds[crop.id] ?? 0}`, PANEL_X + 264, y + 24);
    ctx.textAlign = 'left';
    // Tombol beli.
    ctx.fillStyle = state.coins >= crop.seedPrice * 3 ? '#e8862e' : '#9aa58f';
    roundRect(ctx, PANEL_X + 282, y + 7, 128, 32, 7);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = `800 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`Beli +3 (${crop.seedPrice * 3} koin)`, PANEL_X + 346, y + 24);
    ctx.textAlign = 'left';
  });
  // Hasil panen.
  const y0 = 236 + CROPS.length * 52 + 8;
  ctx.fillStyle = '#1f3b20';
  ctx.font = `800 15px ${FONT}`;
  ctx.fillText('🧺 Hasil Panen (di lumbung)', PANEL_X + 14, y0 + 8);
  ctx.font = `400 13px ${FONT}`;
  let line = '';
  CROPS.forEach((crop) => {
    const amount = state.harvest[crop.id];
    if (amount > 0) line += `${crop.short} x${amount}  `;
  });
  ctx.fillStyle = '#4a5a3a';
  ctx.fillText(line || 'Belum ada — panen tanaman matang!', PANEL_X + 14, y0 + 28);
  ctx.fillStyle = '#1f3b20';
  ctx.font = `700 13px ${FONT}`;
  ctx.fillText(`Total panen: ${state.harvestedTotal}  •  Total terjual: ${state.soldTotal} koin`, PANEL_X + 14, y0 + 48);
}

/** Bilah bawah: pesan permainan dan petunjuk kendali. */
function drawBottomBar(ctx, state, ui) {
  ctx.fillStyle = 'rgba(31, 59, 32, 0.92)';
  ctx.fillRect(0, 664, CANVAS_WIDTH, 56);
  ctx.fillStyle = '#fff8e7';
  ctx.font = `600 14px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const message = state.messages[0] ?? '';
  ctx.fillText(`💬 ${message}`, 24, 680);
  if (state.messages[1]) {
    ctx.fillStyle = '#cfe8b0';
    ctx.fillText(state.messages[1], 24, 702);
  }
  ctx.fillStyle = '#cfe8b0';
  ctx.font = `400 13px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText('1-6 pilih benih • Q ember • Spasi akhiri hari • M bisu • R ulang', CANVAS_WIDTH - 24, 692);
  ctx.textAlign = 'left';
  // Keterangan petak yang disorot.
  if (ui.hoverPlot !== null && ui.hoverPlot !== undefined) {
    const plot = state.plots[ui.hoverPlot];
    if (plot && plot.cropId !== null) {
      const crop = cropById(plot.cropId);
      ctx.fillStyle = '#ffe9a8';
      ctx.font = `700 13px ${FONT}`;
      const pest = plot.pest ? ' • ⚠ ada hama! Klik untuk mengusir' : '';
      ctx.fillText(`${crop.name} — ${STAGE_NAMES[plot.stage]}${plot.watered ? ' • sudah disiram' : ' • belum disiram'}${pest}`, 560, 680);
    }
  }
}

/** Kursor: ember saat alat ember, paket benih saat benih dipilih. */
function drawCursor(ctx, state, ui) {
  if (ui.mouseX === null || ui.mouseX === undefined) return;
  ctx.save();
  if (state.tool === TOOLS.CAN) {
    drawWateringCan(ctx, ui.mouseX, ui.mouseY, true);
  } else {
    const crop = cropById(state.selectedCropId);
    if (crop) {
      ctx.fillStyle = '#f4ecd4';
      roundRect(ctx, ui.mouseX - 12, ui.mouseY - 16, 24, 32, 4);
      ctx.fill();
      ctx.strokeStyle = '#8a5a2b';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(ui.mouseX, ui.mouseY, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Layar akhir tahun: skor, panen, dan menang/kalah. */
function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(20, 30, 20, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 390, 170, 500, 340, 16);
  ctx.fill();
  ctx.fillStyle = '#1f3b20';
  ctx.textAlign = 'center';
  ctx.font = `800 34px ${FONT}`;
  ctx.fillText(state.won ? '🎉 Panen Raya!' : '🌾 Musim Berakhir', 640, 230);
  ctx.font = `400 17px ${FONT}`;
  ctx.fillText(
    state.won
      ? `Target ${GOAL_COINS} koin tercapai — kebunmu luar biasa!`
      : `Target ${GOAL_COINS} koin belum tercapai. Coba lagi musim depan!`,
    640, 268,
  );
  ctx.font = `800 22px ${FONT}`;
  ctx.fillText(`Koin akhir: ${state.coins}`, 640, 320);
  ctx.font = `400 18px ${FONT}`;
  ctx.fillText(`Total panen: ${state.harvestedTotal} tanaman`, 640, 352);
  ctx.fillText(`Koin dari penjualan: ${state.soldTotal}`, 640, 382);
  const score = state.coins + state.harvestedTotal * 5;
  ctx.font = `800 24px ${FONT}`;
  ctx.fillStyle = '#b8860b';
  ctx.fillText(`Skor: ${score}`, 640, 428);
  ctx.fillStyle = '#1f3b20';
  ctx.font = `400 16px ${FONT}`;
  ctx.fillText('Tekan R untuk bermain lagi', 640, 472);
  ctx.textAlign = 'left';
}

function drawCoin(ctx, x, y, radius) {
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#b8860b';
  ctx.font = `800 ${radius}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('¢', x, y + 1);
  ctx.textAlign = 'left';
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
