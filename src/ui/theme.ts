// The Poster look (picked 2026-12-24): huge block letters, full photos and one color on every screen.
// Each combo is about 60% page, 30% black and white and 10% accent.

const LOOKS = {
  /** From a popular Coolors palette. */
  orange: { bg: '#FF5400', ink: '#0D0D0D', surface: '#FFFFFF', pop: '#FFBD00' },
  /** Media.io, "Baby Blue and Charcoal Edge". */
  blue: { bg: '#A7D8F0', ink: '#2B2E34', surface: '#F2F4F7', pop: '#FFB703' },
  /** Media.io, "Cherry Blossom Minimal". */
  pink: { bg: '#FFB3C1', ink: '#2F2A2C', surface: '#FFF0F3', pop: '#FF4D6D' },
};
export type Look = keyof typeof LOOKS;
export const LOOK_IDS = Object.keys(LOOKS) as Look[];
export const lookColors = (l: Look) => LOOKS[l];

const colors = (l: Look) => ({
  ...LOOKS[l],
  /** Quieter words. Still easy to read on the page. */
  dim: l === 'orange' ? '#2E1408' : LOOKS[l].ink,
  /** Tracks, thin lines and shadows, on the page or on white. */
  line: `${LOOKS[l].ink}2E`,
});

/** The colors in use. Read them while drawing, never at the top of a file: the player can change them. */
export const C = colors('orange');
let look: Look = 'orange';
const listeners = new Set<() => void>();

export const getLook = () => look;
export function applyLook(l: Look): void {
  if (l === look) return;
  look = l;
  Object.assign(C, colors(l));
  listeners.forEach((f) => f());
}
export function subscribeLook(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

/** Behind the player icons. */
export const AVATAR_COLORS = ['#FFCF26', '#FF86B4', '#4FC3FF', '#9BDD45', '#FF9A4D', '#35C9B5', '#FF7A70'];

/** s for reading; m and l are the block capitals, for headings, buttons and big moments. */
export const F = {
  s: 'HankenGrotesk_700Bold',
  m: 'BigShoulders_900Black',
  l: 'BigShoulders_900Black',
};

/** Space between the content and the sides of the screen. The question screens run wider on purpose. */
export const GUTTER = 20;

/** The widest the app's content gets, on tablets and in a browser. */
export const MAX_W = 520;
