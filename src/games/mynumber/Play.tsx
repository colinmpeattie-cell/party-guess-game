import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Alert, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useKeepAwake } from 'expo-keep-awake';
import type { GameBackend } from '../../backend/types.ts';
import { gameNow } from '../../backend/store.ts';
import { feel, loadSounds } from '../../fx/feedback.ts';
import { loadTimed } from '../../fx/music.ts';
import type { Player, RoomState } from '../../game/types.ts';
import { t } from '../../i18n/index.ts';
import { Points } from '../../screens/QuestionView.tsx';
import { Avatar } from '../../ui/Avatar.tsx';
import { Icon } from '../../ui/Badge.tsx';
import { BombTimer, Heat } from '../../ui/Bomb.tsx';
import { Button } from '../../ui/Button.tsx';
import { Confetti } from '../../ui/Confetti.tsx';
import { DrainBar } from '../../ui/DrainBar.tsx';
import { Leaderboard } from '../../ui/Leaderboard.tsx';
import { Num } from '../../ui/Num.tsx';
import { Plate } from '../../ui/Plate.tsx';
import { Screen } from '../../ui/Screen.tsx';
import { Tap, useCountdown, useFeelAt } from '../../ui/Tap.tsx';
import { Txt, widthOf } from '../../ui/Txt.tsx';
import { Bump, Enter, Flip, POP, useAfter } from '../../ui/motion.tsx';
import { C, F, GUTTER, MAX_W } from '../../ui/theme.ts';
import { ideasFor } from './asks.ts';
import { ASK_MS, GUESS_MS, HIGHEST, dataOf, needsLine, numberOf, pointsFor, turnsEach, type Turn } from './rules.ts';
import { useHold } from './useHold.ts';

/** The reveal: the guess stands there, the number turns over, then how far off it was. */
const FLIP_AT = 1000;
const VERDICT_AT = 2000;
/** This near is worth a cheer. */
const NEAR = 10;
/** The roll in secret.wav before its hit, which lands as the number shows. */
const ROLL_MS = 700;
/** Fingers settling on the phone don't hide the number right away. */
const SETTLE_MS = 1000;

type Bar = { left: ReactNode; right: ReactNode };

export function MyNumber({ game, s }: { game: GameBackend; s: RoomState }) {
  const d = dataOf(s);
  const me = s.players.find((p) => p.id === game.playerId)!;
  const who = s.players.find((p) => p.id === d.turns[d.at]);
  const mine = who?.id === me.id;
  // Nobody touches a phone for a minute at a time.
  useKeepAwake('mynumber', { suppressDeactivateWarnings: true });
  useEffect(() => {
    loadSounds(['turn', 'secret', 'timeup', 'flip', 'exact', 'close', 'split']);
    loadTimed([15]);
  }, []);

  const { step, phase } = s;
  const send = async (move: unknown) => {
    if (!step) return true;
    try {
      await game.move(step, move);
      return true;
    } catch (e) {
      const { message } = e as Error;
      if (/Already locked|Too late|Time is up/.test(message)) return true;
      Alert.alert(t('Could not send that'), t(message));
      return false;
    }
  };

  const won = phase === 'answer' && mine ? pointsFor(d.results[d.at]!.off) : 0;
  const bar: Bar = {
    left: (
      <Txt f="m" size={18} lines={1}>
        {t('Turn {a} of {b}', { a: d.at + 1, b: d.turns.length })}
      </Txt>
    ),
    right: <Points key={`${d.at}${phase}`} from={me.score - won} to={me.score} delay={won ? VERDICT_AT + 250 : 0} />,
  };
  // They can only be missing for a moment, while the room is being read again.
  if (!who) return <Screen {...bar}>{null}</Screen>;
  const turn = { s, who, mine, bar, send };
  if (phase === 'leaderboard') return <Board s={s} me={me.id} bar={bar} />;
  if (phase === 'answer') return <Reveal key={step} {...turn} r={d.results[d.at]!} />;
  if (phase === 'guess') return mine ? <Guess key={step} {...turn} /> : <Waiting key={step} {...turn} />;
  if (phase === 'ask') return mine ? <Forehead key={step} {...turn} /> : <Asked key={step} {...turn} />;
  return <Ready key={step} {...turn} at={d.at} />;
}

