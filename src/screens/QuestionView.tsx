import { t } from '../i18n/index.ts';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Alert, Text, View, useWindowDimensions } from 'react-native';
import type { Player, RoomState, RoundQuestion } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { getQuestion, guessText, type Question } from '../game/content.ts';
import { currentQuestion } from '../game/highlights.ts';
import { STREAK_BONUS, STREAK_CAP, guessMs } from '../game/rules.ts';
import { myPicks, useNow } from '../backend/store.ts';
import { feel } from '../fx/feedback.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Leaderboard } from '../ui/Leaderboard.tsx';
import { OptionCard } from '../ui/OptionCard.tsx';
import { OptionGrid } from '../ui/OptionGrid.tsx';
import { Screen } from '../ui/Screen.tsx';
import { TimerRing } from '../ui/TimerRing.tsx';
import { C, F } from '../ui/theme.ts';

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
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
      <Text style={{ color: C.dim, fontFamily: F.heavy }}>
        {t('ROUND {n} · Q{q}/{total}', { n: s.round, q: position, total: played.length })}
      </Text>
      <Text style={{ color: C.text, fontFamily: F.display }}>{myScore.toLocaleString()} pts</Text>
    </View>
  );

  if (s.phase === 'leaderboard') {
    return (
      <Screen>
        {topBar}
        <Text style={{ color: C.text, fontSize: 28, fontFamily: F.display, marginBottom: 14 }}>{t('Leaderboard')}</Text>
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
    <Screen style={{ padding: 10 }}>
      {topBar}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <Text style={{ flex: 1, color: C.text, fontSize: 20, fontFamily: F.display }}>
          {isDriver ? meta.pick : guessText(meta, driver.name)}
        </Text>
        {s.phase === 'guess' && <TimerRing remainingMs={remaining} totalMs={guessMs(s.round)} />}
      </View>

      <OptionGrid
        options={meta.options}
        onPick={submit}
        selected={isDriver ? myPick ?? null : myGuess}
        disabled={s.phase !== 'guess' || isDriver || myGuess !== null}
        dimOthers={(isDriver && myPick !== undefined) || myGuess !== null}
      />

      {isDriver && (
        <View style={{ alignItems: 'center', justifyContent: 'center', paddingTop: 6, minHeight: 52 }}>
          {s.phase === 'guess' && (
            <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              {guessers.map((p) => (
                <View key={p.id} style={{ opacity: q.guessedIds.includes(p.id) ? 1 : 0.3 }}>
                  <Avatar avatar={p.avatar} size={32} ring={q.guessedIds.includes(p.id) ? C.green : undefined} />
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </Screen>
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
  let bg = C.bg;
  let tone = C.accent2;
  let icon: IconName = 'help';
  let title = '';
  let sub = '';
  if (outcome.who === 'guesser') {
    if (outcome.kind === 'correct') {
      tone = C.lime;
      bg = '#1F3A4A';
      icon = 'checkmark';
      title = `+${outcome.points.toLocaleString()}`;
      sub = t('You know them!');
    } else if (outcome.kind === 'wrong') {
      tone = C.accent;
      bg = '#4A1A4E';
      icon = 'close';
      title = 'Nope';
      sub = t('{name} picked this one', { name: driver.name });
    } else {
      tone = C.dim;
      icon = 'time-outline';
      title = t('Too slow');
      sub = t('{name} picked this one', { name: driver.name });
    }
  } else if (outcome.kind === 'allRight') {
    tone = C.gold;
    icon = 'trophy';
    title = t('They know you!');
    sub = t('Everyone guessed it');
  } else if (outcome.kind === 'noneRight') {
    tone = C.accent2;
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
        <View
          style={{
            width: 112,
            height: 112,
            borderRadius: 56,
            backgroundColor: tone,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: tone,
            shadowOpacity: 0.6,
            shadowRadius: 24,
            shadowOffset: { width: 0, height: 6 },
          }}
        >
          <Ionicons name={icon} size={70} color={C.bg} />
        </View>
        <Text style={{ color: tone, fontSize: 60, fontFamily: F.display, textAlign: 'center', marginTop: 6 }}>{title}</Text>
        <Text style={{ color: C.text, fontSize: 18, fontFamily: F.bold }}>{sub}</Text>
        {streakLine && <Text style={{ color: C.gold, fontSize: 17, fontFamily: F.display }}>{streakLine}</Text>}
        <View style={{ marginTop: 10 }}>
          <OptionCard art={meta.options[answer]} number={answer + 1} size={Math.min(width * 0.5, 220)} highlight={tone} />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 14 }}>
          {players
            .filter((p) => p.id !== q.driverId)
            .map((p) => {
              const r = q.results?.[p.id];
              return (
                <View key={p.id} style={{ alignItems: 'center' }}>
                  <Avatar avatar={p.avatar} size={38} ring={p.id === me ? '#fff' : undefined} />
                  <View style={{ marginTop: -12, width: 22, height: 22, borderRadius: 11, backgroundColor: r?.correct ? C.lime : r?.choice === null ? C.grey : C.accent, borderWidth: 2, borderColor: bg, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={r?.correct ? 'checkmark' : r?.choice === null ? 'time-outline' : 'close'} size={13} color={C.bg} />
                  </View>
                </View>
              );
            })}
        </View>
      </View>
    </Screen>
  );
}
