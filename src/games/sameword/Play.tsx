import { useEffect, useRef, useState, type ReactNode } from 'react';
import { View, useWindowDimensions } from 'react-native';
import type { GameBackend } from '../../backend/types.ts';
import { gameNow } from '../../backend/store.ts';
import { feel, loadSounds, type Moment } from '../../fx/feedback.ts';
import { isBlocked } from '../../game/blocked.ts';
import { ROUNDS } from '../../game/rules.ts';
import type { Player, RoomState } from '../../game/types.ts';
import { t } from '../../i18n/index.ts';
import { Points } from '../../screens/QuestionView.tsx';
import { Icon } from '../../ui/Badge.tsx';
import { Heat } from '../../ui/Bomb.tsx';
import { Confetti } from '../../ui/Confetti.tsx';
import { DrainBar } from '../../ui/DrainBar.tsx';
import { Field } from '../../ui/Field.tsx';
import { Leaderboard } from '../../ui/Leaderboard.tsx';
import { Screen } from '../../ui/Screen.tsx';
import { Tap, useCountdown, useFeelAt } from '../../ui/Tap.tsx';
import { Txt, fitSize } from '../../ui/Txt.tsx';
import { Enter, FLIP_MS, Flip, POP, useAfter } from '../../ui/motion.tsx';
import { C, GUTTER, MAX_W } from '../../ui/theme.ts';
import { ReportLink, ReportSheet } from './Report.tsx';
import { TRIES, WORD_MAX, dataOf, pointsOn, problemWith, tidy, triesOf, type Round, type Try } from './rules.ts';
import { Faces, WordRow, names, shown } from './words.tsx';

/** The count of 3 before the words turn over. */
const BEAT = 600;
const FLIP_AT = 3 * BEAT;
const READ_AT = FLIP_AT + FLIP_MS;

type Bar = { left: ReactNode; right: ReactNode };

export function SameWord({ game, s }: { game: GameBackend; s: RoomState }) {
  const d = dataOf(s);
  const me = s.players.find((p) => p.id === game.playerId)!;
  const [about, setAbout] = useState<Player[] | null>(null);
  useEffect(() => loadSounds(['flip', 'match', 'timeup']), []);

  const at = d.groups.findIndex((g) => g.includes(me.id));
  const group = (d.groups[at] ?? []).map((id) => s.players.find((p) => p.id === id));
  const tries = triesOf(s);
  const won = s.phase === 'answer' ? pointsOn(d.solved[at] ?? null) : 0;
  const bar: Bar = {
    left: (
      <Txt f="m" size={18} c={C.dim} lines={1}>
        {t('R:')}
        <Txt f="m" size={18}>
          {s.round}/{ROUNDS}
        </Txt>
      </Txt>
    ),
    right: <Points key={`${s.round}${s.phase}`} from={me.score - won} to={me.score} delay={won ? 700 : 0} />,
  };
  const report = (ids: string[]) => setAbout(s.players.filter((p) => p.id !== me.id && ids.includes(p.id)));

  const screen = () => {
    if (s.phase === 'reveal') return <RoundCard key={s.round} s={s} me={me} group={group} />;
    if (s.phase === 'leaderboard') return <Board s={s} me={me.id} bar={bar} />;
    if (s.phase === 'answer') return <RoundEnd key={s.step} s={s} me={me} bar={bar} report={report} />;
    if (s.phase === 'type' && s.movers?.includes(me.id)) return <Typing key={s.step} game={game} s={s} me={me} group={group} tries={tries} bar={bar} />;
    if (s.phase === 'show' && at >= 0 && tries.length === d.try) return <Reveal key={s.step} s={s} me={me} group={group} last={tries.at(-1)!} match={d.solved[at] === d.try} bar={bar} report={report} />;
    return <Watching s={s} me={me} at={at} tries={tries} bar={bar} />;
  };
  return (
    <>
      {screen()}
      {/* Above the screens, so it stays open while the game moves on. */}
      {about && <ReportSheet about={about} close={() => setAbout(null)} />}
    </>
  );
}

const across = (width: number) => Math.min(width, MAX_W) - 2 * GUTTER;

