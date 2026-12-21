import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { C, F } from './theme.ts';

export function TimerRing({ remainingMs, totalMs, size = 72 }: { remainingMs: number; totalMs: number; size?: number }) {
  const stroke = 7;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, remainingMs / totalMs));
  const secs = Math.ceil(Math.max(0, remainingMs) / 1000);
  const color = secs <= 3 ? C.red : C.accent2;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.cardHi} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${circ}`}
          strokeDashoffset={circ * (1 - frac)}
          strokeLinecap="round"
        />
      </Svg>
      <Text style={{ color, fontSize: size * 0.38, fontFamily: F.display }}>{secs}</Text>
    </View>
  );
}
