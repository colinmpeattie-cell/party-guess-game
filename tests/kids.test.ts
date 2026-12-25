import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KID_NAMES, isBirthYear, under13 } from '../src/game/kids.ts';
import { KID_DECKS, ownPackDeck, pickGameQuestions, registerDecks, unregisterDeck } from '../src/game/content.ts';
import { DECKS } from '../src/game/decks.ts';
import { isBlocked } from '../src/game/blocked.ts';

const now = new Date('2026-12-24');

test('the year someone turns 13 still counts as under 13', () => {
  assert.equal(under13(2012, now), false);
  assert.equal(under13(2013, now), true);
  assert.equal(under13(2020, now), true);
  assert.equal(isBirthYear(2027, now), false);
  assert.equal(isBirthYear(1890, now), false);
  assert.equal(isBirthYear(1960, now), true);
});

test('kid names fit the name box, are all different and pass the word filter', () => {
  assert.equal(new Set(KID_NAMES).size, KID_NAMES.length);
  for (const n of KID_NAMES) {
    assert.ok(n.length <= 16);
    assert.ok(!isBlocked(n), n);
  }
});

test('kids never see alcohol', () => {
  const alcohol = /\b(wine|beer|vodka|whiskey|tequila|rum|gin|cocktail|martini|margarita|mojito|champagne|sangria|seltzer|spritz|oktoberfest|hangover|hungover|drunk)\b/i;
  for (const d of KID_DECKS) {
    assert.ok(d.items.length >= 4);
    for (const [id, label, subject] of d.items) assert.doesNotMatch(`${id} ${label} ${subject}`.replace(/root beer/gi, ''), alcohol);
    for (const p of d.prompts) assert.doesNotMatch(`${p.id} ${p.pick} ${p.guess}`, alcohol);
    for (const p of d.prompts) assert.doesNotMatch(`${p.pick} ${p.guess}`, /\b(dating|first date|ex|crush|breakup|bar|three drinks)\b/i);
    for (const t of [1, 2, 3]) assert.ok(d.prompts.filter((p) => p.tier === t).length >= 4, `${d.id} tier ${t}`);
  }
});

test('rooms with a kid get only our own questions, in the form the server checks', () => {
  registerDecks([ownPackDeck('m-kidtest1', 'Mine', ['dogs/pug', 'dogs/husky', 'dogs/corgi', 'dogs/beagle'], ['Who snores?'])]);
  const server = readFileSync('supabase/schema.sql', 'utf8').match(/q !~ '(.*?)'/)![1]!;
  for (const d of DECKS) for (const x of [...d.items.map((i) => i[0]), ...d.prompts.map((q) => q.id)]) assert.match(x, /^[a-zA-Z0-9]+$/);
  for (let i = 0; i < 40; i++) {
    for (const id of pickGameQuestions(['m-kidtest1', 'Date night', 'Drinks', 'Holidays'], [], 8, true, true)) {
      assert.match(id, new RegExp(server));
      assert.doesNotMatch(id, /\b(beer|wine|oktoberfest|hangover|hungover)\b/);
      assert.ok(!id.startsWith('datenight'));
    }
  }
  unregisterDeck('m-kidtest1');
});
