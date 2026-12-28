import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import type { GameBackend } from '../../backend/types.ts';
import { STEPS, feel, loadSounds, step as counted, type Moment } from '../../fx/feedback.ts';
import { optionArt, type OptionArt } from '../../game/content.ts';
import type { Player, RoomState } from '../../game/types.ts';
import { t } from '../../i18n/index.ts';
import { Points } from '../../screens/QuestionView.tsx';
import { Avatar } from '../../ui/Avatar.tsx';
import { Badge } from '../../ui/Badge.tsx';
import { BombTimer, Heat, bombHeight } from '../../ui/Bomb.tsx';
import { Confetti } from '../../ui/Confetti.tsx';
import { DrainBar } from '../../ui/DrainBar.tsx';
import { Leaderboard } from '../../ui/Leaderboard.tsx';
import { Num } from '../../ui/Num.tsx';
import { OptionCard, Stage, labelSize } from '../../ui/OptionCard.tsx';
import { Screen } from '../../ui/Screen.tsx';
import { Tap, useCountdown, useFeelAt } from '../../ui/Tap.tsx';
import { Txt, fitSize, widthOf } from '../../ui/Txt.tsx';
import { Enter, POP, useAfter, useCountUp } from '../../ui/motion.tsx';
import { C, GUTTER, MAX_W } from '../../ui/theme.ts';
import { PLACES, PLACE_MS, TOPICS, VOTE_MS, dataOf, listOf, samePlaces, type List, type TopicResult } from './rules.ts';
import { topicName } from './topics.ts';

const TITLE_H = 44;
const GAP = 5;
/** The vote's reveal: the voters land on the lists one by one, then the winner lights up. */
const LAND_AT = 500;
const LAND_GAP = 280;
/** With two: the places turn up one by one, the best last. */
const ROW_GAP = 550;
const verdictAt = (landing: number, gap: number) => LAND_AT + landing * gap + 350;
/** When the winner is shown in ending.wav (src/screens/Final.tsx). */
const ENDING_AT = 7000;

const artOf = (key: string | undefined): OptionArt => (key && optionArt(key)) || { kind: 'swatch', color: C.ink, label: '?' };
const useAcross = () => Math.min(useWindowDimensions().width, MAX_W) - 2 * GUTTER;

type Bar = { left: ReactNode; right: ReactNode };

export function BlindRanking({ game, s }: { game: GameBackend; s: RoomState }) {
  const d = dataOf(s);
  const me = s.players.find((p) => p.id === game.playerId)!;
  useEffect(() => loadSounds(['flip', 'place', 'vote', 'exact', ...STEPS]), []);
  if (s.phase === 'reveal') return <TopicCard key={d.at} s={s} />;

  const result = s.phase === 'answer' ? d.results[d.at] : undefined;
  const won = result?.points[me.id] ?? 0;
  const at = result ? (s.mode === 'duos' ? verdictAt(PLACES, ROW_GAP) : verdictAt(Object.keys(result.votes).length, LAND_GAP)) : 0;
  const bar = {
    left: (
      <Txt f="m" size={18} c={C.dim} lines={1}>
        {t('R:')}
        <Txt f="m" size={18}>
          {s.round}
        </Txt>
        {s.phase === 'place' && (
          <>
            {'  '}
            {t('Q:')}
            <Txt f="m" size={18}>
              {d.shown.length}/{PLACES}
            </Txt>
          </>
        )}
      </Txt>
    ),
    // The points wait for the verdict, so they don't give it away.
    right: <Points key={`${d.at}${s.phase}`} from={me.score - won} to={me.score} delay={won ? at + 250 : 0} />,
  };
  if (s.phase === 'leaderboard') return <Board s={s} me={me.id} bar={bar} />;
  if (s.phase === 'place') return <Placing key={`${d.at}place`} game={game} s={s} me={me} bar={bar} />;
  if (result && s.mode === 'duos') return <Compare key={`${d.at}two`} s={s} r={result} me={me} bar={bar} at={at} />;
  return <Lists key={`${d.at}lists`} game={game} s={s} r={result} me={me} bar={bar} at={at} />;
}

