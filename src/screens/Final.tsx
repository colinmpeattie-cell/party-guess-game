import { t } from '../i18n/index.ts';
import { useState } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import type { RoomState } from '../game/types.ts';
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
import { C, MAX_W } from '../ui/theme.ts';
import { useReducedMotion } from 'react-native-reanimated';
import { Enter, POP, useAfter, useCountUp } from '../ui/motion.tsx';
import { useFeelAt } from '../ui/Tap.tsx';

/** When the winner's name lands, and when each Duos card starts counting. */
const NAME_AT = 1000;
const KNOW_AT = [700, 1700] as const;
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
  // One winner stands next to a big trophy; a tie shares a smaller one, and a crowd has no room for it.
  const face = winners.length > 2 ? Math.min(90, (w - 30) / winners.length - 8) : winners.length > 1 ? 100 : small ? 104 : 136;
  const cup = winners.length > 1 ? 110 : small ? 136 : 190;
  // The trophy drops in, the winner pops up, then the name lands with the fanfare.
  const landed = useAfter(other ? KNOW_AT[1] + 1100 : NAME_AT);
  useFeelAt('win', other ? KNOW_AT[1] + 1100 : NAME_AT);
  useFeelAt('count', KNOW_AT[0], !!other);
  useFeelAt('count', KNOW_AT[1], !!other);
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
      left={<Txt size={24}>{t('Results')}</Txt>}
      right={t('{n} pts', { n: me.score.toLocaleString() })}
      style={{ gap: 10, paddingHorizontal: 5, paddingTop: 18 }}
      footer={
        <>
          {asked && (
            <Txt size={23} c={C.gold} center>
              {knower ? t('{name} got you right {pct}% of the time. Can anyone beat that?', { name: knower.player.name, pct: knower.pct }) : t('Nobody has figured you out yet. Who will?')}
            </Txt>
          )}
          {isHost ? (
            <Button title={t('Play again')} cut={['tl', 'tr']} onPress={again} busy={busy} />
          ) : (
            <Txt c={C.dim} center>
              {t('Stay here if the host starts another game.')}
            </Txt>
          )}
          <ShareButton s={s} meId={game.playerId} onOpen={() => setShared(true)} />
          <Button title={t('Back to home')} kind="ghost" cut={['bl', 'br']} onPress={home} />
        </>
      }
    >
      {other ? (
        <>
          <View style={{ flexDirection: 'row', gap: 14, justifyContent: 'center', marginBottom: 4, zIndex: 1 }}>
            {landed && <Confetti rx={w * 0.46} ry={80} />}
            <Enter x={-w / 2} turn={-30}>
              <Avatar avatar={me.avatar} size={small ? 72 : 112} ring={C.text} />
            </Enter>
            <Enter x={w / 2} turn={30}>
              <Avatar avatar={other.avatar} size={small ? 72 : 112} ring={C.text} />
            </Enter>
          </View>
          <Knows at={KNOW_AT[0]} label={t('You know {name}', { name: other.name })} pct={knowsPct(s, me.id, other.id) ?? 0} color={C.lime} />
          <Knows at={KNOW_AT[1]} label={t('{name} knows you', { name: other.name })} pct={knowsPct(s, other.id, me.id) ?? 0} color={C.sky} />
          <Enter delay={KNOW_AT[1] + 1100} scale={2} spring={POP}>
            <Txt f="m" size={30} c={C.gold} center lines={1}>
              {winners.length > 1 ? t('Tied on points!') : t('{name} wins on points', { name: winners[0]!.name })}
            </Txt>
          </Enter>
        </>
      ) : (
        <>
          <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center', zIndex: 1 }}>
            {landed && <Confetti rx={w * 0.5} ry={140} />}
            {winners.map((x, i) => (
              <Enter key={x.id} delay={550 + i * 110} scale={0.1} turn={-20} spring={POP}>
                <Avatar avatar={x.avatar} size={face} ring={C.gold} />
              </Enter>
            ))}
            {winners.length < 3 && (
              <Enter delay={150} y={-height * 0.4}>
                <Trophy size={cup} />
              </Enter>
            )}
          </View>
          <Enter delay={NAME_AT} scale={2.6} spring={POP} style={{ marginBottom: 4 }}>
            <Txt f="l" size={fitSize(title, w - 24, 1, 56, 24)} c={C.gold} center lines={1}>
              {title}
            </Txt>
          </Enter>
        </>
      )}
      <Enter delay={other ? KNOW_AT[1] + 1400 : NAME_AT + 450} y={120}>
        <Leaderboard players={s.players} meId={game.playerId} animate={false} showCallout={false} />
      </Enter>
    </Screen>
  );
}

/** `at`: when the percentage starts to climb. */
function Knows({ at, label, pct, color }: { at: number; label: string; pct: number; color: string }) {
  const n = useCountUp(0, pct, at, 850);
  return (
    <Enter delay={at - 400} y={60}>
      <Plate cut={['tl', 'br']} inner={{ paddingHorizontal: 18, paddingVertical: 12, gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <Txt f="m" lines={1} style={{ flexShrink: 1 }}>
            {label}
          </Txt>
          <Txt f="l" size={46} c={color}>
            {n}%
          </Txt>
        </View>
        <Meter value={n / 100} color={color} height={24} />
      </Plate>
    </Enter>
  );
}
