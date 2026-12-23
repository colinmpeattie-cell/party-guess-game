// How things move in 4cast. Everything here runs on the phone's drawing thread, so it stays smooth
// while the game itself is busy. No 3D turns: on iPhone they cut through the layers around them.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';

/** Lands with one small overshoot. */
export const LAND = { damping: 14, stiffness: 190, mass: 0.8 };
/** Snappier, for things that pop in place. */
export const POP = { damping: 11, stiffness: 320, mass: 0.7 };

/** Brings its children in once, when it mounts: from an offset, a scale or a tilt, to rest. */
export function Enter({
  children,
  delay = 0,
  x = 0,
  y = 0,
  scale = 1,
  turn = 0,
  spring = LAND,
  style,
}: {
  children: ReactNode;
  delay?: number;
  x?: number;
  y?: number;
  scale?: number;
  /** Degrees it starts tilted by. */
  turn?: number;
  spring?: typeof LAND;
  style?: StyleProp<ViewStyle>;
}) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.set(withDelay(delay, withSpring(1, spring)));
  }, [p, delay, spring]);
  const moving = useAnimatedStyle(() => {
    const left = 1 - p.get();
    return {
      opacity: Math.min(1, p.get() * 5),
      transform: [{ translateX: x * left }, { translateY: y * left }, { rotate: `${turn * left}deg` }, { scale: 1 + (scale - 1) * left }],
    };
  });
  return <Animated.View style={[style, moving]}>{children}</Animated.View>;
}

/** Shows `back`, then turns over like a card to show its children. A squeeze, not a 3D turn. */
export function Flip({ children, back, delay }: { children: ReactNode; back: ReactNode; delay: number }) {
  const p = useSharedValue(0);
  const bump = useSharedValue(1);
  useEffect(() => {
    p.set(withDelay(delay, withTiming(1, { duration: FLIP_MS, easing: Easing.inOut(Easing.quad) })));
    bump.set(withDelay(delay, withSequence(withTiming(1.1, { duration: FLIP_MS / 2 }), withSpring(1, POP))));
  }, [p, bump, delay]);
  const card = useAnimatedStyle(() => ({ transform: [{ scale: bump.get() }, { scaleX: Math.max(0.02, Math.abs(1 - 2 * p.get())) }] }));
  const front = useAnimatedStyle(() => ({ opacity: p.get() > 0.5 ? 1 : 0 }));
  const cover = useAnimatedStyle(() => ({ opacity: p.get() > 0.5 ? 0 : 1 }));
  return (
    <Animated.View style={card}>
      <Animated.View style={front}>{children}</Animated.View>
      <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, cover]}>{back}</Animated.View>
    </Animated.View>
  );
}
export const FLIP_MS = 320;

/** False, then true once `ms` have passed since it mounted. */
export function useAfter(ms: number): boolean {
  const [done, setDone] = useState(ms <= 0);
  useEffect(() => {
    if (ms <= 0) return;
    const id = setTimeout(() => setDone(true), ms);
    return () => clearTimeout(id);
  }, [ms]);
  return done;
}

/** A number that runs from one value to another. */
export function useCountUp(from: number, to: number, delay = 0, ms = 600): number {
  const calm = useReducedMotion();
  const [n, setN] = useState(from);
  useEffect(() => {
    let frame = 0;
    const id = setTimeout(() => {
      const start = performance.now();
      const step = () => {
        const p = calm ? 1 : Math.min(1, (performance.now() - start) / ms);
        setN(Math.round(from + (to - from) * (1 - (1 - p) ** 3)));
        if (p < 1) frame = requestAnimationFrame(step);
      };
      step();
    }, delay);
    return () => {
      clearTimeout(id);
      cancelAnimationFrame(frame);
    };
  }, [from, to, delay, ms, calm]);
  return n;
}

/** Gives its children a small bounce each time `on` changes to something true. Not when it mounts. */
export function Bump({ children, on, delay = 0, by = 1.14, style }: { children: ReactNode; on: unknown; delay?: number; by?: number; style?: StyleProp<ViewStyle> }) {
  const s = useSharedValue(1);
  const last = useRef(on);
  useEffect(() => {
    if (last.current === on) return;
    last.current = on;
    if (on) s.set(withDelay(delay, withSequence(withTiming(by, { duration: 80 }), withSpring(1, POP))));
  }, [s, on, delay, by]);
  const moving = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  return <Animated.View style={[style, moving]}>{children}</Animated.View>;
}

/** Hops in place for as long as it is on screen, for things that wait. */
export function Hop({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    const up = { duration: 260, easing: Easing.out(Easing.quad) };
    const down = { duration: 260, easing: Easing.in(Easing.quad) };
    y.set(withDelay(delay, withRepeat(withSequence(withTiming(-9, up), withTiming(0, down), withTiming(0, { duration: 620 })), -1)));
  }, [y, delay]);
  const moving = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  return <Animated.View style={moving}>{children}</Animated.View>;
}
