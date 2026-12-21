import { t } from '../i18n/index.ts';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, Text, View, useWindowDimensions } from 'react-native';
import type { Player, RoomState, RoundQuestion } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { getQuestion, guessText, type Question } from '../game/content.ts';
import { currentQuestion } from '../game/highlights.ts';
import { ROUND_MULTIPLIER, STREAK_BONUS, STREAK_CAP, guessMs } from '../game/rules.ts';
import { myPicks, useNow } from '../backend/store.ts';
import { feel } from '../fx/feedback.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Leaderboard } from '../ui/Leaderboard.tsx';
import { OptionCard } from '../ui/OptionCard.tsx';
import { Screen } from '../ui/Screen.tsx';
import { TimerRing } from '../ui/TimerRing.tsx';
import { C } from '../ui/theme.ts';

type Outcome =
  | { who: 'guesser'; kind: 'correct' | 'wrong' | 'missed'; points: number }
  | { who: 'driver'; kind: 'allRight' | 'noneRight' | 'some'; right: number; total: number };

function outcomeFor(q: RoundQuestion, me: string): Outcome | null {
  if (!q.results) return null;
  if (q.driverId === me) {
    const rs = Object.values(q.results);
    const right = rs.filter((r) => r.correct).length;
    const kind = right === rs.length ? 'allRight' : right === 0 ? 'noneRight' : 'some';
    return { who: 'driver', kind, right, total: rs.length };
  }
  const r = q.results[me];
  if (!r) return null;
  return { who: 'guesser', kind: r.correct ? 'correct' : r.choice === null ? 'missed' : 'wrong', points: r.points };
}


type IconName = React.ComponentProps<typeof Ionicons>['name'];
export function QuestionView({ game, s }: { game: GameBackend; s: RoomState }) {
  const q = currentQuestion(s)!;
  const me = game.playerId;
  const now = useNow(100);
  const key = `${q.round}:${q.idx}`;
  const meta = getQuestion(q.questionId);
  const driver = s.players.find((p) => p.id === q.driverId)!;
  const isDriver = q.driverId === me;
  const outcome = outcomeFor(q, me);

  // Local guess, reset each question.
  const [guess, setGuess] = useState<{ key: string; choice: number } | null>(null);
  const myGuess = guess?.key === key ? guess.choice : null;

  // Sounds and haptics, once per phase.
  const fired = useRef('');
  useEffect(() => {
    const tag = `${key}:${s.phase}:${outcome ? 1 : 0}`;
    if (fired.current === tag) return;
    if (s.phase === 'reveal') feel('reveal');
    if (s.phase === 'answer' && outcome) {
      if (outcome.who === 'guesser') feel(outcome.kind);
      else if (outcome.kind !== 'some') feel(outcome.kind);
      else feel('reveal');
    }
    fired.current = tag;
  }, [key, s.phase, outcome]);

  // Ticking for the last 3 seconds of the guess timer.
  const remaining = s.phaseEndsAt - now;
  const secs = Math.ceil(remaining / 1000);
  const lastTick = useRef('');
  useEffect(() => {
    if (s.phase !== 'guess' || secs > 3 || secs < 1) return;
    const tag = `${key}:${secs}`;
    if (lastTick.current === tag) return;
    lastTick.current = tag;
    feel('tick');
  }, [s.phase, secs, key]);

  const played = s.questions.filter((x) => x.round === s.round && !x.dropped);
  const position = played.findIndex((x) => x.idx === q.idx) + 1;
  const myScore = s.players.find((p) => p.id === me)?.score ?? 0;

  const topBar = (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
      <Text style={{ color: C.dim, fontWeight: '800' }}>
        {t('ROUND {n} · Q{q}/{total} · {x}x', { n: s.round, q: position, total: played.length, x: ROUND_MULTIPLIER[s.round - 1]! })}
      </Text>
      <Text style={{ color: C.text, fontWeight: '900' }}>{myScore.toLocaleString()} pts</Text>
    </View>
  );

  if (s.phase === 'leaderboard') {
    return (
      <Screen>
        {topBar}
        <Text style={{ color: C.text, fontSize: 28, fontWeight: '900', marginBottom: 14 }}>{t('Leaderboard')}</Text>
        <Leaderboard key={key} players={s.players} meId={me} />
      </Screen>
    );
  }

  if (s.phase === 'answer' && outcome) {
    return <AnswerScreen q={q} meta={meta} outcome={outcome} driver={driver} players={s.players} me={me} topBar={topBar} />;
  }

  const submit = async (choice: number) => {
    if (s.phase !== 'guess' || isDriver || myGuess !== null) return;
    setGuess({ key, choice });
    try {
      await game.submitGuess(q.round, q.idx, choice);
    } catch (e: any) {
      if (!/closed|Time is up/.test(e.message)) Alert.alert(t('Guess not counted'), t(e.message ?? String(e)));
    }
  };

  const myPick = isDriver ? myPicks.get(key) : undefined;
  const guessers = s.players.filter((p) => p.id !== q.driverId);

  return (
    <Screen>
      {topBar}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 }}>
        <Avatar avatar={driver.avatar} size={54} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: C.accent2, fontWeight: '900' }}>{isDriver ? t("THIS ONE'S YOURS") : t("{NAME}'S QUESTION", { NAME: driver.name.toUpperCase() })}</Text>
          <Text style={{ color: C.text, fontSize: 22, fontWeight: '900' }}>
            {isDriver ? meta.pick : guessText(meta, driver.name)}
          </Text>
        </View>
        {s.phase === 'guess' && <TimerRing remainingMs={remaining} totalMs={guessMs(s.round)} />}
      </View>

      <Grid
        meta={meta}
        onPick={submit}
        selected={isDriver ? myPick ?? null : myGuess}
        disabled={s.phase !== 'guess' || isDriver || myGuess !== null}
        dimOthers={(isDriver && myPick !== undefined) || myGuess !== null}
      />

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {s.phase === 'reveal' && <Text style={{ color: C.text, fontSize: 30, fontWeight: '900' }}>{t('Get ready…')}</Text>}
        {s.phase === 'guess' && isDriver && (
          <>
            <Text style={{ color: C.dim, fontWeight: '700', marginBottom: 8 }}>{t('Who has guessed')}</Text>
            <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              {guessers.map((p) => (
                <View key={p.id} style={{ opacity: q.guessedIds.includes(p.id) ? 1 : 0.3 }}>
                  <Avatar avatar={p.avatar} size={40} ring={q.guessedIds.includes(p.id) ? C.green : undefined} />
                </View>
              ))}
            </View>
          </>
        )}
        {s.phase === 'guess' && !isDriver && myGuess !== null && (
          <Text style={{ color: C.text, fontSize: 22, fontWeight: '900' }}>{t('Locked in. Fingers crossed.')}</Text>
        )}
        {s.phase === 'guess' && !isDriver && myGuess === null && (
          <Text style={{ color: C.dim, fontSize: 16, fontWeight: '700' }}>{t('Faster right answers score more')}</Text>
        )}
        {s.phase === 'answer' && <Text style={{ color: C.dim }}>{t('Revealing…')}</Text>}
      </View>
    </Screen>
  );
}

