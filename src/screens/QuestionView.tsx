import { t } from '../i18n/index.ts';
import { useEffect, useRef, useState } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import type { Player, RoomState, RoundQuestion } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { getQuestion, guessText, type Question } from '../game/content.ts';
import { currentQuestion } from '../game/highlights.ts';
import { STREAK_BONUS, STREAK_CAP, guessMs } from '../game/rules.ts';
import { myPicks, useNow } from '../backend/store.ts';
import { feel } from '../fx/feedback.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Badge, type Glyph } from '../ui/Badge.tsx';
import { Blast, BombTimer, useReducedMotion, useUnit } from '../ui/Bomb.tsx';
import { Confetti } from '../ui/Confetti.tsx';
import { DrainBar } from '../ui/DrainBar.tsx';
import { Leaderboard } from '../ui/Leaderboard.tsx';
import { OptionCard } from '../ui/OptionCard.tsx';
import { OptionGrid } from '../ui/OptionGrid.tsx';
import { Question as QuestionFrame } from '../ui/Question.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt, fitSize } from '../ui/Txt.tsx';
import { C, MAX_W } from '../ui/theme.ts';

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


/** The answers run nearly edge to edge, so the pictures are as big as they can be. */
const EDGE = 10;

export function QuestionView({ game, s }: { game: GameBackend; s: RoomState }) {
  const q = currentQuestion(s)!;
  const me = game.playerId;
  const now = useNow(100);
  const { width } = useWindowDimensions();
  const u = useUnit();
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
      if (outcome.who === 'guesser') feel(outcome.kind === 'missed' ? 'blast' : outcome.kind);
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

  const bar = {
    left: (
      <Txt size={24} c={C.dim} lines={1}>
        {t('R:')}<Txt size={24}>{s.round}</Txt> {t('Q:')}<Txt size={24}>{position}/{played.length}</Txt>
      </Txt>
    ),
    right: t('{n} pts', { n: myScore.toLocaleString() }),
  };

  if (s.phase === 'leaderboard') {
    return (
      <Screen {...bar} style={{ paddingHorizontal: 14, paddingTop: 10 }}>
        <Txt f="l" size={42} center lines={1} style={{ marginBottom: 8 }}>
          {t('Leaderboard')}
        </Txt>
        <Leaderboard key={key} players={s.players} meId={me} />
        <View style={{ flex: 1, minHeight: 6 }} />
        <DrainBar s={s} label={t('Next question')} />
      </Screen>
    );
  }

  if (s.phase === 'answer' && outcome) {
    return <AnswerScreen q={q} meta={meta} outcome={outcome} driver={driver} players={s.players} me={me} bar={bar} startedAt={s.phaseStartedAt} />;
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

  const text = isDriver ? meta.pick : guessText(meta, driver.name);

  return (
    <Screen {...bar} style={{ paddingHorizontal: EDGE, paddingTop: 6 }}>
      <View style={{ flex: 1, gap: 6 }}>
        <QuestionFrame text={text} name={isDriver ? undefined : driver.name} />
        <View style={{ height: 38 * u, justifyContent: 'center' }}>
          {s.phase === 'guess' ? (
            <BombTimer endsAt={s.phaseEndsAt} totalMs={guessMs(s.round)} width={Math.min(width, MAX_W) - 2 * EDGE} />
          ) : (
            <Txt f="m" size={30} c={C.gold} center lines={1}>
              {t('Get ready…')}
            </Txt>
          )}
        </View>
        <OptionGrid
          options={meta.options}
          onPick={submit}
          selected={isDriver ? myPick ?? null : myGuess}
          disabled={s.phase !== 'guess' || isDriver || myGuess !== null}
          dimOthers={(isDriver && myPick !== undefined) || myGuess !== null}
        />
        {isDriver && (
          <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', minHeight: 38 }}>
            {guessers.map((p) => (
              <View key={p.id} style={{ opacity: q.guessedIds.includes(p.id) ? 1 : 0.35 }}>
                <Avatar avatar={p.avatar} size={38} ring={q.guessedIds.includes(p.id) ? C.lime : undefined} />
              </View>
            ))}
          </View>
        )}
      </View>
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
  bar,
  startedAt,
}: {
  q: RoundQuestion;
  meta: Question;
  outcome: Outcome;
  driver: Player;
  players: Player[];
  me: string;
  bar: { left: React.ReactNode; right: React.ReactNode };
  startedAt: number;
}) {
  const { width, height } = useWindowDimensions();
  const now = useNow(50);
  const calm = useReducedMotion();
  // Ran out of time: the bomb goes off and knocks the screen about for a moment.
  const missed = outcome.kind === 'missed';
  const age = missed && !calm ? now - startedAt : Infinity;
  const jolt = age < 450 ? Math.round((1 - age / 450) * 9) * (Math.floor(age / 50) % 2 ? 1 : -1) : 0;
  let bg: 'teal' | 'right' | 'wrong' = 'teal';
  let tone = C.gold;
  let icon: Glyph = 'star';
  let title = '';
  let sub = '';
  if (outcome.who === 'guesser') {
    sub = t('{name} picked this one', { name: driver.name });
    if (outcome.kind === 'correct') {
      bg = 'right';
      tone = C.lime;
      icon = 'tick';
      title = `+${outcome.points.toLocaleString()}`;
      sub = t('You know {name}!', { name: driver.name });
    } else {
      bg = 'wrong';
      tone = C.pinkText;
      icon = outcome.kind === 'wrong' ? 'cross' : 'clock';
      title = outcome.kind === 'wrong' ? t('Nope') : t('Too slow');
    }
  } else if (outcome.kind === 'allRight') {
    title = t('They know you!');
    sub = t('Everyone guessed it');
  } else if (outcome.kind === 'noneRight') {
    tone = C.sky;
    icon = 'eye';
    title = t('Mystery person');
    sub = t('Nobody guessed it');
  } else {
    title = t('{right} of {total} got you', { right: outcome.right, total: outcome.total });
    sub = t('Your pick');
  }
  const answer = q.answer ?? 0;
  const myStreak = players.find((p) => p.id === me)?.streak ?? 0;
  const streak = outcome.who === 'guesser' && outcome.kind === 'correct' && myStreak >= 2;
  const party = (outcome.who === 'guesser' && outcome.kind === 'correct') || outcome.kind === 'allRight';
  const guessers = players.filter((p) => p.id !== q.driverId);
  const face = Math.min(54, (Math.min(width, MAX_W) - 12) / guessers.length - 4);
  const column = Math.min(width, MAX_W);
  const titleSize = fitSize(title, column - 110, 1, 60);
  const cardH = Math.min(height * (streak ? 0.42 : 0.47), column * 1.1);
  const cardW = Math.min(cardH * 0.7, column * 0.76);
  return (
    <Screen bg={bg} {...bar} style={{ paddingHorizontal: 6 }} over={missed && <Blast startedAt={startedAt} />}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'space-evenly', transform: [{ translateX: jolt }, { translateY: -jolt / 2 }] }}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Badge name={icon} face={tone === C.pinkText ? C.pink : tone} size={52} />
            <Txt f="l" size={titleSize} c={tone} lines={1}>
              {title}
            </Txt>
          </View>
          <Txt f="m" size={fitSize(sub, column - 30, 1, 28)} center>
            {sub}
          </Txt>
        </View>
        <View>
          {party && <Confetti rx={cardW * 0.85} ry={cardH * 0.62} />}
          <OptionCard art={meta.options[answer]!} slot={answer} size={cardW} height={cardH} />
        </View>
        {streak && (
          <View style={{ alignItems: 'center' }}>
            <Txt f="m" c={C.gold}>
              {t('{n} in a row', { n: myStreak })}
            </Txt>
            <Txt>{t('Next one is worth {x}x', { x: Math.pow(STREAK_BONUS, Math.min(myStreak, STREAK_CAP)).toFixed(2) })}</Txt>
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: 4, justifyContent: 'center' }}>
          {guessers.map((p) => {
            const r = q.results?.[p.id];
            const late = !r || r.choice === null;
            return (
              <View key={p.id} style={{ alignItems: 'center', gap: 3 }}>
                <Avatar avatar={p.avatar} size={face} ring={p.id === me ? C.text : undefined} />
                <Badge name={r?.correct ? 'tick' : late ? 'clock' : 'cross'} face={r?.correct ? C.lime : late ? C.dim : C.pink} size={22} />
              </View>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}
