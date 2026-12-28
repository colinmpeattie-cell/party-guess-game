import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DAILY, NO_STREAK, canPlay, easternDay, makeSets, marks, percents, played, streakOn, weekFilled, type LastDay } from '../src/game/daily.ts';
import { getQuestion, hasQuestion, promptKey } from '../src/game/content.ts';

const run = (days: string[]) => days.reduce(played, NO_STREAK);
const days = (from: string, n: number) => Array.from({ length: n }, (_, i) => new Date(Date.parse(`${from}T00:00:00Z`) + i * 86_400_000).toISOString().slice(0, 10));

test('days in a row add up, and the same day counts once', () => {
  assert.equal(run(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-01']).count, 3);
  assert.equal(run(['2027-01-05', '2027-01-04']).last, '2027-01-05', 'a clock set back changes nothing');
});

test('a missed day starts over, unless there is a saved day', () => {
  assert.deepEqual(run(['2027-01-01', '2027-01-03']), { count: 1, last: '2027-01-03', saves: 0 });
  const week = run(days('2027-01-01', 7));
  assert.deepEqual(week, { count: 7, last: '2027-01-07', saves: 1 });
  assert.deepEqual(played(week, '2027-01-09'), { count: 8, last: '2027-01-09', saves: 0 });
  assert.equal(played(week, '2027-01-10').count, 1, 'two missed, one saved');
  assert.equal(run(days('2027-01-01', 40)).saves, 2, 'never more than two');
});

test('home shows the streak until it is really lost', () => {
  const s = run(['2027-01-01', '2027-01-02']);
  assert.equal(streakOn(s, '2027-01-02').count, 2);
  assert.equal(streakOn(s, '2027-01-03').count, 2, 'today can still be played');
  assert.equal(streakOn(s, '2027-01-04').count, 0);
  assert.deepEqual([0, 1, 7, 8, 14].map(weekFilled), [0, 1, 7, 1, 7]);
});

test('any of the tied answers is right', () => {
  const last = { top: [[0, 2], [1]] } as unknown as LastDay;
  assert.deepEqual(marks(last, [2, 3]), [true, false]);
  assert.deepEqual(percents([30, 30, 0, 0]), [50, 50, 0, 0]);
  assert.deepEqual(percents([0, 0, 0, 0]), [0, 0, 0, 0]);
});

test('the day changes at midnight on the US East Coast', () => {
  assert.equal(easternDay(new Date('2026-12-26T04:59:00Z')), '2026-12-25');
  assert.equal(easternDay(new Date('2026-12-26T05:00:00Z')), '2026-12-26');
  assert.equal(easternDay(new Date('2027-07-02T04:00:00Z')), '2027-07-02', 'summer time');
});

test('every set has 10 questions from 10 decks, and no question comes twice', () => {
  const sets = makeSets(new Set());
  assert.ok(sets.length >= 57);
  const keys = sets.flat().map(promptKey);
  assert.equal(new Set(keys).size, keys.length);
  for (const set of sets) assert.equal(new Set(set.map((id) => id.split('.')[0])).size, DAILY);
});

test('the app can show every question in the file for the server', () => {
  const sql = readFileSync(new URL('../supabase/daily_sets.sql', import.meta.url), 'utf8');
  const ids = [...sql.matchAll(/'([^'\s]+:[^'\s]+)'/g)].map((m) => m[1]!);
  assert.ok(ids.length >= 570 && ids.length % DAILY === 0);
  for (const id of ids) {
    assert.ok(hasQuestion(id), id);
    assert.equal(new Set(getQuestion(id).options.map((o) => o.label)).size, 4, id);
  }
  assert.equal(new Set(ids.map(promptKey)).size, ids.length);
});

test('questions this version does not know ask for an update', () => {
  const ok = makeSets(new Set())[0]!;
  assert.ok(canPlay({ day: '', questions: ok, last: null, left: 0 }));
  assert.ok(!canPlay({ day: '', questions: ['newdeck.fav:a,b,c,d', ...ok.slice(1)], last: null, left: 0 }));
});
