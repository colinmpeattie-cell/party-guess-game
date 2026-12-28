// What each game shows on the phone. A game that goes by steps needs `Play`; the rest is optional.
import type { ComponentType, ReactNode } from 'react';
import type { GameBackend } from '../backend/types.ts';
import type { RoomState } from '../game/types.ts';
import type { RoomGameId } from './list.ts';
import { MyNumber } from './mynumber/Play.tsx';
import { howMyNumber } from './mynumber/how.tsx';
import { howOneHasToGo } from './onehastogo/how.tsx';
import { BlindRanking, TeamEnd } from './blindranking/Play.tsx';
import { howBlindRanking } from './blindranking/how.tsx';
import { SayItBackwards } from './backwards/Play.tsx';
import { BackwardsEnd } from './backwards/End.tsx';
import { howBackwards } from './backwards/how.tsx';
import { Draft20, DraftEnd, DraftShare, shareTitle } from './draft20/Play.tsx';
import { howDraft20 } from './draft20/how.tsx';
import { End as SameWordEnd } from './sameword/End.tsx';
import { SameWord } from './sameword/Play.tsx';
import { howSameWord } from './sameword/how.tsx';
import { ThisOrThat } from './thisorthat/Play.tsx';
import { howThisOrThat } from './thisorthat/how.tsx';
import { WordChain } from './wordchain/Play.tsx';
import { WordChainEnd } from './wordchain/End.tsx';
import { howWordChain } from './wordchain/how.tsx';

export interface HowCard {
  title: string;
  body: string;
  art: ReactNode;
}

export interface GameScreens {
  /** Everything from the first step to the last. The lobby and the results are shared. Games on the original's engine use its screens. */
  Play?: ComponentType<{ game: GameBackend; s: RoomState }>;
  /** Two to four cards for "How to play". */
  how?: () => HowCard[];
  /** Takes the place of the podium in the results, for a game without a single winner. */
  End?: ComponentType<{ s: RoomState; meId: string }>;
  /** Says when `End` is used, if not after every game. */
  endsAsTeam?: (s: RoomState) => boolean;
  /** Its own middle and title for the picture players share. `u` is the scale, 1 at 360 wide. */
  Share?: ComponentType<{ s: RoomState; u: number }>;
  shareTitle?: (s: RoomState) => string;
}

export const SCREENS: Partial<Record<RoomGameId, GameScreens>> = {
  thisorthat: { Play: ThisOrThat, how: howThisOrThat },
  mynumber: { Play: MyNumber, how: howMyNumber },
  onehastogo: { how: howOneHasToGo },
  blindranking: { Play: BlindRanking, how: howBlindRanking, End: TeamEnd, endsAsTeam: (s) => s.mode === 'duos' },
  backwards: { Play: SayItBackwards, how: howBackwards, End: BackwardsEnd },
  wordchain: { Play: WordChain, how: howWordChain, End: WordChainEnd },
  draft20: { Play: Draft20, how: howDraft20, End: DraftEnd, Share: DraftShare, shareTitle },
  sameword: { Play: SameWord, how: howSameWord, End: SameWordEnd, endsAsTeam: (s) => s.players.length < 4 },
};
