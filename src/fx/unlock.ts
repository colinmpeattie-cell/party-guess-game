// Browsers only. They block sound until the first tap, and an iPhone lifts the block one player at a time:
// only a player that was loaded or played during a tap may make sound later on its own.

import { Platform } from 'react-native';
import type { AudioPlayer } from 'expo-audio';

const media = (p: AudioPlayer) => (p as unknown as { media?: HTMLMediaElement }).media;

/** On the first tap, clears every player for later and then calls `start`. Also calls it when the page comes back into view. */
export function unlockOnTap(all: () => AudioPlayer[], start: () => void) {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  const taps = ['touchend', 'click', 'keydown'] as const;
  const unlock = () => {
    // The end of a scroll is not a tap, and unlocks nothing.
    if (navigator.userActivation && !navigator.userActivation.isActive) return;
    for (const e of taps) document.removeEventListener(e, unlock, true);
    for (const p of all()) {
      const m = media(p);
      if (m?.paused) m.load();
    }
    start();
  };
  for (const e of taps) document.addEventListener(e, unlock, true);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') start();
  });
}

/** True if the browser stopped or blocked a player that should be heard. The player itself still says it is playing. */
export function isBlocked(p: AudioPlayer) {
  return !!media(p)?.paused;
}
