import { useEffect, useState } from 'react';
import { Animated, View, useWindowDimensions } from 'react-native';
import { t } from '../i18n/index.ts';
import type { Player } from '../game/types.ts';
import { calloutFor, calloutText, standings } from '../game/highlights.ts';
import { Avatar } from './Avatar.tsx';
import { Pix } from './Badge.tsx';
import { Plate } from './Plate.tsx';
import { Txt, fitSize } from './Txt.tsx';
import { C } from './theme.ts';

function Row({ p, me, animate, h }: { p: Player; me: boolean; animate: boolean; h: number }) {
  const [shift] = useState(() => new Animated.Value(animate ? (p.prevRank - p.rank) * (h + 5) : 0));
  useEffect(() => {
    if (!animate) return;
    Animated.sequence([
      Animated.delay(300),
      Animated.spring(shift, { toValue: 0, useNativeDriver: true, friction: 7 }),
    ]).start();
  }, [animate, shift]);
  const moved = p.prevRank - p.rank;
  const up = moved > 0;
  const note = p.away ? t(' · away') : p.streak >= 3 ? t(' · {n} streak', { n: p.streak }) : '';
  return (
    <Animated.View style={{ transform: [{ translateY: shift }] }}>
      <Plate
        face={me ? C.cardHi : C.card}
        edge={me ? C.sky : C.edge}
        cut={['tl', 'br']}
        slice={11}
        depth={6}
        style={{ height: h }}
        inner={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 6, paddingRight: 12 }}
      >
        <Txt f="m" size={27} c={p.rank === 1 ? C.gold : C.text} center style={{ width: 32 }}>
          {p.rank}
        </Txt>
        <Avatar avatar={p.avatar} size={h - 13} />
        <Txt size={23} lines={1} style={{ flex: 1, marginLeft: 10 }}>
          {p.name}
          <Txt size={18} c={C.dim}>
            {note}
          </Txt>
        </Txt>
        {animate && moved !== 0 && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginRight: 8 }}>
            <Pix name={up ? 'up' : 'down'} px={1.6} c={up ? C.lime : C.pinkText} />
            <Txt c={up ? C.lime : C.pinkText}>{Math.abs(moved)}</Txt>
          </View>
        )}
        {animate && p.lastDelta > 0 && (
          <Txt c={C.lime} style={{ marginRight: 8 }}>
            +{p.lastDelta.toLocaleString()}
          </Txt>
        )}
        <Txt size={23} style={{ minWidth: 58, textAlign: 'right' }}>
          {p.score.toLocaleString()}
        </Txt>
      </Plate>
    </Animated.View>
  );
}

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
  // Eight players have to fit without scrolling, on the smallest phone too.
  const h = height < 700 ? 46 : 58;
  const callout = showCallout ? calloutFor(players) : null;
  const text = callout ? calloutText(callout) : '';
  return (
    <View style={{ width: '100%', gap: 5 }}>
      {callout && (
        <Plate face={C.pink} cut={['tl', 'tr']} style={{ marginBottom: 4 }} inner={{ paddingVertical: 7, paddingHorizontal: 12 }}>
          <Txt f="m" size={fitSize(text, Math.min(width, 520) - 60, 1, 27)} c={C.ink} shadow={false} center lines={1}>
            {text}
          </Txt>
        </Plate>
      )}
      {standings(players).map((p) => (
        <Row key={p.id} p={p} me={p.id === meId} animate={animate} h={h} />
      ))}
    </View>
  );
}
