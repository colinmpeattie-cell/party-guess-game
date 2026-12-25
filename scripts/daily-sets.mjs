// Writes the daily game's questions to supabase/daily_sets.sql, 10 a day. Sets that are already in the file stay as
// they are, so run it again after adding categories or questions: node --experimental-strip-types scripts/daily-sets.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { promptKey } from '../src/game/content.ts';
import { makeSets } from '../src/game/daily.ts';

const file = new URL('../supabase/daily_sets.sql', import.meta.url);
const rows = existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter((l) => l.startsWith('  (')) : [];
const used = new Set(rows.flatMap((r) => [...r.matchAll(/'([^']+)'/g)].map((m) => promptKey(m[1]))));
const old = rows.map((r) => r.replace(/[,;]?\s*$/, ''));
const fresh = makeSets(used).map((ids, i) => `  (${old.length + i + 1}, array[${ids.map((id) => `'${id}'`).join(', ')}])`);
writeFileSync(
  file,
  `-- The daily game's questions, one set of 10 a day. Made by scripts/daily-sets.mjs; don't edit by hand.
-- Run daily.sql first, then this whole file. It is safe to run again: it only adds new sets.
insert into public.daily_sets (n, questions) values
${[...old, ...fresh].join(',\n')}
on conflict (n) do nothing;
`,
);
console.log(`${old.length} sets kept, ${fresh.length} added`);
