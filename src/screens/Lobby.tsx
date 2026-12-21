import { t } from '../i18n/index.ts';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import QRCode from 'react-native-qrcode-svg';
import type { RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { startError } from '../game/engine.ts';
import { CATEGORIES, FREE_CATEGORIES, customDecks, deckLabel, getDeckVersion, hasDeck, packOf, pickGameQuestions, questionsAvailable, subscribeDecks } from '../game/content.ts';
import { GAME_CATEGORIES } from '../game/decks.ts';
import { canMakeCustomDecks, ownsPack, useOwnership } from '../backend/purchases.ts';
import { loadCategories, loadRecent, rememberQuestions, saveCategories, setGame } from '../backend/store.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Segmented } from '../ui/Segmented.tsx';
import { C, F } from '../ui/theme.ts';

export function Lobby({ game, s }: { game: GameBackend; s: RoomState }) {
  const isHost = s.hostId === game.playerId;
  const [busy, setBusy] = useState(false);
  // The host picks exactly GAME_CATEGORIES categories; they cover all 3 rounds.
  const [cats, setCats] = useState<string[]>(() => FREE_CATEGORIES.slice(0, GAME_CATEGORIES));
  useSyncExternalStore(subscribeDecks, getDeckVersion);
  const owned = useOwnership();
  const mine = canMakeCustomDecks(owned) ? customDecks() : [];
  const locked = (c: string) => {
    const pack = packOf(c);
    return !!pack && !ownsPack(owned, pack);
  };
  const usable = (c: string) => ((CATEGORIES as readonly string[]).includes(c) ? !locked(c) : mine.some((d) => d.id === c));
  useEffect(() => {
    loadCategories().then((c) => {
      const saved = (c ?? []).filter((x) => (CATEGORIES as readonly string[]).includes(x) || hasDeck(x)).slice(-GAME_CATEGORIES);
      if (saved.length) setCats(saved);
    });
  }, []);
  // Tapping a 5th category drops the oldest pick, so the host never has to un-tap first.
  const toggleCat = (c: string) => {
    if (locked(c)) {
      router.push('/shop');
      return;
    }
    const next = cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c].slice(-GAME_CATEGORIES);
    setCats(next);
    saveCategories(next);
  };
  // Only play picks that still exist and that this host can use.
  const playing = cats.filter(usable);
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
          <Text style={{ color: C.dim, fontFamily: F.heavy }}>
            {t('CATEGORIES · {n} of {total}', { n: playing.length, total: GAME_CATEGORIES })}
          </Text>
          <Text style={{ color: C.dim, fontSize: 12, marginTop: -10 }}>{t('Pick 4 for the whole game.')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {[...CATEGORIES.filter((c) => !locked(c)), ...CATEGORIES.filter(locked)].map((c) => {
              const on = cats.includes(c) && !locked(c);
              const lock = locked(c);
              return (
                <Pressable
                  key={c}
                  onPress={() => toggleCat(c)}
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 14,
                    borderRadius: 999,
                    backgroundColor: on ? C.accent2 : C.card,
                    opacity: lock ? 0.55 : 1,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  {lock && <Ionicons name="lock-closed" size={13} color={C.dim} />}
                  <Text style={{ color: on ? C.bg : C.dim, fontFamily: F.heavy }}>{deckLabel(c)}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={{ color: C.text, fontFamily: F.display, fontSize: 17, letterSpacing: 0.5 }}>{t('YOUR DECKS')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {mine.map((d) => {
              const on = cats.includes(d.id);
              return (
                <Pressable
                  key={d.id}
                  onPress={() => toggleCat(d.id)}
                  style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999, backgroundColor: on ? C.lime : C.card }}
                >
                  <Text style={{ color: on ? C.bg : C.dim, fontFamily: F.heavy }}>{d.name}</Text>
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => router.push('/decks')}
              style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999, borderWidth: 2, borderStyle: 'dashed', borderColor: C.dim }}
            >
              <Text style={{ color: C.dim, fontFamily: F.heavy }}>{canMakeCustomDecks(owned) ? t('+ New deck') : t('+ Your own photos (4cast+)')}</Text>
            </Pressable>
          </View>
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
