import { useEffect, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { t } from '../i18n/index.ts';
import { gameNow } from '../backend/store.ts';
import { burn } from '../fx/feedback.ts';
import { FLAME } from './Fire.tsx';
import { Enter, POP } from './motion.tsx';
import { Txt, fitSize } from './Txt.tsx';
import { C } from './theme.ts';

const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;
const Line = Animated.createAnimatedComponent(Path);

// The fuse lies on the floor like a dropped rope. Drawn in a box of 388 by 92, starting under the bomb.
const BOX = { w: 388, h: 92 };
const KNOTS = [[60, 52], [78, 54], [108, 66], [140, 68], [160, 52], [172, 34], [196, 27], [219, 38], [230, 58], [254, 71], [284, 64], [300, 46], [322, 35], [347, 41], [364, 56], [378, 59]] as const;

/** A smooth line through the knots, as points an equal distance apart. */
const ROPE = (() => {
  const raw: [number, number][] = [];
  for (let i = 0; i < KNOTS.length - 1; i++) {
    const [a, b, c, d] = [KNOTS[Math.max(0, i - 1)]!, KNOTS[i]!, KNOTS[i + 1]!, KNOTS[Math.min(KNOTS.length - 1, i + 2)]!];
    for (let k = 0; k < 12; k++) {
      const s = k / 12;
      const at = (n: 0 | 1) => 0.5 * (2 * b[n] + (c[n] - a[n]) * s + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * s * s + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * s ** 3);
      raw.push([at(0), at(1)]);
    }
  }
  raw.push([KNOTS.at(-1)![0], KNOTS.at(-1)![1]]);
  const far = [0];
  for (let i = 1; i < raw.length; i++) far.push(far[i - 1]! + Math.hypot(raw[i]![0] - raw[i - 1]![0], raw[i]![1] - raw[i - 1]![1]));
  const length = far.at(-1)!;
  const points: [number, number][] = [];
  for (let i = 0, j = 0; i <= 80; i++) {
    const want = (length * i) / 80;
    while (j < raw.length - 2 && far[j + 1]! < want) j++;
    const s = (want - far[j]!) / (far[j + 1]! - far[j]!);
    points.push([raw[j]![0] + (raw[j + 1]![0] - raw[j]![0]) * s, raw[j]![1] + (raw[j + 1]![1] - raw[j]![1]) * s]);
  }
  return { points, length };
})();
const path = (p: readonly (readonly [number, number])[]) => `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
const LINE = path(ROPE.points);
const BACK = path([...ROPE.points].reverse());
/** The short slanted strokes that make it look twisted. */
const TWISTS = ROPE.points
  .slice(1, -1)
  .map(([x, y], i) => {
    const [ax, ay] = ROPE.points[i]!;
    const [bx, by] = ROPE.points[i + 2]!;
    const n = Math.hypot(bx - ax, by - ay);
    const [dx, dy] = [(bx - ax) / n, (by - ay) / n];
    return `M${(x - dy * 3.8 - dx * 1.6).toFixed(1)} ${(y + dx * 3.8 - dy * 1.6).toFixed(1)}L${(x + dy * 3.8 + dx * 1.6).toFixed(1)} ${(y - dx * 3.8 + dy * 1.6).toFixed(1)}`;
  })
  .join('');

/** How tall the timer is at a given width. */
export const bombHeight = (width: number) => (BOX.h * width) / BOX.w;

/** The guess timer: a bomb with the seconds on it and a rope fuse that burns toward it. */
export function BombTimer({ endsAt, totalMs, width }: { endsAt: number; totalMs: number; width: number }) {
  const u = width / BOX.w;
  const secs = useSecondsLeft(endsAt);

  // It shows time, so it burns even when the phone asks for less motion.
  const left = useSharedValue(1);
  const flicker = useSharedValue(0);
  useEffect(() => {
    const ms = Math.max(0, endsAt - gameNow());
    left.set(Math.min(1, ms / totalMs));
    left.set(withTiming(0, { duration: ms, easing: Easing.linear, reduceMotion: ReduceMotion.Never }));
    flicker.set(withRepeat(withTiming(1, { duration: 520, easing: Easing.linear }), -1));
  }, [left, flicker, endsAt, totalMs]);

  // The bomb jumps on every second, harder over the last three.
  const swell = useSharedValue(1);
  const tilt = useSharedValue(0);
  const heat = secs > 3 ? 0 : 4 - Math.max(1, secs);
  useEffect(() => {
    swell.set(withSequence(withTiming(heat ? 1.16 : 1.06, { duration: 60 }), withSpring(1, POP)));
    if (heat) tilt.set(withSequence(withTiming(-7, { duration: 50 }), withTiming(7, { duration: 80 }), withTiming(-4, { duration: 70 }), withSpring(0, POP)));
  }, [swell, tilt, secs, heat]);

  // It crackles louder as the flame gets close.
  useEffect(() => burn(heat ? 0.7 + heat * 0.1 : 0.55), [heat]);
  useEffect(() => () => burn(0), []);

  // The rope itself never changes. The floor's own color grows over the burnt part, from the far end in.
  const burnt = useAnimatedProps(() => ({ strokeDashoffset: ROPE.length * left.get() }));
  const { points } = ROPE;
  const flame = useAnimatedStyle(() => {
    const at = left.get() * (points.length - 1);
    const i = Math.min(points.length - 2, Math.floor(at));
    const s = at - i;
    const x = points[i]![0] + (points[i + 1]![0] - points[i]![0]) * s;
    const y = points[i]![1] + (points[i + 1]![1] - points[i]![1]) * s;
    const w = 2 * Math.PI * flicker.get();
    // It leans to the burnt side, away from the rope that is left.
    return { transform: [{ translateX: x * u }, { translateY: y * u }, { rotate: `${26 + 7 * Math.sin(w)}deg` }, { scaleX: 1 + 0.07 * Math.sin(2 * w) }, { scaleY: 1 + 0.13 * Math.sin(w + 1) }] };
  });
  const bomb = useAnimatedStyle(() => ({ transform: [{ rotate: `${tilt.get()}deg` }, { scale: swell.get() }] }));
  const over = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

  return (
    <View style={{ width, height: BOX.h * u }} accessibilityRole="timer" accessibilityLabel={String(secs)}>
      <Svg width={width} height={BOX.h * u} viewBox={`0 0 ${BOX.w} ${BOX.h}`} style={{ position: 'absolute' }}>
        <Path d={LINE} {...over} stroke={C.line} strokeWidth={11} transform="translate(0 4)" />
        <Path d={LINE} {...over} stroke="#8F5B22" strokeWidth={11.5} />
        <Path d={LINE} {...over} stroke="#D9A05B" strokeWidth={9} />
        <Path d={TWISTS} {...over} stroke="#9A6428" strokeWidth={2.2} />
        <Line d={BACK} {...over} stroke={C.bg} strokeWidth={22} strokeLinecap="butt" strokeDasharray={[ROPE.length, ROPE.length]} animatedProps={burnt} />
        <Line d={BACK} {...over} stroke={C.line} strokeWidth={4} strokeLinecap="butt" strokeDasharray={[ROPE.length, ROPE.length]} animatedProps={burnt} />
      </Svg>
      {/* Its base sits on the burning tip. */}
      <Animated.View style={[{ position: 'absolute', left: -22 * u, top: -44 * u, width: 44 * u, height: 48 * u, transformOrigin: `${22 * u}px ${44 * u}px` }, flame]}>
        <Svg width={44 * u} height={48 * u} viewBox="-22 -40 44 48">
          <Circle r={7} fill="#3A2415" />
          {FLAME.map(([d, c]) => (
            <Path key={c} d={d} fill={c} />
          ))}
        </Svg>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: 84 * u, height: BOX.h * u }, bomb]}>
        <Svg width={84 * u} height={BOX.h * u} viewBox={`0 0 84 ${BOX.h}`}>
          <Defs>
            <RadialGradient id="bomb" cx="34%" cy="28%" r="80%">
              <Stop offset="0" stopColor={heat ? '#C77A6A' : '#6C80B8'} />
              <Stop offset="0.38" stopColor={heat ? '#8E2B22' : '#2C3E74'} />
              <Stop offset="1" stopColor={heat ? '#4A0F12' : '#0F1A3C'} />
            </RadialGradient>
          </Defs>
          <Ellipse cx={39} cy={84} rx={30} ry={5} fill={C.line} />
          <Rect x={66} y={42} width={15} height={22} rx={5} fill="#22305C" transform="rotate(8 73 53)" />
          <Circle cx={38} cy={47} r={36} fill="url(#bomb)" />
        </Svg>
        <View style={{ position: 'absolute', left: 2 * u, width: 72 * u, top: 11 * u, height: 72 * u, alignItems: 'center', justifyContent: 'center' }}>
          <Txt f="l" size={40 * u} c="#FFFFFF">
            {secs}
          </Txt>
        </View>
      </Animated.View>
    </View>
  );
}

/** A warm glow around the edges of the screen that beats through the last three seconds. */
export function Heat({ endsAt }: { endsAt: number }) {
  const secs = useSecondsLeft(endsAt);
  const glow = useSharedValue(0);
  useEffect(() => {
    if (secs <= 3) glow.set(withSequence(withTiming(1, { duration: 120 }), withTiming(0.45, { duration: 780 })));
  }, [glow, secs]);
  const style = useAnimatedStyle(() => ({ opacity: glow.get() }));
  return <Animated.View pointerEvents="none" style={[fill, { boxShadow: 'inset 0 0 70px 10px rgba(255,106,31,0.6)' }, style]} />;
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

/** When the smoke starts to clear. */
const CLEAR_MS = 900;
/** How long the whole explosion covers the screen. */
export const BLAST_MS = CLEAR_MS + 150;
const PUFFS = [
  { color: C.heat, size: 1, wait: 0 },
  { color: '#FF9A3D', size: 0.84, wait: 60 },
  { color: C.yellow, size: 0.64, wait: 120 },
  { color: '#FFF0B8', size: 0.44, wait: 180 },
];

/** One round of the cloud. The outer one reaches past every corner. */
function Puff({ color, size, wait, across }: { color: string; size: number; wait: number; across: number }) {
  const s = useSharedValue(0);
  useEffect(() => {
    s.set(withDelay(wait, withTiming(1, { duration: 340, easing: Easing.out(Easing.back(1.4)) })));
  }, [s, wait]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  const d = across * size;
  return (
    <Animated.View style={[{ position: 'absolute', width: d, height: d }, style]}>
      <Svg width={d} height={d} viewBox="0 0 200 200">
        <Circle cx={100} cy={100} r={78} fill={color} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * 2 * Math.PI + size * 3;
          return <Circle key={i} cx={100 + 72 * Math.cos(a)} cy={100 + 72 * Math.sin(a)} r={21 + (i % 3) * 3} fill={color} />;
        })}
      </Svg>
    </Animated.View>
  );
}

/** The bomb going off across the whole screen, once, from the moment it mounts. */
export function Blast() {
  const calm = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const seen = useSharedValue(1);
  useEffect(() => {
    seen.set(withDelay(CLEAR_MS, withTiming(0, { duration: 260 })));
  }, [seen]);
  const style = useAnimatedStyle(() => ({ opacity: seen.get() }));
  const text = t('Time’s up!');
  // The solid middle of the biggest puff is 78% of its width.
  const across = Math.hypot(width, height) / 0.76;
  return (
    <Animated.View pointerEvents="none" style={[fill, { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: calm ? C.yellow : undefined }, style]}>
      {!calm && PUFFS.map((p) => <Puff key={p.color} {...p} across={across} />)}
      <Enter delay={120} scale={0.3} turn={-8} spring={POP}>
        <Txt f="l" size={fitSize(text, width - 48, 1, 64)} center>
          {text}
        </Txt>
      </Enter>
    </Animated.View>
  );
}
