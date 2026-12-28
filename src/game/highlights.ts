import { t } from '../i18n/core.ts';
// Callouts, recaps and Duos stats, worked out from the public room state.

import { dataOf as rankingOf, samePlaces } from '../games/blindranking/rules.ts';
import type { Data } from '../games/thisorthat/rules.ts';
import type { Player, RoomState, RoundQuestion } from './types.ts';

export type Callout =
  | { kind: 'newLeader'; player: Player }
  | { kind: 'climber'; player: Player; places: number }
  | { kind: 'onFire'; player: Player }
  | { kind: 'loser'; player: Player; places: number };

/** Dropping this many places crashes the row down the leaderboard. */
export const BIG_FALL = 3;
/** This many right in a row sets a player's row on fire. */
export const FIRE_STREAK = 2;
/** The callout waits for one more, so it stays news. */
const CALLOUT_STREAK = 3;

/** One callout per question, in the design doc's priority order. */
export function calloutFor(players: Player[]): Callout | null {
  // A new sole leader: first now, and was not alone in first before (a tie at the start counts).
  const leaders = players.filter((p) => p.rank === 1);
  const prevLeaders = players.filter((p) => p.prevRank === 1);
  const leader = leaders.length === 1 ? leaders[0] : null;
  if (leader && leader.lastDelta > 0 && (leader.prevRank !== 1 || prevLeaders.length > 1)) {
    return { kind: 'newLeader', player: leader };
  }

  const losers = players
    .map((p) => ({ player: p, places: p.rank - p.prevRank }))
    .filter((c) => c.places > 0)
    .sort((a, b) => b.places - a.places);
  if (losers.length && losers[0].places >= BIG_FALL) return { kind: 'loser', ...losers[0] };

  const climbers = players
    .map((p) => ({ player: p, places: p.prevRank - p.rank }))
    .filter((c) => c.places > 0)
    .sort((a, b) => b.places - a.places);
  if (climbers.length) return { kind: 'climber', ...climbers[0] };

  const hot = players.filter((p) => p.streak >= CALLOUT_STREAK && p.lastDelta > 0).sort((a, b) => b.streak - a.streak)[0];
  if (hot) return { kind: 'onFire', player: hot };

  if (losers.length) return { kind: 'loser', ...losers[0] };
  return null;
}

export function calloutText(c: Callout): string {
  switch (c.kind) {
    case 'newLeader':
      return t('New leader: {name}!', { name: c.player.name });
    case 'climber':
      return c.places > 1 ? t('{name} climbed {n} places', { name: c.player.name, n: c.places }) : t('{name} climbed 1 place', { name: c.player.name });
    case 'onFire':
      return t('{name} is on fire: {n} in a row', { name: c.player.name, n: c.player.streak });
    case 'loser':
      return t('Ouch, {name}', { name: c.player.name });
  }
}

function answered(qs: RoundQuestion[]): RoundQuestion[] {
  return qs.filter((q) => !q.dropped && q.results);
}

export interface RoundRecap {
  bestGuesser: { player: Player; points: number } | null;
  bestKnown: { player: Player; pct: number } | null;
  mystery: { player: Player; pct: number } | null;
}

export function roundRecap(s: RoomState, round: number): RoundRecap {
  const qs = answered(s.questions.filter((q) => q.round === round));
  const byId = new Map(s.players.map((p) => [p.id, p]));

  const points = new Map<string, number>();
  for (const q of qs) {
    for (const [pid, r] of Object.entries(q.results!)) points.set(pid, (points.get(pid) ?? 0) + r.points);
  }
  let bestGuesser: RoundRecap['bestGuesser'] = null;
  for (const [pid, pts] of points) {
    const player = byId.get(pid);
    if (player && pts > 0 && (!bestGuesser || pts > bestGuesser.points)) bestGuesser = { player, points: pts };
  }

  const known = new Map<string, { right: number; total: number }>();
  for (const q of qs) {
    const k = known.get(q.driverId) ?? { right: 0, total: 0 };
    for (const r of Object.values(q.results!)) {
      k.total += 1;
      if (r.correct) k.right += 1;
    }
    known.set(q.driverId, k);
  }
  const drivers = [...known.entries()]
    .filter(([, k]) => k.total > 0)
    .map(([pid, k]) => ({ player: byId.get(pid)!, pct: Math.round((100 * k.right) / k.total) }))
    .filter((d) => d.player);
  drivers.sort((a, b) => b.pct - a.pct);
  const bestKnown = drivers[0] ?? null;
  const mystery = drivers.length > 1 ? drivers[drivers.length - 1] : null;
  return { bestGuesser, bestKnown, mystery: mystery && mystery.pct < (bestKnown?.pct ?? 0) ? mystery : null };
}

