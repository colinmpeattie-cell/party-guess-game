import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Alert, Platform, TextInput, View, useWindowDimensions } from 'react-native';
import type { GameBackend } from '../../backend/types.ts';
import { gameNow } from '../../backend/store.ts';
import { STEPS, feel, loadSounds, step as rising, type Moment } from '../../fx/feedback.ts';
import { isBlocked } from '../../game/blocked.ts';
import type { RoomState } from '../../game/types.ts';
import { t } from '../../i18n/index.ts';
import { Avatar } from '../../ui/Avatar.tsx';
import { Badge } from '../../ui/Badge.tsx';
import { BombTimer, Heat, bombHeight } from '../../ui/Bomb.tsx';
import { Button } from '../../ui/Button.tsx';
import { DrainBar } from '../../ui/DrainBar.tsx';
import { Screen } from '../../ui/Screen.tsx';
import { useCountdown, useFeelAt } from '../../ui/Tap.tsx';
import { Txt, fitSize } from '../../ui/Txt.tsx';
import { Enter, POP, useAfter } from '../../ui/motion.tsx';
import { GUTTER, MAX_W } from '../../ui/theme.ts';
import { BIG, Score, WordRow, longestOf, playersOf, sideLook, sideName, sideOf, toneOf } from './Chain.tsx';
import { CHAINS_PER_GAME, TURN_MS, WORDS, dataOf, lettersOf, openOf, wordFrom, type Data, type Side } from './rules.ts';

/** The typed word stands for a moment before the verdict lands on it. */
const VERDICT_AT = 550;
/** Then the next letter opens, or the word nobody got. */
const OPEN_AT = 1500;
const GAP = 6;

export function WordChain({ game, s }: { game: GameBackend; s: RoomState }) {
  const d = dataOf(s);
  const mine = sideOf(d, game.playerId);
  useEffect(() => loadSounds(['turn', 'flip', 'gone', ...STEPS]), []);
  const tie = d.chain === CHAINS_PER_GAME;
  const bar = {
    left: (
      <Txt f="m" size={18} lines={1}>
        {tie ? t('Tiebreaker') : t('Chain {n} of {all}', { n: d.chain + 1, all: CHAINS_PER_GAME })}
      </Txt>
    ),
  };
  if (s.phase === 'reveal') return <ChainCard key={d.chain} s={s} d={d} mine={mine} />;
  if (s.phase === 'leaderboard') return <Board s={s} d={d} mine={mine} bar={bar} />;
  return <Turn key={d.chain} game={game} s={s} d={d} mine={mine} bar={bar} />;
}

type Bar = { left: ReactNode };

/** Before each chain: who plays whom, and who starts. */
function ChainCard({ s, d, mine }: { s: RoomState; d: Data; mine: Side }) {
  useFeelAt(`round${Math.min(3, d.chain + 1)}` as Moment, 0);
  const tie = d.chain === CHAINS_PER_GAME;
  const starter = sideName(s, d, d.side, d.side === mine);
  const line = d.side !== mine ? t('{name} starts', { name: starter }) : d.sides[mine].length > 1 ? t('Your team starts') : t('You start');
  return (
    <Screen style={{ justifyContent: 'center', gap: 16 }}>
      <Enter scale={2} spring={POP}>
        <Txt f="l" size={64} center lines={1}>
          {tie ? t('Tiebreaker') : t('Chain {n}', { n: d.chain + 1 })}
        </Txt>
      </Enter>
      <View style={{ gap: 8, marginHorizontal: -GUTTER }}>
        {([mine, 1 - mine] as Side[]).map((side, i) => {
          const all = playersOf(s, d, side);
          const look = sideLook(side === mine);
          return (
            <Enter key={side} delay={200 + i * 120} x={i ? 300 : -300}>
              <View style={{ backgroundColor: look.bg, paddingHorizontal: GUTTER, paddingVertical: 12, gap: 8 }}>
                <Txt f="m" size={22} c={look.fg} lines={1}>
                  {sideName(s, d, side, side === mine)}
                </Txt>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {all.map((p) => (
                    <Avatar key={p.id} avatar={p.avatar} size={all.length > 1 ? 60 : 76} />
                  ))}
                </View>
              </View>
            </Enter>
          );
        })}
      </View>
      <Enter delay={560} y={30}>
        <Txt f="m" size={26} center>
          {line}
        </Txt>
      </Enter>
      {tie && (
        <Enter delay={700} y={30}>
          <Txt center>{t('The first word solved wins')}</Txt>
        </Enter>
      )}
    </Screen>
  );
}