/** Sends this step's move. The tap shows at once, and is undone if the server says no. */
function useMove<T>(game: GameBackend, s: RoomState) {
  const [sent, setSent] = useState<{ step: string; move: T } | null>(null);
  const move = (sent?.step === s.step ? sent.move : null) ?? (s.myMove as T | null);
  const send = async (next: T, sound: Moment) => {
    const { step } = s;
    if (!step || move !== null) return;
    setSent({ step, move: next });
    feel(sound);
    try {
      await game.move(step, next);
    } catch (e) {
      const { message } = e as Error;
      if (/Already locked/.test(message)) return;
      // It never counted, so it opens up for another try.
      setSent(null);
      if (!/Too late|Time is up/.test(message)) Alert.alert(t('Could not lock that in'), t(message));
    }
  };
  return [move, send] as const;
}

/** A soft blip for each of the others who is done. */
function useOthersDone(s: RoomState, me: string) {
  const { step } = s;
  const done = s.done.filter((id) => id !== me).length;
  const heard = useRef({ step, done });
  useEffect(() => {
    if (heard.current.step === step && done > heard.current.done) feel('answered');
    heard.current = { step, done };
  }, [step, done]);
}

function TopicCard({ s }: { s: RoomState }) {
  const across = useAcross();
  const name = topicName(dataOf(s).topic);
  // The longest word has to fit on a line.
  const size = Math.min(84, across / 1.24 / Math.max(...name.split(' ').map(widthOf)));
  useFeelAt(`round${s.round}` as Moment, 0);
  return (
    <Screen style={{ alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <Enter y={-60}>
        <Txt f="m" size={26}>
          {t('Round {n}', { n: s.round })}
        </Txt>
      </Enter>
      <Enter delay={150} scale={2.6} spring={POP}>
        <Txt f="l" size={size} center>
          {name}
        </Txt>
      </Enter>
      <Enter delay={420} y={30}>
        <Txt f="m" center>
          {t('Rank five, best to worst')}
        </Txt>
      </Enter>
      <Enter delay={560} y={30}>
        <Txt size={17} c={C.dim} center>
          {t(s.mode === 'duos' ? 'Try to make the same list' : 'You won’t know what’s next')}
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
      <DrainBar s={s} label={t('Round {n} of {of} is next', { n: s.round + 1, of: TOPICS })} />
    </Screen>
  );
}

function Title({ children, across }: { children: string; across: number }) {
  return (
    <Enter key={children} y={-28} style={{ height: TITLE_H, justifyContent: 'center' }}>
      <Txt f="l" size={fitSize(children, across, 1, 32)} lines={1}>
        {children}
      </Txt>
    </Enter>
  );
}

/** Five pictures, one at a time. The list below stays on screen and fills up. */
function Placing({ game, s, me, bar }: { game: GameBackend; s: RoomState; me: Player; bar: Bar }) {
  const d = dataOf(s);
  const across = useAcross();
  const [box, setBox] = useState(0);
  const [move, send] = useMove<number>(game, s);
  useCountdown(s.phaseEndsAt, move === null);
  useOthersDone(s, me.id);

  const now = d.shown.length - 1;
  const list = [...listOf(s)];
  if (move !== null) list[move] = now;

  // The next picture turns up. If time ran out on the last one, that is heard instead.
  const last = useRef({ now: -1, placed: true });
  useEffect(() => {
    if (last.current.now !== now) feel(last.current.placed ? 'flip' : 'nope');
    last.current = { now, placed: move !== null };
  }, [now, move]);

  const pic = Math.round(box * 0.36);
  const h = Math.floor((box - pic - 8 - (PLACES - 1) * GAP) / PLACES);
  const name = topicName(d.topic);
  const ready = s.players.filter((p) => s.done.includes(p.id) || (p.id === me.id && move !== null));
  return (
    <Screen {...bar} style={{ paddingTop: 0 }} over={<Heat key={s.step} endsAt={s.phaseEndsAt} />}>
      <Title across={across}>{name}</Title>
      <BombTimer key={s.step} endsAt={s.phaseEndsAt} totalMs={PLACE_MS} width={across} />
      <View style={{ flex: 1, marginTop: 8 }} onLayout={(e) => setBox(e.nativeEvent.layout.height)}>
        {box > 0 && (
          <>
            <View style={{ height: pic, marginBottom: 8 }}>
              <Enter key={now} x={across} turn={6}>
                <View style={{ opacity: move === null ? 1 : 0.45 }}>
                  <OptionCard art={artOf(d.shown[now])} size={across} height={pic} />
                </View>
              </Enter>
              <View pointerEvents="none" style={{ position: 'absolute', left: 8, top: 8, flexDirection: 'row', gap: 4 }}>
                {ready.map((p) => (
                  <Enter key={`${now}${p.id}`} scale={0.2} spring={POP}>
                    <Avatar avatar={p.avatar} size={Math.min(36, (across - 16) / 8 - 4)} ring={C.surface} />
                  </Enter>
                ))}
              </View>
            </View>
            <View style={{ gap: GAP }}>
              {list.map((x, i) => (
                <Place key={i} n={i + 1} art={x === null ? null : artOf(d.shown[x])} h={h} width={across} fresh={move === i} onPress={move === null ? () => send(i, 'place') : undefined} />
              ))}
            </View>
          </>
        )}
      </View>
    </Screen>
  );
}

/** One place in your own list: open, or with its picture. */
function Place({ n, art, h, width, fresh, onPress }: { n: number; art: OptionArt | null; h: number; width: number; /** Just placed. */ fresh: boolean; onPress?: () => void }) {
  const photo = h * 1.5;
  const words = width - h - photo - 24;
  const hint = n === 1 ? t('Best') : n === PLACES ? t('Worst') : '';
  return (
    <Tap
      disabled={!!art || !onPress}
      onPress={onPress}
      sound={null}
      squeeze={0.97}
      accessibilityRole="button"
      accessibilityLabel={art ? `${n}. ${art.label}` : t('Place {n}', { n })}
      style={{ height: h, flexDirection: 'row', backgroundColor: art ? C.surface : C.line }}
    >
      <View style={{ width: h, backgroundColor: fresh ? C.pop : C.ink, alignItems: 'center', justifyContent: 'center' }}>
        <Txt f="l" size={h * 0.56} c={fresh ? C.ink : C.surface}>
          {n}
        </Txt>
      </View>
      {art ? (
        <Enter y={-60} scale={1.3} spring={POP} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: photo, height: h, overflow: 'hidden' }}>
            <Stage art={art} />
          </View>
          <View style={{ width: words, marginLeft: 12 }}>
            <Txt f="m" size={Math.min(24, labelSize(art.label, words, 60) / 1.2)} lines={1}>
              {art.label}
            </Txt>
          </View>
        </Enter>
      ) : (
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 }}>
          <Txt f="m" size={20} c={C.dim}>
            {hint}
          </Txt>
          {onPress && <Badge name="plus" size={Math.min(32, h * 0.6)} />}
        </View>
      )}
    </Tap>
  );
}

