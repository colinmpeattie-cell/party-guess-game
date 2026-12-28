import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import type { GameBackend } from '../../backend/types.ts';
import { gameNow, rememberQuestions } from '../../backend/store.ts';
import { STEPS, feel, loadSounds, step as note, type Moment } from '../../fx/feedback.ts';
import { optionArt } from '../../game/content.ts';
import type { Player, RoomState } from '../../game/types.ts';
import { t } from '../../i18n/index.ts';
import { Avatar } from '../../ui/Avatar.tsx';
import { Badge } from '../../ui/Badge.tsx';
import { BombTimer, Heat, bombHeight } from '../../ui/Bomb.tsx';
import { Button } from '../../ui/Button.tsx';
import { Confetti } from '../../ui/Confetti.tsx';
import { DrainBar } from '../../ui/DrainBar.tsx';
import { PhotoStrip } from '../../ui/GameTile.tsx';
import { Num } from '../../ui/Num.tsx';
import { OptionCard, Stage, labelSize } from '../../ui/OptionCard.tsx';
import { Screen } from '../../ui/Screen.tsx';
import { Tap, useCountdown, useFeelAt } from '../../ui/Tap.tsx';
import { Txt, fitSize, widthOf } from '../../ui/Txt.tsx';
import { Bump, Enter, POP, useAfter } from '../../ui/motion.tsx';
import { C, GUTTER, MAX_W } from '../../ui/theme.ts';
import { LISTS, noteMatch, remembered } from './lists.ts';
import { BID_MS, ITEMS, TEAM, VOTE_MS, dataOf, turnOf, winnerOf, type Data, type Pick, type Seat } from './rules.ts';

const TITLE_H = 44;
const CONTROLS_H = 122;
/** Follows ending.wav, like the podium: the votes land, then a hush, then the winner. */
const VOTES_AT = 1300;
const VOTES_MS = 4200;
const WINNER_AT = 7000;

const artOf = (key: string) => optionArt(key) ?? { kind: 'swatch' as const, color: C.ink, label: '?' };
const listName = (id: string | null) => (id ? t(LISTS[id]?.name ?? '') : '');
const playerOf = (s: RoomState, seat: Seat): Player => s.players.find((p) => p.id === dataOf(s).drafters[seat]) ?? s.players[0]!;
const useAcross = () => Math.min(useWindowDimensions().width, MAX_W) - 2 * GUTTER;

/** Sends a move, shown at once and taken back if the server says no. `sent` belongs to the step it was made in. */
function useMove(game: GameBackend, s: RoomState) {
  const [sent, setSent] = useState<{ step: string; move: unknown } | null>(null);
  const { step } = s;
  const mine = sent && sent.step === step ? sent.move : s.myMove;
  const send = async (move: unknown, sound: Moment) => {
    if (!step || (mine !== null && mine !== undefined)) return;
    setSent({ step, move });
    feel(sound);
    try {
      await game.move(step, move);
    } catch (e) {
      const { message } = e as Error;
      if (/Already locked/.test(message)) return;
      setSent(null);
      if (!/Too late|Time is up/.test(message)) Alert.alert(t('Could not lock that in'), t(message));
    }
  };
  return { mine: mine ?? null, send };
}

export function Draft20({ game, s }: { game: GameBackend; s: RoomState }) {
  useEffect(() => loadSounds(['flip', 'turn', 'sold', 'place', 'vote', 'pick', ...STEPS]), []);
  if (s.phase === 'who') return <Who game={game} s={s} />;
  if (s.phase === 'category') return <Category game={game} s={s} />;
  if (s.phase === 'vote') return <Vote game={game} s={s} />;
  return <Bidding game={game} s={s} />;
}

