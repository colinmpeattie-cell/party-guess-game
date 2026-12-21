export type Mode = 'party' | 'duos';
export type Status = 'lobby' | 'selecting' | 'playing' | 'recap' | 'finished';
export type Phase = 'reveal' | 'guess' | 'answer' | 'leaderboard';

export interface Avatar {
  /** Letter fallback (older profiles stored an emoji here). */
  emoji: string;
  color: string;
  /** Key of a character portrait in AVATAR_FACES, e.g. 'm1'. */
  face?: string;
}

export interface Player {
  id: string;
  name: string;
  avatar: Avatar;
  seat: number;
  isHost: boolean;
  score: number;
  streak: number;
  /** Points gained on the last answered question. */
  lastDelta: number;
  /** Rank before the last answered question (1 = first). */
  prevRank: number;
  rank: number;
  /** Online only: the phone hasn't checked in for a while, so the game stops waiting for them. */
  away?: boolean;
}

export interface GuessResult {
  /** null means the player ran out of time. */
  choice: number | null;
  correct: boolean;
  points: number;
}

export interface RoundQuestion {
  round: number;
  idx: number;
  driverId: string;
  questionId: string;
  /** The driver has locked their pick (the pick itself stays secret until the answer phase). */
  locked: boolean;
  /** Not picked in time during the selection phase, so it is skipped. */
  dropped: boolean;
  /** The driver's pick, filled in at the answer phase. */
  answer: number | null;
  /** Players who have locked a guess (choices stay secret until the answer phase). */
  guessedIds: string[];
  /** Per guesser, filled in at the answer phase. */
  results: Record<string, GuessResult> | null;
}

export interface RoomState {
  code: string;
  hostId: string;
  mode: Mode;
  status: Status;
  round: number;
  qIndex: number;
  phase: Phase | null;
  /** Server time in ms. */
  phaseStartedAt: number;
  phaseEndsAt: number;
  players: Player[];
  questions: RoundQuestion[];
}
