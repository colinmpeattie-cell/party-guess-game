import type { ReactNode } from 'react';
import { Text, type TextStyle } from 'react-native';
import { C, F } from './theme.ts';

const SIZE = { s: 17, m: 22, l: 34 };
/** The block capitals are narrow, so they are drawn larger than the size asked for. */
const TALL = 1.2;

/** Text. `f` picks the weight: s for reading, m for headings, l for big moments. */
export function Txt({
  children,
  f = 's',
  size = SIZE[f],
  c = C.ink,
  center,
  lines,
  style,
}: {
  children: ReactNode;
  f?: 's' | 'm' | 'l';
  size?: number;
  c?: string;
  center?: boolean;
  /** Keep to this many lines; with 1, long text shrinks to fit. */
  lines?: number;
  style?: TextStyle;
}) {
  const block = f !== 's';
  const px = block ? size * TALL : size;
  // Capitals fill the whole line, so an accent on one would be cut off. It gets room that takes up no space.
  const accent = block && [children].flat().some((x) => typeof x === 'string' && /[À-ÿ]/.test(x)) ? Math.round(px * 0.2) : 0;
  return (
    <Text
      numberOfLines={lines}
      // Keeps a lone short word off the last line.
      textBreakStrategy="balanced"
      lineBreakStrategyIOS="push-out"
      adjustsFontSizeToFit={lines === 1}
      minimumFontScale={0.6}
      // Big titles are already easy to read; the rest grows with the phone's text size.
      maxFontSizeMultiplier={size > 30 ? 1.15 : 1.5}
      style={[{ color: c, fontFamily: F[f], fontSize: px, lineHeight: Math.round(px * (!block ? 1.36 : size > 30 ? 0.94 : 1.06)), textTransform: block ? 'uppercase' : undefined, textAlign: center ? 'center' : undefined }, accent > 0 && { paddingTop: accent, marginTop: -accent }, style]}
    >
      {children}
    </Text>
  );
}

/** The font size that keeps `text` within `lines` lines of `width`. */
export const fitSize = (text: string, width: number, lines: number, max: number, min = 15) =>
  Math.max(min, Math.min(max, (width * lines * (lines > 1 ? 0.86 : 0.98)) / (text.length * 0.58)));

/** How wide Big Shoulders Black draws each capital, as a share of its size. */
const WIDE: Record<string, number> = { ' ': 0.22, E: 0.44, F: 0.43, I: 0.25, J: 0.48, L: 0.41, M: 0.84, N: 0.61, T: 0.44, W: 0.86, X: 0.48, Y: 0.46, Z: 0.43, "'": 0.22, '’': 0.22 };

/** The width of `text` in block capitals, as a share of the font size. */
export function widthOf(text: string): number {
  const caps = text.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return [...caps].reduce((sum, ch) => sum + (WIDE[ch] ?? 0.53), 0);
}
