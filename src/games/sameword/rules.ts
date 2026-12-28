// Say the Same Word: partners each say a word, then both look for the one in between, until they land on the same.
// supabase/games/sameword.sql runs the same rules online; change both together.

import { GameError, type ServerRoom } from '../../game/engine.ts';
import { addPoints, countFromHere, finish, movesIn, setStep, type RoomGame } from '../../game/play.ts';
import { LEADERBOARD_MS, ROUNDS } from '../../game/rules.ts';
import type { RoomState } from '../../game/types.ts';
import { fakeWord } from './fake.ts';

export const TRIES = 10;
export const WORD_MAX = 24;
export const ROUND_CARD_MS = 3_500;
export const TYPE_MS = 20_000;
/** The count of 3, then time to read. */
export const SHOW_MS = 5_000;
/** Everyone still playing was too slow, so there is little to see. */
export const LATE_MS = 2_500;
/** The end of a round: this long, plus a bit for each group's words. */
export const END_MS = 6_000;
export const END_GROUP_MS = 2_000;

export interface Try {
  /** Who said what. Empty if someone ran out of time: then nobody sees a word. */
  words: Record<string, string>;
  /** Who ran out of time. */
  late: string[];
}

export interface Round {
  groups: string[][];
  /** The try each group matched on, or null. */
  solved: (number | null)[];
  /** Each group's tries. */
  tries: Try[][];
}

export interface Data {
  /** Decides who starts with whom. */
  turn: number;
  /** This round's partners: pairs, and one group of three if the number is odd. */
  groups: string[][];
  /** Counted from 1, the same for every group. */
  try: number;
  solved: (number | null)[];
  /** The finished rounds. Until then only the partners see their words. */
  rounds: Round[];
}

export const dataOf = (s: RoomState): Data => s.data as Data;
/** My own group's tries in this round. */
export const triesOf = (s: RoomState): Try[] => (s.mine as { tries: Try[] } | null)?.tries ?? [];

export const pointsOn = (n: number | null): number => (n === null ? 0 : n === 1 ? 15 : 12 - n);

/** How a word is kept and shown. */
export const tidy = (word: string): string => word.trim().replace(/\s+/g, ' ');

/** Two words match if these are the same: capitals, accents, spaces, hyphens and a last "s" don't count. Nor do punctuation and signs nobody can see. */
export const keyOf = (word: string): string =>
  word
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s\u200b-\u200f\ufe0f\u2010-\u2015'’‘.,!?"“”&_/()-]/g, '')
    .replace(/(.)s$/, '$1');

/** Why a word doesn't count, or null if it does. */
export function problemWith(word: unknown, tries: Try[]): string | null {
  if (typeof word !== 'string' || !keyOf(word)) return 'Type a word first.';
  if ([...tidy(word)].length > WORD_MAX) return 'That word is too long.';
  if (tries.some((x) => Object.values(x.words).some((w) => keyOf(w) === keyOf(word)))) return 'Your group already used that word.';
  return null;
}

/** Partners for a round. Raising `turn` by one gives everyone new partners, as far as that is possible. */
export function groupsFor(ids: string[], turn: number): string[][] {
  const n = ids.length;
  if (n < 4) return [ids];
  // Everyone sits in a circle and the pairs are drawn straight across it. With an even number, one sits in the middle.
  const m = n % 2 ? n : n - 1;
  const r = turn % m;
  const groups: string[][] = [];
  for (let k = 1; k <= (m - 1) / 2; k++) groups.push([ids[(r + k) % m]!, ids[(r - k + m) % m]!]);
  if (n % 2) groups[0]!.push(ids[r]!);
  else groups.push([ids[r]!, ids[m]!]);
  return groups;
}

const here = (room: ServerRoom) => room.state.players.filter((p) => !p.away).map((p) => p.id);
const hidden = (room: ServerRoom) => (room.hidden as { tries: Try[][] }).tries;

function startRound(room: ServerRoom, turn: number, rounds: Round[], now: number) {
  const ids = here(room);
  if (ids.length < 2) return finish(room);
  const groups = groupsFor(ids, turn + rounds.length);
  room.state.round = rounds.length + 1;
  countFromHere(room);
  room.mine = {};
  room.hidden = { tries: groups.map(() => []) };
  setStep(room, now, { phase: 'reveal', step: `${rounds.length + 1}:round`, ms: ROUND_CARD_MS, data: { turn, groups, try: 0, solved: groups.map(() => null), rounds }, movers: [] });
}

