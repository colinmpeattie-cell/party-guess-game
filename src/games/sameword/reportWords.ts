import type { Reason } from '../../backend/customDecks.ts';
import { installId } from '../../backend/ids.ts';
import { supabase } from '../../backend/online.ts';

export type { Reason };

/** Reports what a player typed in this game. Returns false if it did not reach us. */
export async function reportWords(playerId: string, reason: Reason): Promise<boolean> {
  try {
    const { data, error } = await supabase().rpc('report_words', { p_player: playerId, p_install: await installId(), p_reason: reason });
    return !error && data === true;
  } catch {
    return false;
  }
}
