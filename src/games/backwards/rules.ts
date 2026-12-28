// Say It Backwards: the speaker hears a word and its reverse, says it backwards, and the guesser names it from that recording
// played in reverse. A guessed word is a point for the speaker. With two players both work together against the clock.
// The recording never leaves the speaker's phone, so nothing here knows about it.
// supabase/games/backwards.sql runs the same rules online; change both together.

import { GameError, type ServerRoom } from '../../game/engine.ts';
import { addPoints, finish, movesIn, setStep, type RoomGame } from '../../game/play.ts';
import type { Player, RoomState } from '../../game/types.ts';
import { MAX_WORDS } from './words.ts';

export const CHOOSE_MS = 30_000;
export const READY_MS = 45_000;
export const SPEAK_MS = 60_000;
export const GUESS_MS = 15_000;
export const JUDGE_MS = 20_000;
/** Time to hear the word and then the attempt. */
export const ANSWER_MS = 8_000;
/** Two players get this long together. A word that has started still counts. */
export const TEAM_MS = 180_000;
export const TARGETS = [3, 5] as const;

export interface Turn {
  speaker: string;
  word: string;
  /** The guesser named it. */
  got: boolean;
  /** Something was recorded and played. False when the speaker ran out of time or has no microphone. */
  said: boolean;
}

export interface Data {
  /** Two players sharing one score. */
  team: boolean;
  /** Points to win. Null for a team. */
  target: number | null;
  /** The turn being played, counted over the whole game, including turns of people who left. */
  at: number;
  /** Everyone who speaks, in turn. */
  order: string[];
  speaker: string | null;
  guesser: string;
  /** Server time when a team's clock runs out. */
  until: number | null;
  /** The word, once the guess is over. */
  word: string | null;
  turns: Turn[];
}

export const dataOf = (s: RoomState): Data => s.data as Data;
/** The speaker's phone gets the word as the turn begins, so the clip is ready to play. */
export const wordOf = (s: RoomState): string | null => (s.mine as { word: string } | null)?.word ?? null;
const wordsOf = (room: ServerRoom) => (room.hidden as { words: string[] }).words;

/** For the pretend room only: what a made-up speaker said, so the one real phone can play it. */
export const pretended = { word: '' };

/** Someone reached the target, alone on top. A tie takes one more lap. */
export function won(players: Player[], target: number): boolean {
  const best = Math.max(...players.map((p) => p.score));
  return best >= target && players.filter((p) => p.score === best).length === 1;
}

/** Starts turn `at`, or the next one of someone who is still here. Ends the game when it is decided. */
function turn(room: ServerRoom, before: Data, from: number, now: number) {
  const here = new Set(room.state.players.filter((p) => !p.away).map((p) => p.id));
  const data = { ...before, word: null, until: before.team ? (before.until ?? now + TEAM_MS) : null };
  const { order, team } = data;
  room.mine = {};
  const words = wordsOf(room);
  // Nobody left to guess, or nobody to play against.
  if (order.filter((id) => here.has(id)).length < 2 || !(team || here.has(data.guesser))) return finish(room);
  for (let at = from; at < words.length; at++) {
    // A lap is finished before anyone wins, so everybody had as many turns.
    if (team ? now >= data.until! : at % order.length === 0 && won(room.state.players, data.target!)) break;
    const speaker = order[at % order.length]!;
    if (!here.has(speaker)) continue;
    room.mine = { [speaker]: { word: words[at] } };
    const guesser = team ? order[(at + 1) % 2]! : data.guesser;
    return setStep(room, now, { phase: 'ready', step: `${at}:ready`, ms: READY_MS, data: { ...data, at, speaker, guesser }, movers: [speaker] });
  }
  finish(room);
}

