// Counts how far people get: opened the app, started a game, finished one. The counts live in
// supabase/stats.sql, and until that is installed nothing is saved. No names, answers or anything about the phone.

import { isKid } from './age.ts';
import { installId } from './ids.ts';
import { onlineConfigured, supabase } from './online.ts';

// Counting like this needs a yes first in Europe, and we don't ask, so phones there are left out.
const inEurope = () => /^(Europe|Atlantic|Arctic)\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone ?? '');

/** Counts one step for today. Never for under 13s. It must not get in the way of the game, so it fails quietly. */
export async function count(step: 'opened' | 'started' | 'finished'): Promise<void> {
  if (__DEV__ || !onlineConfigured || isKid() || inEurope()) return;
  try {
    await supabase().rpc('count_step', { p_install: await installId(), p_step: step });
  } catch {}
}
