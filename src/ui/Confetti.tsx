import { useEffect, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { useReducedMotion } from './Bomb.tsx';
import { C } from './theme.ts';

const COLORS = [C.pink, C.sky, C.amber, C.lime, C.text];
// Fixed pseudo-random spots, so a burst looks the same on every render.
const BITS = Array.from({ length: 44 }, (_, i) => {
  const r = (n: number) => Math.abs(Math.sin((i + 1) * n * 12.9898) * 43758.5453) % 1;
  const angle = r(1) * Math.PI * 2;
  const far = 0.6 + r(2) * 0.55;
  return { x: Math.cos(angle) * far, y: Math.sin(angle) * far, w: 3 + r(3) * 6, h: 3 + r(4) * 6, color: COLORS[i % COLORS.length]! };
});

/** Square confetti thrown out from the middle of its parent. `rx`, `ry`: how far it flies. */
export function Confetti({ rx, ry }: { rx: number; ry: number }) {
  const calm = useReducedMotion();
  const [out] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(out, { toValue: 1, duration: calm ? 0 : 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [out, calm]);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: '50%', top: '50%' }}>
      {BITS.map((b, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            width: b.w,
            height: b.h,
            backgroundColor: b.color,
            transform: [
              { translateX: out.interpolate({ inputRange: [0, 1], outputRange: [0, b.x * rx] }) },
              { translateY: out.interpolate({ inputRange: [0, 1], outputRange: [0, b.y * ry] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}