/** Everyone's list, a row each, so the same place lines up. First to vote on, then with the votes landing. */
function Lists({ game, s, r, me, bar, at }: { game: GameBackend; s: RoomState; r?: TopicResult; me: Player; bar: Bar; at: number }) {
  const d = dataOf(s);
  const across = useAcross();
  const [box, setBox] = useState(0);
  const [vote, send] = useMove<string>(game, s);
  useCountdown(s.phaseEndsAt, !r && vote === null);
  useOthersDone(s, me.id);
  useFeelAt('move', 0, !r);

  // Your own list goes last: it can't get your vote.
  const owners = s.players.filter((p) => d.lists[p.id]).sort((a, b) => Number(a.id === me.id) - Number(b.id === me.id));
  const head = 24;
  const h = Math.min(112, Math.floor((box - head) / Math.max(1, owners.length)) - GAP);
  const face = Math.min(44, h - 4);
  const named = h >= 70;
  const tally = 44;
  const thumb = Math.floor((across - 48 - tally - 12 - (PLACES - 1) * 3) / PLACES);
  const voters = r ? s.players.filter((p) => r.votes[p.id]) : [];
  const most = r ? Math.max(0, ...Object.values(r.points)) : 0;
  return (
    <Screen {...bar} style={{ paddingTop: 0 }} over={!r && <Heat endsAt={s.phaseEndsAt} />}>
      <View style={{ height: TITLE_H + bombHeight(across) }}>
        {r ? (
          <Verdict s={s} r={r} me={me} at={at} across={across} />
        ) : (
          <>
            <Title across={across}>{vote ? t('Your vote is in') : t('Whose list is best?')}</Title>
            <BombTimer endsAt={s.phaseEndsAt} totalMs={VOTE_MS} width={across} />
          </>
        )}
      </View>
      <View style={{ flex: 1, marginTop: 8, justifyContent: 'center' }} onLayout={(e) => setBox(e.nativeEvent.layout.height)}>
        {box > 0 && owners.length > 0 && (
          <>
            <View style={{ height: head, flexDirection: 'row', gap: 3, paddingLeft: 48 + 6 }}>
              {d.shown.map((k, i) => (
                <View key={k} style={{ width: thumb }}>
                  <Txt f="m" size={16} center>
                    {i + 1}
                  </Txt>
                </View>
              ))}
            </View>
            <View style={{ gap: GAP }}>
              {owners.map((p, i) => {
                const mine = p.id === me.id;
                const list = d.lists[p.id]!;
                const picked = !r && vote === p.id;
                return (
                  <Enter key={p.id} delay={r ? 0 : i * 70} x={across}>
                    <Tap
                      disabled={!!r || mine || vote !== null}
                      onPress={() => send(p.id, 'vote')}
                      sound={null}
                      squeeze={0.97}
                      accessibilityRole="button"
                      accessibilityLabel={`${p.name}: ${list.map((x) => artOf(d.shown[x!]).label).join(', ')}`}
                      accessibilityState={{ selected: picked, disabled: mine }}
                      style={{ height: h, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: !r && vote !== null && !picked ? 0.5 : 1 }}
                    >
                      <View style={{ width: 48, alignItems: 'center' }}>
                        <Avatar avatar={p.avatar} size={face} ring={mine ? C.ink : undefined} />
                        {!r && s.done.includes(p.id) && (
                          <Enter scale={0.2} spring={POP} style={{ position: 'absolute', right: 0, top: face - 18 }}>
                            <Badge name="tick" size={20} />
                          </Enter>
                        )}
                        {named && (
                          <Txt size={13} center lines={1} style={{ width: 48 }}>
                            {mine ? t('You') : p.name}
                          </Txt>
                        )}
                      </View>
                      <View style={{ flexDirection: 'row', gap: 3 }}>
                        {list.map((x, n) => (
                          <View key={n} style={{ width: thumb, height: h, overflow: 'hidden' }}>
                            <Stage art={artOf(d.shown[x!])} />
                          </View>
                        ))}
                        {r && <Votes voters={voters} votes={r.votes} of={p.id} me={me.id} width={thumb * PLACES} h={h} />}
                      </View>
                      {r ? (
                        <Tally at={voters.flatMap((v, n) => (r.votes[v.id] === p.id ? [LAND_AT + n * LAND_GAP] : []))} best={most > 0 && r.points[p.id] === most} litAt={at} width={tally} h={h} />
                      ) : (
                        <View style={{ width: tally, height: h, alignItems: 'center', justifyContent: 'center' }}>
                          {mine ? (
                            !named && (
                              <Txt f="m" size={15} lines={1}>
                                {t('You')}
                              </Txt>
                            )
                          ) : (
                            <View style={{ width: 36, height: 36, borderWidth: 3, borderColor: C.ink, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}>
                              {picked && (
                                <Enter scale={0.2} spring={POP}>
                                  <Badge name="tick" size={36} />
                                </Enter>
                              )}
                            </View>
                          )}
                        </View>
                      )}
                    </Tap>
                  </Enter>
                );
              })}
            </View>
          </>
        )}
      </View>
    </Screen>
  );
}

/** Whoever voted for this list, landing on it in an order that is the same on every phone. */
function Votes({ voters, votes: all, of, me, width, h }: { voters: Player[]; votes: Record<string, string>; of: string; me: string; width: number; h: number }) {
  const votes = voters.flatMap((p, order) => (all[p.id] === of ? [{ p, order }] : []));
  const size = Math.min(40, h - 8, width / Math.max(1, votes.length) - 4);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 6, bottom: 4, flexDirection: 'row', gap: 4 }}>
      {votes.map(({ p, order }) => (
        <Voter key={p.id} p={p} order={order} size={size} me={p.id === me} />
      ))}
    </View>
  );
}

