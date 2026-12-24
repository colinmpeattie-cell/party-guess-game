import { t } from '../i18n/index.ts';
import { useEffect, useState } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import type { Player, RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { bestAtKnowing, knowsPct, standings } from '../game/highlights.ts';
import { myPicks, setGame } from '../backend/store.ts';
import { useReviewPrompt } from '../backend/review.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { Confetti } from '../ui/Confetti.tsx';
import { Meter } from '../ui/DrainBar.tsx';
import { Leaderboard } from '../ui/Leaderboard.tsx';
import { Plate } from '../ui/Plate.tsx';
import { Screen } from '../ui/Screen.tsx';
import { ShareButton } from '../ui/ShareCard.tsx';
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

  const { width, height } = useWindowDimensions();
  const w = Math.min(width, MAX_W);
  const small = height < 700;
  const landed = useAfter(WINNER_AT);
  useFeelAt('win', WINNER_AT);
  useEffect(() => {
    playEnding(true);
    return () => playEnding(false);
  }, []);
  const knower = bestAtKnowing(s, me.id);
  // Someone who ran out of time on all their picks was never guessed about.
  const asked = s.questions.some((q) => q.driverId === me.id && !q.dropped && q.results);
  // A win, or being known really well, is a happy moment to ask for a rating.
  const [shared, setShared] = useState(false);
  useReviewPrompt(landed && !shared && (me.rank === 1 || (knower?.pct ?? 0) >= 75));
  const title = winners.length > 1 ? t('{names} tie!', { names: winners.map((x) => x.name).join(' & ') }) : t('{name} wins!', { name: winners[0]!.name });

  return (
    <Screen
      scroll
      title={t('Results')}
      style={{ gap: 12, paddingTop: 10 }}
      footer={
        <>
          {asked && (
            <Txt size={16} center>
              {knower ? t('{name} got you right {pct}% of the time. Can anyone beat that?', { name: knower.player.name, pct: knower.pct }) : t('Nobody has figured you out yet. Who will?')}
            </Txt>
          )}
          {isHost ? (
            <Button title={t('Play again')} onPress={again} busy={busy} />
          ) : (
            <Txt c={C.dim} center>
              {t('Stay here if the host starts another game.')}
            </Txt>
          )}
          <ShareButton s={s} meId={game.playerId} onOpen={() => setShared(true)} />
          <Button title={t('Back to home')} kind="ghost" onPress={home} />
        </>
      }
    >
      {other ? (
        <>
          <View style={{ flexDirection: 'row', gap: 14, justifyContent: 'center', marginBottom: 4, zIndex: 1 }}>
            {landed && <Confetti rx={w * 0.46} ry={80} />}
            <Enter x={-w / 2} turn={-30}>
              <Avatar avatar={me.avatar} size={small ? 84 : 116} />
            </Enter>
            <Enter x={w / 2} turn={30}>
              <Avatar avatar={other.avatar} size={small ? 84 : 116} />
            </Enter>
          </View>
          <Knows at={THIRD_AT} label={t('You know {name}', { name: other.name })} pct={knowsPct(s, me.id, other.id) ?? 0} color={C.up} />
          <Knows at={SECOND_AT} label={t('{name} knows you', { name: other.name })} pct={knowsPct(s, other.id, me.id) ?? 0} color={C.action} />
          <Enter delay={WINNER_AT} scale={2} spring={POP}>
            <Txt f="l" size={26} center lines={1}>
              {winners.length > 1 ? t('Tied on points!') : t('{name} wins on points', { name: winners[0]!.name })}
            </Txt>
          </Enter>
          <Enter delay={WINNER_AT + 450} y={120}>
            <Leaderboard players={s.players} meId={game.playerId} animate={false} showCallout={false} />
          </Enter>
        </>
      ) : (
        <>
          <View style={{ minHeight: 48, justifyContent: 'center', zIndex: 1 }}>
            {landed && <Confetti rx={w * 0.5} ry={170} />}
            <Enter delay={WINNER_AT} scale={2.4} spring={POP}>
              <Txt f="l" size={fitSize(title, w - 48, 1, 40, 22)} c={C.action} center lines={1}>
                {title}
              </Txt>
            </Enter>
          </View>
          <Podium top={ranked.slice(0, 3)} height={Math.min(height * 0.42, 360)} />
          {ranked.length > 3 && (
            <Enter delay={WINNER_AT + 450} y={120}>
              <Leaderboard players={ranked.slice(3)} meId={game.playerId} animate={false} showCallout={false} />
            </Enter>
          )}
        </>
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
    { p: top[1], color: C.sky, tall: 0.34 },
    { p: top[0], color: C.yellow, tall: 0.48 },
    { p: top[2], color: C.pink, tall: 0.24 },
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
              <Enter delay={i === 1 ? 0 : at} scale={0.2} y={40} spring={POP} style={{ alignItems: 'center', gap: 2, marginBottom: 6 }}>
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
              <View style={{ height: height * tall, backgroundColor: color, borderTopLeftRadius: 20, borderTopRightRadius: 20, borderBottomLeftRadius: 12, borderBottomRightRadius: 12, alignItems: 'center', paddingTop: 6 }}>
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

/** `at`: when the percentage starts to climb. */
function Knows({ at, label, pct, color }: { at: number; label: string; pct: number; color: string }) {
  const n = useCountUp(0, pct, at, 850);
  return (
    <Enter delay={at - 400} y={60}>
      <Plate inner={{ paddingHorizontal: 18, paddingVertical: 12, gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <Txt f="m" lines={1} style={{ flexShrink: 1 }}>
            {label}
          </Txt>
          <Txt f="l" size={34} c={color}>
            {n}%
          </Txt>
        </View>
        <Meter value={n / 100} color={color} height={16} />
      </Plate>
    </Enter>
  );
}
