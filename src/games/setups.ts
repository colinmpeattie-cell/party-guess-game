// What the host's phone sends when it starts each game that goes by steps.
import type { RoomState } from '../game/types.ts';
import type { RoomGameId } from './list.ts';
import { choosePairs } from './thisorthat/pairs.ts';

/** `recent`: what this phone played lately, newest first. Everything listed in `ids` is remembered the same way. */
export type Setup = (s: RoomState, recent: readonly string[]) => { [key: string]: unknown };

export const SETUPS: Partial<Record<RoomGameId, Setup>> = {
  thisorthat: (_s, recent) => ({ pairs: choosePairs(recent) }),
};
