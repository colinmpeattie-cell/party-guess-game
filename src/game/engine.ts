// The authoritative game rules as pure TypeScript.
// Used by the tests and by the pretend room in src/backend/testRoom.ts.
// Online games run the same rules inside Postgres (supabase/schema.sql),
// so keep the two in step.

import { asksQuestions, gameInfo, type RoomGameId } from '../games/list.ts';
import type { Avatar, Mode, Player, RoomState, RoundQuestion } from './types.ts';
import {
  ANSWER_MS,
  GRACE_MS,
  LEADERBOARD_MS,
  MAX_PLAYERS,
  MIN_PLAYERS,
  QUESTIONS_PER_ROUND,
  RECAP_MS,
  REVEAL_MS,
  ROUNDS,
  SELECTION_MS,
  guessMs,
  pointsFor,
} from './rules.ts';

export interface ServerRoom {
  state: RoomState;
  /** Secret driver picks, keyed by `${round}:${idx}`. */
  picks: Record<string, number>;
  /** Secret guesses, keyed by `${round}:${idx}` then player id. */
  guesses: Record<string, Record<string, { choice: number; at: number }>>;
  /** Every other game's secret moves, keyed by step then player id. */
  moves: Record<string, Record<string, unknown>>;
  /** What only the server knows, such as words nobody has guessed yet. */
  hidden: unknown;
  /** What only one player may see, by player id. */
  mine: Record<string, unknown>;
}

export class GameError extends Error {}

const key = (round: number, idx: number) => `${round}:${idx}`;

function newPlayer(id: string, name: string, avatar: Avatar, seat: number, isHost: boolean): Player {
  return { id, name, avatar, seat, isHost, score: 0, streak: 0, lastDelta: 0, prevRank: 1, rank: 1 };
}

export function createRoom(code: string, hostId: string, name: string, avatar: Avatar, mode: Mode, game: RoomGameId = '4cast'): ServerRoom {
  return {
    state: {
      code,
      hostId,
      game,
      mode,
      status: 'lobby',
      builtIn: false,
      adFree: false,
      round: 0,
      qIndex: -1,
      phase: null,
      phaseStartedAt: 0,
      phaseEndsAt: 0,
      players: [newPlayer(hostId, name, avatar, 0, true)],
      questions: [],
      step: null,
      movers: null,
      done: [],
      need: null,
      myMove: null,
      mine: null,
      data: null,
    },
    picks: {},
    guesses: {},
    moves: {},
    hidden: null,
    mine: {},
  };
}

export function joinRoom(room: ServerRoom, id: string, name: string, avatar: Avatar): void {
  const s = room.state;
  if (s.status !== 'lobby') throw new GameError('That game has already started.');
  if (s.players.length >= MAX_PLAYERS.party) throw new GameError('That room is full.');
  const seat = Math.max(...s.players.map((p) => p.seat)) + 1;
  s.players.push(newPlayer(id, name, avatar, seat, false));
}

export function removePlayer(room: ServerRoom, playerId: string, targetId: string): void {
  const s = room.state;
  if (playerId !== s.hostId) throw new GameError('Only the host can remove players.');
  if (s.status !== 'lobby') throw new GameError('The game has already started.');
  s.players = s.players.filter((p) => p.id !== targetId || p.isHost);
}

export function setMode(room: ServerRoom, playerId: string, mode: Mode): void {
  const s = room.state;
  if (playerId !== s.hostId) throw new GameError('Only the host can change the mode.');
  if (s.status !== 'lobby') throw new GameError('The game has already started.');
  s.mode = mode;
}

export function setGame(room: ServerRoom, playerId: string, game: RoomGameId): void {
  const s = room.state;
  if (playerId !== s.hostId) throw new GameError('Only the host can change the game.');
  if (s.status !== 'lobby') throw new GameError('The game has already started.');
  if (s.builtIn && gameInfo(game).notForKids) throw new GameError('This room plays only our own decks.');
  s.game = game;
}

