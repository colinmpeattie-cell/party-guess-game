import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DECKS } from '../src/game/decks.ts';
import { CATEGORIES, getQuestion, pickGameQuestions, promptKey, questionsAvailable } from '../src/game/content.ts';

test('the free baseline is 20 well formed decks', () => {
  assert.equal(DECKS.length, 20);
  const deckIds = new Set<string>();
  for (const d of DECKS) {
    assert.ok(!deckIds.has(d.id), `duplicate deck ${d.id}`);
    deckIds.add(d.id);
    assert.ok(!d.id.includes('.') && !d.id.includes(':'), d.id);
    assert.ok(d.items.length >= 15, `${d.id} needs 15+ options`);
    const items = new Set(d.items.map((i) => i[0]));
    assert.equal(items.size, d.items.length, `${d.id} has duplicate items`);
    for (const [id] of d.items) assert.ok(!/[.,:]/.test(id), `${d.id}/${id}`);
    for (const t of [1, 2, 3]) assert.ok(d.prompts.some((p) => p.tier === t), `${d.id} tier ${t}`);
    for (const p of d.prompts) assert.ok(p.guess.includes('{name}'), `${d.id}.${p.id}`);
  }
});

test('every non-color option has an image in the map', () => {
  const map = readFileSync(new URL('../src/game/images.ts', import.meta.url), 'utf8');
  for (const d of DECKS) {
    if (d.look === 'swatch') continue;
    for (const [id] of d.items) assert.ok(map.includes(`'${d.id}/${id}'`), `missing image ${d.id}/${id}`);
  }
});

test('a game is 8 questions per round, easiest first, 4 different options each', () => {
  const ids = pickGameQuestions();
  assert.equal(ids.length, 24);
  assert.equal(new Set(ids.map(promptKey)).size, 24, 'no prompt twice in a game');
  ids.forEach((id, i) => {
    const q = getQuestion(id);
    assert.equal(q.tier, Math.floor(i / 8) + 1);
    assert.equal(new Set(q.options.map((o) => o.label)).size, 4, id);
    assert.ok(q.options.every((o) => o.label !== '?'), id);
  });
  // With 20 decks on, each round uses 8 different decks.
  for (let r = 0; r < 3; r++) {
    const decks = ids.slice(r * 8, r * 8 + 8).map((id) => getQuestion(id).category);
    assert.equal(new Set(decks).size, 8);
  }
});

test('chosen decks come first and recent prompts are avoided', () => {
  const two = pickGameQuestions(['Pets', 'Desserts']);
  const round1 = two.slice(0, 8).map((id) => getQuestion(id).category);
  assert.equal(round1.filter((c) => c === 'Pets' || c === 'Desserts').length, 4, 'both decks fully used before topping up');
  const first = pickGameQuestions();
  const second = pickGameQuestions(CATEGORIES, first);
  const seen = new Set(first.map(promptKey));
  assert.equal(second.filter((id) => seen.has(promptKey(id))).length, 0, 'enough prompts for two fresh games');
  assert.ok(questionsAvailable(['Pets']) < 8);
  assert.ok(questionsAvailable(CATEGORIES) >= 8);
});

test('unknown ids do not crash', () => {
  assert.equal(getQuestion('col-1a').options.length, 4);
  assert.equal(getQuestion('nope.nope:a,b,c,d').options.length, 4);
});
