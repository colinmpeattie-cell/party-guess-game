import { useEffect, useRef, useState } from 'react';
import { AppState, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { t } from '../i18n/index.ts';
import { getQuestion } from '../game/content.ts';
import { DAILY, SAVE_EVERY, percents, streakOn, weekFilled, type DailyGame } from '../game/daily.ts';
import { PRACTICE, finishDay, guess, openDaily, pick, practiceAgain, useDaily, type Progress } from '../backend/daily.ts';
import { feel, type Moment } from '../fx/feedback.ts';
import { Badge, Icon } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import { Confetti } from '../ui/Confetti.tsx';
import { Week, streakText } from '../ui/DailyCard.tsx';
import { Loader } from '../ui/Loader.tsx';
import { Logo } from '../ui/Logo.tsx';
import { OptionGrid } from '../ui/OptionGrid.tsx';
import { Plate } from '../ui/Plate.tsx';
import { Question } from '../ui/Question.tsx';
import { Screen } from '../ui/Screen.tsx';
import { SharePicture } from '../ui/ShareCard.tsx';
import { Txt } from '../ui/Txt.tsx';
import { Enter, POP, useAfter, useCountUp } from '../ui/motion.tsx';
import { C, GUTTER } from '../ui/theme.ts';

/** Yesterday's crowd first, then today's own answers, then the streak. Every step is saved, so it can be left and picked up again. */
export default function Daily() {
  const p = useDaily();
  const [game, setGame] = useState<DailyGame | null>(null);
  const [error, setError] = useState('');
  // Which page is up. Someone who comes back in the middle starts at the welcome too, and goes on from there.
  const [page, setPage] = useState<'hello' | 'guess' | 'score' | 'answer' | 'done'>('hello');

  const open = () => openDaily().then(setGame, (e: Error) => setError(e.message));
  useEffect(() => {
    open();
  }, []);
  const again = () => {
    setError('');
    open();
  };
  // Left open overnight: the new day's questions come up when they return to the app.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') return;
      openDaily().then((g) => {
        setGame((old) => {
          if (old && old.day !== g.day) setPage('hello');
          return g;
        });
      }, () => {});
    });
    return () => sub.remove();
  }, []);

  if (error)
    return (
      <Screen back title={t('Daily 10')} style={{ justifyContent: 'center', gap: 20 }}>
        <Txt f="m" size={26} center>
          {t(error)}
        </Txt>
        <Button title={t('Try again')} onPress={again} />
      </Screen>
    );
  if (!game || p.day !== game.day)
    return (
      <Screen back title={t('Daily 10')} style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Loader size={16} />
      </Screen>
    );

  const toAnswers = () => setPage(p.picks.length < DAILY ? 'answer' : 'done');
  const next = () => (game.last && p.guesses.length < DAILY ? setPage('guess') : toAnswers());

  if (p.sent || page === 'done') return <Done key={game.day} p={p} game={game} reopen={() => { setPage('hello'); again(); }} />;
  if (page === 'guess') return <Guess p={p} game={game} onDone={() => setPage('score')} />;
  if (page === 'score') return <Score p={p} onNext={toAnswers} />;
  if (page === 'answer') return <Answer p={p} game={game} onDone={() => setPage('done')} />;
  return <Hello p={p} game={game} onStart={next} />;
}

function Hello({ p, game, onStart }: { p: Progress; game: DailyGame; onStart: () => void }) {
  const { count, saves } = streakOn(p.streak, game.day);
  const steps = game.last ? [t('Guess what most people picked yesterday'), t('Answer today’s 10 questions')] : [t('Answer today’s 10 questions'), t('Come back tomorrow to guess what most people picked')];
  return (
    <Screen back style={{ justifyContent: 'space-evenly' }}>
      <Enter y={-40}>
        <Txt f="l" size={76} lines={1}>
          {t('Daily 10')}
        </Txt>
        {game.last && !PRACTICE && <Txt>{t('{n} people played yesterday', { n: game.last.people.toLocaleString() })}</Txt>}
        {PRACTICE && <Txt>{t('Practice version. Yesterday’s answers are made up.')}</Txt>}
      </Enter>
      <View style={{ gap: 12 }}>
        {steps.map((s, i) => (
          <Enter key={s} delay={150 + i * 120} x={i % 2 ? 300 : -300}>
            <Plate inner={{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 12 }}>
              <Txt f="l" size={44}>
                {i + 1}
              </Txt>
              <Txt f="m" size={22} style={{ flex: 1 }}>
                {s}
              </Txt>
            </Plate>
          </Enter>
        ))}
        {count > 0 && (
          <Enter delay={450} y={30} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
            <Icon name="flame" size={26} />
            <Txt f="m">{streakText(count)}</Txt>
            {saves > 0 && <Txt>{saves === 1 ? t('1 saved day') : t('{n} saved days', { n: saves })}</Txt>}
          </Enter>
        )}
      </View>
      <Button title={p.guesses.length || p.picks.length ? t('Keep going') : t('Start')} onPress={onStart} />
    </Screen>
  );
}