function RoundCard({ s, me, group }: { s: RoomState; me: Player; group: (Player | undefined)[] }) {
  useFeelAt(`round${s.round}` as Moment, 0);
  const { width } = useWindowDimensions();
  const others = group.filter((p) => p?.id !== me.id);
  const size = group.length > 2 ? 92 : 120;
  const [a, b] = others.map((p) => p?.name ?? '');
  const title = b ? t('{a} and {b}', { a: `${t('You')}, ${a}`, b }) : t('You and {names}', { names: a ?? '' });
  return (
    <Screen style={{ alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <Enter y={-60}>
        <Txt f="m" size={26}>
          {t('Round {n}', { n: s.round })}
        </Txt>
      </Enter>
      <Enter delay={150} scale={0.3} spring={POP}>
        <Faces players={[me, ...others]} size={size} />
      </Enter>
      {others.length > 0 && (
        <Enter delay={380} scale={1.8} spring={POP}>
          <Txt f="l" size={fitSize(title, across(width), 2, 48)} center lines={2}>
            {title}
          </Txt>
        </Enter>
      )}
      <Enter delay={560} y={30}>
        <Txt center>{t(group.length > 2 ? 'All three of you have to say the same word' : 'Try to say the same word')}</Txt>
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
      <DrainBar s={s} label={t('New partners next')} />
    </Screen>
  );
}

/** The words of a try, sharing the height there is. */
function Words({ group, words, most }: { group: (Player | undefined)[]; /** Null shows the card face down. */ words: Record<string, string | null>; most: number }) {
  const [h, setH] = useState(0);
  const rows = group.filter((p) => p && words[p.id] !== undefined);
  const each = Math.min(most, Math.floor((h - (rows.length - 1) * 8) / Math.max(1, rows.length)));
  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: 8 }} onLayout={(e) => setH(e.nativeEvent.layout.height)}>
      {h > 0 && rows.map((p) => <WordRow key={p!.id} p={p} word={words[p!.id] === null ? null : shown(words[p!.id]!, p!.id)} height={each} />)}
    </View>
  );
}

