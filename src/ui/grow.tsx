// Where a screen comes from: it grows out of the thing you tapped, and shrinks back into it.
import { useEffect, useState, type ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

type Spot = { x: number; y: number; width: number; at: number };
let tapped: Spot | null = null;
/** The open screens' ways out, newest last. */
const open: (() => void)[] = [];

const IN_MS = 240;
const OUT_MS = 150;
/** A tap longer ago than this did not open the screen. */
const FRESH_MS = 1500;

/** Remembers the middle and width of what was just pressed. */
export function rememberTap(x: number, y: number, width: number): void {
  tapped = { x, y, width, at: Date.now() };
}

/** Wraps every screen of the stack. */
export function Grow({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  // Opened by a link or by the game itself: it is just there.
  const [from] = useState(() => (tapped && Date.now() - tapped.at < FRESH_MS ? tapped : null));
  const p = useSharedValue(from ? 0 : 1);
  useEffect(() => {
    if (!from) return;
    // Used up, so a screen that replaces this one doesn't grow out of the same button again.
    if (tapped === from) tapped = null;
    p.set(withTiming(1, { duration: IN_MS, easing: Easing.out(Easing.cubic) }));
    const shrink = () => p.set(withTiming(0, { duration: OUT_MS, easing: Easing.in(Easing.quad) }));
    open.push(shrink);
    return () => {
      open.splice(open.indexOf(shrink), 1);
    };
  }, [from, p]);
  const small = from ? Math.min(0.9, Math.max(0.2, from.width / width)) : 1;
  const dx = from ? from.x - width / 2 : 0;
  const dy = from ? from.y - height / 2 : 0;
  const moving = useAnimatedStyle(() => {
    const left = 1 - p.get();
    return { opacity: Math.min(1, p.get() * 2.5), transform: [{ translateX: dx * left }, { translateY: dy * left }, { scale: 1 - (1 - small) * left }] };
  });
  return <Animated.View style={[{ flex: 1 }, moving]}>{children}</Animated.View>;
}

/** Back to the screen before, shrinking into where this one came from. */
export function goBack(): void {
  const shrink = open[open.length - 1];
  if (!shrink) return router.back();
  shrink();
  setTimeout(() => router.canGoBack() && router.back(), OUT_MS);
}
