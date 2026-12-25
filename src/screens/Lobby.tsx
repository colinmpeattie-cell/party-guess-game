import { t } from '../i18n/index.ts';
import { useEffect, useRef, useState } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import QRCode from 'react-native-qrcode-svg';
import type { RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { startError } from '../game/engine.ts';
import { customDecks, pickGameQuestions, questionsAvailable } from '../game/content.ts';
import { GAME_CATEGORIES } from '../game/decks.ts';
import { QUESTIONS_PER_ROUND } from '../game/rules.ts';
import { useCategories } from '../backend/categories.ts';
import { adFree, canWriteQuestions, useOwnership } from '../backend/purchases.ts';
import { startAds } from '../backend/ads.ts';
import { loadRecent, rememberQuestions, setGame } from '../backend/store.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { invite } from '../ui/links.ts';
import { Button } from '../ui/Button.tsx';
import { CategoryCover, PackCover } from '../ui/Cover.tsx';
import { Plate } from '../ui/Plate.tsx';
import { BarLink, Screen } from '../ui/Screen.tsx';
import { Segmented } from '../ui/Segmented.tsx';
import { Txt } from '../ui/Txt.tsx';
import { C, GUTTER, MAX_W } from '../ui/theme.ts';
import { Tap } from '../ui/Tap.tsx';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { feel } from '../fx/feedback.ts';
import { Enter, POP } from '../ui/motion.tsx';

export function Lobby({ game, s }: { game: GameBackend; s: RoomState }) {
  const isHost = s.hostId === game.playerId;
  const [busy, setBusy] = useState(false);
  const { playing } = useCategories(s.builtIn);
  const owned = useOwnership();
  const canWrite = canWriteQuestions(owned);
  const { width } = useWindowDimensions();
  const coverW = Math.floor((Math.min(width, MAX_W) - 2 * GUTTER - 24) / 4);
  const missing = GAME_CATEGORIES - playing.length;
  const short = questionsAvailable(playing, canWrite) < 8;
  // Phones that wandered off don't count toward the player minimum.
  const err = startError({ ...s, players: s.players.filter((p) => !p.away) });
  const joinUrl = Linking.createURL('join', { queryParams: { code: s.code } });

  const start = async () => {
    setBusy(true);
    try {
      const ids = pickGameQuestions(playing, await loadRecent(), QUESTIONS_PER_ROUND, canWrite, s.builtIn);
      await game.startGame(ids, adFree(owned));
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

  // The ad questions come here, before a game, never during one.
  const noAds = adFree(owned);
  useEffect(() => {
    if (!noAds) startAds();
  }, [noAds]);

  // A pop for each player who walks in.
  const here = useRef(s.players.length);
  useEffect(() => {
    if (s.players.length > here.current) feel('pop');
    here.current = s.players.length;
  }, [s.players.length]);

  const removed = !s.players.some((p) => p.id === game.playerId);

  const leave = () => {
    setGame(null);
    router.replace('/');
  };

  if (removed) {
    return (
      <Screen style={{ justifyContent: 'center', gap: 16 }}>
        <Txt f="m" size={24} center>
          {t('The host removed you from this room')}
        </Txt>
        <Button title={t('Back to home')} onPress={leave} />
      </Screen>
    );
  }

  const max = s.mode === 'duos' ? 2 : 8;
  const note = err ? t(err) : missing > 0 ? t(missing === 1 ? 'Pick 1 more category' : 'Pick {n} more categories', { n: missing }) : '';

  return (
    <Screen
      scroll
      title={t('Lobby')}
      right={<BarLink title={t('Leave')} onPress={leave} />}
      style={{ gap: 14 }}
      footer={
        isHost ? (
          <>
            {!!note && (
              <Txt c={C.dim} center>
                {note}
              </Txt>
            )}
            <Button title={t('Start game')} onPress={start} disabled={!!err || missing > 0} busy={busy} />
          </>
        ) : (
          <Txt size={17} center style={{ paddingVertical: 14 }}>
            {t('Waiting for the host to start…')}
          </Txt>
        )
      }
    >
      <Enter y={-50}>
        <Plate inner={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 12, gap: 12 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt c={C.dim}>{t('Room code')}</Txt>
            <Txt f="l" size={44} lines={1} style={{ letterSpacing: 6 }}>
              {s.code}
            </Txt>
            <Txt size={15} c={C.dim}>
              {t('Friends tap Join and type the code, or scan this.')}
            </Txt>
          </View>
          <View style={{ backgroundColor: C.surface }}>
            <QRCode value={joinUrl} size={104} color={C.ink} backgroundColor={C.surface} />
          </View>
        </Plate>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
          <Button title={t('Invite friends')} kind="secondary" small style={{ flex: 1 }} onPress={() => invite(s.code)} />
          <Button title={t('How to play')} kind="ghost" style={{ flex: 1 }} onPress={() => router.push('/how')} />
        </View>
      </Enter>

      <Segmented
        value={s.mode}
        disabled={!isHost}
        onChange={(m) => game.setMode(m).catch((e) => Alert.alert(t('Could not change mode'), t(e.message)))}
        options={[
          { value: 'party', label: t('Party'), sub: t('3 to 8') },
          { value: 'duos', label: t('Duos'), sub: t('2 players') },
        ]}
      />

      {isHost && (
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Txt f="m" size={20}>
              {t('Categories')}
            </Txt>
            <Button title={t('Select')} kind="secondary" small style={{ minWidth: 112 }} onPress={() => router.push('/categories')} />
          </View>
          {playing.length > 0 && (
            <Tap onPress={() => router.push('/categories')} accessibilityLabel={t('Categories')} style={{ flexDirection: 'row', gap: 8 }}>
              {playing.map((c, i) => {
                const own = customDecks().find((d) => d.id === c);
                return own ? <PackCover key={c} deck={own} slot={i} width={coverW} order={i + 4} /> : <CategoryCover key={c} name={c} slot={i} width={coverW} order={i + 4} />;
              })}
            </Tap>
          )}
          {s.builtIn && <Txt c={C.dim}>{t('This room plays only our own decks.')}</Txt>}
          {!missing && short && <Txt c={C.dim}>{t('A few questions from other decks will top up the game.')}</Txt>}
        </View>
      )}

      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Txt f="m" size={20}>
          {t('Players')}
        </Txt>
        <Txt size={17} c={C.link}>
          {s.players.length}/{max}
        </Txt>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 }}>
        {s.players.map((p, i) => (
          <Animated.View key={p.id} layout={LinearTransition.duration(220)} style={{ width: '25%' }}>
            <Enter delay={i * 60} scale={0.2} spring={POP}>
              <Tap
                disabled={!isHost || p.isHost}
                onLongPress={() => removeAsk(p.id, p.name)}
                onPress={() => removeAsk(p.id, p.name)}
                style={{ alignItems: 'center', gap: 3, opacity: p.away ? 0.5 : 1 }}
              >
                <Avatar avatar={p.avatar} size={64} ring={p.id === game.playerId ? C.action : undefined} />
                <Txt f="m" size={16} lines={1} c={p.id === game.playerId ? C.link : C.ink} center style={{ maxWidth: '96%' }}>
                  {p.name}
                </Txt>
                {(p.isHost || p.away) && (
                  <Txt size={15} c={C.dim}>
                    {p.away ? t('AWAY') : t('HOST')}
                  </Txt>
                )}
              </Tap>
            </Enter>
          </Animated.View>
        ))}
      </View>
      {isHost && s.players.length > 1 && (
        <Txt size={15} c={C.dim} center>
          {t('Tap someone to remove them')}
        </Txt>
      )}
    </Screen>
  );
}