/** After a chain: every word, in the color of the side that got it. */
function Board({ s, d, mine, bar }: { s: RoomState; d: Data; mine: Side; bar: Bar }) {
  useFeelAt('move', 0);
  const { width } = useWindowDimensions();
  const across = Math.min(width, MAX_W) - 2 * GUTTER;
  const [box, setBox] = useState(0);
  const tied = d.score[0] === d.score[1];
  const title = tied ? t('All even') : d.score[mine] > d.score[1 - mine]! ? t('You’re ahead') : t('You’re behind');
  return (
    <Screen {...bar} style={{ paddingTop: 4, gap: 12 }}>
      <Enter y={-30}>
        <Txt f="l" size={fitSize(title, across, 1, 44)} lines={1}>
          {title}
        </Txt>
      </Enter>
      <Score s={s} d={d} mine={mine} height={64} />
      <View style={{ flex: 1, gap: GAP }} onLayout={(e) => setBox(e.nativeEvent.layout.height)}>
        {box > 0 &&
          d.words.map((w, i) => (
            <Enter key={i} delay={i * 70} x={-120}>
              <WordRow word={w} tone={toneOf(d, i, mine)} height={Math.min(58, (box - GAP * (WORDS - 1)) / WORDS)} width={across} longest={longestOf(d.words)} />
            </Enter>
          ))}
      </View>
      <DrainBar s={s} label={d.chain + 1 === CHAINS_PER_GAME ? t('One more chain. The first word solved wins') : t('Next: chain {n} of {all}', { n: d.chain + 2, all: CHAINS_PER_GAME })} />
    </Screen>
  );
}

/** A browser doesn't say that the keyboard covers the page, so there we leave room for it ourselves. */
const COVERED = Platform.OS === 'web' && typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;