function answer(room: ServerRoom, data: Data, got: boolean, said: boolean, now: number) {
  const word = wordsOf(room)[data.at]!;
  const winners = !got ? [] : data.team ? data.order : [data.speaker!];
  addPoints(room, Object.fromEntries(winners.map((id) => [id, 1])));
  setStep(room, now, { phase: 'answer', step: `${data.at}:answer`, ms: ANSWER_MS, data: { ...data, word, turns: [...data.turns, { speaker: data.speaker!, word, got, said }] }, movers: [] });
}

export const backwards: RoomGame = {
  start(room, setup, now) {
    const { words, guesser } = (setup ?? {}) as { words?: unknown; guesser?: unknown };
    if (!Array.isArray(words) || words.length < 4 || words.length > MAX_WORDS || !words.every((w) => typeof w === 'string' && /^[A-Za-z ]{2,40}$/.test(w))) throw new GameError('Wrong number of questions.');
    const { players, hostId } = room.state;
    const ids = [...players].sort((a, b) => a.seat - b.seat).map((p) => p.id);
    const team = ids.length === 2;
    room.hidden = { words };
    // Whoever the host's phone suggested, or the last to join.
    const data: Data = { team, target: team ? null : TARGETS[0], at: 0, order: team ? ids : [], speaker: null, guesser: ids.find((id) => id === guesser) ?? ids.at(-1)!, until: null, word: null, turns: [] };
    if (team) return turn(room, data, 0, now);
    setStep(room, now, { phase: 'choose', step: 'choose', ms: CHOOSE_MS, data, movers: [hostId] });
  },

  check(room, _playerId, move) {
    const { phase, players } = room.state;
    const m = move as { guesser?: unknown; target?: unknown } | null;
    if (phase === 'choose') {
      if (!players.some((p) => p.id === m?.guesser) || !TARGETS.some((n) => n === m?.target)) throw new GameError('Bad choice.');
      return { guesser: m!.guesser, target: m!.target };
    }
    // The rest are a yes or a no: ready or skipping the turn, said it or not, and had it or not.
    if (typeof move !== 'boolean' || (!move && phase === 'guess')) throw new GameError('Bad choice.');
    return move;
  },

  next(room, now) {
    const s = room.state;
    const data = dataOf(s);
    const move = Object.values(movesIn(room, s.step!))[0];
    switch (s.phase) {
      case 'choose': {
        const { guesser, target } = (move ?? data) as Pick<Data, 'guesser' | 'target'>;
        const order = [...s.players].sort((a, b) => a.seat - b.seat).map((p) => p.id).filter((id) => id !== guesser);
        return turn(room, { ...data, guesser, target, order }, 0, now);
      }
      case 'ready':
        return move ? setStep(room, now, { phase: 'speak', step: `${data.at}:speak`, ms: SPEAK_MS, data, movers: [data.speaker!] }) : answer(room, data, false, false, now);
      case 'speak':
        return move ? setStep(room, now, { phase: 'guess', step: `${data.at}:guess`, ms: GUESS_MS, data, movers: [data.guesser] }) : answer(room, data, false, false, now);
      case 'guess':
        return setStep(room, now, { phase: 'judge', step: `${data.at}:judge`, ms: JUDGE_MS, data: { ...data, word: wordsOf(room)[data.at]! }, movers: [data.guesser] });
      case 'judge':
        return answer(room, data, move === true, true, now);
      default:
        turn(room, data, data.at + 1, now);
    }
  },

  fake(room, playerId) {
    const { phase, players } = room.state;
    if (phase === 'choose') return { move: { guesser: playerId, target: 3 }, after: 1500 };
    if (phase === 'judge') return { move: Math.random() < 0.6, after: 1500 + Math.random() * 1500 };
    if (phase === 'speak') pretended.word = wordsOf(room)[dataOf(room.state).at]!;
    // Now and then someone can't record.
    if (phase === 'speak') return { move: Math.random() < 0.95, after: 5000 + Math.random() * 3000 };
    return { move: true, after: phase === 'guess' ? 4500 + Math.random() * 4000 : 2500 + players.length * 100 };
  },
};