/** Duos: what each player earned in a round and how many they got right, lowest first. */
export function duoRecap(s: RoomState, round: number): { player: Player; points: number; right: number; total: number }[] {
  const qs = answered(s.questions).filter((q) => q.round === round);
  return s.players
    .map((player) => {
      const mine = qs.flatMap((q) => q.results![player.id] ?? []);
      return { player, points: mine.reduce((sum, r) => sum + r.points, 0), right: mine.filter((r) => r.correct).length, total: mine.length };
    })
    .sort((a, b) => a.points - b.points);
}

/** Percentage of `driverId`'s questions that `guesserId` got right, over the whole game. */
export function knowsPct(s: RoomState, guesserId: string, driverId: string): number | null {
  const { right, total } = knowsCount(s, guesserId, driverId);
  return total ? Math.round((100 * right) / total) : null;
}

/** How many of `driverId`'s answers `guesserId` got right, and out of how many. */
export function knowsCount(s: RoomState, guesserId: string, driverId: string): { right: number; total: number } {
  if (s.game === 'thisorthat') {
    // With two playing, guessing the split is guessing whether the other one agrees.
    const pairs = s.mode === 'duos' ? ((s.data as Data | null)?.results ?? []).filter((r) => Object.keys(r.picks).length === 2) : [];
    return { right: pairs.filter((r) => r.points[guesserId]).length, total: pairs.length };
  }
  if (s.game === 'blindranking') {
    // With two playing: how many pictures both put in the same place.
    const topics = s.mode === 'duos' && s.data ? rankingOf(s).results : [];
    return { right: topics.reduce((sum, r) => sum + samePlaces(Object.values(r.lists)).length, 0), total: topics.reduce((sum, r) => sum + r.items.length, 0) };
  }
  const qs = answered(s.questions).filter((q) => q.driverId === driverId && q.results![guesserId]);
  return { right: qs.filter((q) => q.results![guesserId].correct).length, total: qs.length };
}

/** Who guessed `driverId` right most often over the whole game, or null if nobody got one. */
export function bestAtKnowing(s: RoomState, driverId: string): { player: Player; pct: number } | null {
  let best: { player: Player; pct: number } | null = null;
  for (const p of standings(s.players)) {
    const pct = p.id === driverId ? 0 : (knowsPct(s, p.id, driverId) ?? 0);
    if (pct > (best?.pct ?? 0)) best = { player: p, pct };
  }
  return best;
}

/** The other player, in a game for two that shows how well they know each other. */
export function partner(s: RoomState, meId: string): Player | undefined {
  const other = s.mode === 'duos' ? s.players.find((p) => p.id !== meId) : undefined;
  return other && (knowsCount(s, meId, other.id).total || knowsCount(s, other.id, meId).total) ? other : undefined;
}

export function currentQuestion(s: RoomState): RoundQuestion | null {
  if (s.status !== 'playing') return null;
  return s.questions.find((q) => q.round === s.round && q.idx === s.qIndex) ?? null;
}

/** Players who still have questions to pick in the current selection phase. */
export function waitingOn(s: RoomState): Player[] {
  if (s.status !== 'selecting') return [];
  const ids = new Set(s.questions.filter((q) => q.round === s.round && !q.locked).map((q) => q.driverId));
  return s.players.filter((p) => ids.has(p.id) && !p.away);
}

export function standings(players: Player[]): Player[] {
  return [...players].sort((a, b) => a.rank - b.rank || b.score - a.score || a.seat - b.seat);
}
