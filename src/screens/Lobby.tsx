import { t } from '../i18n/index.ts';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Alert, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import QRCode from 'react-native-qrcode-svg';
import type { RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { startError } from '../game/engine.ts';
import { customDecks, pickGameQuestions, questionsAvailable } from '../game/content.ts';
import { GAME_CATEGORIES } from '../game/decks.ts';
import { useCategories } from '../backend/categories.ts';
import { loadRecent, rememberQuestions, setGame } from '../backend/store.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { CategoryCover, PackCover } from '../ui/Cover.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Segmented } from '../ui/Segmented.tsx';
import { C, F } from '../ui/theme.ts';

export function Lobby({ game, s }: { game: GameBackend; s: RoomState }) {
  const isHost = s.hostId === game.playerId;
  const [busy, setBusy] = useState(false);
  const { playing } = useCategories();
  const { width } = useWindowDimensions();
  const coverW = Math.floor((Math.min(width, 520) - 40 - 28 - 24) / 4);
  const missing = GAME_CATEGORIES - playing.length;
  const short = questionsAvailable(playing) < 8;
  // Phones that wandered off don't count toward the player minimum.
  const err = startError({ ...s, players: s.players.filter((p) => !p.away) });
  const joinUrl = Linking.createURL('join', { queryParams: { code: s.code } });

  const start = async () => {
    setBusy(true);
    try {
      const ids = pickGameQuestions(playing, await loadRecent());
      await game.startGame(ids);
      rememberQuestions(ids);
    } catch (e: any) {
      Alert.alert(t('Could not start'), t(e.message ?? String(e)));
    } finally {
      setBusy(false);
    }
  };

  const removeAsk = (id: string, name: string) => {
    const doIt = () => game.removePlayer(id).catch((e) => Alert.alert(t('Could not remove'), t(e.message)));
    Alert.alert(t('Remove {name}?', { name }), t('They can join again with the code.'), [
      { text: t('Cancel'), style: 'cancel' },
      { text: t('Remove'), style: 'destructive', onPress: doIt },
    ]);
  };

  const removed = !s.players.some((p) => p.id === game.playerId);

  const leave = () => {
    setGame(null);
    router.replace('/');
  };

  if (removed) {
    return (
      <Screen style={{ justifyContent: 'center', gap: 16 }}>
        <Text style={{ color: C.text, fontSize: 26, fontFamily: F.display, textAlign: 'center' }}>{t('The host removed you from this room')}</Text>
        <Button title={t('Back to home')} onPress={leave} />
      </Screen>
    );
  }

  return (
    <Screen scroll style={{ gap: 16 }}>
      {game.kind === 'online' ? (
        <View style={{ alignItems: 'center', backgroundColor: C.card, borderRadius: 20, padding: 18 }}>
          <Text style={{ color: C.text, fontFamily: F.display, fontSize: 17, letterSpacing: 0.5 }}>{t('ROOM CODE')}</Text>
          <Text style={{ color: C.text, fontSize: 60, fontFamily: F.display, letterSpacing: 12 }}>{s.code}</Text>
          <View style={{ backgroundColor: '#fff', padding: 10, borderRadius: 12, marginTop: 6 }}>
            <QRCode value={joinUrl} size={150} />
          </View>
          <Text style={{ color: C.dim, fontSize: 12, marginTop: 8, textAlign: 'center' }}>
            {t('Friends tap Join and type the code, or scan this.')}
          </Text>
        </View>
      ) : (
        <View style={{ alignItems: 'center', backgroundColor: C.card, borderRadius: 20, padding: 18 }}>
          <Text style={{ color: C.text, fontSize: 26, fontFamily: F.display }}>{t('Practice room')}</Text>
          <Text style={{ color: C.dim, marginTop: 4, textAlign: 'center' }}>{t('Bots pick at random and guess right about half the time.')}</Text>
        </View>
      )}

      <Text style={{ color: C.text, fontFamily: F.display, fontSize: 17, letterSpacing: 0.5 }}>{t('MODE')}</Text>
      <Segmented
        value={s.mode}
        disabled={!isHost || game.kind === 'practice'}
        onChange={(m) => game.setMode(m).catch((e) => Alert.alert(t('Could not change mode'), t(e.message)))}
        options={[
          { value: 'party', label: t('Party'), sub: t('3 to 8') },
          { value: 'duos', label: t('Duos'), sub: t('2 players') },
        ]}
      />

      {isHost && (
        <>
          <Pressable
            onPress={() => router.push('/categories')}
            accessibilityRole="button"
            style={{ backgroundColor: C.card, borderRadius: 20, padding: 14, gap: 12 }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: C.text, fontFamily: F.display, fontSize: 17, letterSpacing: 0.5 }}>
                {t('CATEGORIES · {n} of {total}', { n: playing.length, total: GAME_CATEGORIES })}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                <Text style={{ color: C.accent2, fontFamily: F.display, fontSize: 17 }}>{t('Select')}</Text>
                <Ionicons name="chevron-forward" size={18} color={C.accent2} />
              </View>
            </View>
            {playing.length > 0 && (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {playing.map((c, i) => {
                  const own = customDecks().find((d) => d.id === c);
                  return own ? <PackCover key={c} deck={own} slot={i} width={coverW} /> : <CategoryCover key={c} name={c} slot={i} width={coverW} />;
                })}
              </View>
            )}
          </Pressable>
          {!missing && short && (
            <Text style={{ color: C.dim, fontSize: 12 }}>{t('A few questions from other decks will top up the game.')}</Text>
          )}
        </>
      )}

      <Text style={{ color: C.dim, fontFamily: F.heavy }}>
        {t('PLAYERS ({n}/{max})', { n: s.players.length, max: s.mode === 'duos' ? 2 : 8 })}{isHost && s.players.length > 1 ? t(' · tap someone to remove them') : ''}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        {s.players.map((p) => (
          <Pressable
            key={p.id}
            disabled={!isHost || p.isHost}
            onLongPress={() => removeAsk(p.id, p.name)}
            onPress={() => removeAsk(p.id, p.name)}
            style={{ alignItems: 'center', width: 72 }}
          >
            <Avatar avatar={p.avatar} size={56} ring={p.id === game.playerId ? C.accent2 : undefined} />
            <Text style={{ color: C.text, fontFamily: F.bold, marginTop: 4 }} numberOfLines={1}>
              {p.name}
            </Text>
            {p.isHost && <Text style={{ color: C.gold, fontSize: 11, fontFamily: F.heavy }}>{t('HOST')}</Text>}
            {p.away && <Text style={{ color: C.dim, fontSize: 11, fontFamily: F.heavy }}>{t('AWAY')}</Text>}
          </Pressable>
        ))}
      </View>

      <View style={{ flex: 1 }} />
      {isHost ? (
        <>
          {err ? (
            <Text style={{ color: C.dim, textAlign: 'center' }}>{t(err)}</Text>
          ) : missing > 0 ? (
            <Text style={{ color: C.dim, textAlign: 'center' }}>{t(missing === 1 ? 'Pick 1 more category' : 'Pick {n} more categories', { n: missing })}</Text>
          ) : null}
          <Button title={t('Start game')} onPress={start} disabled={!!err || missing > 0} busy={busy} />
        </>
      ) : (
        <Text style={{ color: C.dim, textAlign: 'center', fontSize: 16 }}>{t('Waiting for the host to start…')}</Text>
      )}
      <Button title={t('Leave')} kind="ghost" onPress={leave} />
    </Screen>
  );
}
