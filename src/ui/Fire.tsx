import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { G, Path } from 'react-native-svg';
import { C } from './theme.ts';

/** One flame with its tip up, standing on 0,0: about 26 wide and 36 tall. From the outside in. */
export const flame = () => [
  ['M0 4C-11 4-14-6-9-14C-7-10-5-10-4-12C-6-21 0-28 5-32C4-24 14-18 12-6C11 1 7 4 0 4Z', C.pop],
  ['M0 3C-7 3-8-4-4-9C-1-13 1-15 2-19C8-12 8-6 6-2C5 2 3 3 0 3Z', C.surface],
  ['M0 2C-3 2-4-2-1-6C3-3 3 1 0 2Z', C.pop],
] as const;

const TALL = [1, 0.72, 0.9, 0.62, 1.05, 0.78];
const COUNT = 14;

/** Every other flame of a row, so the two halves can lick up at different times. */
function Half({ odd, h, flip }: { odd: number; h: number; flip: boolean }) {
  return (
    <Svg width="100%" height={h} viewBox={`0 0 ${COUNT * 24} 40`} preserveAspectRatio="none">
      {Array.from({ length: COUNT / 2 }, (_, i) => {
        const n = i * 2 + odd;
        const s = TALL[(n + (flip ? 3 : 0)) % TALL.length]!;
        return (
          <G key={i} transform={`translate(${n * 24 + 12} 38) scale(${1.25} ${s})`}>
            {flame().slice(0, 2).map(([d, c], j) => (
              <Path key={j} d={d} fill={c} />
            ))}
          </G>
        );
      })}
    </Svg>
  );
}

/** A row of flames as wide as its parent. They grow when it mounts and burn until it goes. */
export function Fire({ size = 1, flip = false }: { /** 1 is 40 points tall. */ size?: number; flip?: boolean }) {
  const calm = useReducedMotion();
  const grow = useSharedValue(0);
  const lick = useSharedValue(0);
  useEffect(() => {
    grow.set(withTiming(1, { duration: 350, easing: Easing.out(Easing.back(2)) }));
    if (!calm) lick.set(withRepeat(withTiming(1, { duration: 900, easing: Easing.linear }), -1));
  }, [grow, lick, calm]);
  const h = 40 * size;
  const a = useAnimatedStyle(() => ({ transform: [{ scaleY: grow.get() * (0.9 + 0.13 * Math.sin(2 * Math.PI * lick.get())) }] }));
  const b = useAnimatedStyle(() => ({ transform: [{ scaleY: grow.get() * (0.88 + 0.15 * Math.sin(4 * Math.PI * lick.get() + 2)) }] }));
  const layer = { position: 'absolute', left: 0, right: 0, bottom: 0, height: h, transformOrigin: 'bottom' } as const;
  return (
    <View pointerEvents="none" style={{ height: h }}>
      <Animated.View style={[layer, a]}>
        <Half odd={0} h={h} flip={flip} />
      </Animated.View>
      <Animated.View style={[layer, b]}>
        <Half odd={1} h={h} flip={flip} />
      </Animated.View>
    </View>
  );
}
