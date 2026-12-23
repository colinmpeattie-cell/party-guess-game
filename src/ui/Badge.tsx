import { View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { C } from './theme.ts';

const ART = {
  tick: ['........##', '.......###', '......###.', '##...###..', '###.###...', '.#####....', '..###.....', '...#......'],
  cross: ['##....##', '###..###', '.######.', '..####..', '..####..', '.######.', '###..###', '##....##'],
  clock: ['..####..', '.##.###.', '###.####', '###.####', '###...##', '########', '.######.', '..####..'],
  star: ['...##...', '...##...', '########', '.######.', '..####..', '.######.', '.##..##.', '##....##'],
  eye: ['..####..', '.######.', '##.##.##', '##....##', '##....##', '##.##.##', '.######.', '..####..'],
  up: ['...##...', '..####..', '.######.', '########'],
  down: ['########', '.######.', '..####..', '...##...'],
  lock: ['..###..', '.#...#.', '.#...#.', '#######', '#######', '###.###', '#######', '#######'],
  plus: ['...##...', '...##...', '...##...', '########', '########', '...##...', '...##...', '...##...'],
  flame: ['...#....', '...##...', '.#.###..', '.######.', '########', '###..###', '##....##', '.##..##.'],
  right: ['##....', '.##...', '..##..', '...##.', '..##..', '.##...', '##....'],
};
export type Glyph = keyof typeof ART;

/** A tiny pixel symbol. `px` is the size of one of its pixels. */
export function Pix({ name, px = 2, c = C.ink }: { name: Glyph; px?: number; c?: string }) {
  const art = ART[name];
  return (
    <Svg width={art[0]!.length * px} height={art.length * px}>
      {art.flatMap((row, y) =>
        // One bar for each unbroken run, so no seams show between pixels.
        [...row.matchAll(/#+/g)].map((m) => <Rect key={`${y}-${m.index}`} x={m.index * px} y={y * px} width={m[0].length * px} height={px + 0.3} fill={c} />),
      )}
    </Svg>
  );
}

/** A symbol on a small bright tile: the check, the cross, and so on. */
export function Badge({ name, face, size = 24 }: { name: Glyph; face: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 8, backgroundColor: face, borderWidth: Math.max(2, size / 16), borderColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
      <Pix name={name} px={size / 14} />
    </View>
  );
}
