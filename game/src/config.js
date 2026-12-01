// Kebun Empat Musim — semua angka penyeimbang dan tata letak kanvas.
// Satu-satunya tempat angka-angka permainan tinggal, supaya penyeimbang
// bisa diubah tanpa menyentuh logika di file lain.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

// Satu tahun kebun: 4 musim x 10 hari. Target koin di akhir tahun.
export const DAYS_PER_SEASON = 10;
export const SEASON_COUNT = 4;
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASON_COUNT;
export const GOAL_COINS = 1000;
export const START_COINS = 30;

// Bedeng: 4 baris x 8 kolom petak.
export const PLOT_COLS = 8;
export const PLOT_ROWS = 4;
export const PLOT_SIZE = 78;
export const PLOT_GAP = 10;
export const GARDEN_X = 56;
export const GARDEN_Y = 150;

// Panel kanan: peralatan, benih, dan hasil panen.
export const PANEL_X = 800;
export const PANEL_WIDTH = 424;

// Peluang cuaca tiap pergantian hari (jumlahnya 1).
export const WEATHER_SUNNY = 0.5;
export const WEATHER_CLOUDY = 0.3;
export const WEATHER_RAINY = 0.2;

// Peluang seekor hama muncul di petak bertanaman tiap pergantian hari.
export const PEST_CHANCE_PER_PLOT = 0.06;
// Harga jual naik sedikit saat panen di musim favorit tanaman.
export const FAVOURITE_SEASON_BONUS = 2;
// Koin yang didapat saat mengusir hama dengan sekali klik.
export const PEST_SCARE_COINS = 0;
