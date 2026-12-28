import { t } from '../i18n/index.ts';
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import Animated, { LinearTransition, ZoomOut } from 'react-native-reanimated';
import type { RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { getQuestion } from '../game/content.ts';
import { waitingOn } from '../game/highlights.ts';
import { GUESS_SECONDS, ROUND_MULTIPLIER } from '../game/rules.ts';
import { showAd } from '../backend/ads.ts';
import { adFree, useOwnership } from '../backend/purchases.ts';
import { gameNow, myPicks, useNow } from '../backend/store.ts';
import { feel, type Moment } from '../fx/feedback.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Icon } from '../ui/Badge.tsx';
import { Num, Roll } from '../ui/Num.tsx';
import { Button } from '../ui/Button.tsx';
import { OptionGrid } from '../ui/OptionGrid.tsx';
import { Question } from '../ui/Question.tsx';
import { ReportPhotos } from '../ui/ReportPhotos.tsx';
import { Screen } from '../ui/Screen.tsx';
import { useCountdown } from '../ui/Tap.tsx';
import { Txt } from '../ui/Txt.tsx';
import { Enter, Hop, POP, useAfter } from '../ui/motion.tsx';
import { C } from '../ui/theme.ts';

const INTRO_MS = 2500;

/** Time left to pick. On its own, so the cards aren't redrawn on every tick. */
function Clock({ endsAt }: { endsAt: number }) {
  const secs = Math.max(0, Math.ceil((endsAt - useNow(250)) / 1000));
  return (
    <Num size={18}>{`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`}</Num>
  );
}

/** Pre-round selection: each player privately locks the answers to the questions they drive this round. */
export function Selection({ game, s }: { game: GameBackend; s: RoomState }) {
  // Nothing is chosen until the player taps, so the first picture can't be locked in by accident.
  const [page, setPage] = useState<number | null>(null);
  // Locked in on this phone, while the server hears about it.
  const [sent, setSent] = useState<readonly number[]>([]);

  const mine = s.questions.filter((q) => q.round === s.round && q.driverId === game.playerId);
  const todo = mine.filter((q) => !q.locked && !sent.includes(q.idx));
  const current = todo[0];
  const waiting = waitingOn(s).filter((p) => p.id !== game.playerId);

  // Time is nearly up, and there is still something to pick.
  useCountdown(s.phaseEndsAt, !!current);

  // A short intro card at the start of each round.
  const [introLeft] = useState(() => INTRO_MS - (gameNow() - s.phaseStartedAt));
  const intro = !useAfter(introLeft);
  const owned = useOwnership();
  const noAds = s.adFree || adFree(owned);
  useEffect(() => {
    // A phone that comes back in the middle of picking gets the plain one.
    feel(introLeft > 0 ? (`round${s.round}` as Moment) : 'move');
    // Between rounds, with the whole minute to pick still ahead. A phone that comes back later skips it.
    if (s.round > 1 && introLeft > 0 && !noAds) showAd();
    // Once per round, as it starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const drops = s.game === 'onehastogo';

  const pick = (i: number) => {
    setPage(i);
    feel('tap');
  };

  const lock = async () => {
    if (!current || page === null) return;
    const { round, idx } = current;
    const key = `${round}:${idx}`;
    // The next question comes up right away.
    setSent((all) => [...all, idx]);
    setPage(null);
    myPicks.set(key, page);
    feel(todo.length === 1 ? 'ready' : 'lock');
    try {
      await game.lockPick(round, idx, page);
    } catch (e: any) {
      // An earlier try got through, only its answer was lost.
      if (/Already locked/.test(e.message)) return;
      // It never counted, so the question comes back.
      myPicks.delete(key);
      setSent((all) => all.filter((i) => i !== idx));
      setPage(null);
      Alert.alert(t('Could not lock that in'), t(e.message ?? String(e)));
    }
  };

  const clock = <Clock endsAt={s.phaseEndsAt} />;

  if (intro) {
    // One Has to Go asks the same way in every round. Only the clock gets harder.
    const blurb = drops
      ? [t('Just to warm up'), t('Less time to guess'), t('Really know them? Be quick')][s.round - 1]
      : [t('Easy ones to warm up'), t('Getting narrower'), t('Really know them? Fast and specific')][s.round - 1];
    return (
      <Screen style={{ alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <Enter y={-60}>
          <Txt f="m" size={26}>
            {t('Round {n}', { n: s.round })}
          </Txt>
        </Enter>
        <Enter delay={150} scale={2.6} spring={POP}>
          <Txt f="l" size={120} c={C.ink}>
            {ROUND_MULTIPLIER[s.round - 1]}x
          </Txt>
        </Enter>
        <Enter delay={420} y={30}>
          <Txt f="m" center>
            {t('points · {s} second guesses', { s: GUESS_SECONDS[s.round - 1]! })}
          </Txt>
        </Enter>
        <Enter delay={560} y={30}>
          <Txt size={17} c={C.dim} center>
            {blurb}
          </Txt>
        </Enter>
      </Screen>
    );
  }

  if (!current) {
    return (
      <Screen title={t('Round {n}', { n: s.round })} right={clock} style={{ alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <Enter scale={2.4} turn={-25} spring={POP}>
          <Icon name="lock" size={96} c={C.ink} />
        </Enter>
        <Enter delay={120} y={24}>
          <Txt f="m" size={26} center>
            {t('You’re locked in')}
          </Txt>
        </Enter>
        {waiting.length > 0 && (
          <>
            <Txt size={17} center>
              {t('Waiting on {names}', { names: waiting.map((p) => p.name).join(', ') })}
            </Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
              {waiting.map((p, i) => (
                // Each one hops until that player is done, then pops out.
                <Animated.View key={p.id} layout={LinearTransition.duration(220)} exiting={ZoomOut.duration(180)}>
                  <Hop delay={300 + i * 130}>
                    <Avatar avatar={p.avatar} size={52} />
                  </Hop>
                </Animated.View>
              ))}
            </View>
          </>
        )}
        <Txt c={C.dim} center style={{ marginTop: 8 }}>
          {t('Anything not picked in time gets skipped.')}
        </Txt>
      </Screen>
    );
  }

  const meta = getQuestion(current.questionId);
  return (
    <Screen
      left={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Txt f="m" size={18} c={C.dim} lines={1}>
            {t('Pick')}
          </Txt>
          <Roll n={mine.length - todo.length + 1} of={mine.length} size={18} />
        </View>
      }
      right={clock}
      style={{ paddingHorizontal: 0, paddingTop: 0, paddingBottom: 0, gap: 12 }}
      footer={
        <Button
          title={page === null ? t(drops ? 'Pick one to drop' : 'Pick your answer') : t(drops ? 'Drop {label}' : "That's me: {label}", { label: meta.options[page]!.label })}
          // Not handed to the button to wait for: the next pick may come before the server answers this one.
          onPress={() => void lock()}
          sound={null}
          disabled={page === null}
        />
      }
    >
      <Enter key={`q-${current.idx}`} y={-28}>
        <Question text={meta.pick} />
      </Enter>
      <OptionGrid key={current.idx} options={meta.options} selected={page} onPick={pick} dimOthers={page !== null} drops={drops} />
      <ReportPhotos questionId={current.questionId} />
    </Screen>
  );
}
