import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { C } from './theme.ts';

/** Drawn on a 24 by 24 grid. `fill` ones are solid, the rest are lines. */
const ART = {
  tick: { d: 'M5 12.5l4.7 4.7L19 7.5' },
  cross: { d: 'M7 7l10 10M17 7L7 17' },
  clock: { d: 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 0 0 0-17M12 7.5V12l3 2.2' },
  star: { d: 'M12 2.8l2.8 5.9l6.4.8l-4.7 4.4l1.2 6.4L12 17.200l-5.7 3.100l1.2-6.400L2.8 9.500l6.4-.8z', fill: true },
  eye: { d: 'M2.5 12C5 7.5 8.3 5.5 12 5.500S19 7.5 21.5 12C19 16.5 15.7 18.5 12 18.500S5 16.5 2.5 12M12 9.300a2.7 2.7 0 1 0 0 5.400a2.7 2.7 0 0 0 0-5.4' },
  up: { d: 'M12 20V5M5.5 11.500L12 5l6.5 6.5' },
  down: { d: 'M12 4v15M5.5 12.500L12 19l6.5-6.5' },
  lock: { d: 'M7 10V8a5 5 0 0 1 10 0v2h.5A2.5 2.5 0 0 1 20 12.500v6a2.5 2.5 0 0 1-2.5 2.500h-11A2.5 2.5 0 0 1 4 18.500v-6A2.5 2.5 0 0 1 6.5 10zM9.5 10h5V8a2.5 2.5 0 0 0-5 0z', fill: true },
  plus: { d: 'M12 5v14M5 12h14' },
  flame: { d: 'M12.5 2c.6 3.6 5.9 5.7 5.9 11.300A6.4 6.4 0 0 1 12 20.800a6.4 6.4 0 0 1-6.4-6.600c0-2.7 1.5-4.5 2.7-5.900c.4 1.3 1 2.1 1.9 2.500C9.9 7.6 10.6 4.3 12.5 2', fill: true },
  right: { d: 'M9 5.500l6.5 6.500L9 18.5' },
  back: { d: 'M15 5.500L8.5 12l6.5 6.5' },
  gear: { d: 'M4 7h9M18 7h2M4 17h2M11 17h9M15.5 4.700a2.3 2.3 0 1 0 0 4.600a2.3 2.3 0 0 0 0-4.600M8.5 14.700a2.3 2.3 0 1 0 0 4.600a2.3 2.3 0 0 0 0-4.6' },
} satisfies Record<string, { d: string; fill?: boolean }>;
export type Glyph = keyof typeof ART;

/** A small symbol. */
export function Icon({ name, size = 24, c = C.ink, weight = 2.8 }: { name: Glyph; size?: number; c?: string; weight?: number }) {
  const art: { d: string; fill?: boolean } = ART[name];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={art.d} fill={art.fill ? c : 'none'} fillRule="evenodd" stroke={art.fill ? 'none' : c} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** A symbol on a small round button or marker: the check, the cross, and so on. */
export function Badge({ name, face, c = '#FFFFFF', size = 26 }: { name: Glyph; face: string; c?: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: face, borderWidth: Math.max(2, size / 14), borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={size * 0.66} c={c} weight={3.6} />
    </View>
  );
}
