import { Text, View } from 'react-native';
import { router } from 'expo-router';
import type { RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { knowsPct, standings } from '../game/highlights.ts';
import { setGame } from '../backend/store.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { Leaderboard } from '../ui/Leaderboard.tsx';
import { Screen } from '../ui/Screen.tsx';
import { ShareButton } from '../ui/ShareCard.tsx';
import { C } from '../ui/theme.ts';

export function Final({ game, s }: { game: GameBackend; s: RoomState }) {
  const ranked = standings(s.players);
  const winners = ranked.filter((p) => p.rank === 1);
  const me = s.players.find((p) => p.id === game.playerId)!;
  const other = s.mode === 'duos' ? s.players.find((p) => p.id !== game.playerId) : undefined;

  const home = () => {
    setGame(null);
    router.replace('/');
  };

  return (
    <Screen scroll style={{ gap: 14 }}>
      <Text style={{ color: C.accent2, fontWeight: '900', textAlign: 'center' }}>GAME OVER</Text>

      {other ? (
        <View style={{ backgroundColor: C.card, borderRadius: 24, padding: 22, alignItems: 'center', gap: 14 }}>
          <View style={{ flexDirection: 'row', gap: 16 }}>
            <Avatar avatar={me.avatar} size={72} />
            <Avatar avatar={other.avatar} size={72} />
          </View>
          <Text style={{ color: C.text, fontSize: 30, fontWeight: '900', textAlign: 'center' }}>
            You know {other.name} {knowsPct(s, me.id, other.id) ?? 0}%
          </Text>
          <Text style={{ color: C.text, fontSize: 22, fontWeight: '800', textAlign: 'center', opacity: 0.85 }}>
            {other.name} knows you {knowsPct(s, other.id, me.id) ?? 0}%
          </Text>
          <Text style={{ color: C.dim, textAlign: 'center' }}>
            {winners.length > 1 ? 'Tied on points!' : `${winners[0].name} wins on points`}
          </Text>
        </View>
      ) : (
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 60 }}>👑</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {winners.map((w) => (
              <Avatar key={w.id} avatar={w.avatar} size={90} ring={C.gold} />
            ))}
          </View>
          <Text style={{ color: C.text, fontSize: 32, fontWeight: '900', textAlign: 'center' }}>
            {winners.map((w) => w.name).join(' & ')} {winners.length > 1 ? 'tie!' : 'wins!'}
          </Text>
        </View>
      )}

      <Leaderboard players={s.players} meId={game.playerId} animate={false} showCallout={false} />
      <View style={{ flex: 1 }} />
      <ShareButton s={s} meId={game.playerId} />
      <Button title="Back to home" onPress={home} />
    </Screen>
  );
}
