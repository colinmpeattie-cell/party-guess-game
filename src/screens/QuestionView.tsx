import { t } from '../i18n/index.ts';
import { useEffect, useRef, useState } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import type { Player, RoomState, RoundQuestion } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { getQuestion, guessText, type Question } from '../game/content.ts';
import { currentQuestion } from '../game/highlights.ts';
import { STREAK_BONUS, STREAK_CAP, guessMs } from '../game/rules.ts';
import { gameNow, myPicks } from '../backend/store.ts';
import { feel } from '../fx/feedback.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Badge, type Glyph } from '../ui/Badge.tsx';
import { Blast, BombTimer, useUnit } from '../ui/Bomb.tsx';
import { Confetti } from '../ui/Confetti.tsx';
import { DrainBar } from '../ui/DrainBar.tsx';
import { Leaderboard } from '../ui/Leaderboard.tsx';
import { OptionCard } from '../ui/OptionCard.tsx';
import { OptionGrid } from '../ui/OptionGrid.tsx';
import { Question as QuestionFrame } from '../ui/Question.tsx';
import { ReportPhotos } from '../ui/ReportPhotos.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Plate } from '../ui/Plate.tsx';
import { Enter, Flip, FLIP_MS, POP, useAfter, useCountUp } from '../ui/motion.tsx';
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

/** When the answer card turns over. Out of time, the bomb goes off first. */
const flipAt = (o: Outcome) => (o.kind === 'missed' ? 650 : 380);
/** When the card shows its face, which is when the result lands. */
const landsAt = (o: Outcome) => flipAt(o) + FLIP_MS / 2;
/** How far into reveal.wav the hit is. */
const STING_MS = 540;

/** The answers run nearly edge to edge, so the pictures are as big as they can be. */
const EDGE = 10;

