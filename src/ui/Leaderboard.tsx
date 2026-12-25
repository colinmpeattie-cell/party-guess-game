import { useEffect, type ReactNode } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { t } from '../i18n/index.ts';
import type { Player } from '../game/types.ts';
import { BIG_FALL, FIRE_STREAK, calloutFor, calloutText, standings } from '../game/highlights.ts';
import { CRASH_MS } from '../fx/feedback.ts';
import { Avatar } from './Avatar.tsx';
import { Icon } from './Badge.tsx';
import { Confetti } from './Confetti.tsx';
import { Fire } from './Fire.tsx';
import { Num } from './Num.tsx';
import { Plate } from './Plate.tsx';
import { Txt, fitSize } from './Txt.tsx';
import { Enter, LAND, POP, useAfter, useCountUp } from './motion.tsx';
import { useFeelAt } from './Tap.tsx';
import { C } from './theme.ts';

const GAP = 6;

// The order things happen in: rows arrive, points land and count up, rows trade places, then the news.
const COUNT_AT = 450;
const LIGHT_AT = 1000;
const SLIDE_AT = 1250;
const NEWS_AT = 1600;
// A big fall: it tips over, drops, and hits the ground CRASH_MS later.
const DROP_AT = SLIDE_AT + 250;
const HIT_AT = DROP_AT + CRASH_MS;

const falls = (p: Player) => p.rank - p.prevRank >= BIG_FALL;

/** `from`: how many rows below its new place it starts. */
function Row({ p, me, animate, h, i, from, first }: { p: Player; me: boolean; animate: boolean; h: number; i: number; from: number; first: boolean }) {
  const start = animate ? from * (h + GAP) : 0;
  const move = !animate || first || from === 0 ? 'slide' : falls(p) ? 'crash' : from > 0 ? 'jump' : 'slide';
  const shift = useSharedValue(start);
  const size = useSharedValue(1);
  const tilt = useSharedValue(0);
  useEffect(() => {
    if (!animate) return;
    if (move === 'jump') {
      // Crouches, leaps past its new place, and lands on it.
      const leap = { duration: 260, easing: Easing.out(Easing.cubic) };
      shift.set(withDelay(SLIDE_AT, withSequence(withTiming(start + 7, { duration: 110 }), withTiming(-15, leap), withSpring(0, POP))));
      size.set(withDelay(SLIDE_AT, withSequence(withTiming(0.95, { duration: 110 }), withTiming(1.07, leap), withSpring(1, POP))));
    } else if (move === 'crash') {
      const fall = { duration: CRASH_MS, easing: Easing.in(Easing.quad) };
      shift.set(withDelay(DROP_AT, withSequence(withTiming(0, fall), withTiming(-13, { duration: 80 }), withTiming(0, { duration: 90, easing: Easing.in(Easing.quad) }))));
      tilt.set(withDelay(SLIDE_AT, withSequence(withTiming(-3, { duration: 90 }), withTiming(5, { duration: DROP_AT - SLIDE_AT - 90 }), withTiming(8, fall), withSpring(0, POP))));
      size.set(withDelay(HIT_AT, withSequence(withTiming(0.93, { duration: 60 }), withSpring(1, POP))));
    } else {
      shift.set(withDelay(SLIDE_AT, withSpring(0, LAND)));
    }
  }, [animate, move, start, shift, size, tilt]);
  const moving = useAnimatedStyle(() => ({ transform: [{ translateY: shift.get() }, { rotate: `${tilt.get()}deg` }, { scale: size.get() }] }));
  const placed = useAfter(!animate ? 0 : move === 'crash' ? HIT_AT : SLIDE_AT + 150);
  const score = useCountUp(animate ? p.score - p.lastDelta : p.score, p.score, COUNT_AT + 150, 550);
  const moved = first ? 0 : p.prevRank - p.rank;
  const up = moved > 0;
  const big = Math.min(1.15, h / 58);
  const tall = h >= 64;
  const hot = animate && p.streak >= FIRE_STREAK && !p.away;
  // The row catches fire once the points for this answer have landed. An older streak is already burning.
  const lit = useAfter(p.streak === FIRE_STREAK && p.lastDelta > 0 ? LIGHT_AT : 0) && hot;
  const flames = Math.min(1, h / 78) * (p.streak > FIRE_STREAK ? 1.4 : 1);
  const streak = p.streak >= FIRE_STREAK && !p.away && (
    <Enter delay={animate && p.lastDelta > 0 ? LIGHT_AT : 0} scale={0.3} spring={POP} style={{ maxWidth: '100%', marginTop: h < 54 ? 0 : 2 }}>
      <View
        accessible
        accessibilityLabel={t('{n} in a row', { n: p.streak })}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.ink, paddingHorizontal: 6, paddingVertical: 1 }}
      >
        <Icon name="flame" size={h < 54 ? 14 : 20} c={C.pop} />
        <Txt f="m" size={h < 54 ? 14 : 20} c={C.surface} lines={1}>
          {`x${p.streak}`}
        </Txt>
      </View>
    </Enter>
  );
  return (
    // Whoever is moving far passes over the others.
    <Animated.View style={[{ zIndex: move === 'crash' ? 2 : move === 'jump' ? 1 : 0 }, moving]}>
      <Arrive on={animate} delay={(i + from) * 45}>
        {lit && (
          <View style={{ position: 'absolute', left: 5, right: 5, bottom: h - 14 }}>
            <Fire size={flames} flip={i % 2 === 1} />
          </View>
        )}
        <Plate
          face={p.rank === 1 && placed ? C.pop : C.surface}
          ring={me ? C.ink : undefined}
          style={{ height: h }}
          inner={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 8, paddingRight: 16, overflow: 'hidden' }}
        >
          {lit && (
            <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, opacity: 0.22 }}>
              <Fire size={flames * 0.7} flip={i % 2 === 0} />
            </View>
          )}
          <Txt f="m" size={22 * big} c={C.ink} center style={{ width: 32 * big }}>
            {placed ? p.rank : first ? '-' : p.prevRank}
          </Txt>
          <Avatar avatar={p.avatar} size={h - 16} />
          <View style={{ flex: 1, marginLeft: 12, flexDirection: h < 54 ? 'row' : 'column', alignItems: h < 54 ? 'center' : 'flex-start', columnGap: 8 }}>
            <Txt f="m" size={18 * big} lines={1} style={{ flexShrink: 1 }}>
              {p.name}
              <Txt size={15} c={C.dim}>
                {p.away ? t(' · away') : ''}
              </Txt>
            </Txt>
            {streak}
          </View>
          {/* What it gained sits above the score on tall rows, so the name, a streak and a big score all fit on a narrow phone. */}
          <View style={{ flexDirection: tall ? 'column' : 'row', alignItems: tall ? 'flex-end' : 'center' }}>
            <View style={{ flexDirection: h < 54 || tall ? 'row' : 'column-reverse', alignItems: h < 54 || tall ? 'center' : 'flex-end', columnGap: 8, marginHorizontal: tall ? 0 : 8 }}>
              {animate && moved !== 0 && placed && (
                <Enter y={up ? 14 : -14} spring={POP} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Icon name={up ? 'up' : 'down'} size={18} c={C.ink} weight={3.6} />
                  <Txt f="m" size={16} c={C.ink}>{Math.abs(moved)}</Txt>
                </Enter>
              )}
              {animate && p.lastDelta > 0 && (
                <Enter delay={COUNT_AT} scale={1.9} spring={POP}>
                  <Txt f="m" c={C.ink} size={16 * big}>
                    +{p.lastDelta.toLocaleString()}
                  </Txt>
                </Enter>
              )}
            </View>
            <View style={{ minWidth: 54 * big, alignItems: 'flex-end' }}>
              <Num size={18 * big}>{score.toLocaleString()}</Num>
            </View>
          </View>
        </Plate>
        {move === 'crash' && placed && <Confetti rx={190} ry={h * 1.1} count={26} colors={[C.surface, C.line, C.dim]} />}
      </Arrive>
    </Animated.View>
  );
}

