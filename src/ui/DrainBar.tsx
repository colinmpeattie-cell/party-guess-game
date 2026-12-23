import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { gameNow } from '../backend/store.ts';
import type { RoomState } from '../game/types.ts';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';

const shell = { borderRadius: 3, borderWidth: 2, borderColor: C.ink, backgroundColor: C.inset, overflow: 'hidden' } as const;
const fill = { height: '100%', borderTopWidth: 2, borderTopColor: 'rgba(255,255,255,0.45)' } as const;

/** A flat meter, 0 to 1. */
export function Meter({ value, color = C.amber, height = 20 }: { value: number; color?: string; height?: number }) {
  return (
    <View style={{ ...shell, height }}>
      <View style={{ ...fill, width: `${Math.max(0, Math.min(1, value)) * 100}%`, backgroundColor: color }} />
    </View>
  );
}

/** Runs down to the next screen, which comes by itself. */
export function DrainBar({ s, label }: { s: RoomState; label: string }) {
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
    <View style={{ gap: 5 }}>
      <Txt center>{label}</Txt>
      <View style={{ ...shell, height: 20 }}>
        <Animated.View style={[fill, { backgroundColor: C.amber, transformOrigin: 'left' }, drain]} />
      </View>
    </View>
  );
}