interface TurnProps {
  s: RoomState;
  who: Player;
  /** It is this phone's turn. */
  mine: boolean;
  bar: Bar;
  /** False if the move didn't count, so it can be tried again. */
  send: (move: unknown) => Promise<boolean>;
}

const useAcross = () => Math.min(useWindowDimensions().width, MAX_W) - 2 * GUTTER;

/** One line in big letters, as large as fits, with room above for the dots of an Ä. */
function Big({ children, max }: { children: string; max: number }) {
  // Block letters are drawn 1.2 times as large as the size asked for.
  const size = Math.min(max, useAcross() / (widthOf(children) * 1.2 * 1.06));
  return (
    <Txt f="l" size={size} center lines={1} style={{ lineHeight: Math.round(size * 1.2 * 1.16) }}>
      {children}
    </Txt>
  );
}

function Title({ children }: { children: string }) {
  return (
    <Enter y={-28}>
      <Big max={44}>{children}</Big>
    </Enter>
  );
}

function Ready({ s, who, mine, bar, send, at }: TurnProps & { at: number }) {
  useFeelAt('turn', 0);
  useCountdown(s.phaseEndsAt, mine);
  const { height } = useWindowDimensions();
  const small = height < 700;
  const [sent, setSent] = useState(false);
  const ready = async () => {
    setSent(true);
    if (!(await send(true))) setSent(false);
  };
  return (
    <Screen {...bar} style={{ gap: 16 }}>
      <Title>{mine ? t('Your turn') : t('{name} is up', { name: who.name })}</Title>
      <View style={{ flex: 1, justifyContent: 'center', gap: small ? 12 : 20 }}>
        {/* The smallest phones need the room for what to do. */}
        {!(mine && height < 600) && (
          <Enter scale={0.3} spring={POP} style={{ alignItems: 'center' }}>
            <Avatar avatar={who.avatar} size={small && mine ? 84 : Math.min(150, height * 0.18)} />
          </Enter>
        )}
        <Txt size={18} center>
          {mine ? t('Tap Ready, then hold the phone to your forehead with the screen facing out. No peeking!') : t('You’ll see their number, and they won’t. Get ready to answer their questions.')}
        </Txt>
        {mine && (
          <Enter delay={250} y={40}>
            <Plate inner={{ padding: 12, gap: 6 }}>
              <Txt f="m" size={18}>
                {t('You could ask')}
              </Txt>
              {ideasFor(at).slice(0, small ? 2 : 3).map((x) => (
                <Txt key={x}>{x}</Txt>
              ))}
            </Plate>
          </Enter>
        )}
      </View>
      <DrainBar s={s} label={mine ? t('Tap Ready before this runs out') : t('Waiting for {name}…', { name: who.name })} />
      {mine && <Button title={t('Ready')} sound="lock" onPress={ready} busy={sent} />}
    </Screen>
  );
}

/** Counts 3, 2, 1, then says the number may show. The same moment on every phone. */
function useShown(s: RoomState): { shown: boolean; count: number } {
  const showAt = s.phaseEndsAt - ASK_MS;
  const read = () => Math.max(0, Math.ceil((showAt - gameNow()) / 1000));
  const [count, setCount] = useState(read);
  useEffect(() => {
    if (count <= 0) return;
    const id = setTimeout(() => setCount(count - 1), Math.max(0, showAt - gameNow() - (count - 1) * 1000));
    return () => clearTimeout(id);
  }, [count, showAt]);
  useCountdown(showAt);
  useEffect(() => {
    const ms = showAt - ROLL_MS - gameNow();
    if (ms < 0) return;
    const id = setTimeout(() => feel('secret'), ms);
    return () => clearTimeout(id);
  }, [showAt]);
  return { shown: count <= 0, count };
}

/** True once the minute is over by this phone's clock, a moment before the server says so. */
function useTimeUp(endsAt: number): boolean {
  const [over, setOver] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => {
      setOver(true);
      feel('timeup');
    }, Math.max(0, endsAt - gameNow()));
    return () => clearTimeout(id);
  }, [endsAt]);
  return over;
}

