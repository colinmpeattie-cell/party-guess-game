// $20 Draft: two players with $20 each bid on ten pictures, one at a time, until both have a team of five.
// Everyone else votes on the better team. supabase/games/draft20.sql runs the same rules online; change both together.

import { GameError, type ServerRoom } from '../../game/engine.ts';
import { addPoints, finish, movesIn, setStep, type RoomGame } from '../../game/play.ts';
import type { RoomState } from '../../game/types.ts';

export const MONEY = 20;
export const TEAM = 5;
export const ITEMS = TEAM * 2;
/** How many lists there are to choose from. */
export const CHOICES = 4;
export const WHO_MS = 20_000;
export const CATEGORY_MS = 10_000;
export const REVEAL_MS = 1_800;
export const BID_MS = 10_000;
export const SOLD_MS = 2_600;
/** For a pick that nobody could bid on. */
export const FREE_MS = 1_800;
export const VOTE_MS = 15_000;

/** The first or the second drafter. The first opens the bidding on picks 1, 3, 5 and so on, and the second chooses the list. */
export type Seat = 0 | 1;

export interface Pick {
  item: string;
  paid: number;
}

export interface Data {
  /** Player ids. Only a suggestion until the host has agreed to it. */
  drafters: [string, string];
  /** Ids from lists.ts. */
  choices: string[];
  list: string | null;
  /** The pick that is up, from 0. */
  at: number;
  item: string | null;
  teams: [Pick[], Pick[]];
  cash: [number, number];
  /** The highest bid on this pick. */
  bid: { by: Seat; amount: number } | null;
  /** Who gets the pick that is up, once that is settled. */
  sold: { to: Seat; paid: number } | null;
  /** Who voted for which team, shown at the end. Null when there was nobody to vote. */
  votes: Record<string, Seat> | null;
  /** Null for a draw, or when nobody could vote. */
  winner: Seat | null;
}

export const dataOf = (s: RoomState): Data => s.data as Data;

/** Whose turn it is, or null while nobody is asked for anything. */
export const turnOf = (s: RoomState): Seat | null => {
  const seat = s.phase === 'bid' || s.phase === 'offer' ? dataOf(s).drafters.indexOf(s.movers?.[0] ?? '') : -1;
  return seat < 0 ? null : (seat as Seat);
};

const otherSeat = (x: Seat): Seat => (x === 0 ? 1 : 0);
const opener = (d: Data): Seat => (d.at % 2) as Seat;

/** More votes wins, then more money left. Null is a draw. */
export function winnerOf(votes: Record<string, Seat>, cash: readonly [number, number]): Seat | null {
  const second = Object.values(votes).filter((v) => v === 1).length;
  const lead = Object.keys(votes).length - 2 * second || cash[0] - cash[1];
  return lead > 0 ? 0 : lead < 0 ? 1 : null;
}

const KEY = /^[a-z0-9]+\/[a-zA-Z0-9]+$/;
const LIST = /^[a-z0-9]+$/;
type Lineup = { list: string; items: string[] };

function isLineup(x: unknown): x is Lineup {
  const l = x as Partial<Lineup> | null;
  return typeof l?.list === 'string' && LIST.test(l.list) && Array.isArray(l.items) && l.items.length === ITEMS && new Set(l.items).size === ITEMS && l.items.every((k) => typeof k === 'string' && KEY.test(k));
}

/** Two different people in the room. */
function pairOf(room: ServerRoom, x: unknown): [string, string] {
  if (!Array.isArray(x) || x.length !== 2 || x[0] === x[1] || !x.every((id) => room.state.players.some((p) => p.id === id))) throw new GameError('Bad choice.');
  return [x[0], x[1]];
}

const chooseList = (room: ServerRoom, d: Data, now: number) => setStep(room, now, { phase: 'category', step: 'category', ms: CATEGORY_MS, data: d, movers: [d.drafters[1]] });

const askBid = (room: ServerRoom, d: Data, seat: Seat, now: number) =>
  setStep(room, now, { phase: 'bid', step: `${d.at}:bid:${d.bid?.amount ?? 0}`, ms: BID_MS, data: d, movers: [d.drafters[seat]] });

function give(room: ServerRoom, d: Data, to: Seat, paid: number, now: number) {
  const teams = d.teams.map((t, i) => (i === to ? [...t, { item: d.item!, paid }] : t)) as Data['teams'];
  const cash = d.cash.map((c, i) => (i === to ? c - paid : c)) as Data['cash'];
  setStep(room, now, { phase: 'answer', step: `${d.at}:sold`, ms: paid ? SOLD_MS : FREE_MS, data: { ...d, teams, cash, sold: { to, paid } }, movers: [] });
}

/** Turns up pick `at`. If nobody can bid on it, it goes straight to a team. */
function showItem(room: ServerRoom, was: Data, at: number, now: number) {
  const d: Data = { ...was, at, item: (room.hidden as string[])[at]!, bid: null, sold: null };
  const full = d.teams.findIndex((t) => t.length === TEAM);
  if (full >= 0) return give(room, d, otherSeat(full as Seat), 0, now);
  if (d.cash[0] + d.cash[1] === 0) return give(room, d, opener(d), 0, now);
  setStep(room, now, { phase: 'reveal', step: `${at}:reveal`, ms: REVEAL_MS, data: d, movers: [] });
}