export function startError(s: RoomState): string | null {
  const n = s.players.length;
  // Games on the original's engine ask who is playing. The others go by how many are in the room.
  if (!asksQuestions(s.game)) return n < gameInfo(s.game).min ? `You need at least ${gameInfo(s.game).min} players.` : null;
  if (s.mode === 'duos' && n !== 2) return 'Duos needs exactly 2 players.';
  if (s.mode === 'party' && n < MIN_PLAYERS.party) return `Party needs at least ${MIN_PLAYERS.party} players.`;
  if (n > MAX_PLAYERS[s.mode]) return 'Too many players for this mode.';
  return null;
}

/** Driver for a question: the seat order cycles across the whole game, so drive counts differ by at most one. */
export function driverFor(players: Player[], round: number, idx: number): string {
  const bySeat = [...players].sort((a, b) => a.seat - b.seat);
  return bySeat[((round - 1) * QUESTIONS_PER_ROUND + idx) % bySeat.length].id;
}

/** questionIds: 8 for round 1, then 8 for round 2, then 8 for round 3. */
export function startGame(room: ServerRoom, playerId: string, questionIds: string[], now: number): void {
  const s = room.state;
  if (playerId !== s.hostId) throw new GameError('Only the host can start.');
  if (s.status !== 'lobby') throw new GameError('The game has already started.');
  const err = startError(s);
  if (err) throw new GameError(err);
  if (questionIds.length !== ROUNDS * QUESTIONS_PER_ROUND) throw new GameError('Wrong number of questions.');
  s.questions = [];
  for (let round = 1; round <= ROUNDS; round++) {
    for (let idx = 0; idx < QUESTIONS_PER_ROUND; idx++) {
      s.questions.push({
        round,
        idx,
        driverId: driverFor(s.players, round, idx),
        questionId: questionIds[(round - 1) * QUESTIONS_PER_ROUND + idx],
        locked: false,
        dropped: false,
        answer: null,
        guessedIds: [],
        results: null,
      });
    }
  }
  beginSelection(s, 1, now);
}

function q(s: RoomState, round: number, idx: number): RoundQuestion {
  const found = s.questions.find((x) => x.round === round && x.idx === idx);
  if (!found) throw new GameError('No such question.');
  return found;
}

function setPhase(s: RoomState, now: number, ms: number) {
  s.phaseStartedAt = now;
  s.phaseEndsAt = now + ms;
}

function beginSelection(s: RoomState, round: number, now: number) {
  s.status = 'selecting';
  s.round = round;
  s.qIndex = -1;
  s.phase = null;
  setPhase(s, now, SELECTION_MS);
}

function nextIdx(s: RoomState, after: number): number {
  const next = s.questions
    .filter((x) => x.round === s.round && x.idx > after && !x.dropped)
    .sort((a, b) => a.idx - b.idx)[0];
  return next ? next.idx : -1;
}

function beginQuestionOrRecap(s: RoomState, after: number, now: number) {
  const idx = nextIdx(s, after);
  if (idx === -1) {
    s.status = 'recap';
    s.phase = null;
    s.qIndex = -1;
    setPhase(s, now, RECAP_MS);
    return;
  }
  s.status = 'playing';
  s.qIndex = idx;
  s.phase = 'reveal';
  setPhase(s, now, REVEAL_MS);
}

function startRoundPlay(s: RoomState, now: number) {
  for (const x of s.questions) if (x.round === s.round && !x.locked) x.dropped = true;
  beginQuestionOrRecap(s, -1, now);
}

export function lockPick(room: ServerRoom, playerId: string, round: number, idx: number, choice: number, now: number): void {
  const s = room.state;
  if (s.status !== 'selecting' || s.round !== round) throw new GameError('Selection is over.');
  if (now > s.phaseEndsAt + GRACE_MS) throw new GameError('Time is up.');
  if (choice < 0 || choice > 3) throw new GameError('Bad choice.');
  const x = q(s, round, idx);
  if (x.driverId !== playerId) throw new GameError('That is not your question.');
  if (x.locked) throw new GameError('Already locked.');
  room.picks[key(round, idx)] = choice;
  x.locked = true;
  if (s.questions.every((y) => y.round !== round || y.locked)) startRoundPlay(s, now);
}

function guessers(s: RoomState, x: RoundQuestion): Player[] {
  return s.players.filter((p) => p.id !== x.driverId);
}

