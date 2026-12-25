// The clean, cheerful look (picked 2026-12-24). Every color in the app comes from here.
export const C = {
  bg: '#EFF8FF',
  surface: '#FFFFFF',
  /** Tracks, quiet buttons and anything a step darker than the page. */
  soft: '#D6E6FF',
  line: '#CFE1F5',
  ink: '#14224A',
  dim: '#4A5C85',
  /** The one color that means "tap me". */
  action: '#1558F0',
  /** The same, for words. */
  link: '#0C3FB5',
  yellow: '#FFCF26',
  pink: '#FF86B4',
  sky: '#4FC3FF',
  green: '#9BDD45',
  /** Fire only. */
  heat: '#FF6A1F',
  heatSoft: '#FFE3CC',
  heatText: '#8A2D00',
  /** Right and wrong, for words and small signs. */
  up: '#0B7A3B',
  down: '#B3261E',
  right: '#DDF5C8',
  wrong: '#FFE1DE',
};

/** Behind the player icons. */
export const AVATAR_COLORS = ['#FFCF26', '#FF86B4', '#4FC3FF', '#9BDD45', '#FF9A4D', '#35C9B5', '#FF7A70'];

/** The four answer cards, in slot order. Dark words are easy to read on all of them. */
export const CARDS = [C.yellow, C.pink, C.sky, C.green] as const;

/** Rounded letters, by weight: s for reading, m for headings and buttons, l for big moments. */
export const F = {
  s: 'Nunito_700Bold',
  m: 'Nunito_800ExtraBold',
  l: 'Nunito_900Black',
};

/** How round the corners are: cards and panels, then small things inside them. */
export const R = { card: 26, small: 16 };

/** Space between the content and the sides of the screen. The question screens run wider on purpose. */
export const GUTTER = 20;

/** The widest the app's content gets, on tablets and in a browser. */
export const MAX_W = 520;
