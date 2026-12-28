import { t } from '../i18n/index.ts';
import { useEffect, useState } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { gameInfo, roomGames } from '../games/list.ts';
import { SCREENS } from '../games/screens.tsx';
import type { Player, RoomState } from '../game/types.ts';
import { getQuestion } from '../game/content.ts';
import type { GameBackend } from '../backend/types.ts';
import { bestAtKnowing, knowsCount, partner, standings } from '../game/highlights.ts';
import { myPicks, setGame } from '../backend/store.ts';
import { countGame } from '../backend/rewards.ts';
import { count } from '../backend/stats.ts';
import { useReviewPrompt } from '../backend/review.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { Confetti } from '../ui/Confetti.tsx';
import { Num } from '../ui/Num.tsx';
import { PlusCard } from '../ui/PlusCard.tsx';
import { Leaderboard } from '../ui/Leaderboard.tsx';
import { Stage } from '../ui/OptionCard.tsx';
import { Screen } from '../ui/Screen.tsx';
import { RewardCard } from '../ui/RewardCard.tsx';
import { ShareButton } from '../ui/ShareCard.tsx';
import { HostAway } from '../ui/HostAway.tsx';
import { Txt, fitSize } from '../ui/Txt.tsx';
import { C, GUTTER, MAX_W } from '../ui/theme.ts';
import { useReducedMotion } from 'react-native-reanimated';
import { Enter, POP, useAfter, useCountUp } from '../ui/motion.tsx';
import { playEnding } from '../fx/feedback.ts';
import { useFeelAt } from '../ui/Tap.tsx';

// ending.wav leads and the screen follows: third place, second, a hush, then the winner.
const THIRD_AT = 1300;
const SECOND_AT = 3500;
const WINNER_AT = 7000;
const CUP = require('../../assets/ui/trophy.webp');
const CUP_STILL = require('../../assets/ui/trophy-still.webp');

/** The sway is rendered into the picture (scripts/art/trophy3d.py). */
function Trophy({ size }: { size: number }) {
  const calm = useReducedMotion();
  return <Image source={calm ? CUP_STILL : CUP} placeholder={CUP_STILL} placeholderContentFit="contain" style={{ width: size, height: size }} contentFit="contain" useAppleWebpCodec={false} />;
}