function Voter({ p, order, size, me }: { p: Player; order: number; size: number; me: boolean }) {
  const at = LAND_AT + order * LAND_GAP;
  useFeelAt(counted(order + 1), at + 100);
  return (
    <Enter delay={at} x={(order % 2 ? 1 : -1) * 140} y={-220} scale={1.8} spring={POP}>
      <Avatar avatar={p.avatar} size={size} ring={me ? C.pop : C.surface} />
    </Enter>
  );
}

/** How many votes a list has so far. The winner's turns yellow with the verdict. */
function Tally({ at, best, litAt, width, h }: { at: number[]; best: boolean; litAt: number; width: number; h: number }) {
  const [n, setN] = useState(0);
  const lit = useAfter(litAt) && best;
  const times = at.join();
  useEffect(() => {
    const ids = times ? times.split(',').map((ms, i) => setTimeout(() => setN(i + 1), Number(ms) + 100)) : [];
    return () => ids.forEach(clearTimeout);
  }, [times]);
  return (
    <View style={{ width, height: h, backgroundColor: lit ? C.pop : C.surface, alignItems: 'center', justifyContent: 'center' }}>
      <Num f="l" size={Math.min(34, h * 0.6)}>
        {String(n)}
      </Num>
    </View>
  );
}

function Verdict({ s, r, me, at, across }: { s: RoomState; r: TopicResult; me: Player; at: number; across: number }) {
  const landed = useAfter(at);
  const most = Math.max(0, ...Object.values(r.points));
  const best = s.players.filter((p) => most > 0 && r.points[p.id] === most);
  const mine = r.points[me.id] ?? 0;
  const won = best.some((p) => p.id === me.id);
  const title = !best.length ? t('No votes this time') : best.length > 1 ? t('It’s a tie!') : won ? t('Your list wins!') : t('{name} wins this one', { name: best[0]!.name });
  useFeelAt(won ? 'exact' : 'land', at, best.length > 0);
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', zIndex: 1 }}>
      {won && landed && <Confetti rx={across * 0.5} ry={150} />}
      <Enter delay={best.length ? at : 0} scale={2} spring={POP}>
        <Txt f="l" size={fitSize(title, across, 1, 44)} center lines={1}>
          {title}
        </Txt>
      </Enter>
      {mine > 0 && (
        <Enter delay={at + 160} y={18}>
          <Txt f="m" size={24}>
            +{mine}
          </Txt>
        </Enter>
      )}
    </View>
  );
}

