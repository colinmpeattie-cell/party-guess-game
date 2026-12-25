import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import type { GameBackend } from '../../backend/types.ts';
import { gameNow } from '../../backend/store.ts';
import { STEPS, feel, loadSounds, step as landing, type Moment } from '../../fx/feedback.ts';
import { optionArt } from '../../game/content.ts';
import { ROUND_MULTIPLIER } from '../../game/rules.ts';
import type { Player, RoomState } from '../../game/types.ts';
import { t } from '../../i18n/index.ts';
import { Points } from '../../screens/QuestionView.tsx';
import { Avatar } from '../../ui/Avatar.tsx';
import { Badge } from '../../ui/Badge.tsx';
import { BombTimer, Heat, bombHeight } from '../../ui/Bomb.tsx';
import { Button } from '../../ui/Button.tsx';
import { Confetti } from '../../ui/Confetti.tsx';
import { DrainBar } from '../../ui/DrainBar.tsx';
import { Leaderboard } from '../../ui/Leaderboard.tsx';
import { Num } from '../../ui/Num.tsx';
import { OptionCard } from '../../ui/OptionCard.tsx';
import { Screen } from '../../ui/Screen.tsx';
import { Tap, useCountdown, useFeelAt } from '../../ui/Tap.tsx';
import { Txt, fitSize } from '../../ui/Txt.tsx';
import { Bump, Enter, POP, useAfter } from '../../ui/motion.tsx';
import { C, GUTTER, MAX_W } from '../../ui/theme.ts';
import { sidesOf } from './pairs.ts';
import { GUESS_MS, PAIRS_PER_ROUND, PICK_MS, dataOf, onFirst, pickOf, type PairResult, type Side } from './rules.ts';

/** The reveal: icons run onto the pictures one by one, then the verdict lands. */
const RUN_AT = 400;
const RUN_GAP = 180;
const VERDICT_AT = 2200;
/** An even or one-sided room is said after the verdict. */
const SHAPE_AT = 3400;
const TITLE_H = 44;

export function ThisOrThat({ game, s }: { game: GameBackend; s: RoomState }) {
  const d = dataOf(s);
  const me = s.players.find((p) => p.id === game.playerId)!;
  useEffect(() => loadSounds(['pick', 'split', 'exact', 'close', 'even', 'onesided', ...STEPS]), []);
  if (s.phase === 'reveal') return <RoundCard key={s.round} s={s} />;

  const won = s.phase === 'answer' ? (d.results[d.at]?.points[me.id] ?? 0) : 0;
  const bar = {
    left: (
      <Txt f="m" size={18} c={C.dim} lines={1}>
        {t('R:')}
        <Txt f="m" size={18}>
          {s.round}
        </Txt>
        {'  '}
        {t('Q:')}
        <Txt f="m" size={18}>
          {(d.at % PAIRS_PER_ROUND) + 1}/{PAIRS_PER_ROUND}
        </Txt>
      </Txt>
    ),
    // The points wait for the verdict, so they don't give it away.
    right: <Points key={`${d.at}${s.phase}`} from={me.score - won} to={me.score} delay={won ? VERDICT_AT + 250 : 0} />,
  };
  if (s.phase === 'leaderboard') return <Board s={s} me={me.id} bar={bar} />;
  return <Pair key={d.at} game={game} s={s} me={me} bar={bar} />;
}

type Bar = { left: ReactNode; right: ReactNode };