/** The next try, for the groups that haven't matched and still have two people. */
function typeStep(room: ServerRoom, data: Data, now: number) {
  const ids = here(room);
  const movers = data.groups.filter((g, i) => data.solved[i] === null && g.filter((id) => ids.includes(id)).length > 1).flat();
  if (data.try === TRIES || !movers.length) return endRound(room, data, now);
  setStep(room, now, { phase: 'type', step: `${room.state.round}:${data.try + 1}:type`, ms: TYPE_MS, data: { ...data, try: data.try + 1 }, movers });
}

function showStep(room: ServerRoom, data: Data, now: number) {
  const s = room.state;
  const said = movesIn(room, s.step!) as Record<string, string>;
  const ids = here(room);
  if (ids.length < 2 && Object.keys(said).length < 2) return finish(room);
  const tries = hidden(room).map((all) => [...all]);
  const solved = [...data.solved];
  let any = false;
  data.groups.forEach((group, i) => {
    if (!s.movers!.includes(group[0]!)) return;
    const typed = group.filter((id) => said[id] !== undefined);
    // Someone who left isn't waited for, as long as two are still in it.
    const all = typed.length > 1 && group.every((id) => said[id] !== undefined || !ids.includes(id));
    any ||= all;
    tries[i]!.push({ words: all ? Object.fromEntries(typed.map((id) => [id, said[id]!])) : {}, late: group.filter((id) => said[id] === undefined) });
    if (all && new Set(typed.map((id) => keyOf(said[id]!))).size === 1) solved[i] = data.try;
  });
  room.hidden = { tries };
  room.mine = Object.fromEntries(data.groups.flatMap((g, i) => g.map((id) => [id, { tries: tries[i] }])));
  setStep(room, now, { phase: 'show', step: `${s.round}:${data.try}:show`, ms: any ? SHOW_MS : LATE_MS, data: { ...data, solved }, movers: [] });
}

function endRound(room: ServerRoom, data: Data, now: number) {
  const { groups, solved } = data;
  addPoints(room, Object.fromEntries(groups.flatMap((g, i) => g.map((id) => [id, pointsOn(solved[i]!)]))));
  const rounds = [...data.rounds, { groups, solved, tries: hidden(room) }];
  setStep(room, now, { phase: 'answer', step: `${rounds.length}:end`, ms: END_MS + END_GROUP_MS * groups.length, data: { ...data, rounds }, movers: [] });
}

export const sameWord: RoomGame = {
  start(room, setup, now) {
    const turn = (setup as { turn?: unknown } | null)?.turn;
    if (!Number.isInteger(turn) || (turn as number) < 0 || (turn as number) > 999) throw new GameError('That game is not ready yet.');
    startRound(room, turn as number, [], now);
  },

  check(room, playerId, move) {
    const i = dataOf(room.state).groups.findIndex((g) => g.includes(playerId));
    const problem = problemWith(move, hidden(room)[i]!);
    if (problem) throw new GameError(problem);
    return tidy(move as string);
  },

  next(room, now) {
    const s = room.state;
    const data = dataOf(s);
    if (s.phase === 'type') return showStep(room, data, now);
    if (s.phase === 'answer') {
      if (data.rounds.length === ROUNDS) return finish(room);
      // Partners who are the whole room have the same points, so there is nothing to rank.
      if (data.groups.length > 1) return setStep(room, now, { phase: 'leaderboard', step: `${s.round}:board`, ms: LEADERBOARD_MS, data, movers: [] });
    }
    if (s.phase === 'answer' || s.phase === 'leaderboard') return startRound(room, data.turn, data.rounds, now);
    typeStep(room, data, now);
  },

  fake(room, playerId) {
    const data = dataOf(room.state);
    const i = data.groups.findIndex((g) => g.includes(playerId));
    const group = data.groups[i]!;
    const tries = hidden(room)[i]!;
    const last = Object.values(tries.findLast((x) => Object.keys(x.words).length)?.words ?? {});
    const move = fakeWord(last, (w) => problemWith(w, tries) === null);
    // Real friends get there in the end, so now and then one waits and lands on their partner's word.
    const seats = room.state.players.map((p) => p.id);
    const partner = group.find((id) => seats.indexOf(id) < seats.indexOf(playerId));
    const lands = !!partner && data.try > 2 && Math.random() < 0.4;
    const theirs = () => (lands ? (movesIn(room, room.state.step!)[partner] as string | undefined) : undefined);
    const after = 2500 + Math.random() * 6000;
    return {
      get move() {
        return theirs() ?? move;
      },
      get after() {
        return lands ? (theirs() ? after : 15_000) : after;
      },
    };
  },
};
