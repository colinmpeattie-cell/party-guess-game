import { Ionicons } from '@expo/vector-icons';
import { t } from '../i18n/index.ts';
import { useEffect, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import type { Player } from '../game/types.ts';
import { calloutFor, calloutText, standings } from '../game/highlights.ts';
import { Avatar } from './Avatar.tsx';
import { C, F } from './theme.ts';

const ROW = 58;

function Row({ p, me, animate }: { p: Player; me: boolean; animate: boolean }) {
  const [shift] = useState(() => new Animated.Value(animate ? (p.prevRank - p.rank) * ROW : 0));
  useEffect(() => {
    if (!animate) return;
    Animated.sequence([
      Animated.delay(300),
      Animated.spring(shift, { toValue: 0, useNativeDriver: true, friction: 7 }),
    ]).start();
  }, [animate, shift]);
  const moved = p.prevRank - p.rank;
  return (
    <Animated.View
      style={{
        height: ROW - 8,
        marginBottom: 8,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: me ? C.cardHi : C.card,
        borderRadius: 14,
        paddingHorizontal: 12,
        borderWidth: me ? 2 : 0,
        borderColor: C.accent2,
        transform: [{ translateY: shift }],
      }}
    >
      <Text style={{ color: C.dim, width: 28, fontFamily: F.display, fontSize: 18 }}>{p.rank}</Text>
      <Avatar avatar={p.avatar} size={36} />
      <Text style={{ color: C.text, fontFamily: F.heavy, fontSize: 17, marginLeft: 10, flex: 1 }} numberOfLines={1}>
        {p.name}
        {p.streak >= 3 ? t(' · {n} streak', { n: p.streak }) : ''}
        {p.away ? t(' · away') : ''}
      </Text>
      {animate && p.lastDelta > 0 && (
        <Text style={{ color: C.lime, fontFamily: F.heavy, marginRight: 8 }}>+{p.lastDelta.toLocaleString()}</Text>
      )}
      {animate && moved !== 0 && (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 8 }}>
          <Ionicons name={moved > 0 ? 'caret-up' : 'caret-down'} size={14} color={moved > 0 ? C.lime : C.accent} />
          <Text style={{ color: moved > 0 ? C.lime : C.accent, fontFamily: F.display }}>{Math.abs(moved)}</Text>
        </View>
      )}
      <Text style={{ color: C.text, fontFamily: F.display, fontSize: 17, minWidth: 64, textAlign: 'right' }}>
        {p.score.toLocaleString()}
      </Text>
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
  const callout = showCallout ? calloutFor(players) : null;
  return (
    <View style={{ width: '100%' }}>
      {callout && (
        <View style={{ backgroundColor: C.accent, borderRadius: 14, padding: 12, marginBottom: 14 }}>
          <Text style={{ color: C.text, fontFamily: F.display, fontSize: 18, textAlign: 'center' }}>{calloutText(callout)}</Text>
        </View>
      )}
      {standings(players).map((p) => (
        <Row key={p.id} p={p} me={p.id === meId} animate={animate} />
      ))}
    </View>
  );
}
