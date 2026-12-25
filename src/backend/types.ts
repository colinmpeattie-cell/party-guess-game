import type { Avatar, Mode, RoomState } from '../game/types.ts';

export interface Profile {
  name: string;
  avatar: Avatar;
}

/** One game the phone is in, online (Supabase) or a pretend one for testing. */
export interface GameBackend {
  kind: 'online' | 'test';
  code: string;
  playerId: string;
  /** Latest state, or null until the first load. */
  getState(): RoomState | null;
  subscribe(cb: () => void): () => void;
  /** Best estimate of the server clock, in ms. */
  now(): number;
  setMode(mode: Mode): Promise<void>;
  /** Makes this player the host, if the host's phone is away. */
  takeHost(): Promise<void>;
  /** Host only, in the lobby. */
  removePlayer(playerId: string): Promise<void>;
  startGame(questionIds: string[], adFree: boolean): Promise<void>;
  lockPick(round: number, idx: number, choice: number): Promise<void>;
  submitGuess(round: number, idx: number, choice: number): Promise<void>;
  /** Host only, after a game ends: back to the lobby with the same players. */
  playAgain(): Promise<void>;
  leave(): Promise<void>;
}
