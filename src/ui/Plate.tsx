import { useState, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { C, EDGE } from './theme.ts';

export type Corner = 'tl' | 'tr' | 'bl' | 'br';

/** A box with small pixel notches on every corner and a big slice on the chosen ones. */
export function plate(x0: number, y0: number, x1: number, y1: number, cut: readonly Corner[], slice: number, notch = 3): string {
  const [tl, tr, br, bl] = (['tl', 'tr', 'br', 'bl'] as const).map((k) => (cut.includes(k) ? slice : notch));
  return [
    [x0 + tl!, y0], [x1 - tr!, y0], [x1, y0 + tr!], [x1, y1 - br!],
    [x1 - br!, y1], [x0 + bl!, y1], [x0, y1 - bl!], [x0, y0 + tl!],
  ].map((p) => p.join(',')).join(' ');
}

/** The raised slab every button and panel is made of: ink outline, face, thick lower edge. */
export function Plate({
  children,
  face = C.card,
  edge = EDGE[face] ?? C.edge,
  rim = C.ink,
  cut = [],
  slice = 14,
  depth = 7,
  style,
  inner,
}: {
  children?: ReactNode;
  face?: string;
  edge?: string;
  rim?: string;
  cut?: readonly Corner[];
  slice?: number;
  depth?: number;
  style?: StyleProp<ViewStyle>;
  inner?: StyleProp<ViewStyle>;
}) {
  const [{ w, h }, setBox] = useState({ w: 0, h: 0 });
  return (
    <View style={style} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {w > 0 && (
        <Svg width={w} height={h} style={{ position: 'absolute' }}>
          <Polygon points={plate(0, 0, w, h, cut, slice)} fill={rim} />
          <Polygon points={plate(2, depth, w - 2, h - 2, cut, slice)} fill={edge} />
          <Polygon points={plate(2, 2, w - 2, h - depth, cut, slice)} fill={face} />
        </Svg>
      )}
      <View style={[{ flexGrow: 1, marginBottom: depth }, inner]}>{children}</View>
    </View>
  );
}
