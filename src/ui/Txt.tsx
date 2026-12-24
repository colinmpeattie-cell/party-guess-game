import type { ReactNode } from 'react';
import { Text, type TextStyle } from 'react-native';
import { C, F } from './theme.ts';

const SIZE = { s: 17, m: 22, l: 34 };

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
  return (
    <Text
      numberOfLines={lines}
      adjustsFontSizeToFit={lines === 1}
      minimumFontScale={0.6}
      // Big titles are already easy to read; the rest grows with the phone's text size.
      maxFontSizeMultiplier={size > 30 ? 1.15 : 1.5}
      style={[{ color: c, fontFamily: F[f], fontSize: size, lineHeight: Math.round(size * (size > 30 ? 1.15 : 1.28)), textAlign: center ? 'center' : undefined }, style]}
    >
      {children}
    </Text>
  );
}

/** The font size that keeps `text` within `lines` lines of `width`. */
export const fitSize = (text: string, width: number, lines: number, max: number, min = 15) =>
  Math.max(min, Math.min(max, (width * lines * (lines > 1 ? 0.86 : 0.98)) / (text.length * 0.56)));
