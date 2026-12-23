import { useEffect, useState } from 'react';
import { AccessibilityInfo, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { useNow } from '../backend/store.ts';
import { Txt } from './Txt.tsx';
import { MAX_W } from './theme.ts';

const BOMBS = [require('../../assets/ui/bomb-0.png'), require('../../assets/ui/bomb-1.png'), require('../../assets/ui/bomb-2.png'), require('../../assets/ui/bomb-3.png')];
const FLAMES = [
  require('../../assets/ui/flame-0.png'),
  require('../../assets/ui/flame-1.png'),
  require('../../assets/ui/flame-2.png'),
  require('../../assets/ui/flame-3.png'),
  require('../../assets/ui/flame-4.png'),
  require('../../assets/ui/flame-5.png'),
  require('../../assets/ui/flame-6.png'),
  require('../../assets/ui/flame-7.png'),
];
const BLAST = [
  require('../../assets/ui/blast-0.png'),
  require('../../assets/ui/blast-1.png'),
  require('../../assets/ui/blast-2.png'),
  require('../../assets/ui/blast-3.png'),
  require('../../assets/ui/blast-4.png'),
  require('../../assets/ui/blast-5.png'),
  require('../../assets/ui/blast-6.png'),
  require('../../assets/ui/blast-7.png'),
];
const ROPE = require('../../assets/ui/rope.png');
const ASH = require('../../assets/ui/ash.png');
const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;

/** Every frame stays mounted and only one shows, so nothing blinks while a picture loads. */
function Frames({ all, show, fit = 'contain' }: { all: number[]; show: number; fit?: 'contain' | 'cover' }) {
  return all.map((src, i) => <Image key={i} source={src} style={{ ...fill, opacity: i === show ? 1 : 0 }} contentFit={fit} contentPosition="top" />);
}

/** Points per art pixel: the look is drawn for a screen 234 art pixels wide. */
export const useUnit = () => Math.min(useWindowDimensions().width, MAX_W) / 234;

export function useReducedMotion(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setOn).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setOn);
    return () => sub.remove();
  }, []);
  return on;
}

/** The flame at the burnt end of a rope that ends at the point (x, y) of its parent. It streams away from the rope. */
function Flame({ x, y, u }: { x: number; y: number; u: number }) {
  const frame = Math.floor(useNow(70) / 70) % 8;
  return (
    <View style={{ position: 'absolute', left: x - 5 * u, top: y - 12 * u, width: 24 * u, height: 18 * u }}>
      <Frames all={FLAMES} show={frame} />
    </View>
  );
}

/** The guess timer: a bomb with the seconds on it and a fuse that burns toward it. */
export function BombTimer({ endsAt, totalMs, width }: { endsAt: number; totalMs: number; width: number }) {
  const u = useUnit();
  const left = Math.max(0, endsAt - useNow(33));
  const secs = Math.max(1, Math.ceil(left / 1000));
  const sinceTick = left > 0 ? 1 - ((left / 1000) % 1) : 1;
  const late = left <= 3000;
  // Swells just after each tick, and glows hotter over the last three seconds.
  const swell = 1 + (sinceTick < 0.16 ? 0.06 : 0) + (late && sinceTick < 0.3 ? 0.08 : 0);
  const heat = !late ? 0 : Math.min(3, 1 + Math.floor((3000 - left) / 1500) + (sinceTick < 0.35 ? 1 : 0));

  const x0 = 34 * u;
  const rope = Math.max(0, width - x0 - 18 * u);
  const tip = rope * Math.min(1, left / totalMs);
  const strip = { position: 'absolute', top: 0, width: 420 * u, height: 14 * u } as const;
  const wave = 3 * Math.sin((2 * Math.PI * tip) / u / 60);
  return (
    <View style={{ width, height: 38 * u }} accessibilityRole="timer" accessibilityLabel={String(secs)}>
      <View style={{ position: 'absolute', left: x0, top: 10 * u, width: rope, height: 14 * u }}>
        <View style={{ position: 'absolute', left: tip, width: rope - tip, height: 14 * u, overflow: 'hidden' }}>
          <Image source={ASH} style={{ ...strip, left: -tip }} contentFit="fill" />
        </View>
        <View style={{ position: 'absolute', left: 0, width: tip, height: 14 * u, overflow: 'hidden' }}>
          <Image source={ROPE} style={{ ...strip, left: 0 }} contentFit="fill" />
        </View>
        <Flame x={tip} y={(8 + wave) * u} u={u} />
      </View>
      <View style={{ position: 'absolute', left: -1 * u, top: 0, width: 40 * u, height: 38 * u, transform: [{ scale: swell }] }}>
        <Frames all={BOMBS} show={heat} />
        <View style={{ position: 'absolute', left: 3 * u, width: 30 * u, top: 0, height: 36 * u, alignItems: 'center', justifyContent: 'center' }}>
          <Txt f="m" size={27 * u} shadow>
            {secs}
          </Txt>
        </View>
      </View>
    </View>
  );
}

/** The bomb going off across the whole screen. Mount it early so its frames are ready; it plays from `startedAt`. */
export function Blast({ startedAt }: { startedAt: number | null }) {
  const now = useNow(50);
  const calm = useReducedMotion();
  const frame = startedAt === null || calm ? -1 : Math.floor((now - startedAt) / 100);
  if (frame >= BLAST.length) return null;
  return (
    <View pointerEvents="none" style={fill}>
      <Frames all={BLAST} show={frame} fit="cover" />
    </View>
  );
}