/** Two players: both lists beside each other. The places turn up from the worst to the best. */
function Compare({ s, r, me, bar, at }: { s: RoomState; r: TopicResult; me: Player; bar: Bar; at: number }) {
  const across = useAcross();
  const [box, setBox] = useState(0);
  const other = s.players.find((p) => p.id !== me.id);
  const sides = [me, ...(other ? [other] : [])];
  const same = samePlaces(Object.values(r.lists));
  const landed = useAfter(at);
  const face = 48;
  const h = Math.floor((box - face - 6) / PLACES) - GAP;
  const mid = 40;
  const w = (across - mid) / 2;
  const missing = sides.find((p) => !r.lists[p.id]);
  const title = missing ? t('Only one list this time') : t('{n} of {of} the same', { n: same.length, of: PLACES });
  useFeelAt(same.length === PLACES ? 'exact' : 'land', at, same.length > 0);
  useFeelAt('move', 0);
  return (
    <Screen {...bar} style={{ paddingTop: 0 }}>
      <View style={{ height: TITLE_H + 40, justifyContent: 'center', alignItems: 'center', zIndex: 1 }}>
        {landed && same.length === PLACES && <Confetti rx={across * 0.5} ry={150} />}
        {landed ? (
          <Enter scale={2} spring={POP}>
            <Txt f="l" size={fitSize(title, across, 1, 44)} center lines={1}>
              {title}
            </Txt>
          </Enter>
        ) : (
          <Txt f="l" size={fitSize(t('Did you think alike?'), across, 1, 32)} center lines={1}>
            {t('Did you think alike?')}
          </Txt>
        )}
      </View>
      <View style={{ flex: 1 }} onLayout={(e) => setBox(e.nativeEvent.layout.height)}>
        {box > 0 && (
          <>
            <View style={{ height: face + 6, flexDirection: 'row', justifyContent: 'space-between' }}>
              {sides.map((p) => (
                <View key={p.id} style={{ width: w, height: face, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Avatar avatar={p.avatar} size={face} />
                  <Txt f="m" size={20} lines={1} style={{ flexShrink: 1 }}>
                    {p.id === me.id ? t('You') : p.name}
                  </Txt>
                </View>
              ))}
            </View>
            <View style={{ gap: GAP }}>
              {Array.from({ length: PLACES }, (_, i) => (
                <Pair key={i} n={i} delay={LAND_AT + (PLACES - 1 - i) * ROW_GAP} lists={sides.map((p) => r.lists[p.id])} items={r.items} w={w} mid={mid} h={h} nth={same.filter((x) => x >= i).length} hit={same.includes(i)} />
              ))}
            </View>
          </>
        )}
      </View>
    </Screen>
  );
}

/** One place in both lists. `nth`: which match it is, counted from the bottom, if it is one. */
function Pair({ n, delay, lists, items, w, mid, h, nth, hit }: { n: number; delay: number; lists: (List | undefined)[]; items: string[]; w: number; mid: number; h: number; nth: number; hit: boolean }) {
  const met = useAfter(delay + 200) && hit;
  useFeelAt(hit ? counted(nth) : 'flip', delay + (hit ? 200 : 0));
  return (
    <View style={{ height: h, flexDirection: 'row', gap: mid }}>
      {lists.map((list, side) => (
        <View key={side} style={{ width: w, height: h }}>
          <Enter delay={delay} x={side ? w : -w}>
            {list ? <OptionCard art={artOf(items[list[n]!])} size={w} height={h} picked={met} /> : <View style={{ height: h, backgroundColor: C.line }} />}
          </Enter>
        </View>
      ))}
      <View pointerEvents="none" style={{ position: 'absolute', left: w, width: mid, height: h, alignItems: 'center', justifyContent: 'center' }}>
        {met ? (
          <Enter scale={0.2} spring={POP}>
            <Badge name="tick" size={34} />
          </Enter>
        ) : (
          <Txt f="l" size={28}>
            {n + 1}
          </Txt>
        )}
      </View>
    </View>
  );
}

/** The end for two: how alike they think, out of all the places. It follows the music like the podium does. */
export function TeamEnd({ s, meId }: { s: RoomState; meId: string }) {
  const { results } = dataOf(s);
  const across = useAcross();
  const landed = useAfter(ENDING_AT);
  const small = useWindowDimensions().height < 700;
  const sames = results.map((r) => samePlaces(Object.values(r.lists)));
  const total = sames.reduce((sum, x) => sum + x.length, 0);
  const n = useCountUp(0, total, ENDING_AT - 900, 850);
  const share = total / (TOPICS * PLACES);
  const line = share >= 0.8 ? t('You two share one brain') : share >= 0.5 ? t('You two think alike') : share >= 0.25 ? t('You two agree to disagree') : t('Opposites attract');
  const me = s.players.find((p) => p.id === meId)!;
  const other = s.players.find((p) => p.id !== meId);
  const face = small ? 72 : 96;
  const thumb = (across - 24 - (PLACES - 1) * 4) / PLACES;
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, zIndex: 1 }}>
        {landed && <Confetti rx={across * 0.5} ry={170} />}
        <Enter delay={200} x={-200}>
          <Avatar avatar={me.avatar} size={face} />
        </Enter>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end' }} accessible accessibilityLabel={`${total}/${TOPICS * PLACES}`}>
          <Num f="l" size={small ? 54 : 68}>
            {String(n)}
          </Num>
          <Txt f="m" size={26}>
            /{TOPICS * PLACES}
          </Txt>
        </View>
        {other && (
          <Enter delay={320} x={200}>
            <Avatar avatar={other.avatar} size={face} />
          </Enter>
        )}
      </View>
      <View style={{ minHeight: 44, justifyContent: 'center' }}>
        <Enter delay={ENDING_AT} scale={1.8} spring={POP}>
          <Txt f="l" size={fitSize(line, across, 1, 36, 20)} center lines={1}>
            {line}
          </Txt>
        </Enter>
      </View>
      {results.map((r, i) => {
        const list = r.lists[meId] ?? Object.values(r.lists)[0];
        return (
          <Enter key={i} delay={1300 + i * 1700} x={i % 2 ? 300 : -300}>
            <View style={{ backgroundColor: C.surface, padding: 12, gap: 8 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                <Txt f="m" size={20} lines={1} style={{ flexShrink: 1 }}>
                  {topicName(r.items[0]!.split('/')[0]!)}
                </Txt>
                <Txt f="m" size={20}>{`${sames[i]!.length}/${PLACES}`}</Txt>
              </View>
              {list && (
                <View style={{ flexDirection: 'row', gap: 4 }}>
                  {list.map((x, n) => {
                    const hit = sames[i]!.includes(n);
                    return (
                      <View key={n} style={{ width: thumb, height: thumb }}>
                        <View style={{ width: thumb, height: thumb, overflow: 'hidden', opacity: hit ? 1 : 0.3 }}>
                          <Stage art={artOf(r.items[x!])} />
                        </View>
                        {hit && (
                          <View style={{ position: 'absolute', right: 0, bottom: 0 }}>
                            <Badge name="tick" size={22} />
                          </View>
                        )}
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          </Enter>
        );
      })}
    </View>
  );
}
