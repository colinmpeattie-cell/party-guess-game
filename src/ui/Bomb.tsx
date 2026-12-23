import { useEffect, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { gameNow } from '../backend/store.ts';
import { burn } from '../fx/feedback.ts';
import { POP } from './motion.tsx';
import { Txt } from './Txt.tsx';
import { MAX_W } from './theme.ts';

const BOMBS = [require('../../assets/ui/bomb-0.png'), require('../../assets/ui/bomb-1.png'), require('../../assets/ui/bomb-2.png'), require('../../assets/ui/bomb-3.png')];
const FLAME = require('../../assets/ui/flame.png');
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

/** The guess timer: a bomb with the seconds on it and a fuse that burns toward it. */
export function BombTimer({ endsAt, totalMs, width }: { endsAt: number; totalMs: number; width: number }) {
  const u = useUnit();
  const secs = useSecondsLeft(endsAt);
  const x0 = 34 * u;
  const rope = Math.max(0, width - x0 - 18 * u);
  const strip = { width: 420 * u, height: 14 * u };
  const pane = { position: 'absolute', left: 0, width: rope, height: 14 * u, overflow: 'hidden' } as const;

  // It shows time, so it burns even when the phone asks for less motion.
  const left = useSharedValue(1);
  const flicker = useSharedValue(0);
  useEffect(() => {
    const ms = Math.max(0, endsAt - gameNow());
    left.set(Math.min(1, ms / totalMs));
    left.set(withTiming(0, { duration: ms, easing: Easing.linear, reduceMotion: ReduceMotion.Never }));
    flicker.set(withRepeat(withTiming(8, { duration: 560, easing: Easing.linear }), -1));
  }, [left, flicker, endsAt, totalMs]);

  // The bomb jumps on every second, harder over the last three.
  const swell = useSharedValue(1);
  const tilt = useSharedValue(0);
  const heat = secs > 3 ? 0 : 4 - Math.max(1, secs);
  useEffect(() => {
    swell.set(withSequence(withTiming(heat ? 1.2 : 1.08, { duration: 60 }), withSpring(1, POP)));
    if (heat) tilt.set(withSequence(withTiming(-7, { duration: 50 }), withTiming(7, { duration: 80 }), withTiming(-4, { duration: 70 }), withSpring(0, POP)));
  }, [swell, tilt, secs, heat]);

  // It crackles louder as the flame gets close.
  useEffect(() => burn(heat ? 0.7 + heat * 0.1 : 0.55), [heat]);
  useEffect(() => () => burn(0), []);

  // Each pane slides over its own strip, so nothing has to be laid out again as the fuse shortens.
  const ropePane = useAnimatedStyle(() => ({ transform: [{ translateX: (left.get() - 1) * rope }] }));
  const ropeStrip = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - left.get()) * rope }] }));
  const ashPane = useAnimatedStyle(() => ({ transform: [{ translateX: left.get() * rope }] }));
  const ashStrip = useAnimatedStyle(() => ({ transform: [{ translateX: -left.get() * rope }] }));
  // The flame rides the wave drawn into the rope: 60 art pixels long, 3 high.
  const flame = useAnimatedStyle(() => {
    const tip = left.get() * rope;
    return { transform: [{ translateX: tip - 5 * u }, { translateY: (3 * Math.sin((2 * Math.PI * tip) / u / 60) - 4) * u }] };
  });
  const film = useAnimatedStyle(() => ({ transform: [{ translateX: -24 * u * (Math.floor(flicker.get()) % 8) }] }));
  const bomb = useAnimatedStyle(() => ({ transform: [{ rotate: `${tilt.get()}deg` }, { scale: swell.get() }] }));

  return (
    <View style={{ width, height: 38 * u }} accessibilityRole="timer" accessibilityLabel={String(secs)}>
      <View style={{ position: 'absolute', left: x0, top: 10 * u, width: rope, height: 14 * u }}>
        <View style={{ ...pane }}>
          <Animated.View style={[{ width: rope, height: 14 * u, overflow: 'hidden' }, ashPane]}>
            <Animated.View style={[strip, ashStrip]}>
              <Image source={ASH} style={strip} contentFit="fill" />
            </Animated.View>
          </Animated.View>
        </View>
        <View style={{ ...pane }}>
          <Animated.View style={[{ width: rope, height: 14 * u, overflow: 'hidden' }, ropePane]}>
            <Animated.View style={[strip, ropeStrip]}>
              <Image source={ROPE} style={strip} contentFit="fill" />
            </Animated.View>
          </Animated.View>
        </View>
        <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: 24 * u, height: 18 * u, overflow: 'hidden' }, flame]}>
          <Animated.View style={film}>
            <Image source={FLAME} style={{ width: 192 * u, height: 18 * u }} contentFit="fill" />
          </Animated.View>
        </Animated.View>
      </View>
      <Animated.View style={[{ position: 'absolute', left: -1 * u, top: 0, width: 40 * u, height: 38 * u }, bomb]}>
        <Frames all={BOMBS} show={heat} />
        <View style={{ position: 'absolute', left: 3 * u, width: 30 * u, top: 0, height: 36 * u, alignItems: 'center', justifyContent: 'center' }}>
          <Txt f="m" size={27 * u} shadow>
            {secs}
          </Txt>
        </View>
      </Animated.View>
    </View>
  );
}

/** Whole seconds left on the game clock, at least 1. Re-renders once a second, right on the change. */
function useSecondsLeft(endsAt: number): number {
  const read = () => Math.max(1, Math.ceil((endsAt - gameNow()) / 1000));
  const [secs, setSecs] = useState(read);
  useEffect(() => {
    const ms = endsAt - gameNow() - (secs - 1) * 1000;
    if (secs <= 1) return;
    const id = setTimeout(() => setSecs(secs - 1), Math.max(0, ms));
    return () => clearTimeout(id);
  }, [endsAt, secs]);
  return secs;
}

/** The bomb going off across the whole screen, once, from the moment it mounts. */
export function Blast() {
  const calm = useReducedMotion();
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (frame >= BLAST.length) return;
    const id = setTimeout(() => setFrame(frame + 1), 80);
    return () => clearTimeout(id);
  }, [frame]);
  if (calm || frame >= BLAST.length) return null;
  return (
    <View pointerEvents="none" style={fill}>
      <Frames all={BLAST} show={frame} fit="cover" />
    </View>
  );
}
