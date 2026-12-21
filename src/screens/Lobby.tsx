import { t } from '../i18n/index.ts';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import QRCode from 'react-native-qrcode-svg';
import type { RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { startError } from '../game/engine.ts';
import { CATEGORIES, customDecks, deckLabel, getDeckVersion, hasDeck, pickGameQuestions, questionsAvailable, subscribeDecks } from '../game/content.ts';
import { canMakeCustomDecks, useOwnership } from '../backend/purchases.ts';
import { loadCategories, loadRecent, rememberQuestions, saveCategories, setGame } from '../backend/store.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Segmented } from '../ui/Segmented.tsx';
import { C } from '../ui/theme.ts';

export function Lobby({ game, s }: { game: GameBackend; s: RoomState }) {
  const isHost = s.hostId === game.playerId;
  const [busy, setBusy] = useState(false);
  const [cats, setCats] = useState<string[]>([...CATEGORIES]);
  useEffect(() => {
    loadCategories().then((c) => c && c.length && setCats(c.filter((x) => (CATEGORIES as readonly string[]).includes(x) || hasDeck(x))));
  }, []);
  const toggleCat = (c: string) => {
    const next = cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c];
    if (!next.length) return;
    setCats(next);
    saveCategories(next);
  };
  // Clearing keeps one deck on so a game can always start.
  const setAll = (on: boolean) => {
    const custom = cats.filter((c) => !(CATEGORIES as readonly string[]).includes(c));
    const next = on ? [...CATEGORIES, ...custom] : [CATEGORIES[0]!, ...custom];
    setCats(next);
    saveCategories(next);
  };
  useSyncExternalStore(subscribeDecks, getDeckVersion);
  const owned = useOwnership();
  const mine = canMakeCustomDecks(owned) ? customDecks() : [];
  // Only play custom decks that still exist and that this host can use.
  const playing = cats.filter((c) => (CATEGORIES as readonly string[]).includes(c) || mine.some((d) => d.id === c));
  const builtIn = playing.filter((c) => (CATEGORIES as readonly string[]).includes(c));
  const short = questionsAvailable(playing) < 8;
  // Phones that wandered off don't count toward the player minimum.
  const err = startError({ ...s, players: s.players.filter((p) => !p.away) });
  const joinUrl = Linking.createURL('join', { queryParams: { code: s.code } });

  const start = async () => {
    setBusy(true);
    try {
      const ids = pickGameQuestions(playing.length ? playing : CATEGORIES, await loadRecent());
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
        <Text style={{ color: C.text, fontSize: 26, fontWeight: '900', textAlign: 'center' }}>{t('The host removed you from this room')}</Text>
        <Button title={t('Back to home')} onPress={leave} />
      </Screen>
    );
  }

  return (
    <Screen scroll style={{ gap: 16 }}>
      {game.kind === 'online' ? (
        <View style={{ alignItems: 'center', backgroundColor: C.card, borderRadius: 20, padding: 18 }}>
          <Text style={{ color: C.dim, fontWeight: '800' }}>{t('ROOM CODE')}</Text>
          <Text style={{ color: C.text, fontSize: 60, fontWeight: '900', letterSpacing: 12 }}>{s.code}</Text>
          <View style={{ backgroundColor: '#fff', padding: 10, borderRadius: 12, marginTop: 6 }}>
            <QRCode value={joinUrl} size={150} />
          </View>
          <Text style={{ color: C.dim, fontSize: 12, marginTop: 8, textAlign: 'center' }}>
            {t('Friends tap Join and type the code, or scan this.')}
          </Text>
        </View>
      ) : (
        <View style={{ alignItems: 'center', backgroundColor: C.card, borderRadius: 20, padding: 18 }}>
          <Text style={{ color: C.text, fontSize: 26, fontWeight: '900' }}>{t('Practice room')}</Text>
          <Text style={{ color: C.dim, marginTop: 4, textAlign: 'center' }}>{t('Bots pick at random and guess right about half the time.')}</Text>
        </View>
      )}

      <Text style={{ color: C.dim, fontWeight: '800' }}>{t('MODE')}</Text>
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
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: C.dim, fontWeight: '800' }}>
              {t('DECKS · {n} of {total}', { n: builtIn.length, total: CATEGORIES.length })}
            </Text>
            <Pressable onPress={() => setAll(builtIn.length < CATEGORIES.length)} hitSlop={10}>
              <Text style={{ color: C.accent2, fontWeight: '800' }}>{builtIn.length < CATEGORIES.length ? t('Select all') : t('Clear')}</Text>
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {CATEGORIES.map((c) => {
              const on = cats.includes(c);
              return (
                <Pressable
                  key={c}
                  onPress={() => toggleCat(c)}
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 14,
                    borderRadius: 999,
                    backgroundColor: on ? C.accent2 : C.card,
                  }}
                >
                  <Text style={{ color: on ? C.bg : C.dim, fontWeight: '800' }}>{deckLabel(c)}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={{ color: C.dim, fontWeight: '800' }}>{t('YOUR DECKS')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {mine.map((d) => {
              const on = cats.includes(d.id);
              return (
                <Pressable
                  key={d.id}
                  onPress={() => toggleCat(d.id)}
                  style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999, backgroundColor: on ? C.lime : C.card }}
                >
                  <Text style={{ color: on ? C.bg : C.dim, fontWeight: '800' }}>{d.name}</Text>
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => router.push('/decks')}
              style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999, borderWidth: 2, borderStyle: 'dashed', borderColor: C.dim }}
            >
              <Text style={{ color: C.dim, fontWeight: '800' }}>{canMakeCustomDecks(owned) ? t('+ New deck') : t('+ Your own photos (4cast+)')}</Text>
            </Pressable>
          </View>
          {short && (
            <Text style={{ color: C.dim, fontSize: 12 }}>{t('A few questions from other decks will top up the game.')}</Text>
          )}
        </>
      )}

      <Text style={{ color: C.dim, fontWeight: '800' }}>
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
            <Text style={{ color: C.text, fontWeight: '700', marginTop: 4 }} numberOfLines={1}>
              {p.name}
            </Text>
            {p.isHost && <Text style={{ color: C.gold, fontSize: 11, fontWeight: '800' }}>{t('HOST')}</Text>}
            {p.away && <Text style={{ color: C.dim, fontSize: 11, fontWeight: '800' }}>{t('AWAY')}</Text>}
          </Pressable>
        ))}
      </View>

      <View style={{ flex: 1 }} />
      {isHost ? (
        <>
          {err && <Text style={{ color: C.dim, textAlign: 'center' }}>{t(err)}</Text>}
          <Button title={t('Start game')} onPress={start} disabled={!!err} busy={busy} />
        </>
      ) : (
        <Text style={{ color: C.dim, textAlign: 'center', fontSize: 16 }}>{t('Waiting for the host to start…')}</Text>
      )}
      <Button title={t('Leave')} kind="ghost" onPress={leave} />
    </Screen>
  );
}
