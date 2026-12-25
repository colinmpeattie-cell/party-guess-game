// What's My Number: everyone can see your number except you. Ask questions for a minute, then guess it.
// supabase/games/mynumber.sql runs the same rules online; change both together.

import { GameError, type ServerRoom } from '../../game/engine.ts';
import { addPoints, countFromHere, finish, movesIn, setStep, type RoomGame } from '../../game/play.ts';
import { LEADERBOARD_MS } from '../../game/rules.ts';
import type { RoomState } from '../../game/types.ts';

export const HIGHEST = 100;
/** To tap Ready. Without it, the turn passes with no guess. */
export const READY_MS = 30_000;
/** Time to get the phone to your forehead, before the number shows. */
export const COUNT_MS = 3_000;
export const ASK_MS = 60_000;
export const GUESS_MS = 15_000;
export const REVEAL_MS = 7_000;
/** Off by this many if you never guess. No real guess has to be further off than that. */
export const NO_GUESS_OFF = 50;

export const turnsEach = (players: number): number => (players === 2 ? 3 : players <= 4 ? 2 : 1);

/** The least far off in total wins. Everyone has as many turns, so counting down from 100 gives the same order. */
export const pointsFor = (off: number): number => 100 - off;

export interface Turn {
  number: number;
  /** Null: they didn't guess. */
  guess: number | null;
  off: number;
}

export interface Data {
  /** Whose turn it is each time, for the whole game. */
  turns: string[];
  at: number;
  /** One for each turn that is over. */
  results: Turn[];
}

export const dataOf = (s: RoomState): Data => s.data as Data;
/** The number, on the phones that may show it now. */
export const numberOf = (s: RoomState): number | null => (s.mine as { number: number } | null)?.number ?? null;

/** Some numbers read as another one when the phone is upside down, so they get a line under them. */
export const needsLine = (n: number): boolean => /^[01689]+$/.test(String(n)) && /[69]/.test(String(n));

const numbersOf = (room: ServerRoom) => (room.hidden as { numbers: number[] }).numbers;

function draw(count: number): number[] {
  const all = Array.from({ length: HIGHEST }, (_, i) => i + 1);
  return Array.from({ length: count }, () => all.splice(Math.floor(Math.random() * all.length), 1)[0]!);
}

function turn(room: ServerRoom, data: Data, now: number) {
  const players = room.state.players.length;
  room.mine = {};
  if (data.at % players === 0) {
    room.state.round = data.at / players + 1;
    countFromHere(room);
  }
  setStep(room, now, { phase: 'ready', step: `${data.at}:ready`, ms: READY_MS, data, movers: [data.turns[data.at]!] });
}

export const myNumber: RoomGame = {
  // The host's phone only says who goes first. The numbers are drawn here, so no phone knows them early.
  start(room, setup, now) {
    const spin = (setup as { spin?: unknown } | null)?.spin;
    if (!Number.isInteger(spin) || (spin as number) < 0 || (spin as number) > 9999) throw new GameError('Bad choice.');
    const ids = room.state.players.map((p) => p.id);
    const n = ids.length;
    const turns = Array.from({ length: n * turnsEach(n) }, (_, i) => ids[(i + (spin as number)) % n]!);
    room.hidden = { numbers: draw(turns.length) };
    turn(room, { turns, at: 0, results: [] }, now);
  },

  check(room, _playerId, move) {
    // Ready, or done asking.
    if (room.state.phase !== 'guess') {
      if (move !== true) throw new GameError('Bad choice.');
      return true;
    }
    if (!Number.isInteger(move) || (move as number) < 1 || (move as number) > HIGHEST) throw new GameError('Bad choice.');
    return move;
  },

  // Online, someone who is gone when their turn comes is passed over, and the game ends when fewer than two are left.
  next(room, now) {
    const s = room.state;
    const data = dataOf(s);
    const who = data.turns[data.at]!;
    const number = numbersOf(room)[data.at]!;
    if (s.phase === 'ready' && movesIn(room, s.step!)[who]) {
      room.mine = Object.fromEntries(s.players.map((p) => [p.id, { number }]));
      return setStep(room, now, { phase: 'ask', step: `${data.at}:ask`, ms: COUNT_MS + ASK_MS, data, movers: [who] });
    }
    if (s.phase === 'ask') {
      room.mine = {};
      return setStep(room, now, { phase: 'guess', step: `${data.at}:guess`, ms: GUESS_MS, data, movers: [who] });
    }
    if (s.phase === 'ready' || s.phase === 'guess') {
      const guess = (movesIn(room, `${data.at}:guess`)[who] as number | undefined) ?? null;
      const off = guess === null ? NO_GUESS_OFF : Math.abs(guess - number);
      addPoints(room, { [who]: pointsFor(off) });
      return setStep(room, now, { phase: 'answer', step: `${data.at}:answer`, ms: REVEAL_MS, data: { ...data, results: [...data.results, { number, guess, off }] }, movers: [] });
    }
    const after = { ...data, at: data.at + 1 };
    if (s.phase === 'answer') {
      if (after.at === data.turns.length) return finish(room);
      if (after.at % s.players.length === 0) return setStep(room, now, { phase: 'leaderboard', step: `${data.at}:board`, ms: LEADERBOARD_MS, data, movers: [] });
    }
    turn(room, after, now);
  },

  fake(room) {
    const { phase } = room.state;
    if (phase === 'ready') return { move: true, after: 2500 };
    if (phase === 'ask') return { move: true, after: COUNT_MS + 9000 + Math.random() * 8000 };
    const number = numbersOf(room)[dataOf(room.state).at]!;
    const guess = Math.random() < 0.2 ? number : number + Math.round((Math.random() - 0.5) * 50);
    return { move: Math.min(HIGHEST, Math.max(1, guess)), after: 2500 + Math.random() * 4000 };
  },
};
