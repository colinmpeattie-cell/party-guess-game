// Dark teal pixel look (picked 2026-12-23). Every color in the app comes from here.
export const C = {
  bg: '#094148',
  card: '#0B4A52',
  cardHi: '#12707A',
  plate: '#0F5A62',
  inset: '#052A31',
  edge: '#062F35',
  text: '#FFF6E0',
  dim: '#9ADAD5',
  pink: '#FF4F93',
  pinkText: '#FF76AC',
  sky: '#4FC3FF',
  amber: '#FFB020',
  lime: '#63F03C',
  gold: '#FFC23A',
  bronze: '#B9762A',
  ember: '#7A2718',
  flame: '#FF6A2B',
  ink: '#031B21',
};

/** The darker lower edge that goes with each bright face. */
export const EDGE: Record<string, string> = {
  [C.pink]: '#A81F58',
  [C.sky]: '#1B6FC0',
  [C.amber]: '#B06A10',
  [C.lime]: '#279A1C',
};

export const AVATAR_COLORS = ['#FF4F93', '#FF8A4C', '#FFB020', '#FFE05A', '#63F03C', '#1FC79A', '#4FC3FF'];

/** The four answer cards, in slot order. `hi` is the spotlight, `floor` the ground, `lo` the edge. */
export const CARDS = [
  { face: '#4FC3FF', bg: '#6CCBFF', hi: '#C2ECFF', floor: '#2F8FE0', lo: '#1B6FC0' },
  { face: '#FF4F93', bg: '#D1306F', hi: '#FF7FB0', floor: '#8F1B4C', lo: '#A81F58' },
  { face: '#FFB020', bg: '#E08A1C', hi: '#FFC75A', floor: '#9C5414', lo: '#B06A10' },
  { face: '#63F03C', bg: '#2FAE3A', hi: '#83F25E', floor: '#1C7430', lo: '#279A1C' },
] as const;
export const INK = C.ink;
export const CREAM = C.text;

/** Pixel fonts, by how fine their pixels are: s for small text, m for buttons and headings, l for big titles. */
export const F = {
  s: 'Jersey10_400Regular',
  m: 'Jersey15_400Regular',
  l: 'Jersey25_400Regular',
};

/** Space between the content and the sides of the screen. The question screens run wider on purpose. */
export const GUTTER = 20;

/** The widest the app's content gets, on tablets and in a browser. */
export const MAX_W = 520;
