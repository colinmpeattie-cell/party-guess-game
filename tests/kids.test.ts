import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KID_NAMES, isBirthYear, under13 } from '../src/game/kids.ts';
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

test('no deck offers alcohol', () => {
  const alcohol = /\b(wine|beer|vodka|whiskey|tequila|rum|gin|cocktail|martini|margarita|mojito|champagne|sangria|seltzer|spritz|oktoberfest|hangover|hungover|drunk)\b/i;
  for (const d of DECKS) {
    for (const [id, label, subject] of d.items) assert.doesNotMatch(`${id} ${label} ${subject}`.replace(/root beer/gi, ''), alcohol);
    for (const p of d.prompts) assert.doesNotMatch(`${p.id} ${p.pick} ${p.guess}`, alcohol);
  }
});
