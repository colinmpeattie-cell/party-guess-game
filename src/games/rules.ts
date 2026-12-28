// The rules of each game that goes by steps, for the tests and the pretend room. Online rooms run supabase/games/<id>.sql.
import type { RoomGame } from '../game/play.ts';
import type { RoomGameId } from './list.ts';
import { draft20 } from './draft20/rules.ts';
import { myNumber } from './mynumber/rules.ts';
import { blindRanking } from './blindranking/rules.ts';
import { backwards } from './backwards/rules.ts';
import { sameWord } from './sameword/rules.ts';
import { thisOrThat } from './thisorthat/rules.ts';
import { wordChain } from './wordchain/rules.ts';

export const RULES: Partial<Record<RoomGameId, RoomGame>> = {
  thisorthat: thisOrThat,
  mynumber: myNumber,
  blindranking: blindRanking,
  backwards,
  wordchain: wordChain,
  draft20,
  sameword: sameWord,
};
