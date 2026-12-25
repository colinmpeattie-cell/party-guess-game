// What each game shows on the phone. A game that goes by steps needs `Play`; the rest is optional.
import type { ComponentType, ReactNode } from 'react';
import type { GameBackend } from '../backend/types.ts';
import type { RoomState } from '../game/types.ts';
import type { RoomGameId } from './list.ts';
import { End as SameWordEnd } from './sameword/End.tsx';
import { SameWord } from './sameword/Play.tsx';
import { howSameWord } from './sameword/how.tsx';
import { ThisOrThat } from './thisorthat/Play.tsx';
import { howThisOrThat } from './thisorthat/how.tsx';

export interface HowCard {
  title: string;
  body: string;
  art: ReactNode;
}

export interface GameScreens {
  /** Everything from the first step to the last. The lobby and the results are shared. */
  Play: ComponentType<{ game: GameBackend; s: RoomState }>;
  /** Two to four cards for "How to play". */
  how?: () => HowCard[];
  /** Takes the place of the podium in the results, for a game without a single winner. */
  End?: ComponentType<{ s: RoomState; meId: string }>;
  /** When `End` shows, for a game that has a winner in a larger room. Leave out for always. */
  endsTogether?: (s: RoomState) => boolean;
}

export const SCREENS: Partial<Record<RoomGameId, GameScreens>> = {
  thisorthat: { Play: ThisOrThat, how: howThisOrThat },
  sameword: { Play: SameWord, how: howSameWord, End: SameWordEnd, endsTogether: (s) => s.players.length < 4 },
};
