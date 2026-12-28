import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { Accelerometer } from 'expo-sensors';
import { nextHold, type Hold } from './hold.ts';

/** How the phone is held, while `on`. Null in a browser, or when the phone doesn't say. */
export function useHold(on: boolean): Hold | null {
  const [hold, setHold] = useState<Hold | null>(null);
  useEffect(() => {
    // In a browser this gives angles instead of gravity, and asks for permission.
    if (!on || Platform.OS === 'web') return;
    // iOS says where gravity pulls, Android which way the phone is held up against it.
    const sign = Platform.OS === 'ios' ? 1 : -1;
    let last: Hold | null = null;
    Accelerometer.setUpdateInterval(60);
    const sub = Accelerometer.addListener(({ x, y, z }) => {
      const was = last;
      last = nextHold(was, { x: x * sign, y: y * sign, z: z * sign });
      if (was?.turn !== last.turn || was.faceUp !== last.faceUp) setHold(last);
    });
    return () => sub.remove();
  }, [on]);
  return on ? hold : null;
}
