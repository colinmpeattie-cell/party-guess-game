import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';
import type { RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { roundRecap } from '../game/highlights.ts';
import { ROUND_MULTIPLIER, ROUNDS } from '../game/rules.ts';
import { useNow } from '../backend/store.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Leaderboard } from '../ui/Leaderboard.tsx';
import { Screen } from '../ui/Screen.tsx';
import { C } from '../ui/theme.ts';

function Highlight({ icon, label, name, avatar, detail }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; name: string; avatar: any; detail: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 16, padding: 12, gap: 12 }}>
      <Ionicons name={icon} size={28} color={C.accent2} />
      <Avatar avatar={avatar} size={40} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: C.dim, fontWeight: '800', fontSize: 12 }}>{label}</Text>
        <Text style={{ color: C.text, fontWeight: '900', fontSize: 18 }}>{name}</Text>
      </View>
      <Text style={{ color: C.accent2, fontWeight: '900' }}>{detail}</Text>
    </View>
  );
}

export function Recap({ game, s }: { game: GameBackend; s: RoomState }) {
  const now = useNow(250);
  const r = roundRecap(s, s.round);
  const secs = Math.max(0, Math.ceil((s.phaseEndsAt - now) / 1000));
  const last = s.round >= ROUNDS;
  return (
    <Screen scroll style={{ gap: 12 }}>
      <Text style={{ color: C.accent2, fontWeight: '900' }}>ROUND {s.round} OF {ROUNDS} DONE</Text>
      <Text style={{ color: C.text, fontSize: 30, fontWeight: '900' }}>Round recap</Text>
      {r.bestGuesser && (
        <Highlight icon="locate" label="BEST GUESSER" name={r.bestGuesser.player.name} avatar={r.bestGuesser.player.avatar} detail={`+${r.bestGuesser.points.toLocaleString()}`} />
      )}
      {r.bestKnown && (
        <Highlight icon="heart" label="BEST KNOWN" name={r.bestKnown.player.name} avatar={r.bestKnown.player.avatar} detail={`${r.bestKnown.pct}% guessed`} />
      )}
      {r.mystery && (
        <Highlight icon="eye-off" label="BIGGEST MYSTERY" name={r.mystery.player.name} avatar={r.mystery.player.avatar} detail={`${r.mystery.pct}% guessed`} />
      )}
      <View style={{ height: 8 }} />
      <Leaderboard players={s.players} meId={game.playerId} animate={false} showCallout={false} />
      <Text style={{ color: C.dim, textAlign: 'center', marginTop: 8, fontWeight: '700' }}>
        {last ? `Final results in ${secs}…` : `Round ${s.round + 1} (${ROUND_MULTIPLIER[s.round]}x points) starts in ${secs}…`}
      </Text>
    </Screen>
  );
}
