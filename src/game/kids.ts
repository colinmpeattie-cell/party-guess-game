// Rules for players under 13 (safe kids mode).

/** Names to pick from, so nobody under 13 types a real one. They read the same in every language. */
export const KID_NAMES = [
  'Comet', 'Rocket', 'Pixel', 'Turbo', 'Ziggy', 'Nova', 'Mango', 'Kiwi', 'Taco', 'Waffle', 'Yeti', 'Ninja',
  'Panda', 'Koala', 'Dino', 'Bongo', 'Cosmo', 'Domino', 'Zebra', 'Orbit', 'Astro', 'Banjo', 'Pogo', 'Bingo',
] as const;

/** A birth year alone can't tell a 12 from a 13, so the year someone turns 13 still counts as under 13. */
export const under13 = (birthYear: number, now = new Date()): boolean => now.getFullYear() - birthYear <= 13;

/** The same caution for 18, which decides who may get targeted ads. */
export const under18 = (birthYear: number, now = new Date()): boolean => now.getFullYear() - birthYear <= 18;

/** A year someone alive could be born in. */
export const isBirthYear = (year: number, now = new Date()): boolean => year >= now.getFullYear() - 120 && year <= now.getFullYear();