/** A whole chain, turn after turn. It stays mounted, so the keyboard stays up while someone goes on. */
function Turn({ game, s, d, mine, bar }: { game: GameBackend; s: RoomState; d: Data; mine: Side; bar: Bar }) {
  const { width, height } = useWindowDimensions();
  const across = Math.min(width, MAX_W) - 2 * GUTTER;
  const { step, phase } = s;
  const guessing = phase === 'turn';
  const myTurn = guessing && d.typist === game.playerId;
  const shown = d.words[d.at]!;
  const longest = longestOf(d.words);
  const typist = s.players.find((p) => p.id === d.typist);

  // What is typed belongs to its step.
  const [text, setText] = useState({ step, typed: '' });
  const typed = text.step === step ? text.typed : '';
  const [sent, setSent] = useState<string | null>(null);
  const locked = sent === step;
  const word = wordFrom(typed, shown);
  const full = word.length === shown.length;

  const type = (raw: string) => {
    if (!myTurn || locked) return;
    const letters = lettersOf(raw);
    const open = shown.slice(0, openOf(shown));
    setText({ step, typed: letters.slice(0, letters.startsWith(open) ? shown.length : shown.length - open.length) });
  };
  const send = async () => {
    if (!myTurn || locked || !step) return;
    if (!full) return feel('nope');
    setSent(step);
    feel('lock');
    try {
      await game.move(step, word);
    } catch (e) {
      const { message } = e as Error;
      if (/Already locked/.test(message)) return;
      setSent(null);
      if (!/Too late|Time is up/.test(message)) Alert.alert(t('Could not lock that in'), t(message));
    }
  };

  // Out of time with the whole word typed: it still counts.
  const last = useRef({ send, full });
  useEffect(() => {
    last.current = { send, full };
  });
  useEffect(() => {
    if (!myTurn) return;
    const id = setTimeout(() => last.current.full && last.current.send(), s.phaseEndsAt - gameNow() - 150);
    return () => clearTimeout(id);
  }, [myTurn, s.phaseEndsAt]);
  useCountdown(s.phaseEndsAt, guessing && !locked);

  // The keyboard comes up for your turn, and stays while you may go on.
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (guessing) feel('turn');
  }, [guessing, d.side]);

  // Everything is laid out in the height that is left, which the keyboard changes.
  const [box, setBox] = useState(0);
  // The text box is only there once the height is known.
  const drawn = box > 0;
  useEffect(() => {
    if (myTurn) input.current?.focus();
    else if (guessing) input.current?.blur();
  }, [myTurn, guessing, step, drawn]);
  const tight = box < 480;
  const scoreH = tight ? 46 : 60;
  const bombW = tight ? 170 : across;
  const headH = tight ? 48 : 48 + bombHeight(across);
  const footH = myTurn ? 70 : 0;
  const room = box - scoreH - headH - footH - 24;
  // As many rows as fit, always with the word before the open one.
  const count = Math.max(2, Math.min(WORDS, Math.floor((room - 44) / (30 + GAP)) + 1));
  const from = Math.max(0, Math.min(WORDS - count, d.at - 1));
  const rowH = Math.floor(Math.min(60, (room - GAP * (count - 1)) / (count - 1 + BIG)));
  const rowTop = (d.at - from) * (rowH + GAP);
  const bigH = Math.floor(rowH * BIG);

  const before = d.words[d.at - 1]!;
  const title = myTurn
    ? t('What goes with {word}?', { word: before })
    : d.side === mine
      ? t('Help {name}! Call it out', { name: typist?.name ?? '' })
      : t('{name} is typing', { name: typist?.name ?? '' });
  const titleW = tight ? across - bombW - 8 : across;

  return (
    <Screen {...bar} style={{ paddingTop: 0, paddingBottom: COVERED && focused ? height * 0.42 : undefined }} over={guessing && <Heat key={step} endsAt={s.phaseEndsAt} />}>
      <View style={{ flex: 1 }} onLayout={(e) => setBox(e.nativeEvent.layout.height)}>
        {drawn && (
          <>
            <LiveScore key={phase === 'answer' ? step : 'turn'} s={s} d={d} mine={mine} height={scoreH} />
            <View style={{ height: headH, marginVertical: 8, flexDirection: tight ? 'row' : 'column', gap: tight ? 8 : 0 }}>
              {phase === 'answer' ? (
                <Verdict key={step} d={d} name={typist?.name ?? ''} me={d.typist === game.playerId} width={across} big={tight ? 30 : 56} />
              ) : (
                <>
                  <Enter key={title} y={-28} style={{ height: 48, width: titleW, justifyContent: 'center' }}>
                    <Txt f="l" size={fitSize(title, titleW, tight ? 2 : 1, tight ? 21 : 32)} lines={tight ? 2 : 1}>
                      {title}
                    </Txt>
                  </Enter>
                  <BombTimer key={step} endsAt={s.phaseEndsAt} totalMs={TURN_MS} width={bombW} />
                </>
              )}
            </View>
            <View style={{ gap: GAP }}>
              {d.words.slice(from, from + count).map((w, k) => {
                const i = from + k;
                if (i !== d.at) return <WordRow key={i} word={w} tone={toneOf(d, i, mine)} height={rowH} width={across} longest={longest} />;
                if (phase === 'answer') return <Result key={`${i}${step}`} d={d} mine={mine} height={bigH} width={across} longest={longest} />;
                const mineNow = myTurn ? word.padEnd(shown.length, '_') : shown;
                return <WordRow key={i} word={mineNow} tone="now" from={openOf(shown)} height={bigH} width={across} longest={longest} />;
              })}
              {/* Lies unseen over the open word, so a tap on it brings the keyboard back. */}
              <TextInput
                ref={input}
                value={typed}
                onChangeText={type}
                onSubmitEditing={send}
                onFocus={() => setFocused(true)}
                // A tap on the button takes the focus first. Moving the button right then would lose the tap.
                onBlur={() => (Platform.OS === 'web' ? setTimeout(() => setFocused(input.current?.isFocused() ?? false), 300) : setFocused(false))}
                submitBehavior="submit"
                // The same for the web version, which only knows the older name.
                blurOnSubmit={false}
                editable={!guessing || myTurn}
                pointerEvents={myTurn ? 'auto' : 'none'}
                accessibilityLabel={t('What goes with {word}?', { word: before })}
                accessibilityElementsHidden={!myTurn}
                importantForAccessibility={myTurn ? 'yes' : 'no-hide-descendants'}
                autoCapitalize="characters"
                autoCorrect={false}
                spellCheck={false}
                autoComplete="off"
                returnKeyType="go"
                caretHidden
                style={{ position: 'absolute', left: 0, right: 0, top: rowTop, height: bigH, opacity: 0.02, fontSize: 16, outlineColor: 'transparent' }}
              />
            </View>
            {myTurn && (
              <View style={{ marginTop: 'auto' }}>
                <Button title={focused || typed ? t('Lock it in') : t('Tap the word to type')} sound={null} disabled={focused || typed ? !full || locked : false} onPress={focused || typed ? send : () => input.current?.focus()} />
              </View>
            )}
          </>
        )}
      </View>
    </Screen>
  );
}