export function QuestionView({ game, s }: { game: GameBackend; s: RoomState }) {
  const q = currentQuestion(s)!;
  const me = game.playerId;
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
    if (s.phase === 'reveal') feel('whoosh');
    if (s.phase === 'answer' && outcome) {
      if (outcome.kind === 'missed') feel('blast');
      const { kind } = outcome;
      setTimeout(() => feel('reveal'), landsAt(outcome) - STING_MS);
      if (kind !== 'some' && kind !== 'missed') setTimeout(() => feel(kind), landsAt(outcome));
    }
    fired.current = tag;
  }, [key, s.phase, outcome]);

  // 3, 2, 1 on the bomb.
  useEffect(() => {
    if (s.phase !== 'guess') return;
    const ids = (['count1', 'count2', 'count3'] as const)
      .map((m, i) => ({ m, ms: s.phaseEndsAt - (i + 1) * 1000 - gameNow() }))
      .filter(({ ms }) => ms > 0)
      .map(({ m, ms }) => setTimeout(() => feel(m), ms));
    return () => ids.forEach(clearTimeout);
  }, [s.phase, s.phaseEndsAt]);

  const played = s.questions.filter((x) => x.round === s.round && !x.dropped);
  const position = played.findIndex((x) => x.idx === q.idx) + 1;
  const myScore = s.players.find((p) => p.id === me)?.score ?? 0;

  // The points in the corner wait for the card to turn over, so they don't give the answer away.
  const won = s.phase === 'answer' && outcome?.who === 'guesser' ? outcome.points : 0;
  const bar = {
    left: (
      <Txt size={24} c={C.dim} lines={1}>
        {t('R:')}<Txt size={24}>{s.round}</Txt> {t('Q:')}<Txt size={24}>{position}/{played.length}</Txt>
      </Txt>
    ),
    right: <Points key={s.phase} from={myScore - won} to={myScore} delay={outcome ? landsAt(outcome) + 250 : 0} />,
  };

  if (s.phase === 'leaderboard') {
    return (
      <Screen {...bar} bgBefore={outcome ? toneOf(outcome) : 'teal'} style={{ paddingHorizontal: 14, paddingTop: 10 }}>
        <Enter y={-30}>
          <Txt f="l" size={42} center lines={1} style={{ marginBottom: 8 }}>
            {t('Leaderboard')}
          </Txt>
        </Enter>
        <View style={{ flex: 1 }} />
        <Leaderboard key={key} players={s.players} meId={me} />
        <View style={{ flex: 1, minHeight: 6 }} />
        <DrainBar s={s} label={t('Next question')} />
      </Screen>
    );
  }

  if (s.phase === 'answer' && outcome) {
    return <AnswerScreen q={q} meta={meta} outcome={outcome} driver={driver} players={s.players} me={me} bar={bar} />;
  }

  const submit = async (choice: number) => {
    if (s.phase !== 'guess' || isDriver || myGuess !== null) return;
    setGuess({ key, choice });
    feel('tap');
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
        <Enter key={key} y={-28}>
          <QuestionFrame text={text} name={isDriver ? undefined : driver.name} />
        </Enter>
        <View style={{ height: 38 * u, justifyContent: 'center' }}>
          {s.phase === 'guess' ? (
            <Enter key="bomb" x={-50} scale={0.9}>
              <BombTimer endsAt={s.phaseEndsAt} totalMs={guessMs(s.round)} width={Math.min(width, MAX_W) - 2 * EDGE} />
            </Enter>
          ) : (
            <Enter key="ready" delay={350} scale={0.4} spring={POP}>
              <Txt f="m" size={30} c={C.gold} center lines={1}>
                {t('Get ready…')}
              </Txt>
            </Enter>
          )}
        </View>
        <OptionGrid
          key={key}
          options={meta.options}
          onPick={submit}
          selected={isDriver ? myPick ?? null : myGuess}
          disabled={s.phase !== 'guess' || isDriver || myGuess !== null}
          dimOthers={(isDriver && myPick !== undefined) || myGuess !== null}
        />
        <ReportPhotos questionId={q.questionId} />
        {isDriver && (
          <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', minHeight: 38 }}>
            {guessers.map((p) => (
              // Pops when that player's guess is in.
              <Enter key={`${p.id}:${q.guessedIds.includes(p.id)}`} scale={q.guessedIds.includes(p.id) ? 1.5 : 1} spring={POP}>
                <View style={{ opacity: q.guessedIds.includes(p.id) ? 1 : 0.35 }}>
                  <Avatar avatar={p.avatar} size={38} ring={q.guessedIds.includes(p.id) ? C.lime : undefined} />
                </View>
              </Enter>
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

/** The screen color that goes with a result. */
const toneOf = (o: Outcome) => (o.who === 'driver' ? 'teal' : o.kind === 'correct' ? 'right' : 'wrong');

function Points({ from, to, delay }: { from: number; to: number; delay: number }) {
  const n = useCountUp(from, to, delay);
  return (
    <Txt size={24} c={C.gold} lines={1}>
      {t('{n} pts', { n: n.toLocaleString() })}
    </Txt>
  );
}

/** The back of the answer card, before it turns over. */
function CardBack({ w, h }: { w: number; h: number }) {
  return (
    <Plate face={C.plate} cut={['tl', 'br']} slice={w / 8} style={{ width: w, height: h }} inner={{ alignItems: 'center', justifyContent: 'center' }}>
      <Txt f="l" size={w * 0.6} c={C.gold}>
        ?
      </Txt>
    </Plate>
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
}: {
  q: RoundQuestion;
  meta: Question;
  outcome: Outcome;
  driver: Player;
  players: Player[];
  me: string;
  bar: { left: React.ReactNode; right: React.ReactNode };
}) {
  const { width, height } = useWindowDimensions();
  const missed = outcome.kind === 'missed';
  const lands = landsAt(outcome);
  const landed = useAfter(lands);
  const bg = toneOf(outcome);
  // Out of time: the bomb knocks the screen about. A wrong guess shakes its head.
  const jolt = useSharedValue(0);
  useEffect(() => {
    if (missed) jolt.set(withSequence(...[14, -12, 10, -8, 5, -3, 0].map((x) => withTiming(x, { duration: 55 }))));
  }, [jolt, missed]);
  useEffect(() => {
    if (landed && outcome.kind === 'wrong') jolt.set(withSequence(...[-9, 9, -6, 6, -3, 0].map((x) => withTiming(x, { duration: 60 }))));
  }, [jolt, landed, outcome.kind]);
  const knocked = useAnimatedStyle(() => ({ transform: [{ translateX: jolt.get() }, { translateY: -jolt.get() / 2 }] }));
  let tone = C.gold;
  let icon: Glyph = 'star';
  let title = '';
  let sub = '';
  if (outcome.who === 'guesser') {
    sub = t('{name} picked this one', { name: driver.name });
    if (outcome.kind === 'correct') {
      tone = C.lime;
      icon = 'tick';
      title = `+${outcome.points.toLocaleString()}`;
      sub = t('You know {name}!', { name: driver.name });
    } else {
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
    <Screen bg={bg} bgDelay={missed ? 0 : lands} {...bar} style={{ paddingHorizontal: 6 }} over={missed && <Blast />}>
      <Animated.View style={[{ flex: 1, alignItems: 'center', justifyContent: 'space-evenly' }, knocked]}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Enter delay={lands + 60} scale={2.4} spring={POP}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Badge name={icon} face={tone === C.pinkText ? C.pink : tone} size={52} />
              <Txt f="l" size={titleSize} c={tone} lines={1}>
                {title}
              </Txt>
            </View>
          </Enter>
          <Enter delay={lands + 220} y={18}>
            <Txt f="m" size={fitSize(sub, column - 30, 1, 28)} center>
              {sub}
            </Txt>
          </Enter>
        </View>
        <View>
          {party && landed && <Confetti rx={cardW * 0.95} ry={cardH * 0.7} />}
          <Enter y={height * 0.35} turn={-10} scale={0.8}>
            <Flip delay={flipAt(outcome)} back={<CardBack w={cardW} h={cardH} />}>
              <OptionCard art={meta.options[answer]!} slot={answer} size={cardW} height={cardH} />
            </Flip>
          </Enter>
        </View>
        {streak && (
          <Enter delay={lands + 450} scale={0.3} spring={POP} style={{ alignItems: 'center' }}>
            <Txt f="m" c={C.gold}>
              {t('{n} in a row', { n: myStreak })}
            </Txt>
            <Txt>{t('Next one is worth {x}x', { x: Math.pow(STREAK_BONUS, Math.min(myStreak, STREAK_CAP)).toFixed(2) })}</Txt>
          </Enter>
        )}
        <View style={{ flexDirection: 'row', gap: 4, justifyContent: 'center' }}>
          {guessers.map((p, i) => {
            const r = q.results?.[p.id];
            const late = !r || r.choice === null;
            return (
              <Enter key={p.id} delay={150 + i * 50} y={50} style={{ alignItems: 'center', gap: 3 }}>
                <Avatar avatar={p.avatar} size={face} ring={p.id === me ? C.text : undefined} />
                <Enter delay={lands + 300 + i * 70} scale={0} spring={POP}>
                  <Badge name={r?.correct ? 'tick' : late ? 'clock' : 'cross'} face={r?.correct ? C.lime : late ? C.dim : C.pink} size={22} />
                </Enter>
              </Enter>
            );
          })}
        </View>
      </Animated.View>
    </Screen>
  );
}
