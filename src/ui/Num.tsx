import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';

/**
 * A number that changes while you watch. The block letters have a narrow 1 and no even-width digits
 * of their own, so each digit gets a space as wide as a 0 and the rest of the line stays still.
 */
export function Num({ children, size, f = 'm', c = C.ink }: { children: string; size: number; f?: 'm' | 'l'; c?: string }) {
  return (
    <View accessible accessibilityLabel={children} style={{ flexDirection: 'row' }}>
      {[...children].map((ch, i) =>
        /\d/.test(ch) ? (
          <View key={i} style={{ alignItems: 'center' }}>
            <View style={{ opacity: 0 }}>
              <Txt f={f} size={size}>
                0
              </Txt>
            </View>
            {/* Wider than the space, so a digit is never cut off. */}
            <View style={{ position: 'absolute', left: -4, right: -4 }}>
              <Txt f={f} size={size} c={c} center>
                {ch}
              </Txt>
            </View>
          </View>
        ) : (
          <Txt key={i} f={f} size={size} c={c}>
            {ch}
          </Txt>
        ),
      )}
    </View>
  );
}

/** A small count, such as 3/4: when it changes, the old one rolls out and the new one rolls in. Up when it grows. */
export function Roll({ n, of, size }: { n: number; /** What it is out of. */ of?: number; size: number }) {
  const [was, setWas] = useState({ now: n, old: n });
  if (was.now !== n) setWas({ now: n, old: was.now });
  const p = useSharedValue(1);
  useEffect(() => {
    if (was.old === was.now) return;
    p.set(0);
    p.set(withTiming(1, { duration: 200, easing: Easing.out(Easing.cubic) }));
  }, [p, was]);
  const way = (was.now >= was.old ? 1 : -1) * size;
  const coming = useAnimatedStyle(() => ({ opacity: p.get(), transform: [{ translateY: way * (1 - p.get()) }] }));
  const going = useAnimatedStyle(() => ({ opacity: 1 - p.get(), transform: [{ translateY: -way * p.get() }] }));
  return (
    <View accessible accessibilityLabel={of === undefined ? String(n) : `${n}/${of}`} style={{ flexDirection: 'row' }}>
      <View>
        <Animated.View style={coming}>
          <Num size={size}>{String(was.now)}</Num>
        </Animated.View>
        <Animated.View style={[{ position: 'absolute', right: 0 }, going]}>
          <Num size={size}>{String(was.old)}</Num>
        </Animated.View>
      </View>
      {of !== undefined && <Num size={size}>{`/${of}`}</Num>}
    </View>
  );
}
