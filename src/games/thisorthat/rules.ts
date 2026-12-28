// This or That: everyone secretly picks one of two pictures, then guesses how many people picked each.
// supabase/games/thisorthat.sql runs the same rules online; change both together.

import { GameError, type ServerRoom } from '../../game/engine.ts';
import { addPoints, countFromHere, finish, movesIn, setStep, type RoomGame } from '../../game/play.ts';
import { LEADERBOARD_MS, ROUNDS, ROUND_MULTIPLIER } from '../../game/rules.ts';
import type { RoomState } from '../../game/types.ts';

export const PAIRS_PER_ROUND = 6;
export const PAIRS = ROUNDS * PAIRS_PER_ROUND;
export const ROUND_CARD_MS = 2_500;
export const PICK_MS = 5_000;
export const GUESS_MS = 8_000;
export const REVEAL_MS = 5_000;
export const EXACT = 1000;
/** One player off still earns something, but only when enough people picked for that to be hard. */
export const CLOSE = 300;
export const CLOSE_FROM = 5;

/** Which picture: the first (top) or the second (bottom). */
export type Side = 0 | 1;

export interface PairResult {
  /** Who picked what. Someone who ran out of time isn't in it. */
  picks: Record<string, Side>;
  /** How many each player thought picked the first picture. */
  guesses: Record<string, number>;
  points: Record<string, number>;
}

export interface Data {
  /** Each is two picture keys: "breakfast/pancakes|breakfast/waffles". */
  pairs: string[];
  /** The pair being played, counted over the whole game. */
  at: number;
  /** Who picked in time, so how many there are to split. Empty until the guessing starts. */
  voters: string[];
  results: PairResult[];
}

export const dataOf = (s: RoomState): Data => s.data as Data;
/** A player's own pick, which their phone gets back while they guess. */
export const pickOf = (s: RoomState): Side | null => (s.phase === 'pick' ? (s.myMove as Side | null) : ((s.mine as { pick: Side } | null)?.pick ?? null));

export const onFirst = (r: PairResult): number => Object.values(r.picks).filter((x) => x === 0).length;

export function pointsFor(guess: number, r: Pick<PairResult, 'picks'>, round: number): number {
  const all = Object.values(r.picks);
  const off = Math.abs(guess - all.filter((x) => x === 0).length);
  return (off === 0 ? EXACT : off === 1 && all.length >= CLOSE_FROM ? CLOSE : 0) * ROUND_MULTIPLIER[round - 1]!;
}

const PAIR = /^[a-z0-9]+\/[a-zA-Z0-9]+\|[a-z0-9]+\/[a-zA-Z0-9]+$/;

function roundCard(room: ServerRoom, data: Data, now: number) {
  room.state.round = Math.floor(data.at / PAIRS_PER_ROUND) + 1;
  countFromHere(room);
  setStep(room, now, { phase: 'reveal', step: `${data.at}:round`, ms: ROUND_CARD_MS, data, movers: [] });
}

function pickStep(room: ServerRoom, data: Data, now: number) {
  room.mine = {};
  setStep(room, now, { phase: 'pick', step: `${data.at}:pick`, ms: PICK_MS, data: { ...data, voters: [] } });
}

function reveal(room: ServerRoom, data: Data, result: PairResult, now: number) {
  setStep(room, now, { phase: 'answer', step: `${data.at}:answer`, ms: REVEAL_MS, data: { ...data, results: [...data.results, result] }, movers: [] });
}

export const thisOrThat: RoomGame = {
  start(room, setup, now) {
    const pairs = (setup as { pairs?: unknown } | null)?.pairs;
    if (!Array.isArray(pairs) || pairs.length !== PAIRS || !pairs.every((p) => PAIR.test(p))) throw new GameError('Wrong number of questions.');
    roundCard(room, { pairs, at: 0, voters: [], results: [] }, now);
  },

  check(room, _playerId, move) {
    const most = room.state.phase === 'pick' ? 1 : dataOf(room.state).voters.length;
    if (!Number.isInteger(move) || (move as number) < 0 || (move as number) > most) throw new GameError('Bad choice.');
    return move;
  },

  next(room, now) {
    const s = room.state;
    const data = dataOf(s);
    if (s.phase === 'reveal') return pickStep(room, data, now);
    const picks = movesIn(room, `${data.at}:pick`) as Record<string, Side>;
    if (s.phase === 'pick') {
      const voters = Object.keys(picks);
      // One pick is no split to guess.
      if (voters.length < 2) return reveal(room, data, { picks, guesses: {}, points: {} }, now);
      room.mine = Object.fromEntries(voters.map((id) => [id, { pick: picks[id] }]));
      return setStep(room, now, { phase: 'guess', step: `${data.at}:guess`, ms: GUESS_MS, data: { ...data, voters } });
    }
    if (s.phase === 'guess') {
      const guesses = movesIn(room, `${data.at}:guess`) as Record<string, number>;
      const points = Object.fromEntries(Object.entries(guesses).map(([id, g]) => [id, pointsFor(g, { picks }, s.round)]));
      addPoints(room, points);
      return reveal(room, data, { picks, guesses, points }, now);
    }
    const after = { ...data, at: data.at + 1 };
    if (s.phase === 'leaderboard') return roundCard(room, after, now);
    if (after.at === PAIRS) return finish(room);
    // The last round goes straight to the results, so a leaderboard doesn't give the winner away.
    if (after.at % PAIRS_PER_ROUND === 0) return setStep(room, now, { phase: 'leaderboard', step: `${data.at}:board`, ms: LEADERBOARD_MS, data, movers: [] });
    pickStep(room, after, now);
  },

  fake(room, playerId) {
    const { phase } = room.state;
    if (phase === 'pick') return { move: Math.random() < 0.6 ? 0 : 1, after: 500 + Math.random() * 3000 };
    const data = dataOf(room.state);
    const picks = Object.values(movesIn(room, `${data.at}:pick`));
    const right = picks.filter((x) => x === 0).length;
    const mine = (room.mine[playerId] as { pick: Side } | undefined)?.pick;
    // Their own pick counts, so nobody guesses a side empty that they are on.
    const low = mine === 0 ? 1 : 0;
    const high = picks.length - (mine === 1 ? 1 : 0);
    return { move: Math.random() < 0.4 ? right : low + Math.floor(Math.random() * (high - low + 1)), after: 1200 + Math.random() * 4500 };
  },
};