function RoundCard({ s }: { s: RoomState }) {
  useFeelAt(`round${s.round}` as Moment, 0);
  return (
    <Screen style={{ alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <Enter y={-60}>
        <Txt f="m" size={26}>
          {t('Round {n}', { n: s.round })}
        </Txt>
      </Enter>
      <Enter delay={150} scale={2.6} spring={POP}>
        <Txt f="l" size={120}>
          {ROUND_MULTIPLIER[s.round - 1]}x
        </Txt>
      </Enter>
      <Enter delay={420} y={30}>
        <Txt f="m" center style={{ maxWidth: 270 }}>
          {t(s.mode === 'duos' ? 'Pick one. Then guess if they agree' : 'Pick one. Then guess the split')}
        </Txt>
      </Enter>
      <Enter delay={560} y={30}>
        <Txt size={17} c={C.dim} center>
          {[t('Easy ones to warm up'), t('Now it gets close'), t('No easy answers')][s.round - 1]}
        </Txt>
      </Enter>
    </Screen>
  );
}

function Board({ s, me, bar }: { s: RoomState; me: string; bar: Bar }) {
  useFeelAt('move', 0);
  return (
    <Screen {...bar} style={{ paddingHorizontal: 16, paddingTop: 4 }}>
      <Enter y={-30}>
        <Txt f="l" size={32} center lines={1} style={{ marginBottom: 8 }}>
          {t('Leaderboard')}
        </Txt>
      </Enter>
      <View style={{ flex: 1 }} />
      <Leaderboard players={s.players} meId={me} />
      <View style={{ flex: 1, minHeight: 6 }} />
      <DrainBar s={s} label={t('Round {n} is worth {x}x', { n: s.round + 1, x: ROUND_MULTIPLIER[s.round]! })} />
    </Screen>
  );
}

/** One pair, from picking to the reveal. The two pictures stay in place the whole time. */
function Pair({ game, s, me, bar }: { game: GameBackend; s: RoomState; me: Player; bar: Bar }) {
  const d = dataOf(s);
  const { width } = useWindowDimensions();
  const across = Math.min(width, MAX_W) - 2 * GUTTER;
  const [box, setBox] = useState(0);
  const h = Math.floor((box - 8) / 2);
  const arts = sidesOf(d.pairs[d.at]!).map((k) => optionArt(k) ?? { kind: 'swatch' as const, color: C.ink, label: '?' });
  const other = s.mode === 'duos' ? s.players.find((p) => p.id !== me.id) : undefined;
  const { phase, step } = s;
  const result = phase === 'answer' ? d.results[d.at] : undefined;

  // What was tapped shows at once; the server's word follows. A choice belongs to its step.
  const [sent, setSent] = useState<{ step: string; move: number } | null>(null);
  const [myPick, setMyPick] = useState<Side | null>(() => pickOf(s));
  const mine = myPick ?? pickOf(s);
  const locked = (sent?.step === step ? sent.move : null) ?? (phase === 'answer' ? null : (s.myMove as number | null));

  const send = async (move: number, sound: Moment) => {
    if (!step || locked !== null) return;
    setSent({ step, move });
    if (phase === 'pick') setMyPick(move as Side);
    feel(sound);
    try {
      await game.move(step, move);
    } catch (e) {
      const { message } = e as Error;
      if (/Already locked/.test(message)) return;
      // It never counted, so it opens up for another try.
      setSent(null);
      if (phase === 'pick') setMyPick(null);
      if (!/Too late|Time is up/.test(message)) Alert.alert(t('Could not lock that in'), t(message));
    }
  };

  // The split being guessed: how many are on the first picture. Your own pick is always counted.
  const n = d.voters.length;
  const low = mine === 0 ? 1 : 0;
  const high = n - (mine === 1 ? 1 : 0);
  const [moved, setMoved] = useState<number | null>(null);
  const first = locked !== null && phase === 'guess' ? locked : (moved ?? Math.min(high, Math.max(low, Math.floor(n / 2))));

  // Out of time with a split set but not locked: it still counts.
  const last = useRef({ send, moved });
  useEffect(() => {
    last.current = { send, moved };
  });
  useEffect(() => {
    if (phase !== 'guess') return;
    const id = setTimeout(() => last.current.moved !== null && last.current.send(last.current.moved, 'split'), s.phaseEndsAt - gameNow() - 150);
    return () => clearTimeout(id);
  }, [phase, s.phaseEndsAt]);
  useCountdown(s.phaseEndsAt, phase !== 'answer' && locked === null);

  // A soft blip for each of the others who is done.
  const done = s.done.filter((id) => id !== me.id).length;
  const heard = useRef({ step, done });
  useEffect(() => {
    if (heard.current.step === step && done > heard.current.done) feel('answered');
    heard.current = { step, done };
  }, [step, done]);

  const tap = (side: Side) => {
    if (phase === 'pick') return void send(side, 'pick');
    const to = Math.min(high, Math.max(low, first + (side === 0 ? 1 : -1)));
    if (to === first) return feel('nope');
    setMoved(to);
    feel('tap');
  };

  const setting = phase === 'guess' && !other && locked === null;
  const title = phase === 'pick' ? t('Which one are you?') : other ? t('Did {name} pick the same?', { name: other.name }) : t('How did everyone split?');
  const face = Math.min(36, (across - 8 * (s.players.length - 1)) / s.players.length);
  const doing = s.players.map((p) => ({ p, done: s.done.includes(p.id) || (p.id === me.id && locked !== null) }));

  return (
    <Screen {...bar} style={{ paddingTop: 0 }} over={phase !== 'answer' && <Heat key={step} endsAt={s.phaseEndsAt} />}>
      <View style={{ height: TITLE_H + bombHeight(across) + 8 }}>
        {result ? (
          <Verdict s={s} r={result} me={me} other={other} arts={arts.map((a) => a.label)} />
        ) : (
          <>
            <Enter key={title} y={-28} style={{ height: TITLE_H, justifyContent: 'center' }}>
              <Txt f="l" size={fitSize(title, across, 1, 32)} lines={1}>
                {title}
              </Txt>
            </Enter>
            <BombTimer key={step} endsAt={s.phaseEndsAt} totalMs={phase === 'pick' ? PICK_MS : GUESS_MS} width={across} />
          </>
        )}
      </View>
      <View style={{ flex: 1, marginTop: 8 }} onLayout={(e) => setBox(e.nativeEvent.layout.height)}>
        {h > 0 && (
          <View style={{ gap: 8 }}>
            {([0, 1] as const).map((side) => (
              <Enter key={side} x={side ? width : -width}>
                <Tap
                  disabled={!(phase === 'pick' ? locked === null : setting)}
                  onPress={() => tap(side)}
                  sound={null}
                  squeeze={0.97}
                  accessibilityRole="button"
                  accessibilityLabel={arts[side]!.label}
                  accessibilityHint={setting ? t('Moves one person here') : undefined}
                  accessibilityState={{ selected: mine === side }}
                  style={{ opacity: phase === 'pick' && mine !== null && mine !== side ? 0.45 : 1 }}
                >
                  <OptionCard art={arts[side]!} size={across} height={h} picked={mine === side} />
                  {phase === 'pick' && mine === side && (
                    <Enter scale={0.2} spring={POP} style={{ position: 'absolute', top: 0, right: 0 }}>
                      <Badge name="tick" size={52} />
                    </Enter>
                  )}
                  {phase === 'guess' && !other && <Count n={side === 0 ? first : n - first} plus={setting && (side === 0 ? first < high : first > low)} />}
                  {phase === 'guess' && mine === side && (
                    <View style={{ position: 'absolute', left: 10, top: 10 }}>
                      <Avatar avatar={me.avatar} size={52} ring={C.surface} />
                    </View>
                  )}
                  {result && <Runners s={s} r={result} side={side} me={me.id} width={across} />}
                </Tap>
              </Enter>
            ))}
            {phase === 'pick' && (
              <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: h, alignItems: 'center' }}>
                <Enter delay={250} scale={0.2} spring={POP}>
                  <View style={{ backgroundColor: C.ink, paddingHorizontal: 12, height: 48, justifyContent: 'center' }}>
                    <Txt f="l" size={26} c={C.surface}>
                      {t('or')}
                    </Txt>
                  </View>
                </Enter>
              </View>
            )}
          </View>
        )}
      </View>
      <View style={{ height: 78, justifyContent: 'flex-end' }}>
        {result ? (
          <Shape s={s} r={result} />
        ) : setting ? (
          <Button title={t('Lock in {a} and {b}', { a: first, b: n - first })} sound={null} onPress={() => send(first, 'split')} />
        ) : phase === 'guess' && other && locked === null ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {/* As a split: both on your side, or one on each. */}
            <Button title={t('Same')} sound={null} style={{ flex: 1 }} onPress={() => send(mine === 0 ? 2 : 0, 'split')} />
            <Button title={t('Different')} sound={null} kind="secondary" style={{ flex: 1 }} onPress={() => send(1, 'split')} />
          </View>
        ) : (
          <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', paddingBottom: 12 }}>
            {doing.map(({ p, done: ready }) => (
              <View key={p.id} accessible accessibilityLabel={ready ? `${p.name} ✓` : p.name}>
                <View style={{ opacity: ready ? 1 : 0.4 }}>
                  <Avatar avatar={p.avatar} size={face} />
                </View>
                {ready && (
                  <Enter scale={0.2} spring={POP} style={{ position: 'absolute', right: -5, bottom: -3 }}>
                    <Badge name="tick" size={20} />
                  </Enter>
                )}
              </View>
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

/** How many are on a picture, in its corner. `plus`: tapping puts one more there. */
function Count({ n, plus }: { n: number; plus?: boolean }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, right: 0, flexDirection: 'row' }}>
      {plus && (
        <View style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Badge name="plus" size={32} />
        </View>
      )}
      <View style={{ minWidth: 76, height: 84, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Bump on={n + 1} by={1.2}>
          <Num f="l" size={54}>
            {String(n)}
          </Num>
        </Bump>
      </View>
    </View>
  );
}

/** Everyone who picked this side, running onto its picture. The order is the same on every phone, and mixes the sides. */
function Runners({ s, r, side, me, width }: { s: RoomState; r: PairResult; side: Side; me: string; width: number }) {
  const all = s.players.filter((p) => r.picks[p.id] !== undefined);
  const here = all.filter((p) => r.picks[p.id] === side);
  // Four in a row fit beside the count.
  const size = Math.min(60, (width - 76 - 5 * 8) / 4);
  return (
    <>
      <Landed at={here.map((p) => RUN_AT + all.indexOf(p) * RUN_GAP)} />
      <View style={{ position: 'absolute', left: 8, top: 8, width: size * 4 + 32, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {here.map((p) => (
          <Runner key={p.id} p={p} order={all.indexOf(p)} from={side ? -1 : 1} size={size} me={p.id === me} right={r.guesses[p.id] === onFirst(r)} />
        ))}
      </View>
    </>
  );
}

function Runner({ p, order, from, size, me, right }: { p: Player; order: number; from: number; size: number; me: boolean; right: boolean }) {
  const at = RUN_AT + order * RUN_GAP;
  useFeelAt(landing(order + 1), at + 120);
  return (
    <Enter delay={at} x={(order % 2 ? 1 : -1) * 160} y={from * 260} scale={0.5} spring={POP}>
      <Avatar avatar={p.avatar} size={size} ring={me ? C.pop : C.surface} />
      {right && (
        <Enter delay={VERDICT_AT + 200 + order * 60} scale={0} spring={POP} style={{ position: 'absolute', right: -4, bottom: -4 }}>
          <Badge name="tick" size={24} />
        </Enter>
      )}
    </Enter>
  );
}

/** The count in the corner goes up as each icon lands. `at`: when each one does. */
function Landed({ at }: { at: number[] }) {
  const [n, setN] = useState(0);
  const times = at.join();
  useEffect(() => {
    const ids = times ? times.split(',').map((ms, i) => setTimeout(() => setN(i + 1), Number(ms) + 120)) : [];
    return () => ids.forEach(clearTimeout);
  }, [times]);
  return <Count n={n} />;
}

const picked = (r: PairResult) => Object.keys(r.picks).length;

function Verdict({ s, r, me, other, arts }: { s: RoomState; r: PairResult; me: Player; other?: Player; arts: string[] }) {
  const { width } = useWindowDimensions();
  const across = Math.min(width, MAX_W) - 2 * GUTTER;
  const played = picked(r) > 1;
  const guess = r.guesses[me.id];
  const points = r.points[me.id] ?? 0;
  const exact = played && guess === onFirst(r);
  const landed = useAfter(VERDICT_AT);
  const theirs = other && r.picks[other.id];
  const title = !played ? t('Too few picks') : points ? `+${points.toLocaleString()}` : guess === undefined ? t('Too slow') : t('Nope');
  const said = guess === undefined ? '' : t('You said {a} and {b}', { a: guess, b: picked(r) - guess });
  const sub = !played
    ? t('No points this time')
    : other && theirs !== undefined
      ? exact
        ? t('You know {name}!', { name: other.name })
        : t('{name} picked {answer}', { name: other.name, answer: arts[theirs]! })
      : exact
        ? t('Exactly right')
        : points
          ? t('Just one off')
          : said;
  useFeelAt(exact ? 'exact' : points ? 'close' : 'wrong', VERDICT_AT, played);
  // While the icons run, what the player is hoping for.
  const wait = other ? t('{name} picked…', { name: other.name }) : said;
  if (!landed && played)
    return (
      <Enter y={-28} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Txt f="l" size={fitSize(wait, across, 1, 40)} lines={1}>
          {wait}
        </Txt>
      </Enter>
    );
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', zIndex: 1 }}>
      {exact && <Confetti rx={across * 0.5} ry={150} />}
      <Enter scale={2.4} spring={POP}>
        <Txt f="l" size={fitSize(title, across, 1, 56)} lines={1}>
          {title}
        </Txt>
      </Enter>
      {!!sub && (
        <Enter delay={160} y={18}>
          <Txt f="m" size={fitSize(sub, across, 1, 21)} center lines={1}>
            {sub}
          </Txt>
        </Enter>
      )}
    </View>
  );
}

/** Below the pictures: who didn't pick, and when the room was even or all on one side. */
function Shape({ s, r }: { s: RoomState; r: PairResult }) {
  const n = picked(r);
  const first = onFirst(r);
  const slow = s.players.filter((p) => r.picks[p.id] === undefined && !p.away);
  // With two, agreeing or not is the whole answer already.
  const shape = n < 3 ? null : first === 0 || first === n ? 'onesided' : first * 2 === n ? 'even' : null;
  useFeelAt(shape ?? 'even', SHAPE_AT, !!shape);
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
      {shape && (
        <Enter delay={SHAPE_AT} scale={0.5} spring={POP}>
          <Txt f="m" size={24} center lines={1}>
            {shape === 'even' ? t('Right down the middle') : t('Everyone agrees')}
          </Txt>
        </Enter>
      )}
      {slow.length > 0 && (
        <Txt size={15} c={C.dim} center lines={1}>
          {t('Didn’t pick: {names}', { names: slow.map((p) => p.name).join(', ') })}
        </Txt>
      )}
    </View>
  );
}
