import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, CATEGORIES, getQuestion, pickGameQuestions, questionsAvailable } from '../src/game/content.ts';

test('every question is well formed', () => {
  const ids = new Set<string>();
  for (const q of QUESTIONS) {
    assert.ok(!ids.has(q.id), `duplicate ${q.id}`);
    ids.add(q.id);
    assert.equal(q.options.length, 4, q.id);
    assert.ok((CATEGORIES as readonly string[]).includes(q.category), q.id);
    assert.ok(q.guess.includes('{name}'), q.id);
  }
});

test('a game is 8 questions per tier, in tier order, no repeats', () => {
  const ids = pickGameQuestions();
  assert.equal(ids.length, 24);
  assert.equal(new Set(ids).size, 24);
  ids.forEach((id, i) => assert.equal(getQuestion(id).tier, Math.floor(i / 8) + 1));
});

test('chosen categories come first and recent questions are avoided', () => {
  const ids = pickGameQuestions(['Colors', 'Food']);
  assert.ok(ids.every((id) => ['Colors', 'Food'].includes(getQuestion(id).category)));
  const first = pickGameQuestions();
  const second = pickGameQuestions(CATEGORIES, first);
  assert.equal(second.filter((id) => first.includes(id)).length, 0, 'enough questions for two fresh games');
});

test('a single small category tops up from others', () => {
  assert.ok(questionsAvailable(['Pets']) < 8);
  const ids = pickGameQuestions(['Pets']);
  assert.equal(ids.length, 24);
  assert.equal(ids.slice(0, 8).filter((id) => getQuestion(id).category === 'Pets').length, 4);
});