/** The number as large as its box allows. Text size settings don't apply: it already fills the box. */
export function Huge({ n, width, height, c = C.ink }: { n: number; width: number; height: number; c?: string }) {
  const text = String(n);
  const line = needsLine(n);
  const size = Math.min(width / (widthOf(text) * 1.04), (height - (line ? 24 : 0)) / 0.86);
  return (
    <View style={{ width, height, alignItems: 'center', justifyContent: 'center' }}>
      <Text allowFontScaling={false} numberOfLines={1} style={{ fontFamily: F.l, fontSize: size, lineHeight: size * 0.94, color: c }}>
        {text}
      </Text>
      {line && <View style={{ width: size * widthOf(text) * 0.8, height: Math.max(4, size * 0.04), backgroundColor: c }} />}
    </View>
  );
}

/** The guesser's own phone, on their forehead: nothing but the number. A tap, looking at it, or time up hides it. */
function Forehead({ s, send }: TurnProps) {
  const { width, height } = useWindowDimensions();
  const { shown, count } = useShown(s);
  const over = useTimeUp(s.phaseEndsAt);
  const [stopped, setStopped] = useState(false);
  const hold = useHold(true);
  const settled = useAfter(Math.max(1, s.phaseEndsAt - ASK_MS + SETTLE_MS - gameNow()));
  useCountdown(s.phaseEndsAt, !stopped);
  const number = numberOf(s);

  const stop = async () => {
    if (!settled || stopped || over) return;
    setStopped(true);
    feel('lock');
    if (!(await send(true))) setStopped(false);
  };

  const center = { flex: 1, alignItems: 'center', justifyContent: 'center', padding: GUTTER, gap: 16 } as const;
  let body: ReactNode;
  if (over || stopped) {
    body = (
      <View style={center}>
        <Txt f="l" size={52} center>
          {t('Time to guess')}
        </Txt>
      </View>
    );
  } else if (!shown) {
    body = (
      <View style={center}>
        <Txt f="l" size={34} center>
          {t('Phone to your forehead')}
        </Txt>
        <Enter key={count} scale={1.8} spring={POP}>
          <Txt f="l" size={130}>
            {count}
          </Txt>
        </Enter>
        <Txt size={18} center>
          {t('Screen facing out')}
        </Txt>
      </View>
    );
  } else if (hold?.faceUp || number === null) {
    // They are looking at the screen, or it lies on a table.
    body = (
      <View style={center}>
        <Icon name="eye" size={96} />
        <Txt f="l" size={40} center>
          {t('No peeking!')}
        </Txt>
        <Txt size={18} center>
          {t('Hold the phone to your forehead. Tap when you’re ready to guess.')}
        </Txt>
      </View>
    );
  } else {
    const turn = hold?.turn ?? 0;
    const sideways = turn % 180 !== 0;
    const [w, h] = sideways ? [height, width] : [width, height];
    body = (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <View style={{ width: w, height: h, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: `${turn}deg` }] }}>
          <Huge n={number} width={w - (sideways ? 120 : 40)} height={h - (sideways ? 40 : 160)} />
        </View>
      </View>
    );
  }
  return (
    <Pressable onPress={stop} accessibilityRole="button" accessibilityLabel={t('Hide the number and guess')} style={{ flex: 1, backgroundColor: C.bg }}>
      {body}
    </Pressable>
  );
}

/** Everyone else, while they are being asked. */
function Asked({ s, who, bar }: TurnProps) {
  const { shown, count } = useShown(s);
  const over = useTimeUp(s.phaseEndsAt);
  useCountdown(s.phaseEndsAt);
  const across = useAcross();
  const [box, setBox] = useState(0);
  const number = numberOf(s);
  return (
    <Screen {...bar} style={{ gap: 16 }}>
      <Title>{t('{name}’s number', { name: who.name })}</Title>
      <View style={{ flex: 1, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }} onLayout={(e) => setBox(e.nativeEvent.layout.height)}>
        {box > 0 &&
          !over &&
          (shown && number !== null ? (
            <Enter scale={1.6} spring={POP}>
              <Huge n={number} width={across - 56} height={box - 40} />
            </Enter>
          ) : (
            <Enter key={count} scale={1.8} spring={POP}>
              <Txt f="l" size={40} center>
                {t('Get ready')}
              </Txt>
            </Enter>
          ))}
      </View>
      <View style={{ gap: 4 }}>
        <Txt f="m" size={22} center>
          {t('Answer honestly')}
        </Txt>
        <Txt size={17} center>
          {t('Don’t say any number, “higher” or “lower”.')}
        </Txt>
      </View>
      <DrainBar s={s} label={t('{name} can stop early and guess', { name: who.name })} />
    </Screen>
  );
}

