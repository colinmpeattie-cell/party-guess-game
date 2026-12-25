// What every game after the original shares: a room goes from step to step, and in each step the
// players it waits for make one secret move. A game only says how it starts, which moves count and
// what comes next. Online rooms run the same rules in Postgres (supabase/games.sql), so keep the two in step.

import { GameError, startError, type ServerRoom } from './engine.ts';
import { gameInfo } from '../games/list.ts';
import { GRACE_MS } from './rules.ts';

export interface RoomGame {
  /** Sets the first step. `setup` is what the host's phone chose, such as the pairs to play. */
  start(room: ServerRoom, setup: unknown, now: number): void;
  /** The move as it is kept, or a GameError if it doesn't count. */
  check(room: ServerRoom, playerId: string, move: unknown): unknown;
  /** Called when everyone has moved or time is up: sets the next step, or calls `finish`. */
  next(room: ServerRoom, now: number): void;
  /** What a made-up player does in this step, and how long they think. For the test room. */
  fake(room: ServerRoom, playerId: string): { move: unknown; after: number };
}

export interface Step {
  phase: string;
  /** Different for every step of a game, such as '2:4:pick'. */
  step: string;
  ms: number;
  data: unknown;
  /** Leave out to wait for everyone; an empty list waits for nobody. */
  movers?: string[];
  /** Go on after this many moves instead, such as 1 when the first to answer wins. */
  need?: number;
}

export function setStep(room: ServerRoom, now: number, { phase, step, ms, data, movers, need }: Step): void {
  Object.assign(room.state, { status: 'playing', phase, step, data, movers: movers ?? null, need: need ?? null, done: [], phaseStartedAt: now, phaseEndsAt: now + ms });
}

export function finish(room: ServerRoom): void {
  Object.assign(room.state, { status: 'finished', phase: null, step: null, movers: null, need: null, done: [] });
}

/** The moves made in a step, by player id. */
export const movesIn = (room: ServerRoom, step: string): Record<string, unknown> => room.moves[step] ?? {};

/** Adds points. Someone who gets none loses their streak. */
export function addPoints(room: ServerRoom, points: Record<string, number>): void {
  const { players } = room.state;
  for (const p of players) {
    const n = points[p.id] ?? 0;
    p.score += n;
    p.lastDelta += n;
    p.streak = n > 0 ? p.streak + 1 : 0;
  }
  for (const p of players) p.rank = 1 + players.filter((o) => o.score > p.score).length;
}

/** The next leaderboard shows what each player gained, and how they moved, since this was called. */
export function countFromHere(room: ServerRoom): void {
  for (const p of room.state.players) Object.assign(p, { prevRank: p.rank, lastDelta: 0 });
}

export function startPlay(rules: RoomGame, room: ServerRoom, playerId: string, setup: unknown, now: number): void {
  const s = room.state;
  if (playerId !== s.hostId) throw new GameError('Only the host can start.');
  if (s.status !== 'lobby') throw new GameError('The game has already started.');
  if (s.builtIn && gameInfo(s.game).notForKids) throw new GameError('This room plays only our own decks.');
  const err = startError(s);
  if (err) throw new GameError(err);
  s.mode = s.players.length === 2 ? 'duos' : 'party';
  s.round = 1;
  rules.start(room, setup, now);
}

export function makeMove(rules: RoomGame, room: ServerRoom, playerId: string, step: string, move: unknown, now: number): void {
  const s = room.state;
  if (s.status !== 'playing' || s.step !== step) throw new GameError('Too late for that one.');
  if (now > s.phaseEndsAt + GRACE_MS) throw new GameError('Time is up.');
  if (!s.players.some((p) => p.id === playerId)) throw new GameError('You are not in this game.');
  if (s.movers && !s.movers.includes(playerId)) throw new GameError('It is not your turn.');
  if (s.done.includes(playerId)) throw new GameError('Already locked.');
  const kept = rules.check(room, playerId, move);
  (room.moves[step] ??= {})[playerId] = kept;
  s.done = [...s.done, playerId];
  if (s.done.length >= (s.need ?? Infinity) || (s.movers ?? s.players.map((p) => p.id)).every((id) => s.done.includes(id))) rules.next(room, now);
}

/** Moves on if time is up. Returns true if anything changed. */
export function tickPlay(rules: RoomGame, room: ServerRoom, now: number): boolean {
  const s = room.state;
  if (s.status !== 'playing' || now < s.phaseEndsAt + (s.movers?.length === 0 ? 0 : GRACE_MS)) return false;
  rules.next(room, now);
  return true;
}
