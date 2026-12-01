// RNG kecil ber-seed (mulberry32) supaya adegan screenshot (?shot=) dan
// permainan yang dimainkan ulang dari seed yang sama selalu sama.
// Tidak ada dependensi luar: murni aritmetika 32-bit.
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bilangan bulat acak dari 0 sampai max-1 memakai RNG yang diberikan. */
export function randomInt(random, max) {
  return Math.floor(random() * max);
}

/** Satu elemen acak dari array, memakai RNG yang diberikan. */
export function pickRandom(random, array) {
  return array[randomInt(random, array.length)];
}