function Guess({ s, bar, send }: TurnProps) {
  const across = useAcross();
  const { height } = useWindowDimensions();
  const [typed, setTyped] = useState('');
  const [locked, setLocked] = useState(false);
  const n = Number(typed);

  const lock = async () => {
    if (locked || !n) return;
    setLocked(true);
    feel('lock');
    if (!(await send(n))) setLocked(false);
  };
  // Out of time with a number typed but not locked: it still counts.
  const last = useRef(lock);
  useEffect(() => {
    last.current = lock;
  });
  useEffect(() => {
    const id = setTimeout(() => last.current(), s.phaseEndsAt - gameNow() - 150);
    return () => clearTimeout(id);
  }, [s.phaseEndsAt]);
  useCountdown(s.phaseEndsAt, !locked);

  const press = (key: string) => {
    const next = key === 'back' ? typed.slice(0, -1) : typed + key;
    if (key !== 'back' && (Number(next) < 1 || Number(next) > HIGHEST)) return feel('nope');
    setTyped(next);
    feel('tap');
  };
  const keyH = Math.min(72, Math.max(46, (height - 460) / 4));
  const key = (k: string, face: ReactNode, label: string) => (
    <Tap key={k} disabled={locked} onPress={() => press(k)} sound={null} accessibilityRole="button" accessibilityLabel={label} style={{ width: (across - 16) / 3, height: keyH, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}>
      {face}
    </Tap>
  );

  return (
    <Screen {...bar} style={{ gap: 12, paddingTop: 0 }} over={<Heat endsAt={s.phaseEndsAt} />}>
      <Title>{t('What’s your number?')}</Title>
      <BombTimer endsAt={s.phaseEndsAt} totalMs={GUESS_MS} width={across} />
      <View style={{ flex: 1, minHeight: 80, alignItems: 'center', justifyContent: 'center' }}>
        <Bump on={typed} by={1.12}>
          <View accessibilityLiveRegion="polite" style={{ minWidth: 170, height: 96, paddingHorizontal: 16, backgroundColor: locked ? C.pop : C.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Num f="l" size={68}>
              {typed || '?'}
            </Num>
          </View>
        </Bump>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((k) =>
          key(
            k,
            <Txt f="l" size={30}>
              {k}
            </Txt>,
            k,
          ),
        )}
        <View style={{ width: (across - 16) / 3 }} />
        {key(
          '0',
          <Txt f="l" size={30}>
            0
          </Txt>,
          '0',
        )}
        {key('back', <Icon name="back" size={28} />, t('Delete'))}
      </View>
      <Button title={n ? t('Lock in {n}', { n }) : t('1 to 100')} sound={null} onPress={lock} disabled={!n || locked} />
    </Screen>
  );
}

/** The others' phones while the guesser types. The number is gone from them too, in case of a glance. */
function Waiting({ s, who, bar }: TurnProps) {
  return (
    <Screen {...bar} style={{ gap: 16 }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 }}>
        <Enter scale={0.3} spring={POP}>
          <Avatar avatar={who.avatar} size={150} />
        </Enter>
        <Title>{t('{name} is guessing', { name: who.name })}</Title>
        <Txt size={18} center>
          {t('Don’t give it away now.')}
        </Txt>
      </View>
      <DrainBar s={s} label={t('Waiting for {name}…', { name: who.name })} />
    </Screen>
  );
}

function Reveal({ s, who, mine, bar, r }: TurnProps & { r: Turn }) {
  const across = useAcross();
  const { height } = useWindowDimensions();
  const d = dataOf(s);
  const guessed = r.guess !== null;
  const exact = r.off === 0;
  useFeelAt('flip', FLIP_AT);
  useFeelAt(exact ? 'exact' : guessed && r.off <= NEAR ? 'close' : 'wrong', VERDICT_AT);
  const landed = useAfter(VERDICT_AT);
  const title = !guessed ? t('No guess') : exact ? t('Exactly right') : t('{n} away', { n: r.off });
  const next = s.players.find((p) => p.id === d.turns[d.at + 1]);
  const w = (across - 8) / 2;
  const h = Math.min(190, height * 0.24);
  const box = (label: string, face: string, c: string, n: number | null) => (
    <View style={{ width: w, height: h, backgroundColor: face, padding: 10, alignItems: 'center' }}>
      <Txt f="m" size={Math.min(18, (w - 20) / (widthOf(label) * 1.2 * 1.06))} c={c} center lines={1}>
        {label}
      </Txt>
      {n === null ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Txt f="l" size={70} c={c}>
            ?
          </Txt>
        </View>
      ) : (
        <Huge n={n} width={w - 36} height={h - 52} c={c} />
      )}
    </View>
  );
  return (
    <Screen {...bar} style={{ gap: 20 }}>
      <View style={{ flex: 1, justifyContent: 'center', gap: 28 }}>
        <View style={{ minHeight: 110, alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>
          {exact && landed && <Confetti rx={across * 0.5} ry={150} />}
          <Enter delay={VERDICT_AT} scale={2.4} spring={POP}>
            <Big max={64}>{title}</Big>
          </Enter>
          <Enter delay={VERDICT_AT + 200} y={18}>
            <Txt f="m" size={24} center lines={1}>
              {mine ? `+${pointsFor(r.off)}` : t('+{n} for {name}', { n: pointsFor(r.off), name: who.name })}
            </Txt>
          </Enter>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Enter x={-across}>{box(mine ? t('You said') : t('{name} said', { name: who.name }), C.surface, C.ink, r.guess)}</Enter>
          <Enter x={across}>
            <Flip delay={FLIP_AT} back={box(t('The number'), C.ink, C.surface, null)}>
              {box(t('The number'), exact ? C.pop : C.ink, exact ? C.ink : C.surface, r.number)}
            </Flip>
          </Enter>
        </View>
        <Enter delay={VERDICT_AT - 200} y={20}>
          <Line r={r} who={who} width={across} />
        </Enter>
      </View>
      <Txt f="m" size={20} center lines={1} style={{ minHeight: 28 }}>
        {next ? (next.id === who.id ? '' : t('Next up: {name}', { name: next.name })) : t('That was the last turn')}
      </Txt>
    </Screen>
  );
}

/** From 1 to 100: where the number is, where the guess landed, and the gap between them. */
function Line({ r, who, width }: { r: Turn; who: Player; width: number }) {
  const FACE = 44;
  // The face on the line stays inside the screen at both ends.
  const at = (n: number) => FACE / 2 + ((width - FACE) * (n - 1)) / (HIGHEST - 1);
  const [from, to] = [Math.min(r.number, r.guess ?? r.number), Math.max(r.number, r.guess ?? r.number)];
  return (
    <View style={{ height: FACE + 56 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {r.guess !== null && (
        <View style={{ position: 'absolute', left: at(r.guess) - FACE / 2, top: 0 }}>
          <Avatar avatar={who.avatar} size={FACE} />
        </View>
      )}
      <View style={{ position: 'absolute', left: FACE / 2, right: FACE / 2, top: FACE + 8, height: 14, backgroundColor: C.line }} />
      <View style={{ position: 'absolute', left: at(from), width: at(to) - at(from), top: FACE + 8, height: 14, backgroundColor: C.surface }} />
      <View style={{ position: 'absolute', left: at(r.number) - 4, width: 8, top: FACE + 2, height: 26, backgroundColor: C.ink }} />
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10 }}>
        <Txt f="m" size={16}>
          1
        </Txt>
        <Txt f="m" size={16}>
          {HIGHEST}
        </Txt>
      </View>
    </View>
  );
}

function Board({ s, me, bar }: { s: RoomState; me: string; bar: Bar }) {
  useFeelAt('move', 0);
  const left = turnsEach(s.players.length) - s.round;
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
      <DrainBar s={s} label={left === 1 ? t('One more turn each') : t('{n} more turns each', { n: left })} />
    </Screen>
  );
}
