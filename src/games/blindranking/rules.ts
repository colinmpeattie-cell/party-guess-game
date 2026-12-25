// Blind Ranking: five pictures come up one at a time, and everyone places each from 1 to 5 without
// knowing what is next. Then the room votes for the best list. With two there is nobody to vote, so
// they play as a team and score for every picture they put in the same place.
// supabase/games/blindranking.sql runs the same rules online; change both together.

import { GameError, type ServerRoom } from '../../game/engine.ts';
import { addPoints, countFromHere, finish, movesIn, setStep, type RoomGame } from '../../game/play.ts';
import { LEADERBOARD_MS } from '../../game/rules.ts';
import type { RoomState } from '../../game/types.ts';

export const TOPICS = 3;
export const PLACES = 5;
export const TOPIC_CARD_MS = 2_500;
export const PLACE_MS = 10_000;
export const VOTE_MS = 20_000;
export const REVEAL_MS = 7_000;

/** For each place, best first, which picture is there (0 is the first that came up). Null is still open. */
export type List = (number | null)[];

export interface TopicResult {
  /** The five pictures, in the order they came up. */
  items: string[];
  /** Someone who placed nothing in time isn't in it. */
  lists: Record<string, List>;
  /** Who voted for whose list. Empty with two players. */
  votes: Record<string, string>;
  points: Record<string, number>;
}

export interface Data {
  /** The topic being played, from 0. */
  at: number;
  /** Such as "desserts", the deck its pictures come from. */
  topic: string;
  /** The pictures that have come up so far. What comes next stays on the server. */
  shown: string[];
  /** Everyone's list, once the voting starts. */
  lists: Record<string, List>;
  results: TopicResult[];
}

/** What only the player sees while placing: their own list, and whether they placed any of it themselves. */
interface Mine {
  list: List;
  played: boolean;
}

export const dataOf = (s: RoomState): Data => s.data as Data;
export const emptyList = (): List => Array<null>(PLACES).fill(null);
export const listOf = (s: RoomState): List => (s.mine as Mine | null)?.list ?? emptyList();
/** Where a picture goes when time runs out: the lowest place still open. */
export const lowestOpen = (list: List): number => list.lastIndexOf(null);

/** The places where all these lists have the same picture. With fewer than two lists there are none. */
export function samePlaces(lists: List[]): number[] {
  return lists.length < 2 ? [] : lists[0]!.flatMap((x, i) => (lists.every((l) => l[i] === x) ? [i] : []));
}

const KEY = /^[a-z0-9]+\/[a-zA-Z0-9]+$/;
const isTopic = (x: unknown) => Array.isArray(x) && x.length === PLACES && new Set(x).size === PLACES && x.every((k) => typeof k === 'string' && KEY.test(k));

const hiddenTopics = (room: ServerRoom) => (room.hidden as { topics: string[][] }).topics;

function topicCard(room: ServerRoom, at: number, results: TopicResult[], now: number) {
  room.state.round = at + 1;
  room.mine = {};
  countFromHere(room);
  const data: Data = { at, topic: hiddenTopics(room)[at]![0]!.split('/')[0]!, shown: [], lists: {}, results };
  setStep(room, now, { phase: 'reveal', step: `${at}:topic`, ms: TOPIC_CARD_MS, data, movers: [] });
}

function placeStep(room: ServerRoom, data: Data, now: number) {
  const n = data.shown.length;
  setStep(room, now, { phase: 'place', step: `${data.at}:${n}:place`, ms: PLACE_MS, data: { ...data, shown: hiddenTopics(room)[data.at]!.slice(0, n + 1) } });
}

function reveal(room: ServerRoom, data: Data, lists: Record<string, List>, votes: Record<string, string>, points: Record<string, number>, now: number) {
  addPoints(room, points);
  const result: TopicResult = { items: data.shown, lists, votes, points };
  setStep(room, now, { phase: 'answer', step: `${data.at}:answer`, ms: REVEAL_MS, data: { ...data, lists, results: [...data.results, result] }, movers: [] });
}

export const blindRanking: RoomGame = {
  start(room, setup, now) {
    const topics = (setup as { topics?: unknown } | null)?.topics;
    if (!Array.isArray(topics) || topics.length !== TOPICS || !topics.every(isTopic)) throw new GameError('Wrong number of questions.');
    room.hidden = { topics };
    topicCard(room, 0, [], now);
  },

  check(room, playerId, move) {
    const s = room.state;
    const ok =
      s.phase === 'place'
        ? Number.isInteger(move) && ((room.mine[playerId] as Mine | undefined)?.list ?? emptyList())[move as number] === null
        : typeof move === 'string' && move !== playerId && Object.hasOwn(dataOf(s).lists, move);
    if (!ok) throw new GameError('Bad choice.');
    return move;
  },

  next(room, now) {
    const s = room.state;
    const data = dataOf(s);
    if (s.phase === 'reveal') return placeStep(room, data, now);
    if (s.phase === 'place') {
      const moves = movesIn(room, s.step!) as Record<string, number>;
      for (const { id } of s.players) {
        const was = (room.mine[id] as Mine | undefined) ?? { list: emptyList(), played: false };
        const list = [...was.list];
        list[moves[id] ?? lowestOpen(list)] = data.shown.length - 1;
        room.mine[id] = { list, played: was.played || id in moves };
      }
      if (data.shown.length < PLACES) return placeStep(room, data, now);
      const lists = Object.fromEntries(Object.entries(room.mine as Record<string, Mine>).flatMap(([id, m]) => (m.played ? [[id, m.list]] : [])));
      if (s.mode === 'duos') {
        const same = samePlaces(Object.values(lists)).length;
        return reveal(room, data, lists, {}, Object.fromEntries(s.players.map((p) => [p.id, same])), now);
      }
      // One list has nothing to win against.
      if (Object.keys(lists).length < 2) return reveal(room, data, lists, {}, {}, now);
      return setStep(room, now, { phase: 'vote', step: `${data.at}:vote`, ms: VOTE_MS, data: { ...data, lists } });
    }
    if (s.phase === 'vote') {
      const votes = movesIn(room, s.step!) as Record<string, string>;
      const points: Record<string, number> = {};
      for (const id of Object.values(votes)) points[id] = (points[id] ?? 0) + 1;
      return reveal(room, data, data.lists, votes, points, now);
    }
    if (s.phase === 'leaderboard') return topicCard(room, data.at + 1, data.results, now);
    if (data.at + 1 === TOPICS) return finish(room);
    // A team has no leaderboard, and the last topic goes straight to the results.
    if (s.mode === 'duos') return topicCard(room, data.at + 1, data.results, now);
    setStep(room, now, { phase: 'leaderboard', step: `${data.at}:board`, ms: LEADERBOARD_MS, data, movers: [] });
  },

  fake(room, playerId) {
    const data = dataOf(room.state);
    const pickOne = <T>(all: T[]) => all[Math.floor(Math.random() * all.length)]!;
    if (room.state.phase === 'vote') return { move: pickOne(Object.keys(data.lists).filter((id) => id !== playerId)), after: 2500 + Math.random() * 6000 };
    const list = (room.mine[playerId] as Mine | undefined)?.list ?? emptyList();
    const open = list.flatMap((x, i) => (x === null ? [i] : []));
    // Made-up players half agree on what is good, so lists look alike now and then.
    const liked = data.shown.at(-1)!.length % PLACES;
    return { move: open.includes(liked) && Math.random() < 0.5 ? liked : pickOne(open), after: 900 + Math.random() * 4000 };
  },
};