/** The score, which waits for the verdict so it doesn't give it away. */
function LiveScore({ s, d, mine, height }: { s: RoomState; d: Data; mine: Side; height: number }) {
  const said = useAfter(VERDICT_AT);
  const score: Data['score'] = [...d.score];
  if (d.last?.right && !said) score[d.side]--;
  return <Score s={s} d={d} score={score} mine={mine} height={height} now={d.side} typist={d.typist} />;
}

/** The open word while its result lands: what was typed, then the word with one letter more. */
function Result({ d, mine, height, width, longest }: { d: Data; mine: Side; height: number; width: number; longest: number }) {
  const { guess, right, lost } = d.last!;
  const word = d.words[d.at]!;
  const open = openOf(word);
  // As it was before this turn: a lost word had one letter left to open.
  const before = right ? word : (word.slice(0, lost ? word.length - 1 : open - 1)).padEnd(word.length, '_');
  const said = useAfter(VERDICT_AT);
  const opened = useAfter(guess === null ? VERDICT_AT + 300 : OPEN_AT);
  if (right) return <WordRow word={word} tone={said ? toneOf(d, d.at, mine) : 'typed'} from={1} height={height} width={width} longest={longest} />;
  if (opened) return <WordRow word={word} tone={lost ? 'lost' : 'now'} height={height} width={width} longest={longest} />;
  if (guess === null) return <WordRow word={before} tone="now" height={height} width={width} longest={longest} />;
  // Other people's words go through the same filter as names.
  const text = isBlocked(guess) ? '*'.repeat(word.length) : guess.slice(0, word.length).padEnd(word.length, '_');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <WordRow word={text} tone="typed" from={openOf(before)} height={height} width={width} longest={longest} />
      {said && (
        <Enter scale={0.2} spring={POP}>
          <Badge name="cross" size={Math.min(40, height)} />
        </Enter>
      )}
    </View>
  );
}

function Verdict({ d, name, me, width, big }: { d: Data; name: string; me: boolean; width: number; big: number }) {
  const { guess, right, lost } = d.last!;
  const slow = guess === null;
  useFeelAt(right ? rising(d.at) : 'nope', VERDICT_AT);
  useFeelAt(lost ? 'gone' : 'flip', slow ? VERDICT_AT + 300 : OPEN_AT, !right);
  const title = right ? '+1' : slow ? t('Too slow') : t('Nope');
  const sub = right ? (me ? t('You go again') : t('{name} got it', { name })) : lost ? t('Nobody gets this one') : t('One more letter');
  return (
    <View style={big > 40 ? { flex: 1, justifyContent: 'center' } : { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Enter delay={VERDICT_AT} scale={2} spring={POP} style={{ transformOrigin: 'left' }}>
        <Txt f="l" size={big} lines={1}>
          {title}
        </Txt>
      </Enter>
      <Enter delay={right ? VERDICT_AT + 160 : slow ? VERDICT_AT + 300 : OPEN_AT} y={14} style={{ flexShrink: 1 }}>
        <Txt f="m" size={fitSize(sub, big > 40 ? width : width * 0.6, 1, big > 40 ? 24 : 20)} lines={1}>
          {sub}
        </Txt>
      </Enter>
    </View>
  );
}