export function Final({ game, s }: { game: GameBackend; s: RoomState }) {
  const ranked = standings(s.players);
  const winners = ranked.filter((p) => p.rank === 1);
  const me = s.players.find((p) => p.id === game.playerId)!;
  const other = partner(s, game.playerId);

  const screens = SCREENS[s.game];
  const End = screens?.endsAsTeam?.(s) === false ? undefined : screens?.End;
  const more = roomGames(s.builtIn).length > 1;
  const isHost = s.hostId === game.playerId;
  const [busy, setBusy] = useState(false);
  // The room goes back to the lobby either way, with the list of games open if they want another.
  const again = async (another = false) => {
    setBusy(true);
    try {
      myPicks.clear();
      if (another) router.setParams({ pick: '1' });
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

  const { width, height } = useWindowDimensions();
  const w = Math.min(width, MAX_W);
  const small = height < 700;
  const landed = useAfter(WINNER_AT);
  useFeelAt('win', WINNER_AT);
  useEffect(() => {
    playEnding(true);
    return () => playEnding(false);
  }, []);
  const gameId = `${s.code} ${s.questions.map((q) => q.questionId).join(' ')}${s.phaseStartedAt && !s.questions.length ? s.phaseStartedAt : ''}`;
  const real = game.kind === 'online';
  const others = s.players.filter((p) => p.id !== me.id).map((p) => p.name).join('\n');
  useEffect(() => {
    if (!real) return;
    countGame(gameId, others.split('\n')).then((isNew) => {
      if (isNew) count('finished');
    });
  }, [real, gameId, others]);
  const knower = bestAtKnowing(s, me.id);
  // Someone who ran out of time on all their picks was never guessed about.
  const asked = s.questions.some((q) => q.driverId === me.id && !q.dropped && q.results);
  // A win, or being known really well, is a happy moment to ask for a rating.
  const [shared, setShared] = useState(false);
  useReviewPrompt(landed && !shared && (me.rank === 1 || (knower?.pct ?? 0) >= 75));
  const title = winners.length > 1 ? t('{names} tie!', { names: winners.map((x) => x.name).join(' & ') }) : t('{name} wins!', { name: winners[0]!.name });

  const winner = winners[0]!;
  const duoTitle = other && (winners.length > 1 ? t('Tied on points!') : t('{name} knows {other} better', { name: winner.name, other: (winner.id === me.id ? other : me).name }));
  const headline = small ? 44 : 52;

  const tease = asked && !other && (
    <Txt size={16} center>
      {knower ? t('{name} got you right {pct}% of the time. Can anyone beat that?', { name: knower.player.name, pct: knower.pct }) : t('Nobody has figured you out yet. Who will?')}
    </Txt>
  );

  return (
    <Screen
      scroll
      title={s.game === 'onehastogo' ? gameInfo(s.game).name : t('Results')}
      style={{ gap: 12, paddingTop: 12 }}
      footer={
        <>
          {!small && tease}
          {isHost ? (
            <Button title={t('Play again')} onPress={() => again()} busy={busy} />
          ) : (
            <HostAway
              game={game}
              s={s}
              waiting={
                <Txt c={C.dim} center>
                  {t('Stay here if the host starts another game.')}
                </Txt>
              }
            />
          )}
          {/* Side by side on a short phone, so the podium has room. */}
          <View style={small ? { flexDirection: 'row', gap: 8 } : { gap: 8 }}>
            <View style={{ flexDirection: 'row', gap: 8, flex: small ? 2 : undefined }}>
              <ShareButton s={s} meId={game.playerId} onOpen={() => setShared(true)} small style={{ flex: 1 }} />
              {isHost && more && <Button title={t('Another game')} kind="secondary" small onPress={() => again(true)} disabled={busy} style={{ flex: 1 }} />}
            </View>
            <Button title={t('Back to home')} kind="ghost" onPress={home} style={small ? { flex: 1 } : undefined} />
          </View>
        </>
      }
    >
      {End ? (
        <End s={s} meId={game.playerId} />
      ) : other ? (
        <>
          <View style={{ minHeight: headline * 2.9, justifyContent: 'flex-end', zIndex: 1 }}>
            {landed && <Confetti rx={w * 0.5} ry={170} />}
            <Enter delay={WINNER_AT} scale={1.6} spring={POP}>
              <Txt f="l" size={headline}>
                {duoTitle}
              </Txt>
            </Enter>
          </View>
          {/* The one who knows less comes first and the winner last, so the room can guess. */}
          <View style={{ marginHorizontal: -GUTTER, gap: 8 }}>
            {ranked.map((p, i) => (
              <Knows key={p.id} at={i === 0 && winners.length === 1 ? SECOND_AT : THIRD_AT} p={p} other={p.id === me.id ? other : me} s={s} won={landed && p.rank === 1} wide={i === 0} />
            ))}
          </View>
          {landed && <Misses s={s} me={me} other={other} />}
        </>
      ) : (
        <>
          <View style={{ minHeight: 48, justifyContent: 'center', zIndex: 1 }}>
            {landed && <Confetti rx={w * 0.5} ry={170} />}
            <Enter delay={WINNER_AT} scale={2.4} spring={POP}>
              <Txt f="l" size={fitSize(title, w - 48, 1, 40, 22)} c={C.ink} center lines={1}>
                {title}
              </Txt>
            </Enter>
          </View>
          <Podium top={ranked.slice(0, 3)} height={Math.min(height * 0.42, 360)} />
          {small && landed && tease}
          {ranked.length > 3 && (
            <Enter delay={WINNER_AT + 450} y={120}>
              <Leaderboard players={ranked.slice(3)} meId={game.playerId} animate={false} showCallout={false} />
            </Enter>
          )}
        </>
      )}
      {landed && (
        <Enter delay={900} y={60} style={{ gap: 12 }}>
          <RewardCard />
          <PlusCard />
        </Enter>
      )}
    </Screen>
  );
}

/** The top three on their steps. Third comes in first and the winner last; the cup keeps the top step until then. */
function Podium({ top, height }: { top: Player[]; height: number }) {
  const { width } = useWindowDimensions();
  const step = (Math.min(width, MAX_W) - 2 * GUTTER - 16) / 3;
  const won = useAfter(WINNER_AT);
  const places = [
    { p: top[1], color: C.surface, tall: 0.34 },
    { p: top[0], color: C.pop, tall: 0.48 },
    { p: top[2], color: C.surface, tall: 0.24 },
  ];
  const face = Math.min(step * 0.84, height * 0.32);
  return (
    <View style={{ height, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 8 }}>
      {places.map(({ p, color, tall }, i) => {
        if (!p) return null;
        const at = p.rank === 1 || i === 1 ? WINNER_AT : i === 0 ? SECOND_AT : THIRD_AT;
        return (
          <View key={p.id} style={{ width: step }}>
            {i === 1 && !won && (
              <Enter delay={250} y={-height} style={{ alignItems: 'center' }}>
                <Trophy size={Math.min(step * 1.1, height * 0.42)} />
              </Enter>
            )}
            {(i !== 1 || won) && (
              <Enter delay={i === 1 ? 0 : at} scale={0.2} y={40} spring={POP} style={{ alignItems: 'center', gap: 2, marginBottom: 8 }}>
                <Avatar avatar={p.avatar} size={i === 1 ? face * 1.12 : face} />
                {i === 1 && (
                  <View style={{ position: 'absolute', right: -4, top: face * 0.6 }}>
                    <Trophy size={step * 0.5} />
                  </View>
                )}
                <Txt f="m" size={18} center lines={1} style={{ width: step }}>
                  {p.name}
                </Txt>
              </Enter>
            )}
            <Enter delay={i * 80} y={height * tall}>
              <View style={{ height: height * tall, backgroundColor: color, alignItems: 'center', paddingTop: 8 }}>
                <Txt f="l" size={34}>
                  {p.rank}
                </Txt>
                <Enter delay={at + 200} y={10}>
                  <Txt f="m" size={16} center lines={1}>
                    {p.score.toLocaleString()}
                  </Txt>
                </Enter>
              </View>
            </Enter>
          </View>
        );
      })}
    </View>
  );
}

/** One of the two players: how often they knew the other, and their points. `at`: when the points start to climb. */
function Knows({ at, p, other, s, won, wide }: { at: number; p: Player; other: Player; s: RoomState; won: boolean; wide: boolean }) {
  const n = useCountUp(0, p.score, at, 850);
  const { right, total } = knowsCount(s, p.id, other.id);
  const small = useWindowDimensions().height < 700;
  return (
    <Enter delay={at - 400} x={-300}>
      <View style={{ width: wide ? '100%' : '88%', backgroundColor: won ? C.pop : C.surface, flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: GUTTER, paddingVertical: small ? 8 : 12 }}>
        <Avatar avatar={p.avatar} size={small ? 76 : 104} />
        <View style={{ flex: 1 }}>
          <Txt f="m" size={24} lines={1}>
            {p.name}
          </Txt>
          <Num f="l" size={small ? 38 : 48}>{n.toLocaleString()}</Num>
          <Txt size={16}>{t('{right} of {total} right', { right, total })}</Txt>
        </View>
      </View>
    </Enter>
  );
}

/** The questions the two got wrong about each other, with what was really picked. */
function Misses({ s, me, other }: { s: RoomState; me: Player; other: Player }) {
  const rows = s.questions.flatMap((q) => {
    const [picker, guesser] = q.driverId === me.id ? [me, other] : [other, me];
    const r = q.dropped ? undefined : q.results?.[guesser.id];
    const meta = getQuestion(q.questionId);
    if (!r || r.correct || q.answer === null || q.answer === undefined || !meta) return [];
    return [{ key: `${q.round}-${q.idx}`, picker, guesser, right: meta.options[q.answer]!, guess: r.choice === null ? null : meta.options[r.choice]! }];
  });
  if (!rows.length) return null;
  return (
    <Enter delay={450} y={60} style={{ gap: 12, paddingTop: 8 }}>
      <Txt f="m" size={22}>
        {t('Where you got it wrong')}
      </Txt>
      {rows.map((r) => (
        <View key={r.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <View style={{ width: 74, height: 82 }}>
            <Stage art={r.right} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt>{t(s.game === 'onehastogo' ? '{name} dropped {answer}' : '{name} picked {answer}', { name: r.picker.name, answer: r.right.label })}</Txt>
            <Txt size={15}>{r.guess ? t('{name} guessed {answer}', { name: r.guesser.name, answer: r.guess.label }) : t('{name} ran out of time', { name: r.guesser.name })}</Txt>
          </View>
        </View>
      ))}
    </Enter>
  );
}