const Arrive = ({ on, delay, children }: { on: boolean; delay: number; children: ReactNode }) =>
  on ? (
    <Enter delay={delay} x={70}>
      {children}
    </Enter>
  ) : (
    children
  );

export function Leaderboard({
  players,
  meId,
  animate = true,
  showCallout = true,
}: {
  players: Player[];
  meId: string;
  animate?: boolean;
  showCallout?: boolean;
}) {
  const { width, height } = useWindowDimensions();
  useFeelAt('points', COUNT_AT + 150, animate && players.some((p) => p.lastDelta > 0));
  // Eight players have to fit without scrolling, on the smallest phone too. During a game, fewer get taller rows.
  const small = height < 700;
  const h = Math.min(!animate ? (small ? 46 : 58) : small ? 68 : players.length < 4 ? 116 : 90, ((small ? 51 : 63) * 8) / Math.max(1, players.length) - GAP);
  const now = standings(players);
  const before = [...now].sort((a, b) => b.score - b.lastDelta - (a.score - a.lastDelta));
  const first = now.every((p) => p.score === p.lastDelta);
  const crash = animate && !first && players.some(falls);
  const callout = showCallout ? calloutFor(players) : null;
  const text = callout ? calloutText(callout) : '';
  const newsAt = crash ? HIT_AT + 250 : NEWS_AT;
  const newLeader = animate && callout?.kind === 'newLeader';
  // Only when a row catches fire, or yours burns on: with a full room, someone is always on a streak.
  const lit = animate && players.some((p) => p.lastDelta > 0 && !p.away && (p.streak === FIRE_STREAK || (p.id === meId && p.streak > FIRE_STREAK)));
  // It all happens within a second, so only the biggest news is heard after the points. A fall can still make a new leader.
  useFeelAt('climb', SLIDE_AT + 90, animate && !first && !crash && !newLeader && !lit && before.some((p, i) => now.indexOf(p) < i));
  useFeelAt('crash', DROP_AT, crash);
  useFeelAt('streak', LIGHT_AT - 300, lit && !crash && !newLeader);
  useFeelAt('leader', newsAt, newLeader);
  // The whole board shakes when someone hits the ground.
  const jolt = useSharedValue(0);
  useEffect(() => {
    if (crash) jolt.set(withDelay(HIT_AT, withSequence(...[10, -8, 6, -4, 2, 0].map((y) => withTiming(y, { duration: 50 })))));
  }, [jolt, crash]);
  const knocked = useAnimatedStyle(() => ({ transform: [{ translateY: jolt.get() }, { translateX: jolt.get() / 2 }] }));
  return (
    <Animated.View style={[{ width: '100%', gap: GAP }, knocked]}>
      {callout && (
        <Enter delay={newsAt} scale={0.6} spring={POP} style={{ marginBottom: 4 }}>
          <Plate face={C.pop} inner={{ paddingVertical: 8, paddingHorizontal: 12 }}>
            <Txt f="m" size={fitSize(text, Math.min(width, 520) - 60, 1, 20)} center lines={1}>
              {text}
            </Txt>
          </Plate>
        </Enter>
      )}
      {now.map((p, i) => (
        <Row key={p.id} p={p} me={p.id === meId} animate={animate} h={h} i={i} from={before.indexOf(p) - i} first={first} />
      ))}
    </Animated.View>
  );
}
