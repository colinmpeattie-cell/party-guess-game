import { t } from '../i18n/index.ts';
import { useEffect, useRef, useState } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Linking from 'expo-linking';
import QRCode from 'react-native-qrcode-svg';
import { asksQuestions, gameInfo, roomGames, type RoomGameId } from '../games/list.ts';
import { dropsRunShort, pickDrops } from '../games/onehastogo/questions.ts';
import { SETUPS } from '../games/setups.ts';
import type { Mode, RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { startError } from '../game/engine.ts';
import { customDecks, pickGameQuestions, questionsAvailable } from '../game/content.ts';
import { GAME_CATEGORIES } from '../game/decks.ts';
import { MIN_PLAYERS, QUESTIONS_PER_ROUND } from '../game/rules.ts';
import { useCategories } from '../backend/categories.ts';
import { adFree, canWriteQuestions, useOwnership } from '../backend/purchases.ts';
import { startAds } from '../backend/ads.ts';
import { loadRecent, rememberPlayed, rememberQuestions, setGame } from '../backend/store.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { invite } from '../ui/links.ts';
import { Button } from '../ui/Button.tsx';
import { CategoryCover, PackCover } from '../ui/Cover.tsx';
import { GameArtView, GameTile } from '../ui/GameTile.tsx';
import { Roll } from '../ui/Num.tsx';
import { Plate } from '../ui/Plate.tsx';
import { BarLink, Screen } from '../ui/Screen.tsx';
import { Segmented } from '../ui/Segmented.tsx';
import { Sheet } from '../ui/Sheet.tsx';
import { HostAway } from '../ui/HostAway.tsx';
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
  const { width, height } = useWindowDimensions();
  const coverW = Math.floor((Math.min(width, MAX_W) - 2 * GUTTER - 24) / 4);
  // The new mode shows at once; the server's answer follows.
  const [asked, setAsked] = useState<{ from: Mode; to: Mode } | null>(null);
  const mode = asked && asked.from === s.mode ? asked.to : s.mode;
  const changeMode = (to: Mode) => {
    setAsked({ from: s.mode, to });
    game.setMode(to).catch((e) => {
      setAsked(null);
      Alert.alert(t('Could not change mode'), t(e.message));
    });
  };
  // Games that go by steps have no categories, and play with however many are here.
  const asks = asksQuestions(s.game);
  const info = gameInfo(s.game);
  const others = roomGames(s.builtIn).filter((g) => g.id !== s.game);
  const { pick } = useLocalSearchParams<{ pick?: string }>();
  const [choosing, setChoosing] = useState(isHost && pick === '1');
  useEffect(() => {
    if (pick) router.setParams({ pick: undefined });
  }, [pick]);
  const changeGame = (to: RoomGameId) => {
    setChoosing(false);
    game.setGame(to).catch((e) => Alert.alert(t('Could not change the game'), t(e.message)));
  };
  const missing = asks ? GAME_CATEGORIES - playing.length : 0;
  const drops = s.game === 'onehastogo';
  const short = drops ? dropsRunShort(playing) : questionsAvailable(playing, canWrite) < 8;
  const here = s.players.filter((p) => !p.away);
  // Phones that wandered off don't count toward the player minimum.
  const err = startError({ ...s, mode, players: here });
  // Until enough people are in, the thing to do is invite them, not start.
  const alone = here.length < (asks ? MIN_PLAYERS[mode] : info.min);
  const joinUrl = Linking.createURL('join', { queryParams: { code: s.code } });

  const start = async () => {
    setBusy(true);
    try {
      if (!asks) {
        const setup = SETUPS[s.game];
        if (!setup) throw new Error('That game is not ready yet.');
        const { send, remember } = setup({ ...s, players: here }, await loadRecent());
        await game.startPlay(send, adFree(owned));
        rememberQuestions(remember);
        return;
      }
      const recent = await loadRecent();
      const ids = drops ? pickDrops(playing, recent, s.builtIn) : pickGameQuestions(playing, recent, QUESTIONS_PER_ROUND, canWrite, s.builtIn);
      await game.startGame(ids, adFree(owned));
      rememberQuestions(ids);
      rememberPlayed(playing);
    } catch (e: any) {
      feel('nope');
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

  // A pop for each player who walks in, and a falling one for each who leaves.
  const were = useRef(s.players.length);
  useEffect(() => {
    if (s.players.length > were.current) feel('pop');
    if (s.players.length < were.current) feel('left');
    were.current = s.players.length;
  }, [s.players.length]);

  const leave = () => {
    setGame(null);
    router.replace('/');
  };

  const max = asks && mode === 'duos' ? 2 : info.max;
  const note = err ? t(err) : missing > 0 ? t(missing === 1 ? 'Pick 1 more category' : 'Pick {n} more categories', { n: missing }) : '';

  // Who is in matters most, so on a short phone the players go above the settings instead of below the edge.
  const low = height < 740;
  const players = (
    <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Txt f="m" size={20}>
          {t('Players')}
        </Txt>
        <Roll n={s.players.length} of={max} size={17} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 }}>
        {s.players.map((p, i) => (
          <Animated.View key={p.id} layout={LinearTransition.duration(220)} style={{ width: '25%' }}>
            <Enter delay={i * 60} scale={0.2} spring={POP}>
              <Tap
                disabled={!isHost || p.isHost}
                onLongPress={() => removeAsk(p.id, p.name)}
                onPress={() => removeAsk(p.id, p.name)}
                style={{ alignItems: 'center', gap: 4, opacity: p.away ? 0.5 : 1 }}
              >
                <Avatar avatar={p.avatar} size={64} ring={p.id === game.playerId ? C.ink : undefined} />
                <Txt f="m" size={16} lines={1} c={C.ink} center style={{ maxWidth: '96%' }}>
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
    </>
  );

  return (
    <Screen
      scroll
      title={t('Lobby')}
      right={<BarLink title={t('Leave')} onPress={leave} />}
      style={{ gap: 16 }}
      footer={
        isHost ? (
          <>
            {!!note && (
              <Txt c={C.dim} center>
                {note}
              </Txt>
            )}
            {alone ? (
              <Button title={t('Invite friends')} onPress={() => invite(s.code)} />
            ) : (
              <Button title={t('Start game')} onPress={start} disabled={!!err || missing > 0} busy={busy} />
            )}
          </>
        ) : (
          <HostAway
            game={game}
            s={s}
            waiting={
              <Txt size={17} center style={{ paddingVertical: 16 }}>
                {t('Waiting for the host to start…')}
              </Txt>
            }
          />
        )
      }
    >
      <Enter y={-50}>
        <Plate inner={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, gap: 12 }}>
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
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          {!(isHost && alone) && s.players.length < max && <Button title={t('Invite friends')} kind="secondary" small style={{ flex: 1 }} onPress={() => invite(s.code)} />}
          <Button title={t('How to play')} kind="ghost" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/how', params: { game: s.game } })} />
        </View>
      </Enter>

      {low && players}

      {(others.length > 0 || !asks) && (
        <Tap disabled={!isHost || !others.length} onPress={() => setChoosing(true)} accessibilityRole="button" accessibilityLabel={`${info.name}. ${t(info.line)}`} squeeze={0.97}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, padding: 6, paddingRight: 12 }}>
            <View style={{ width: 104 }}>
              <GameArtView art={info.art} height={64} />
            </View>
            <View style={{ flex: 1 }}>
              <Txt f="m" size={20} lines={1}>
                {info.name}
              </Txt>
              <Txt size={14} c={C.dim} lines={2} style={{ lineHeight: 18 }}>
                {t(info.line)}
              </Txt>
            </View>
            {isHost && others.length > 0 && (
              <Txt f="m" size={16}>
                {t('Change')}
              </Txt>
            )}
          </View>
        </Tap>
      )}
      {choosing && (
        <Sheet close={() => setChoosing(false)}>
          <Txt f="m" size={24}>
            {t('Pick a game')}
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {others.map((g) => (
              <GameTile key={g.id} game={g} onPress={() => changeGame(g.id)} />
            ))}
          </View>
        </Sheet>
      )}

      {isHost && asks && (
        <Segmented
          value={mode}
          onChange={(m) => m !== mode && changeMode(m)}
          options={[
            { value: 'party', label: t('Party'), sub: t('3 to 8') },
            { value: 'duos', label: t('Duos'), sub: t('2 players') },
          ]}
        />
      )}

      {isHost && asks && (
        <View style={{ gap: 12 }}>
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
                return own ? <PackCover key={c} deck={own} width={coverW} order={i + 4} /> : <CategoryCover key={c} name={c} width={coverW} order={i + 4} />;
              })}
            </Tap>
          )}
          {s.builtIn && <Txt c={C.dim}>{t('This room plays only our own decks.')}</Txt>}
          {!missing && short && <Txt c={C.dim}>{t('A few questions from other decks will top up the game.')}</Txt>}
        </View>
      )}

      {!low && players}
    </Screen>
  );
}
