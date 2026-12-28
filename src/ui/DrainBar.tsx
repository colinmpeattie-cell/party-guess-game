import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { gameNow } from '../backend/store.ts';
import type { RoomState } from '../game/types.ts';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';


/** A flat meter, 0 to 1. */
export function Meter({ value, color = C.ink, height = 14 }: { value: number; color?: string; height?: number }) {
  return (
    <View style={{ backgroundColor: C.line, height }}>
      <View style={{ height: '100%', width: `${Math.max(0, Math.min(1, value)) * 100}%`, backgroundColor: color }} />
    </View>
  );
}

/** Runs down to the next screen, which comes by itself. */
export function DrainBar({ s, label }: { s: Pick<RoomState, 'phaseStartedAt' | 'phaseEndsAt'>; label: string }) {
  const { phaseStartedAt, phaseEndsAt } = s;
  const left = useSharedValue(1);
  useEffect(() => {
    const ms = Math.max(0, phaseEndsAt - gameNow());
    left.set(Math.min(1, ms / Math.max(1, phaseEndsAt - phaseStartedAt)));
    // It shows time, so it runs even when the phone asks for less motion.
    left.set(withTiming(0, { duration: ms, easing: Easing.linear, reduceMotion: ReduceMotion.Never }));
  }, [left, phaseStartedAt, phaseEndsAt]);
  const drain = useAnimatedStyle(() => ({ transform: [{ scaleX: left.get() }] }));
  return (
    <View style={{ gap: 8 }}>
      <Txt f="m" size={17} c={C.dim} center>{label}</Txt>
      <View style={{ backgroundColor: C.line, height: 12 }}>
        <Animated.View style={[{ height: '100%', backgroundColor: C.ink, transformOrigin: 'left' }, drain]} />
      </View>
    </View>
  );
}
