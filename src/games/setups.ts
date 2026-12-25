// What the host's phone sends when it starts each game that goes by steps.
import type { RoomState } from '../game/types.ts';
import type { RoomGameId } from './list.ts';
import { choosePairs } from './thisorthat/pairs.ts';
import { chooseChains, played } from './wordchain/chains.ts';

/** `recent`: what this phone played lately, newest first. `send` goes to the game's `start`, and `remember` joins that list. */
export type Setup = (s: RoomState, recent: readonly string[]) => { send: unknown; remember: string[] };

export const SETUPS: Partial<Record<RoomGameId, Setup>> = {
  thisorthat: (_s, recent) => {
    const pairs = choosePairs(recent);
    return { send: { pairs }, remember: pairs };
  },
  wordchain: (_s, recent) => {
    const chains = chooseChains(recent);
    return { send: { chains, first: Math.random() < 0.5 ? 0 : 1 }, remember: played(chains) };
  },
};