export function submitGuess(room: ServerRoom, playerId: string, round: number, idx: number, choice: number, now: number): void {
  const s = room.state;
  if (s.status !== 'playing' || s.phase !== 'guess' || s.round !== round || s.qIndex !== idx) {
    throw new GameError('Guessing is closed.');
  }
  if (now > s.phaseEndsAt + GRACE_MS) throw new GameError('Time is up.');
  if (choice < 0 || choice > 3) throw new GameError('Bad choice.');
  const x = q(s, round, idx);
  if (x.driverId === playerId) throw new GameError('You are driving this one.');
  if (!s.players.some((p) => p.id === playerId)) throw new GameError('Not in this room.');
  const k = key(round, idx);
  room.guesses[k] ??= {};
  if (room.guesses[k][playerId]) throw new GameError('Already guessed.');
  room.guesses[k][playerId] = { choice, at: now };
  x.guessedIds = [...x.guessedIds, playerId];
  if (guessers(s, x).every((p) => x.guessedIds.includes(p.id))) revealAnswer(room, now);
}

function revealAnswer(room: ServerRoom, now: number) {
  const s = room.state;
  const x = q(s, s.round, s.qIndex);
  const answer = room.picks[key(s.round, s.qIndex)];
  const guesses = room.guesses[key(s.round, s.qIndex)] ?? {};
  const results: RoundQuestion['results'] = {};
  for (const p of s.players) p.prevRank = p.rank;
  for (const p of s.players) {
    if (p.id === x.driverId) {
      p.lastDelta = 0; // The driver's own question is neutral: no points, no penalty, streak untouched.
      continue;
    }
    const g = guesses[p.id];
    if (g && g.choice === answer) {
      const points = pointsFor(g.at - s.phaseStartedAt, s.round, p.streak);
      p.score += points;
      p.streak += 1;
      p.lastDelta = points;
      results[p.id] = { choice: g.choice, correct: true, points };
    } else {
      p.streak = 0;
      p.lastDelta = 0;
      results[p.id] = { choice: g ? g.choice : null, correct: false, points: 0 };
    }
  }
  for (const p of s.players) p.rank = 1 + s.players.filter((o) => o.score > p.score).length;
  x.answer = answer;
  x.results = results;
  s.phase = 'answer';
  setPhase(s, now, ANSWER_MS);
}

/** Advance one step if the current phase has run out. Returns true if anything changed. */
export function tick(room: ServerRoom, now: number): boolean {
  const s = room.state;
  if (s.status === 'lobby' || s.status === 'finished') return false;
  const grace = s.status === 'selecting' || s.phase === 'guess' ? GRACE_MS : 0;
  if (now < s.phaseEndsAt + grace) return false;

  if (s.status === 'selecting') {
    startRoundPlay(s, now);
  } else if (s.status === 'recap') {
    if (s.round < ROUNDS) beginSelection(s, s.round + 1, now);
    else {
      s.status = 'finished';
      s.phase = null;
    }
  } else if (s.phase === 'reveal') {
    s.phase = 'guess';
    setPhase(s, now, guessMs(s.round));
  } else if (s.phase === 'guess') {
    revealAnswer(room, now);
  } else if (s.phase === 'answer') {
    s.phase = 'leaderboard';
    setPhase(s, now, LEADERBOARD_MS);
  } else if (s.phase === 'leaderboard') {
    beginQuestionOrRecap(s, s.qIndex, now);
  }
  return true;
}

/** After a game ends, the host can send everyone back to the lobby for another round with the same group. */
export function playAgain(room: ServerRoom, playerId: string): void {
  const s = room.state;
  if (playerId !== s.hostId) throw new GameError('Only the host can start a new game.');
  if (s.status !== 'finished') throw new GameError('The game is still going.');
  s.status = 'lobby';
  s.round = 0;
  s.qIndex = -1;
  s.phase = null;
  s.questions = [];
  Object.assign(s, { step: null, movers: null, need: null, done: [], myMove: null, mine: null, data: null });
  room.picks = {};
  room.guesses = {};
  room.moves = {};
  room.hidden = null;
  room.mine = {};
  for (const p of s.players) Object.assign(p, { score: 0, streak: 0, lastDelta: 0, prevRank: 1, rank: 1 });
}

export function cloneState(s: RoomState): RoomState {
  return JSON.parse(JSON.stringify(s));
}
