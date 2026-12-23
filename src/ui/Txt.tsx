import type { ReactNode } from 'react';
import { Text, type TextStyle } from 'react-native';
import { C, F } from './theme.ts';

const SIZE = { s: 21, m: 28, l: 44 };

/** Text in the pixel font. `f` picks how fine its pixels are; headings get a hard drop shadow. */
export function Txt({
  children,
  f = 's',
  size = SIZE[f],
  c = C.text,
  shadow = f !== 's',
  center,
  lines,
  style,
}: {
  children: ReactNode;
  f?: 's' | 'm' | 'l';
  size?: number;
  c?: string;
  shadow?: boolean;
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
      maxFontSizeMultiplier={1.15}
      style={[
        { color: c, fontFamily: F[f], fontSize: size, lineHeight: Math.round(size * 0.94), textAlign: center ? 'center' : undefined },
        shadow && { textShadowColor: C.ink, textShadowOffset: { width: 0, height: Math.max(2, Math.round(size / 14)) }, textShadowRadius: 0.01 },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

/** The font size that keeps `text` within `lines` lines of `width`. */
export const fitSize = (text: string, width: number, lines: number, max: number, min = 18) =>
  Math.max(min, Math.min(max, (width * lines * (lines > 1 ? 0.86 : 0.98)) / (text.length * 0.42)));
