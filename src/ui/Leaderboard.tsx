import { useEffect, type ReactNode } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import { t } from '../i18n/index.ts';
import type { Player } from '../game/types.ts';
import { calloutFor, calloutText, standings } from '../game/highlights.ts';
import { Avatar } from './Avatar.tsx';
import { Pix } from './Badge.tsx';
import { Plate } from './Plate.tsx';
import { Txt, fitSize } from './Txt.tsx';
import { Enter, LAND, POP, useAfter, useCountUp } from './motion.tsx';
import { useFeelAt } from './Tap.tsx';
import { C } from './theme.ts';

const GAP = 5;

// The order things happen in: rows arrive, points land and count up, rows trade places, then the news.
const COUNT_AT = 450;
const SLIDE_AT = 1250;
const NEWS_AT = 1600;

/** `from`: how many rows below its new place it starts. */
function Row({ p, me, animate, h, i, from, first }: { p: Player; me: boolean; animate: boolean; h: number; i: number; from: number; first: boolean }) {
  const shift = useSharedValue(animate ? from * (h + GAP) : 0);
  useEffect(() => {
    if (animate) shift.set(withDelay(SLIDE_AT, withSpring(0, LAND)));
  }, [animate, shift]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: shift.get() }] }));
  const placed = useAfter(animate ? SLIDE_AT + 150 : 0);
  const score = useCountUp(animate ? p.score - p.lastDelta : p.score, p.score, COUNT_AT + 150, 550);
  const moved = first ? 0 : p.prevRank - p.rank;
  const up = moved > 0;
  const big = Math.min(1.3, h / 58);
  const note = p.away ? t(' · away') : p.streak >= 3 ? t(' · {n} streak', { n: p.streak }) : '';
  return (
    // A climbing row passes over the ones it overtakes.
    <Animated.View style={[{ zIndex: from > 0 ? 1 : 0 }, slide]}>
      <Arrive on={animate} delay={(i + from) * 45}>
        <Plate
          face={me ? C.cardHi : C.card}
          edge={me ? C.sky : C.edge}
          cut={['tl', 'br']}
          slice={11}
          depth={6}
          style={{ height: h }}
          inner={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 6, paddingRight: 12 }}
        >
          <Txt f="m" size={27 * big} c={placed && p.rank === 1 ? C.gold : C.text} center style={{ width: 32 * big }}>
            {placed ? p.rank : first ? '-' : p.prevRank}
          </Txt>
          <Avatar avatar={p.avatar} size={h - 13} />
          <Txt size={23 * big} lines={1} style={{ flex: 1, marginLeft: 10 }}>
            {p.name}
            <Txt size={18} c={C.dim}>
              {note}
            </Txt>
          </Txt>
          {animate && moved !== 0 && placed && (
            <Enter y={up ? 14 : -14} spring={POP} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginRight: 8 }}>
              <Pix name={up ? 'up' : 'down'} px={1.6} c={up ? C.lime : C.pinkText} />
              <Txt c={up ? C.lime : C.pinkText}>{Math.abs(moved)}</Txt>
            </Enter>
          )}
          {animate && p.lastDelta > 0 && (
            <Enter delay={COUNT_AT} scale={1.9} spring={POP} style={{ marginRight: 8 }}>
              <Txt c={C.lime} size={21 * big}>
                +{p.lastDelta.toLocaleString()}
              </Txt>
            </Enter>
          )}
          <Txt size={23 * big} style={{ minWidth: 58 * big, textAlign: 'right' }}>
            {score.toLocaleString()}
          </Txt>
        </Plate>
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
  useFeelAt('count', COUNT_AT + 150, animate && players.some((p) => p.lastDelta > 0));
  // Eight players have to fit without scrolling, on the smallest phone too. During a game, fewer get taller rows.
  const small = height < 700;
  const h = Math.min(!animate ? (small ? 46 : 58) : small ? 68 : 90, ((small ? 51 : 63) * 8) / Math.max(1, players.length) - GAP);
  const now = standings(players);
  const before = [...now].sort((a, b) => b.score - b.lastDelta - (a.score - a.lastDelta));
  const first = now.every((p) => p.score === p.lastDelta);
  const callout = showCallout ? calloutFor(players) : null;
  const text = callout ? calloutText(callout) : '';
  return (
    <View style={{ width: '100%', gap: GAP }}>
      {callout && (
        <Enter delay={NEWS_AT} scale={0.6} spring={POP} style={{ marginBottom: 4 }}>
          <Plate face={C.pink} cut={['tl', 'tr']} inner={{ paddingVertical: 7, paddingHorizontal: 12 }}>
            <Txt f="m" size={fitSize(text, Math.min(width, 520) - 60, 1, 27)} c={C.ink} shadow={false} center lines={1}>
              {text}
            </Txt>
          </Plate>
        </Enter>
      )}
      {now.map((p, i) => (
        <Row key={p.id} p={p} me={p.id === meId} animate={animate} h={h} i={i} from={before.indexOf(p) - i} first={first} />
      ))}
    </View>
  );
}
