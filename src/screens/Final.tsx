import { t } from '../i18n/index.ts';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { router } from 'expo-router';
import type { RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { knowsPct, standings } from '../game/highlights.ts';
import { myPicks, setGame } from '../backend/store.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { Leaderboard } from '../ui/Leaderboard.tsx';
import { Screen } from '../ui/Screen.tsx';
import { ShareButton } from '../ui/ShareCard.tsx';
import { C, F } from '../ui/theme.ts';

export function Final({ game, s }: { game: GameBackend; s: RoomState }) {
  const ranked = standings(s.players);
  const winners = ranked.filter((p) => p.rank === 1);
  const me = s.players.find((p) => p.id === game.playerId)!;
  const other = s.mode === 'duos' ? s.players.find((p) => p.id !== game.playerId) : undefined;

  const isHost = s.hostId === game.playerId;
  const [busy, setBusy] = useState(false);
  const again = async () => {
    setBusy(true);
    try {
      myPicks.clear();
      await game.playAgain();
    } catch (e: any) {
      Alert.alert(t('Could not start a new game'), t(e.message ?? String(e)));
    } finally {
      setBusy(false);
    }
  };

  const home = () => {
    setGame(null);
    router.replace('/');
  };

  return (
    <Screen scroll style={{ gap: 14 }}>
      <Text style={{ color: C.accent2, fontFamily: F.display, textAlign: 'center' }}>{t('GAME OVER')}</Text>

      {other ? (
        <View style={{ backgroundColor: C.card, borderRadius: 24, padding: 22, alignItems: 'center', gap: 14 }}>
          <View style={{ flexDirection: 'row', gap: 16 }}>
            <Avatar avatar={me.avatar} size={72} />
            <Avatar avatar={other.avatar} size={72} />
          </View>
          <Text style={{ color: C.text, fontSize: 30, fontFamily: F.display, textAlign: 'center' }}>
            You know {other.name} {knowsPct(s, me.id, other.id) ?? 0}%
          </Text>
          <Text style={{ color: C.text, fontSize: 22, fontFamily: F.heavy, textAlign: 'center', opacity: 0.85 }}>
            {t('{name} knows you {pct}%', { name: other.name, pct: knowsPct(s, other.id, me.id) ?? 0 })}
          </Text>
          <Text style={{ color: C.dim, textAlign: 'center' }}>
            {winners.length > 1 ? t('Tied on points!') : t('{name} wins on points', { name: winners[0].name })}
          </Text>
        </View>
      ) : (
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Ionicons name="trophy" size={60} color={C.gold} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {winners.map((w) => (
              <Avatar key={w.id} avatar={w.avatar} size={90} ring={C.gold} />
            ))}
          </View>
          <Text style={{ color: C.text, fontSize: 32, fontFamily: F.display, textAlign: 'center' }}>
            {winners.length > 1 ? t('{names} tie!', { names: winners.map((w) => w.name).join(' & ') }) : t('{name} wins!', { name: winners[0]!.name })}
          </Text>
        </View>
      )}

      <Leaderboard players={s.players} meId={game.playerId} animate={false} showCallout={false} />
      <View style={{ flex: 1 }} />
      {isHost ? (
        <Button title={t('Play again with this group')} onPress={again} busy={busy} />
      ) : (
        <Text style={{ color: C.dim, textAlign: 'center' }}>{t('Stay here if the host starts another game.')}</Text>
      )}
      <ShareButton s={s} meId={game.playerId} />
      <Button title={t('Back to home')} kind="ghost" onPress={home} />
    </Screen>
  );
}
