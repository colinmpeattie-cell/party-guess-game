import { t } from '../i18n/index.ts';
import { useState } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import type { RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { knowsPct, standings } from '../game/highlights.ts';
import { myPicks, setGame } from '../backend/store.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { Confetti } from '../ui/Confetti.tsx';
import { Meter } from '../ui/DrainBar.tsx';
import { Leaderboard } from '../ui/Leaderboard.tsx';
import { Plate } from '../ui/Plate.tsx';
import { Screen } from '../ui/Screen.tsx';
import { ShareButton } from '../ui/ShareCard.tsx';
import { Txt, fitSize } from '../ui/Txt.tsx';
import { C, MAX_W } from '../ui/theme.ts';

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

  const w = Math.min(useWindowDimensions().width, MAX_W);
  const face = winners.length > 2 ? Math.min(90, (w - 30) / winners.length - 8) : 124;
  const title = winners.length > 1 ? t('{names} tie!', { names: winners.map((x) => x.name).join(' & ') }) : t('{name} wins!', { name: winners[0]!.name });

  return (
    <Screen
      scroll
      left={<Txt size={24}>{t('Results')}</Txt>}
      right={t('{n} pts', { n: me.score.toLocaleString() })}
      style={{ gap: 10, paddingHorizontal: 5, paddingTop: 18 }}
      footer={
        <>
          {isHost ? (
            <Button title={t('Play again')} cut={['tl', 'tr']} onPress={again} busy={busy} />
          ) : (
            <Txt c={C.dim} center>
              {t('Stay here if the host starts another game.')}
            </Txt>
          )}
          <ShareButton s={s} meId={game.playerId} />
          <Button title={t('Back to home')} kind="ghost" cut={['bl', 'br']} onPress={home} />
        </>
      }
    >
      {other ? (
        <>
          <View style={{ flexDirection: 'row', gap: 14, justifyContent: 'center', marginBottom: 4 }}>
            <Confetti rx={w * 0.46} ry={80} />
            <Avatar avatar={me.avatar} size={112} ring={C.text} />
            <Avatar avatar={other.avatar} size={112} ring={C.text} />
          </View>
          <Knows label={t('You know {name}', { name: other.name })} pct={knowsPct(s, me.id, other.id) ?? 0} color={C.lime} />
          <Knows label={t('{name} knows you', { name: other.name })} pct={knowsPct(s, other.id, me.id) ?? 0} color={C.sky} />
          <Txt f="m" size={30} c={C.gold} center lines={1}>
            {winners.length > 1 ? t('Tied on points!') : t('{name} wins on points', { name: winners[0]!.name })}
          </Txt>
        </>
      ) : (
        <>
          <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
            <Confetti rx={w * 0.46} ry={85} />
            {winners.map((x) => (
              <Avatar key={x.id} avatar={x.avatar} size={face} ring={C.gold} />
            ))}
            {winners.length < 3 && <Image source={require('../../assets/ui/trophy.png')} style={{ width: 100, height: 80 }} contentFit="contain" />}
          </View>
          <Txt f="l" size={fitSize(title, w - 24, 1, 56, 24)} c={C.gold} center lines={1} style={{ marginBottom: 4 }}>
            {title}
          </Txt>
        </>
      )}
      <Leaderboard players={s.players} meId={game.playerId} animate={false} showCallout={false} />
    </Screen>
  );
}

function Knows({ label, pct, color }: { label: string; pct: number; color: string }) {
  return (
    <Plate cut={['tl', 'br']} inner={{ paddingHorizontal: 18, paddingVertical: 12, gap: 6 }}>
      <Txt f="m" lines={1}>
        {label}
      </Txt>
      <Txt f="l" size={52} c={color}>
        {pct}%
      </Txt>
      <Meter value={pct / 100} color={color} height={24} />
    </Plate>
  );
}
