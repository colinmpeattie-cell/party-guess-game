// Word Chain: two sides race through a hidden chain where each word pairs with the next.
// supabase/games/wordchain.sql runs the same rules online; change both together.

import { GameError, type ServerRoom } from '../../game/engine.ts';
import { addPoints, countFromHere, finish, movesIn, setStep, type RoomGame } from '../../game/play.ts';
import type { RoomState } from '../../game/types.ts';
import { CHAINS, CHAINS_SENT } from './chains.ts';

/** How many chains a game has, before a tie. */
export const CHAINS_PER_GAME = 3;
/** Words to a chain. The first is given. */
export const WORDS = 7;
export const ROUND_CARD_MS = 3_500;
/** As long as its tune (src/games/music.ts). */
export const TURN_MS = 15_000;
export const RIGHT_MS = 2_000;
export const WRONG_MS = 2_800;
/** A word nobody got is shown a little longer. */
export const LOST_MS = 3_400;
export const BOARD_MS = 5_000;

export type Side = 0 | 1;

export interface Data {
  /** Which chain, from 0. The fourth only comes after a tie. */
  chain: number;
  /** The chain as it is open now, such as "CAMP" and "F___". */
  words: string[];
  /** Which side solved each word. Null for the rest, also for one nobody got. */
  owners: (Side | null)[];
  /** The word being guessed, 1 to 6. */
  at: number;
  /** Whose turn it is. */
  side: Side;
  /** The player ids of each side, in the order they type. */
  sides: [string[], string[]];
  /** The side that starts the first chain. */
  first: Side;
  score: [number, number];
  /** Whose turn it is within each side: how many turns they were given. */
  typed: [number, number];
  /** Counts the turns of the whole game. */
  turn: number;
  /** Who types, during a turn and its result. */
  typist: string | null;
  /** How the turn went, for its result. `guess` is null when time ran out. */
  last: { guess: string | null; right: boolean; lost: boolean } | null;
}

export const dataOf = (s: RoomState): Data => s.data as Data;

/** Only the letters count: not capitals, accents, spaces or hyphens. */
export const lettersOf = (typed: string) => typed.normalize('NFD').toUpperCase().replace(/[^A-Z]/g, '');

/** How many letters of a word are open. */
export const openOf = (shown: string) => shown.replace(/_+$/, '').length;

const mask = (word: string, open: number) => word.slice(0, open).padEnd(word.length, '_');

/** What is typed, as a whole word. People type all of it or only the letters that are missing, and both are fine. */
export function wordFrom(typed: string, shown: string): string {
  const open = shown.slice(0, openOf(shown));
  const letters = lettersOf(typed);
  if (open.startsWith(letters)) return open;
  return (letters.startsWith(open) ? letters : open + letters).slice(0, shown.length);
}

interface Hidden {
  chains: number[];
}
const wordsOf = (room: ServerRoom, chain: number) => CHAINS[(room.hidden as Hidden).chains[chain]!]!;

function begin(room: ServerRoom, d: Data, chain: number, now: number) {
  room.state.round = chain + 1;
  countFromHere(room);
  const words = wordsOf(room, chain).map((w, i) => (i ? mask(w, 1) : w));
  const data: Data = { ...d, chain, words, owners: words.map(() => null), at: 1, side: ((d.first + chain) % 2) as Side, typist: null, last: null };
  setStep(room, now, { phase: 'reveal', step: `${chain}:round`, ms: ROUND_CARD_MS, data, movers: [] });
}

// Online, a player who is gone is passed over, and the game ends if a whole side is.
function turn(room: ServerRoom, d: Data, now: number) {
  const ids = d.sides[d.side];
  const typist = ids[d.typed[d.side] % ids.length]!;
  const typed: Data['typed'] = [...d.typed];
  typed[d.side]++;
  setStep(room, now, { phase: 'turn', step: `${d.turn + 1}:turn`, ms: TURN_MS, data: { ...d, typed, typist, turn: d.turn + 1, last: null }, movers: [typist] });
}

export const wordChain: RoomGame = {
  start(room, setup, now) {
    const { chains, first } = (setup ?? {}) as { chains?: unknown; first?: unknown };
    if (!Array.isArray(chains) || chains.length !== CHAINS_SENT || new Set(chains).size !== CHAINS_SENT || !chains.every((i) => Number.isInteger(i) && CHAINS[i]) || (first !== 0 && first !== 1)) {
      throw new GameError('Wrong number of questions.');
    }
    room.hidden = { chains } satisfies Hidden;
    const ids = room.state.players.map((p) => p.id);
    const sides: Data['sides'] = [ids.filter((_, i) => i % 2 === 0), ids.filter((_, i) => i % 2 === 1)];
    begin(room, { sides, first, score: [0, 0], typed: [0, 0], turn: 0 } as unknown as Data, 0, now);
  },

  check(_room, _playerId, move) {
    if (typeof move !== 'string' || !/^[A-Z]{1,12}$/.test(move)) throw new GameError('Bad choice.');
    return move;
  },

  next(room, now) {
    const s = room.state;
    const d = dataOf(s);
    if (s.phase === 'reveal') return turn(room, d, now);
    if (s.phase === 'leaderboard') return begin(room, d, d.chain + 1, now);

    if (s.phase === 'turn') {
      const word = wordsOf(room, d.chain)[d.at]!;
      const guess = (movesIn(room, s.step!)[d.typist!] as string | undefined) ?? null;
      const right = guess === word;
      const open = openOf(d.words[d.at]!) + 1;
      const lost = !right && open >= word.length;
      const score: Data['score'] = [...d.score];
      if (right) {
        score[d.side]++;
        addPoints(room, Object.fromEntries(d.sides[d.side].map((id) => [id, 1])));
      }
      const data: Data = {
        ...d,
        score,
        words: d.words.map((w, i) => (i !== d.at ? w : right || lost ? word : mask(word, open))),
        owners: d.owners.map((o, i) => (i === d.at && right ? d.side : o)),
        last: { guess, right, lost },
      };
      return setStep(room, now, { phase: 'answer', step: `${d.turn}:answer`, ms: right ? RIGHT_MS : lost ? LOST_MS : WRONG_MS, data, movers: [] });
    }

    const { right, lost } = d.last!;
    // The first word solved in the tiebreaker wins.
    if (d.chain === CHAINS_PER_GAME && right) return finish(room);
    const side = right ? d.side : ((1 - d.side) as Side);
    if (!right && !lost) return turn(room, { ...d, side }, now);
    if (d.at < WORDS - 1) return turn(room, { ...d, side, at: d.at + 1 }, now);
    // The last chain goes straight to the results, unless it's a tie.
    if (d.chain === CHAINS_PER_GAME || (d.chain === CHAINS_PER_GAME - 1 && d.score[0] !== d.score[1])) return finish(room);
    setStep(room, now, { phase: 'leaderboard', step: `${d.chain}:board`, ms: BOARD_MS, data: { ...d, side }, movers: [] });
  },

  fake(room) {
    const d = dataOf(room.state);
    const word = wordsOf(room, d.chain)[d.at]!;
    const shown = d.words[d.at]!;
    const open = openOf(shown);
    const after = 2500 + Math.random() * 6000;
    // Every open letter helps.
    if (Math.random() < 0.4 + 0.2 * (open - 1)) return { move: word, after };
    const others = CHAINS.flat().filter((w) => w !== word && w.length === word.length && w.startsWith(word.slice(0, open)));
    const other = others[Math.floor(Math.random() * others.length)];
    // Nothing else fits, so time runs out on them.
    return other ? { move: other, after } : { move: 'X', after: TURN_MS * 2 };
  },
};
