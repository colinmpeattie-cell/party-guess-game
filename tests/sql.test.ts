import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (name: string) => readFileSync(new URL(`../supabase/${name}.sql`, import.meta.url), 'utf8');
/** Each function in a file, by name. */
const functions = (sql: string) => new Map([...sql.matchAll(/create or replace function public\.(\w+)\([\s\S]*?\$\$;/g)].map((m) => [m[1]!, m[0]]));

test('the update for the live database matches the files a new database is made from', () => {
  const full = new Map([...functions(read('schema')), ...functions(read('photo_decks'))]);
  const update = functions(read('update_2026_12_25'));
  assert.equal(update.size, 7);
  for (const [name, body] of update) assert.equal(body, full.get(name), name);
  const policy = /create policy "decks upload"[\s\S]*?;/;
  assert.equal(read('update_2026_12_25').match(policy)![0], read('photo_decks').match(policy)![0]);
});