function Grid({
  meta,
  onPick,
  selected,
  disabled,
  dimOthers,
}: {
  meta: Question;
  onPick: (i: number) => void;
  selected: number | null;
  disabled: boolean;
  dimOthers: boolean;
}) {
  const { width } = useWindowDimensions();
  const size = Math.min((width - 40 - 12) / 2, 220);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
      {meta.options.map((o, i) => (
        <Pressable key={i} onPress={() => onPick(i)} disabled={disabled}>
          {({ pressed }) => (
            <View style={{ transform: [{ scale: pressed ? 0.96 : 1 }] }}>
              <OptionCard
                art={o}
                number={i + 1}
                size={size}
                highlight={selected === i ? C.accent2 : undefined}
                dim={dimOthers && selected !== i}
              />
            </View>
          )}
        </Pressable>
      ))}
    </View>
  );
}

function AnswerScreen({
  q,
  meta,
  outcome,
  driver,
  players,
  me,
  topBar,
}: {
  q: RoundQuestion;
  meta: Question;
  outcome: Outcome;
  driver: Player;
  players: Player[];
  me: string;
  topBar: React.ReactNode;
}) {
  const { width } = useWindowDimensions();
  let bg = C.card;
  let icon: IconName = 'help';
  let title = '';
  let sub = '';
  if (outcome.who === 'guesser') {
    if (outcome.kind === 'correct') {
      bg = C.green;
      icon = 'checkmark';
      title = `+${outcome.points.toLocaleString()}`;
      sub = t('You know them!');
    } else if (outcome.kind === 'wrong') {
      bg = C.red;
      icon = 'close';
      title = 'Nope';
      sub = t('{name} picked this one', { name: driver.name });
    } else {
      bg = C.grey;
      icon = 'time-outline';
      title = t('Too slow');
      sub = t('{name} picked this one', { name: driver.name });
    }
  } else if (outcome.kind === 'allRight') {
    bg = C.gold;
    icon = 'trophy';
    title = t('They know you!');
    sub = t('Everyone guessed it');
  } else if (outcome.kind === 'noneRight') {
    bg = C.purple;
    icon = 'eye-off';
    title = t('Mystery person');
    sub = t('Nobody guessed it');
  } else {
    icon = 'people';
    title = t('{right} of {total} got you', { right: outcome.right, total: outcome.total });
    sub = t('Your pick');
  }
  const answer = q.answer ?? 0;
  const myStreak = players.find((p) => p.id === me)?.streak ?? 0;
  const streakLine =
    outcome.who === 'guesser' && outcome.kind === 'correct' && myStreak >= 2
      ? t('{n} in a row · next one {x}x', { n: myStreak, x: Math.pow(STREAK_BONUS, Math.min(myStreak, STREAK_CAP)).toFixed(2) })
      : null;
  return (
    <Screen bg={bg}>
      {topBar}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={76} color="#fff" />
        </View>
        <Text style={{ color: C.text, fontSize: 44, fontWeight: '900', textAlign: 'center' }}>{title}</Text>
        <Text style={{ color: C.text, fontSize: 18, fontWeight: '700', opacity: 0.9 }}>{sub}</Text>
        {streakLine && <Text style={{ color: C.text, fontSize: 16, fontWeight: '900' }}>{streakLine}</Text>}
        <View style={{ marginTop: 10 }}>
          <OptionCard art={meta.options[answer]} number={answer + 1} size={Math.min(width * 0.5, 220)} highlight="#FFFFFF" />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 14 }}>
          {players
            .filter((p) => p.id !== q.driverId)
            .map((p) => {
              const r = q.results?.[p.id];
              return (
                <View key={p.id} style={{ alignItems: 'center' }}>
                  <Avatar avatar={p.avatar} size={38} ring={p.id === me ? '#fff' : undefined} />
                  <View style={{ marginTop: -12, width: 22, height: 22, borderRadius: 11, backgroundColor: r?.correct ? C.green : r?.choice === null ? C.grey : C.red, borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={r?.correct ? 'checkmark' : r?.choice === null ? 'time-outline' : 'close'} size={13} color="#fff" />
                  </View>
                </View>
              );
            })}
        </View>
      </View>
    </Screen>
  );
}