/** The host settles which two draft. The winner of the last match is already in. */
function Who({ game, s }: { game: GameBackend; s: RoomState }) {
  const d = dataOf(s);
  const mine = s.movers?.includes(game.playerId) ?? false;
  const host = s.players.find((p) => p.id === s.movers?.[0]);
  const [chosen, setChosen] = useState<string[]>(d.drafters);
  const { mine: sent, send } = useMove(game, s);
  const across = useAcross();
  // Out of time with two others chosen: they still count.
  const last = useRef({ send, chosen });
  useEffect(() => {
    last.current = { send, chosen };
  });
  useEffect(() => {
    if (!mine) return;
    const id = setTimeout(() => last.current.chosen.length === 2 && last.current.send(last.current.chosen, 'ready'), s.phaseEndsAt - gameNow() - 150);
    return () => clearTimeout(id);
  }, [mine, s.phaseEndsAt]);
  const title = mine ? t('Who’s drafting?') : t('{name} is choosing who drafts', { name: host?.name ?? '' });
  const shown = mine ? chosen : d.drafters;
  return (
    <Screen style={{ gap: 16 }}>
      <Txt f="l" size={mine ? fitSize(title, across, 1, 44) : 34} lines={2}>
        {title}
      </Txt>
      <Txt>{t('Two players draft against each other. Everyone else votes.')}</Txt>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {s.players.map((p, i) => {
            const on = shown.includes(p.id);
            return (
              <Enter key={p.id} delay={i * 50} scale={0.4} spring={POP} style={{ width: (across - 24) / 4 }}>
                <Tap
                  disabled={!mine || sent !== null}
                  // A third one takes the place of whoever was chosen first.
                  onPress={() => setChosen(on ? chosen.filter((id) => id !== p.id) : [...chosen, p.id].slice(-2))}
                  accessibilityRole="button"
                  accessibilityLabel={p.name}
                  accessibilityState={{ selected: on }}
                  style={{ alignItems: 'center', gap: 4, paddingVertical: 8, backgroundColor: on ? C.pop : C.surface, opacity: on || mine ? 1 : 0.5 }}
                >
                  <Avatar avatar={p.avatar} size={60} />
                  <Txt f="m" size={16} center lines={1} style={{ maxWidth: '92%' }}>
                    {p.name}
                  </Txt>
                </Tap>
              </Enter>
            );
          })}
        </View>
      </View>
      <DrainBar s={s} label={mine ? t('Tap two players') : t('Get ready')} />
      {mine && <Button title={t('Start the draft')} sound={null} disabled={chosen.length !== 2 || sent !== null} onPress={() => send(chosen, 'ready')} />}
    </Screen>
  );
}