function Typing({ game, s, me, group, tries, bar }: { game: GameBackend; s: RoomState; me: Player; group: (Player | undefined)[]; tries: Try[]; bar: Bar }) {
  const d = dataOf(s);
  const { width } = useWindowDimensions();
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState<string | null>(null);
  const locked = sent ?? (s.myMove as string | null);

  // The words of the last try stay up, also after one that ran out of time.
  const last = tries.findLast((x) => Object.keys(x.words).length > 0);
  const late = tries.at(-1)?.late.map((id) => s.players.find((p) => p.id === id)) ?? [];
  const used = tries.filter((x) => x !== last).flatMap((x) => Object.entries(x.words).map(([id, w]) => shown(w, id)));

  /** What is wrong with the word, in the player's language. */
  const wrongWith = (word: string) => {
    const problem = problemWith(word, tries);
    if (problem) return t(problem);
    return isBlocked(word) ? t('“{text}” has a word we don’t allow, because other players will see it.', { text: tidy(word) }) : '';
  };
  const send = async () => {
    if (locked !== null || !s.step) return;
    const problem = wrongWith(text);
    setError(problem);
    if (problem) return feel('nope');
    const word = tidy(text);
    setSent(word);
    feel('lock');
    try {
      await game.move(s.step, word);
    } catch (e) {
      const { message } = e as Error;
      if (/Already locked/.test(message)) return;
      // It never counted, so it opens up for another try.
      setSent(null);
      if (!/Too late|Time is up/.test(message)) setError(t(message));
    }
  };

  // Out of time with a good word typed but not locked: it still counts.
  const end = useRef(() => {});
  useEffect(() => {
    end.current = () => void (!wrongWith(text) && send());
  });
  useEffect(() => {
    const id = setTimeout(() => end.current(), s.phaseEndsAt - gameNow() - 150);
    return () => clearTimeout(id);
  }, [s.phaseEndsAt]);
  useCountdown(s.phaseEndsAt, locked === null);

  const slow = group.filter((p) => p && !s.done.includes(p.id) && p.id !== me.id);
  const title = locked !== null ? (slow.length ? t('Waiting for {names}', { names: names(slow) }) : t('Waiting for the others')) : last ? t('Find the word in between') : t('Say any word');
  const note = error || (late.length ? t('Ran out of time: {names}. That used up a try.', { names: names(late) }) : used.length ? t('Already said: {words}', { words: used.reverse().join(', ') }) : '');
  return (
    <Screen {...bar} style={{ gap: 8, paddingTop: 0 }} over={<Heat endsAt={s.phaseEndsAt} />}>
      <DrainBar s={s} label={`${t('Try {n}', { n: d.try })} · ${t('+{n} if you match', { n: pointsOn(d.try) })}`} />
      <Txt f="l" size={fitSize(title, across(width), 1, 34, 20)} center lines={1}>
        {title}
      </Txt>
      <Words group={group} words={last?.words ?? Object.fromEntries(group.flatMap((p) => (p && p.id !== me.id ? [[p.id, null]] : [])))} most={110} />
      {locked !== null ? (
        <Enter scale={0.9} spring={POP}>
          <WordRow p={me} word={locked} height={76} pick />
        </Enter>
      ) : (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Field
            big
            autoFocus
            value={text}
            onChangeText={(x) => {
              setText(x);
              setError('');
            }}
            onSubmitEditing={send}
            submitBehavior="submit"
            returnKeyType="done"
            maxLength={WORD_MAX}
            autoCapitalize="none"
            autoComplete="off"
            placeholder={t('Your word')}
            accessibilityLabel={t('Your word')}
            style={{ flex: 1, minWidth: 0, height: 64 }}
          />
          <Tap onPress={send} sound={null} accessibilityRole="button" accessibilityLabel={t('Lock it in')} style={{ width: 64, height: 64, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', opacity: text.trim() ? 1 : 0.45 }}>
            <Icon name="tick" size={38} c={C.surface} weight={3.8} />
          </Tap>
        </View>
      )}
      {!!note && locked === null && (
        <Txt size={15} c={error ? C.ink : C.dim} center lines={error ? 2 : 1}>
          {note}
        </Txt>
      )}
    </Screen>
  );
}

/** A count of 3, then everyone's word turns over at once. */
function Reveal({ s, me, group, last, match, bar, report }: { s: RoomState; me: Player; group: (Player | undefined)[]; last: Try; match: boolean; bar: Bar; report: (ids: string[]) => void }) {
  const d = dataOf(s);
  const { width } = useWindowDimensions();
  const [h, setH] = useState(0);
  const said = Object.keys(last.words);
  const all = said.length > 0;
  const open = useAfter(READ_AT) && all;
  useFeelAt('count3', 0, all);
  useFeelAt('count2', BEAT, all);
  useFeelAt('count1', 2 * BEAT, all);
  useFeelAt('flip', FLIP_AT, all);
  useFeelAt('match', READ_AT, match);
  useFeelAt('timeup', 0, !all);

  const rows = group.filter((p) => p && last.words[p.id] !== undefined);
  const each = Math.min(150, Math.floor((h - (rows.length - 1) * 8) / Math.max(1, rows.length)));
  const title = !all ? t('Too slow') : match ? t('Same word!') : d.try === TRIES ? t('Out of tries') : t('Not the same');
  const sub = !all ? t('Ran out of time: {names}. That used up a try.', { names: names(last.late.map((id) => s.players.find((p) => p.id === id))) }) : match ? `+${pointsOn(d.try)}` : '';
  return (
    <Screen {...bar} style={{ gap: 8, paddingTop: 0 }}>
      <View style={{ height: 116, alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>
        {open && match && <Confetti rx={across(width) * 0.5} ry={190} />}
        {all && !open ? (
          <Count />
        ) : (
          <Enter scale={match ? 2.2 : 1.4} spring={POP}>
            <Txt f="l" size={fitSize(title, across(width), 1, match ? 60 : 44)} center lines={1}>
              {title}
            </Txt>
            {!!sub && (
              <Txt f="m" size={match ? 28 : 18} center lines={match ? 1 : 2}>
                {sub}
              </Txt>
            )}
          </Enter>
        )}
      </View>
      <View style={{ flex: 1, justifyContent: 'center', gap: 8 }} onLayout={(e) => setH(e.nativeEvent.layout.height)}>
        {h > 0 &&
          rows.map((p) => (
            <Flip key={p!.id} delay={FLIP_AT} back={<WordRow p={p} word={null} height={each} />}>
              <WordRow p={p} word={shown(last.words[p!.id]!, p!.id)} height={each} pick={open && match} />
            </Flip>
          ))}
      </View>
      <View style={{ height: 52 }}>{open && said.some((id) => id !== me.id) && <ReportLink onPress={() => report(said)} />}</View>
    </Screen>
  );
}

function Count() {
  const two = useAfter(BEAT);
  const one = useAfter(2 * BEAT);
  const n = one ? 1 : two ? 2 : 3;
  return (
    <Enter key={n} scale={2} spring={POP}>
      <Txt f="l" size={92}>
        {n}
      </Txt>
    </Enter>
  );
}

/** For whoever has nothing to type: already matched, or no partner left. The others' words stay secret. */
function Watching({ s, me, at, tries, bar }: { s: RoomState; me: Player; at: number; tries: Try[]; bar: Bar }) {
  const d = dataOf(s);
  const { width } = useWindowDimensions();
  const mine = d.solved[at] ?? null;
  const word = mine && tries[mine - 1]?.words[me.id];
  const title = mine ? t('You matched!') : at < 0 ? t('You play next round') : t('Your partner left');
  const others = d.groups.map((g, i) => ({ i, players: g.map((id) => s.players.find((p) => p.id === id)) })).filter(({ i }) => i !== at);
  return (
    <Screen {...bar} style={{ gap: 12, paddingTop: 0 }}>
      <DrainBar s={s} label={t('Try {n}', { n: d.try })} />
      <Txt f="l" size={fitSize(title, across(width), 1, 40)} center lines={1}>
        {title}
      </Txt>
      {!!word && <WordRow p={me} word={word} height={84} pick />}
      <View style={{ flex: 1, justifyContent: 'center', gap: 8 }}>
        <Txt center c={C.dim}>
          {t('The others are still looking for theirs')}
        </Txt>
        {others.map(({ i, players }) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.surface, paddingHorizontal: 12, height: 64 }}>
            <Faces players={players} done={d.solved[i] !== null || s.phase !== 'type' ? undefined : s.done} size={44} />
            <Txt f="m" size={20}>
              {d.solved[i] !== null && !(s.phase === 'show' && d.solved[i] === d.try) ? `+${pointsOn(d.solved[i]!)}` : t('Try {n}', { n: d.try })}
            </Txt>
          </View>
        ))}
      </View>
    </Screen>
  );
}

/** What every group said on the way, my own first. */
function RoundEnd({ s, me, bar, report }: { s: RoomState; me: Player; bar: Bar; report: (ids: string[]) => void }) {
  const r: Round = dataOf(s).rounds.at(-1)!;
  const { width, height } = useWindowDimensions();
  const order = r.groups.map((_, i) => i).sort((a, b) => Number(r.groups[b]!.includes(me.id)) - Number(r.groups[a]!.includes(me.id)));
  const mine = r.solved[r.groups.findIndex((g) => g.includes(me.id))] ?? null;
  useFeelAt(mine ? 'points' : 'some', 700);
  // How many of the earlier tries fit. Four pairs on a short phone show only where they ended up.
  const short = height < 740;
  const roomy = order.length === 1 ? 6 : order.length === 2 ? 3 : !short ? 2 : order.length === 3 ? 1 : 0;
  return (
    <Screen
      {...bar}
      scroll
      style={{ gap: 8, justifyContent: 'center' }}
      footer={
        <>
          <ReportLink onPress={() => report(r.tries.flat().flatMap((x) => Object.keys(x.words)))} />
          <DrainBar s={s} label={s.round === ROUNDS ? t('Results next') : t('Round {n} is next', { n: s.round + 1 })} />
        </>
      }
    >
      {order.map((i, n) => {
        const players = r.groups[i]!.map((id) => s.players.find((p) => p.id === id));
        const solved = r.solved[i] ?? null;
        const said = r.tries[i]!.filter((x) => Object.keys(x.words).length);
        const words = (x: Try) => Object.entries(x.words).map(([id, w]) => shown(w, id));
        const before = (solved ? said.slice(0, -1) : said).slice(roomy ? -roomy : Infinity);
        return (
          <Enter key={i} delay={n * 160} x={n % 2 ? 300 : -300}>
            <View style={{ backgroundColor: C.surface }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 8 }}>
                <Faces players={players} size={40} />
                <Txt f="m" size={fitSize(names(players), across(width) - 84 - 48 * players.length, 1, 18, 14)} lines={players.length > 2 ? 2 : 1} style={{ flex: 1 }}>
                  {names(players)}
                </Txt>
                <Txt f="l" size={30}>
                  {solved ? `+${pointsOn(solved)}` : '0'}
                </Txt>
              </View>
              {before.length > 0 && (
                <View style={{ paddingHorizontal: 12, paddingBottom: 8, gap: 2 }}>
                  {before.map((x, k) => (
                    <Txt key={k} size={16} lines={1}>
                      {words(x).join(' + ')}
                    </Txt>
                  ))}
                </View>
              )}
              <View style={{ backgroundColor: solved ? C.pop : C.ink, paddingHorizontal: 12, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Txt f="l" size={26} c={solved ? C.ink : C.surface} lines={1} style={{ flex: 1 }}>
                  {solved ? words(said.at(-1)!)[0] : t('No match')}
                </Txt>
                {!!solved && <Txt size={15}>{t('Try {n}', { n: solved })}</Txt>}
              </View>
            </View>
          </Enter>
        );
      })}
    </Screen>
  );
}