const Heading = ({ children }: { children: string }) => (
  <Txt f="m" size={19} style={{ paddingHorizontal: GUTTER }}>
    {children}
  </Txt>
);

function Guess({ p, game, onDone }: { p: Progress; game: DailyGame; onDone: () => void }) {
  const last = game.last!;
  // The question on screen. It stays after the guess, until Next.
  const [i, setI] = useState(p.guesses.length);
  const q = getQuestion(last.questions[i]!);
  const mine = p.guesses[i];
  const answered = mine !== undefined;
  const counts = last.counts?.[i];
  const own = p.mine?.day === last.day ? p.mine.picks[i] : undefined;
  const choose = (choice: number) => {
    if (answered) return;
    feel(last.top[i]!.includes(choice) ? 'correct' : 'wrong');
    guess(game, choice);
  };
  const next = () => {
    if (i + 1 >= DAILY) return onDone();
    feel('move');
    setI(i + 1);
  };
  return (
    <Screen back title={t('Yesterday')} right={`${i + 1}/${DAILY}`} style={{ paddingHorizontal: 0, paddingTop: 0 }}>
      <View style={{ flex: 1, gap: 8 }}>
        <Heading>{t('What did most people pick?')}</Heading>
        <Enter key={i} y={-28}>
          <Question text={q.pick} />
        </Enter>
        <OptionGrid key={`g${i}`} options={q.options} selected={mine ?? null} onPick={choose} disabled={answered} right={answered ? last.top[i] : undefined} notes={answered && counts ? percents(counts).map((n) => `${n}%`) : undefined} />
        <View style={{ height: 96, paddingHorizontal: GUTTER, gap: 6, justifyContent: 'flex-end' }}>
          {answered && (
            <Enter y={40} style={{ gap: 6 }}>
              <Txt size={16} center lines={1}>
                {own === undefined ? ' ' : t('You picked {option} yesterday', { option: q.options[own]!.label })}
              </Txt>
              <Button title={i + 1 < DAILY ? t('Next') : t('See your score')} onPress={next} sound={null} />
            </Enter>
          )}
        </View>
      </View>
    </Screen>
  );
}

/** Ten squares, a tick or a cross in each. */
function Marks({ marks, size, delay }: { marks: readonly boolean[]; size: number; delay?: number }) {
  const one = (ok: boolean, i: number) => <Badge key={i} name={ok ? 'tick' : 'cross'} size={size} />;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: size * 0.18, width: size * 5.72 + 1, alignSelf: 'center' }}>
      {marks.map((ok, i) => (delay === undefined ? one(ok, i) : (
        <Enter key={i} delay={delay + i * 70} scale={0.2} spring={POP}>
          {one(ok, i)}
        </Enter>
      )))}
    </View>
  );
}

const verdict = (right: number) =>
  right === DAILY ? t('You are the crowd') : right >= 7 ? t('You know people') : right >= 4 ? t('Not bad') : t('One of a kind');

function Score({ p, onNext }: { p: Progress; onNext: () => void }) {
  const right = p.marks.filter(Boolean).length;
  const lands = DAILY * 70 + 500;
  const landed = useAfter(lands);
  const n = useCountUp(0, right, 300, lands - 300);
  const moment: Moment = right === DAILY ? 'win' : right >= 7 ? 'allRight' : 'some';
  useEffect(() => {
    if (landed) feel(moment);
  }, [landed, moment]);
  return (
    <Screen title={t('Yesterday')} style={{ justifyContent: 'space-evenly' }}>
      <View style={{ alignItems: 'center' }}>
        {landed && right >= 7 && <Confetti rx={190} ry={170} />}
        <Txt f="l" size={130} center lines={1}>
          {`${n}/${DAILY}`}
        </Txt>
        <View style={{ height: 48 }}>
          {landed && (
            <Enter scale={2} spring={POP}>
              <Txt f="l" size={34} center lines={1}>
                {verdict(right)}
              </Txt>
            </Enter>
          )}
        </View>
      </View>
      <Marks marks={p.marks} size={46} delay={300} />
      <Button title={t('Now answer today’s 10')} onPress={onNext} />
    </Screen>
  );
}

/** How long a pick stays up before the next question. */
const PICKED_MS = 420;

function Answer({ p, game, onDone }: { p: Progress; game: DailyGame; onDone: () => void }) {
  const [i, setI] = useState(p.picks.length);
  const [chosen, setChosen] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const q = getQuestion(game.questions[i]!);
  const choose = (choice: number) => {
    if (chosen !== null) return;
    feel('lock');
    setChosen(choice);
    pick(choice);
    timer.current = setTimeout(() => {
      if (i + 1 >= DAILY) return onDone();
      setChosen(null);
      setI(i + 1);
    }, PICKED_MS);
  };
  return (
    <Screen back title={t('Today')} right={`${i + 1}/${DAILY}`} style={{ paddingHorizontal: 0, paddingTop: 0 }}>
      <View style={{ flex: 1, gap: 8 }}>
        <Heading>{t('What do you pick?')}</Heading>
        <Enter key={i} y={-28}>
          <Question text={q.pick} />
        </Enter>
        <OptionGrid key={`a${i}`} options={q.options} selected={chosen} onPick={choose} disabled={chosen !== null} dimOthers={chosen !== null} />
      </View>
    </Screen>
  );
}

