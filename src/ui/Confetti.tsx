import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { C } from './theme.ts';

// Fixed pseudo-random spots, so a burst looks the same on every render.
const BITS = Array.from({ length: 44 }, (_, i) => {
  const r = (n: number) => Math.abs(Math.sin((i + 1) * n * 12.9898) * 43758.5453) % 1;
  const angle = r(1) * Math.PI * 2;
  const far = 0.6 + r(2) * 0.55;
  return { x: Math.cos(angle) * far, y: Math.sin(angle) * far, w: 7 + r(3) * 7, h: 7 + r(4) * 7, spin: (r(5) - 0.5) * 900 };
});

/** Confetti thrown out from the middle of its parent, which then falls. `rx`, `ry`: how far it flies. */
export function Confetti({ rx, ry, count = BITS.length, colors = [C.pop, C.ink, C.surface] }: { rx: number; ry: number; count?: number; colors?: string[] }) {
  const calm = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withTiming(1, { duration: 2200, easing: Easing.linear }));
  }, [t]);
  if (calm) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: '50%', top: '50%' }}>
      {BITS.slice(0, count).map((b, i) => (
        <Bit key={i} b={b} color={colors[i % colors.length]!} t={t} rx={rx} ry={ry} />
      ))}
    </View>
  );
}

function Bit({ b, color, t, rx, ry }: { b: (typeof BITS)[number]; color: string; t: SharedValue<number>; rx: number; ry: number }) {
  const style = useAnimatedStyle(() => {
    const p = t.get();
    const out = 1 - (1 - Math.min(1, p * 1.8)) ** 4;
    return {
      opacity: Math.min(1, (1 - p) * 4),
      transform: [{ translateX: b.x * rx * out }, { translateY: b.y * ry * out + 300 * p * p }, { rotate: `${b.spin * p}deg` }],
    };
  });
  return <Animated.View style={[{ position: 'absolute', width: b.w, height: b.h, backgroundColor: color }, style]} />;
}