/** The second drafter picks what the two draft, and the first one opens the bidding. */
function Category({ game, s }: { game: GameBackend; s: RoomState }) {
  const d = dataOf(s);
  const [a, b] = [playerOf(s, 0), playerOf(s, 1)];
  const mine = b.id === game.playerId;
  const { mine: sent, send } = useMove(game, s);
  const across = useAcross();
  const small = useWindowDimensions().height < 700;
  const face = small ? 72 : 104;
  const title = mine ? t('Pick what you draft') : t('{name} picks the category', { name: b.name });
  useFeelAt('turn', 150, mine);
  return (
    <Screen style={{ gap: small ? 8 : 16 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
        {[a, b].map((p, i) => (
          <Fragment key={p.id}>
            {i === 1 && (
              <Enter delay={250} scale={2} spring={POP}>
                <Txt f="l" size={34}>
                  {t('vs')}
                </Txt>
              </Enter>
            )}
            <Enter x={i ? 220 : -220} style={{ alignItems: 'center', width: face + 24 }}>
              <Avatar avatar={p.avatar} size={face} />
              <Txt f="m" size={20} center lines={1}>
                {p.name}
              </Txt>
            </Enter>
          </Fragment>
        ))}
      </View>
      <Txt f="l" size={fitSize(title, across, 2, 34)} center lines={2}>
        {title}
      </Txt>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {d.choices.map((id, i) => (
            <Enter key={id} delay={200 + i * 70} y={60} style={{ width: (across - 8) / 2 }}>
              <Tap
                disabled={!mine || sent !== null}
                onPress={() => send(i, 'pick')}
                sound={null}
                accessibilityRole="button"
                accessibilityLabel={listName(id)}
                style={{ backgroundColor: sent === i ? C.pop : C.surface, padding: 6, gap: 6, opacity: sent !== null && sent !== i ? 0.45 : 1 }}
              >
                <PhotoStrip pics={LISTS[id]?.items.slice(0, 2) ?? []} height={small ? 76 : 100} />
                <View style={{ height: 44, justifyContent: 'center' }}>
                  <Txt f="m" size={18} center lines={2}>
                    {listName(id)}
                  </Txt>
                </View>
              </Tap>
            </Enter>
          ))}
        </View>
      </View>
      <DrainBar s={s} label={a.id === game.playerId ? t('You open the bidding') : t('{name} opens the bidding', { name: a.name })} />
    </Screen>
  );
}

/** One pick, from turning up to being sold. The picture, both teams and the money stay in place the whole time. */
function Bidding({ game, s }: { game: GameBackend; s: RoomState }) {
  const d = dataOf(s);
  const across = useAcross();
  const [box, setBox] = useState(0);
  const { mine: sent, send } = useMove(game, s);
  const turn = turnOf(s);
  const seat = d.drafters.indexOf(game.playerId);
  const myTurn = turn !== null && turn === seat;
  const timed = turn !== null;
  useCountdown(s.phaseEndsAt, myTurn && sent === null);

  // Every raise is a note higher. Your own is heard when you tap.
  const amount = d.bid?.amount ?? 0;
  const heard = useRef(amount);
  useEffect(() => {
    if (amount > heard.current && d.bid?.by !== seat) feel(note(amount / 2));
    heard.current = amount;
  }, [amount, d.bid?.by, seat]);
  useFeelAt('turn', 0, myTurn && !d.bid);

  const by = d.bid && playerOf(s, d.bid.by);
  const up = turn === null ? null : playerOf(s, turn);
  const broke = turn === null ? null : playerOf(s, turn === 0 ? 1 : 0);
  const title =
    s.phase === 'reveal'
      ? t('Pick {n} of {of}', { n: d.at + 1, of: ITEMS })
      : s.phase === 'offer'
        ? broke?.id === game.playerId
          ? t('You’re out of money')
          : t('{name} is out of money', { name: broke?.name ?? '' })
        : by
          ? by.id === game.playerId
            ? t('You bid ${n}', { n: amount })
            : t('{name} bids ${n}', { name: by.name, n: amount })
          : myTurn
            ? t('You open the bidding')
            : t('{name} opens the bidding', { name: up?.name ?? '' });

  return (
    <Screen
      left={`${d.at + 1}/${ITEMS}`}
      right={listName(d.list)}
      style={{ paddingTop: 0 }}
      over={timed && <Heat key={s.step} endsAt={s.phaseEndsAt} />}
    >
      <View style={{ height: TITLE_H + bombHeight(across) + 8, zIndex: 1 }}>
        {d.sold ? (
          <Sold key={d.at} s={s} me={game.playerId} across={across} />
        ) : (
          <>
            <Enter key={title} y={-28} style={{ height: TITLE_H, justifyContent: 'center' }}>
              <Txt f="l" size={fitSize(title, across, 1, 32)} lines={1}>
                {title}
              </Txt>
            </Enter>
            {timed && <BombTimer key={s.step} endsAt={s.phaseEndsAt} totalMs={BID_MS} width={across} />}
          </>
        )}
      </View>
      <View style={{ flex: 1 }} onLayout={(e) => setBox(e.nativeEvent.layout.height)}>
        {box > 0 && d.item && <Up key={d.at} d={d} by={by} size={across} height={box} />}
      </View>
      <View style={{ gap: 6, marginTop: 8 }}>
        {([0, 1] as const).map((x) => (
          <Team key={x} p={playerOf(s, x)} team={d.teams[x]} cash={d.cash[x]} on={turn === x} me={x === seat} across={across} />
        ))}
      </View>
      <View style={{ height: CONTROLS_H, marginTop: 8, justifyContent: 'flex-end' }}>
        {myTurn && sent === null ? (
          s.phase === 'offer' ? (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button title={t('Give it to {name}', { name: broke!.name })} kind="secondary" sound={null} style={{ flex: 1 }} onPress={() => send(0, 'pick')} />
              <Button title={t('Take it for $1')} sound={null} style={{ flex: 1 }} onPress={() => send(1, note(1))} />
            </View>
          ) : (
            <BidPad key={s.step} least={amount + 1} most={d.cash[turn]} by={by} send={send} />
          )
        ) : (
          <View style={{ flex: 1, justifyContent: 'center', gap: 2 }}>
            {up && (
              <Txt f="m" size={22} center lines={1}>
                {up.id === game.playerId ? t('Sent') : t('{name} is thinking…', { name: up.name })}
              </Txt>
            )}
            {seat < 0 && (
              <Txt size={16} c={C.dim} center>
                {t('You vote on the teams at the end')}
              </Txt>
            )}
          </View>
        )}
      </View>
    </Screen>
  );
}

/** The picture that is up, with the highest bid and whose it is in the corner. */
function Up({ d, by, size, height }: { d: Data; by: Player | null; size: number; height: number }) {
  useFeelAt('flip', 0);
  return (
    <Enter x={size * 1.2} turn={6}>
      <OptionCard art={artOf(d.item!)} size={size} height={height} picked={!!d.sold} />
      {d.bid && by && (
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, right: 0 }}>
          <Bump on={d.bid.amount} by={1.2}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.surface, padding: 8 }}>
              <Avatar avatar={by.avatar} size={48} />
              <Txt f="l" size={44}>
                ${d.bid.amount}
              </Txt>
            </View>
          </Bump>
        </View>
      )}
    </Enter>
  );
}