const OVER = 'That day just ended. Here come the new questions.';

function Done({ p, game, reopen }: { p: Progress; game: DailyGame; reopen: () => void }) {
  const [error, setError] = useState('');
  const sending = useRef(false);
  // Only a day finished just now gets the fanfare, not one looked at again.
  const [fresh] = useState(!p.sent);
  const send = () => {
    if (sending.current) return;
    sending.current = true;
    return finishDay()
      .then((counted) => counted || setError(OVER), (e: Error) => setError(e.message))
      .finally(() => {
        sending.current = false;
      });
  };
  useEffect(() => {
    if (fresh) send();
    // Once, as the screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const retry = () => {
    setError('');
    return send();
  };

  if (!p.sent)
    return (
      <Screen back title={t('Daily 10')} style={{ justifyContent: 'center', alignItems: 'stretch', gap: 20 }}>
        {error ? (
          <>
            <Txt f="m" size={26} center>
              {t(error)}
            </Txt>
            <Button title={error === OVER ? t('Next') : t('Try again')} onPress={error === OVER ? reopen : retry} />
          </>
        ) : (
          <View style={{ alignItems: 'center' }}>
            <Loader size={16} />
          </View>
        )}
      </Screen>
    );
  return <Finished p={p} game={game} fresh={fresh} reopen={reopen} />;
}

function Finished({ p, game, fresh, reopen }: { p: Progress; game: DailyGame; fresh: boolean; reopen: () => void }) {
  const { height } = useWindowDimensions();
  const { count, saves } = p.streak;
  const n = useCountUp(fresh ? count - 1 : count, count, 500, 300);
  const earned = count % SAVE_EVERY === 0;
  useEffect(() => {
    if (!fresh || count < 2) return;
    const id = setTimeout(() => feel(earned ? 'unlock' : 'streak'), 500);
    return () => clearTimeout(id);
  }, [fresh, count, earned]);
  const right = p.marks.filter(Boolean).length;
  const hours = Math.ceil(game.left / 3600);
  const big = height < 700 ? 110 : 150;
  return (
    <Screen
      title={t('Daily 10')}
      style={{ justifyContent: 'space-evenly' }}
      footer={
        <>
          {p.marks.length > 0 && <SharePicture card={(width) => <DailyShare p={p} width={width} />} />}
          {PRACTICE && <Button title={t('Practice again')} kind="ghost" onPress={() => practiceAgain().then(reopen)} />}
          <Button title={t('Back to home')} kind={p.marks.length > 0 ? 'ghost' : 'primary'} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        </>
      }
    >
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Enter scale={0.4} spring={POP} style={{ alignItems: 'center' }}>
          <Txt f="l" size={big} center>
            {n}
          </Txt>
          <Txt f="l" size={34} center>
            {count === 1 ? t('day in a row') : t('days in a row')}
          </Txt>
        </Enter>
        <Enter delay={600} y={20} style={{ marginTop: 8 }}>
          <Week filled={weekFilled(count)} today size={28} />
        </Enter>
        <Txt size={16} center>
          {saves === 0 ? t('7 in a row earns a saved day, for when you miss one') : saves === 1 ? t('1 saved day, for when you miss one') : t('{n} saved days, for when you miss some', { n: saves })}
        </Txt>
      </View>
      <Enter delay={800} y={60}>
        <Plate inner={{ padding: 12, gap: 4, alignItems: 'center' }}>
          <Txt f="m" size={24} center>
            {p.marks.length ? t('You got {n} of 10 today', { n: right }) : t('Your 10 answers are in')}
          </Txt>
          <Txt size={16} center>
            {hours <= 1 ? t('New questions in less than an hour') : t('New questions in {n} hours', { n: hours })}
          </Txt>
        </Plate>
      </Enter>
    </Screen>
  );
}

/** The picture to share. It gives no answers away, so friends can still play. */
function DailyShare({ p, width }: { p: Progress; width: number }) {
  const u = width / 360;
  const right = p.marks.filter(Boolean).length;
  return (
    <View style={{ width, height: (width * 16) / 9, backgroundColor: C.bg, padding: 24 * u, justifyContent: 'space-between', alignItems: 'center' }}>
      <View style={{ alignItems: 'center', gap: 8 * u }}>
        <Logo size={110 * u} />
        <Txt f="l" size={40 * u} center>
          {t('Daily 10')}
        </Txt>
      </View>
      <View style={{ alignItems: 'center' }}>
        <Txt f="l" size={118 * u} center>
          {`${right}/${DAILY}`}
        </Txt>
        <Txt f="m" size={30 * u} center>
          {verdict(right)}
        </Txt>
      </View>
      <Marks marks={p.marks} size={46 * u} />
      <View style={{ alignItems: 'center', gap: 4 * u }}>
        <Txt f="m" size={24 * u} center>
          {streakText(p.streak.count)}
        </Txt>
        <Txt size={16 * u} center>
          {t('Can you guess what most people picked?')}
        </Txt>
      </View>
    </View>
  );
}
