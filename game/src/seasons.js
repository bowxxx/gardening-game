// Musim dan cuaca Kebun Empat Musim.
// Satu tahun = 4 musim, masing-masing 10 hari. Cuaca diundi tiap hari:
// hujan menyiram semua petak gratis, mendung netral, cerah haus.
import { DAYS_PER_SEASON, WEATHER_CLOUDY, WEATHER_RAINY } from './config.js';

export const SEASONS = [
  { name: 'Semi', color: '#7ec850', sky: '#bfe8a8', ground: '#8fce6e', icon: '🌱' },
  { name: 'Panas', color: '#f2a541', sky: '#ffe9a8', ground: '#e8c25e', icon: '☀️' },
  { name: 'Gugur', color: '#d97b2f', sky: '#f2c98f', ground: '#c98f4e', icon: '🍂' },
  { name: 'Dingin', color: '#7fb3d5', sky: '#d7e8f2', ground: '#a8c8d8', icon: '❄️' },
];

export const WEATHERS = {
  sunny: { name: 'Cerah', icon: '☀️', waters: false, blurb: 'Tanah cepat kering.' },
  cloudy: { name: 'Mendung', icon: '☁️', waters: false, blurb: 'Sejuk, tanah awet lembap.' },
  rainy: { name: 'Hujan', icon: '🌧️', waters: true, blurb: 'Hujan menyiram semua bedeng!' },
};

/** Musim (0-3) dari nomor hari 1..40. */
export function seasonOfDay(day) {
  return Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
}

/** Hari ke berapa di dalam musimnya (1..10). */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Undi cuaca hari ini dengan RNG yang diberikan. */
export function rollWeather(random) {
  const roll = random();
  if (roll < WEATHER_RAINY) return 'rainy';
  if (roll < WEATHER_RAINY + WEATHER_CLOUDY) return 'cloudy';
  return 'sunny';
}

/** Daftar 40 hari dalam setahun untuk digambar sebagai kalender. */
export function calendarDays() {
  const days = [];
  for (let day = 1; day <= DAYS_PER_SEASON * 4; day += 1) {
    days.push({ day, season: seasonOfDay(day), inSeason: dayInSeason(day) });
  }
  return days;
}