/** A drafter's money and team so far. */
function Team({ p, team, cash, on, me, across }: { p: Player; team: Pick[]; cash: number; on: boolean; me: boolean; across: number }) {
  const cashW = 58;
  const thumb = Math.min(54, (across - 16 - 40 - cashW - 8 * 2 - 4 * (TEAM - 1)) / TEAM);
  return (
    <View
      accessible
      accessibilityLabel={`${me ? t('You') : p.name}, $${cash}, ${team.map((x) => artOf(x.item).label).join(', ')}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 4, borderWidth: 4, borderColor: on ? C.ink : C.surface, backgroundColor: C.surface }}
    >
      <Avatar avatar={p.avatar} size={40} />
      <View style={{ width: cashW, alignItems: 'center' }}>
        <Bump on={cash + 1} by={1.2}>
          <Num f="l" size={30}>
            {`$${cash}`}
          </Num>
        </Bump>
      </View>
      <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 4 }}>
        {Array.from({ length: TEAM }, (_, i) => {
          const x = team[i];
          return (
            <View key={i} style={{ width: thumb, height: 44, backgroundColor: C.line }}>
              {x && (
                <Enter y={-160} scale={2} spring={POP} style={{ width: thumb, height: 44, overflow: 'hidden' }}>
                  <Stage art={artOf(x.item)} />
                </Enter>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** Raise, or let the other one have it. The black button bids the least that counts, so a quick raise is one tap. */
function BidPad({ least, most, by, send }: { least: number; most: number; by: Player | null; send: (move: number, sound: Moment) => void }) {
  const [n, setN] = useState(least);
  const can = least <= most;
  const by1 = (way: number) => {
    const to = Math.min(most, Math.max(least, n + way));
    if (to === n) return feel('nope');
    setN(to);
    feel('tap');
  };
  const side = (way: number) => (
    <Tap
      onPress={() => by1(way)}
      sound={null}
      accessibilityRole="button"
      accessibilityLabel={way < 0 ? t('Less') : t('More')}
      style={{ width: 84, height: 52, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface, opacity: (way < 0 ? n > least : n < most) ? 1 : 0.45 }}
    >
      <Txt f="l" size={36}>
        {way < 0 ? '−' : '+'}
      </Txt>
    </Tap>
  );
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        {side(-1)}
        <Num f="l" size={44}>
          {`$${n}`}
        </Num>
        {side(1)}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {by && <Button title={t('Take it, {name}', { name: by.name })} kind="secondary" sound={null} style={{ flex: 1 }} onPress={() => send(0, 'pick')} />}
        <Button title={t('Bid ${n}', { n })} sound={null} disabled={!can} style={{ flex: 1 }} onPress={() => send(n, note(n / 2))} />
      </View>
    </View>
  );
}

function Sold({ s, me, across }: { s: RoomState; me: string; across: number }) {
  const { to, paid } = dataOf(s).sold!;
  const p = playerOf(s, to);
  const title = paid ? t('Sold for ${n}', { n: paid }) : t('For free');
  useFeelAt(paid ? 'sold' : 'place', 0);
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Enter scale={2.4} spring={POP}>
        <Txt f="l" size={fitSize(title, across, 1, 56)} lines={1}>
          {title}
        </Txt>
      </Enter>
      <Enter delay={160} y={18}>
        <Txt f="m" size={24} center lines={1}>
          {p.id === me ? t('You get it') : t('{name} gets it', { name: p.name })}
        </Txt>
      </Enter>
    </View>
  );
}

/** A picture in a team. Its name stays on one line, so the picture shows. */
function Item({ item, width, height }: { item: string; width: number; height: number }) {
  const art = artOf(item);
  // Block letters are drawn 1.2 times as large as the size asked for.
  const size = labelSize(art.label, width - 14, 24) / 1.2;
  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: C.ink }}>
      <Stage art={art} />
      <View style={{ position: 'absolute', left: 0, bottom: 0, backgroundColor: C.surface, paddingHorizontal: 6, paddingVertical: 1 }}>
        <Txt f="m" size={size} lines={1}>
          {art.label}
        </Txt>
      </View>
    </View>
  );
}

/** A team from top to bottom under its drafter. */
function Column({ p, team, cash, me, width, row, won, over }: { p: Player; team: Pick[]; cash: number; me: boolean; width: number; row: number; won?: boolean; over?: ReactNode }) {
  return (
    <View style={{ width, backgroundColor: won ? C.pop : C.surface, padding: 5, gap: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 48 }}>
        <Avatar avatar={p.avatar} size={44} />
        <View style={{ flex: 1 }}>
          <Txt f="m" size={18} lines={1}>
            {me ? t('You') : p.name}
          </Txt>
          <Txt size={14} lines={1}>
            {t('${n} left', { n: cash })}
          </Txt>
        </View>
      </View>
      {team.map((x) => (
        <View key={x.item}>
          <Item item={x.item} width={width - 10} height={row} />
          {x.paid > 0 && (
            <View style={{ position: 'absolute', top: 0, right: 0, backgroundColor: C.ink, paddingHorizontal: 5 }}>
              <Txt f="m" size={14} c={C.surface}>
                ${x.paid}
              </Txt>
            </View>
          )}
        </View>
      ))}
      {over}
    </View>
  );
}

function Vote({ game, s }: { game: GameBackend; s: RoomState }) {
  const d = dataOf(s);
  const across = useAcross();
  const [box, setBox] = useState(0);
  const { mine, send } = useMove(game, s);
  const canVote = !!s.movers?.includes(game.playerId);
  const open = canVote && mine === null;
  useCountdown(s.phaseEndsAt, open);
  const title = !canVote ? t('They’re voting') : open ? t('Who drafted better?') : t('Your vote is in');
  const w = (across - 8) / 2;
  // The padding, the name and the gaps, then five pictures.
  const row = Math.floor((box - 10 - 48 - 4 * TEAM) / TEAM);
  const voters = s.players.filter((p) => s.movers?.includes(p.id));
  return (
    <Screen style={{ paddingTop: 0 }} right={listName(d.list)} over={<Heat endsAt={s.phaseEndsAt} />}>
      <View style={{ height: TITLE_H, justifyContent: 'center' }}>
        <Txt f="l" size={fitSize(title, across, 1, 32)} lines={1}>
          {title}
        </Txt>
      </View>
      <BombTimer endsAt={s.phaseEndsAt} totalMs={VOTE_MS} width={across} />
      <View style={{ flex: 1, marginTop: 8, flexDirection: 'row', gap: 8 }} onLayout={(e) => setBox(e.nativeEvent.layout.height)}>
        {box > 0 &&
          ([0, 1] as const).map((x) => {
            const p = playerOf(s, x);
            return (
              <Enter key={x} x={x ? 220 : -220}>
                <Tap
                  disabled={!open}
                  onPress={() => send(x, 'vote')}
                  sound={null}
                  squeeze={0.97}
                  accessibilityRole="button"
                  accessibilityLabel={`${p.name}: ${d.teams[x].map((i) => artOf(i.item).label).join(', ')}`}
                  accessibilityState={{ selected: mine === x }}
                  style={{ opacity: mine !== null && mine !== x ? 0.45 : 1 }}
                >
                  <Column p={p} team={d.teams[x]} cash={d.cash[x]} me={p.id === game.playerId} width={w} row={row} won={mine === x} />
                  {mine === x && (
                    <Enter scale={0.2} spring={POP} style={{ position: 'absolute', right: 0, top: 0 }}>
                      <Badge name="tick" size={44} />
                    </Enter>
                  )}
                </Tap>
              </Enter>
            );
          })}
      </View>
      <View style={{ height: 58, flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
        {voters.map((p) => {
          const ready = s.done.includes(p.id) || (p.id === game.playerId && !open);
          return (
            <View key={p.id} accessible accessibilityLabel={ready ? `${p.name} ✓` : p.name}>
              <View style={{ opacity: ready ? 1 : 0.4 }}>
                <Avatar avatar={p.avatar} size={36} />
              </View>
              {ready && (
                <Enter scale={0.2} spring={POP} style={{ position: 'absolute', right: -5, bottom: -3 }}>
                  <Badge name="tick" size={20} />
                </Enter>
              )}
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

/** Both teams, the votes landing on them, then the winner. With nobody to vote, the question goes to their friends. */
export function DraftEnd({ s, meId }: { s: RoomState; meId: string }) {
  const d = dataOf(s);
  const across = useAcross();
  const [a, b] = [playerOf(s, 0), playerOf(s, 1)];
  const { list, votes } = d;
  const landed = useAfter(votes ? WINNER_AT : 0);
  const winner = d.winner === null ? null : d.winner === 0 ? a : b;
  useEffect(() => {
    noteMatch(s.code, s.phaseStartedAt, d.drafters, winner?.id ?? null);
    if (list) rememberQuestions(remembered(list, d.teams.flat().map((x) => x.item)));
    // Once per match.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const title = !votes ? t('Who won?') : winner ? (winner.id === meId ? t('You win the draft!') : t('{name} wins the draft!', { name: winner.name })) : t('It’s a tie!');
  // Even votes that still have a winner went to the money.
  const byMoney = !!votes && !!winner && winnerOf(votes, [0, 0]) === null;
  const voters = votes ? s.players.filter((p) => votes[p.id] !== undefined) : [];
  const gap = Math.min(700, VOTES_MS / Math.max(1, voters.length));
  const w = (across - 8) / 2;
  const line = !votes ? t('Share both teams and let your friends decide.') : byMoney ? t('The vote was tied, so more money left wins.') : listName(list);
  return (
    <View style={{ gap: 12 }}>
      <View style={{ minHeight: 76, justifyContent: 'center', zIndex: 1 }}>
        {landed && winner && <Confetti rx={across * 0.5} ry={170} />}
        {landed && (
          <>
            <Enter scale={2} spring={POP}>
              <Txt f="l" size={Math.min(44, across / (widthOf(title) * 1.2 * 1.04))} center lines={1}>
                {title}
              </Txt>
            </Enter>
            <Enter delay={200} y={18}>
              <Txt size={16} center>
                {line}
              </Txt>
            </Enter>
          </>
        )}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {([0, 1] as const).map((x) => {
          const p = x ? b : a;
          const here = voters.flatMap((v, i) => (votes![v.id] === x ? [{ v, at: VOTES_AT + i * gap }] : []));
          return (
            <Enter key={x} x={x ? 220 : -220}>
              <Column
                p={p}
                team={d.teams[x]}
                cash={d.cash[x]}
                me={p.id === meId}
                width={w}
                row={62}
                won={landed && d.winner === x}
                over={
                  votes && (
                    <View style={{ minHeight: 48, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 }} accessible accessibilityLabel={here.map(({ v }) => v.name).join(', ')}>
                      {here.map(({ v, at }) => (
                        <Enter key={v.id} delay={at} y={160} scale={1.8} spring={POP}>
                          <Avatar avatar={v.avatar} size={38} />
                        </Enter>
                      ))}
                    </View>
                  )
                }
              />
            </Enter>
          );
        })}
      </View>
    </View>
  );
}

export const shareTitle = (s: RoomState) => {
  const { winner } = dataOf(s);
  return winner === null ? t('Who drafted better?') : t('{name} won. Do you agree?', { name: playerOf(s, winner).name });
};

/** Both teams on the picture players share. */
export function DraftShare({ s, u }: { s: RoomState; u: number }) {
  const d = dataOf(s);
  const w = 154 * u;
  return (
    <View style={{ gap: 6 * u }}>
      <Txt f="m" size={18 * u} center lines={1}>
        {listName(d.list)}
      </Txt>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {([0, 1] as const).map((x) => {
          const p = playerOf(s, x);
          return (
            <View key={x} style={{ width: w, backgroundColor: d.winner === x ? C.pop : C.surface, padding: 5 * u, gap: 4 * u }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 * u }}>
                <Avatar avatar={p.avatar} size={36 * u} />
                <Txt f="m" size={17 * u} lines={1} style={{ flex: 1 }}>
                  {p.name}
                </Txt>
              </View>
              {d.teams[x].map((i) => (
                <Item key={i.item} item={i.item} width={w - 10 * u} height={50 * u} />
              ))}
            </View>
          );
        })}
      </View>
    </View>
  );
}
