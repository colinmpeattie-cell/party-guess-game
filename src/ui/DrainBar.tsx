import { View } from 'react-native';
import { useNow } from '../backend/store.ts';
import type { RoomState } from '../game/types.ts';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';

/** A flat meter, 0 to 1. */
export function Meter({ value, color = C.amber, height = 20 }: { value: number; color?: string; height?: number }) {
  return (
    <View style={{ height, borderRadius: 3, borderWidth: 2, borderColor: C.ink, backgroundColor: C.inset, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: '100%', backgroundColor: color, borderTopWidth: 2, borderTopColor: 'rgba(255,255,255,0.45)' }} />
    </View>
  );
}

/** Runs down to the next screen, which comes by itself. */
export function DrainBar({ s, label }: { s: RoomState; label: string }) {
  const now = useNow(50);
  return (
    <View style={{ gap: 5 }}>
      <Txt center>{label}</Txt>
      <Meter value={(s.phaseEndsAt - now) / Math.max(1, s.phaseEndsAt - s.phaseStartedAt)} />
    </View>
  );
}