export const draft20: RoomGame = {
  start(room, setup, now) {
    const { lineups, drafters } = (setup ?? {}) as { lineups?: unknown; drafters?: unknown };
    if (!Array.isArray(lineups) || lineups.length !== CHOICES || !lineups.every(isLineup)) throw new GameError('Wrong number of questions.');
    const d: Data = { drafters: pairOf(room, drafters), choices: lineups.map((l) => l.list), list: null, at: 0, item: null, teams: [[], []], cash: [MONEY, MONEY], bid: null, sold: null, votes: null, winner: null };
    room.hidden = Object.fromEntries(lineups.map((l) => [l.list, l.items]));
    if (room.state.players.length === 2) return chooseList(room, d, now);
    setStep(room, now, { phase: 'who', step: 'who', ms: WHO_MS, data: d, movers: [room.state.hostId] });
  },

  /** Who drafts: two ids. The list: its place. A bid: dollars, or 0 for "take it". An offer: 1 to take it for $1, 0 to give it away. A vote: the seat. */
  check(room, _playerId, move) {
    const s = room.state;
    if (s.phase === 'who') return pairOf(room, move);
    const d = dataOf(s);
    const seat = turnOf(s);
    const top = s.phase === 'category' ? CHOICES - 1 : s.phase === 'bid' ? d.cash[seat!] : 1;
    if (!Number.isInteger(move) || (move as number) < 0 || (move as number) > top) throw new GameError('Bad choice.');
    // Whoever opens has to bid, and a raise has to be higher.
    if (s.phase === 'bid' && (move === 0 ? !d.bid : (move as number) <= (d.bid?.amount ?? 0))) throw new GameError('Bad choice.');
    return move;
  },

  next(room, now) {
    const s = room.state;
    const d = dataOf(s);
    const move = Object.values(movesIn(room, s.step!))[0];
    if (s.phase === 'who') return chooseList(room, { ...d, drafters: (move as [string, string] | undefined) ?? d.drafters }, now);
    if (s.phase === 'category') {
      const list = d.choices[(move as number | undefined) ?? 0]!;
      room.hidden = (room.hidden as Record<string, string[]>)[list];
      return showItem(room, { ...d, list }, 0, now);
    }
    if (s.phase === 'reveal') {
      const broke = d.cash.indexOf(0);
      if (broke < 0) return askBid(room, d, opener(d), now);
      return setStep(room, now, { phase: 'offer', step: `${d.at}:offer`, ms: BID_MS, data: d, movers: [d.drafters[otherSeat(broke as Seat)]] });
    }
    if (s.phase === 'offer') {
      const seat = turnOf(s)!;
      return move === 0 ? give(room, d, otherSeat(seat), 0, now) : give(room, d, seat, 1, now);
    }
    if (s.phase === 'bid') {
      const seat = turnOf(s)!;
      // Out of time: the opener bids $1, anyone else lets it go.
      const amount = (move as number | undefined) ?? (d.bid ? 0 : 1);
      if (amount === 0) return give(room, d, d.bid!.by, d.bid!.amount, now);
      if (amount >= d.cash[otherSeat(seat)]) return give(room, { ...d, bid: { by: seat, amount } }, seat, amount, now);
      return askBid(room, { ...d, bid: { by: seat, amount } }, otherSeat(seat), now);
    }
    if (s.phase === 'answer') {
      if (d.at + 1 < ITEMS) return showItem(room, d, d.at + 1, now);
      const voters = s.players.map((p) => p.id).filter((id) => !d.drafters.includes(id));
      if (!voters.length) return finish(room);
      return setStep(room, now, { phase: 'vote', step: 'vote', ms: VOTE_MS, data: d, movers: voters });
    }
    const votes = movesIn(room, 'vote') as Record<string, Seat>;
    const winner = winnerOf(votes, d.cash);
    s.data = { ...d, votes, winner };
    if (winner !== null) addPoints(room, { [d.drafters[winner]]: 1 });
    finish(room);
  },

  fake(room, playerId) {
    const s = room.state;
    const d = dataOf(s);
    const after = 900 + Math.random() * 2200;
    if (s.phase === 'who') return { move: d.drafters, after };
    if (s.phase === 'category') return { move: Math.floor(Math.random() * CHOICES), after };
    if (s.phase === 'vote') return { move: Math.random() < 0.5 ? 0 : 1, after: after + Math.random() * 3000 };
    if (s.phase === 'offer') return { move: Math.random() < 0.6 ? 1 : 0, after };
    const top = d.cash[d.drafters.indexOf(playerId)]!;
    const least = (d.bid?.amount ?? 0) + 1;
    // The higher it gets, the sooner they let it go.
    if (d.bid && (least > top || Math.random() < 0.15 + least * 0.09)) return { move: 0, after };
    return { move: Math.min(top, least + (Math.random() < 0.3 ? 1 + Math.floor(Math.random() * 2) : 0)), after };
  },
};
