import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, getQuestion, guessText, ownPackDeck, packOf, registerDecks, setOptionsOff, unregisterDeck } from '../src/game/content.ts';
import { applyLang, t } from '../src/i18n/core.ts';
import { DROPS } from '../src/games/onehastogo/prompts.ts';
import { dropsRunShort, pickDrops } from '../src/games/onehastogo/questions.ts';

const deckOf = (id: string) => id.split('.')[0]!;
const askOf = (id: string) => id.split(':')[0]!.split('.')[1]!;
const pics = (id: string) => id.split(':')[1]!.split(',').map((i) => `${deckOf(id)}/${i}`);
const FOUR = ['Dogs', 'Desserts', 'Shoes', 'Superpower'];

test('24 questions of four different pictures, in a form the server takes in every room', () => {
  for (let i = 0; i < 50; i++) {
    for (const ids of [pickDrops(), pickDrops(FOUR, [], true)]) {
      assert.equal(ids.length, 24);
      for (const id of ids) {
        assert.match(id, /^[a-z0-9]+\.[a-zA-Z0-9]+:[a-zA-Z0-9]+(,[a-zA-Z0-9]+){3}$/);
        assert.equal(new Set(pics(id)).size, 4);
        assert.ok(getQuestion(id).options.every((o) => o.label !== '?'));
      }
    }
  }
});

test('the categories get the same share, and no picture comes up twice while there are enough', () => {
  for (let i = 0; i < 50; i++) {
    const ids = pickDrops(FOUR);
    for (const deck of ['dogs', 'desserts', 'shoes', 'powers']) assert.equal(ids.filter((id) => deckOf(id) === deck).length, 6, deck);
    for (let r = 0; r < 3; r++) for (const deck of ['dogs', 'desserts', 'shoes', 'powers']) assert.equal(ids.slice(r * 8, r * 8 + 8).filter((id) => deckOf(id) === deck).length, 2, 'two of each in every round');
    assert.equal(new Set(ids.flatMap(pics)).size, 96);
  }
  const pets = new Set(pickDrops(['Pets', 'Desserts', 'Shoes', 'Superpower']).map(deckOf));
  assert.ok(pets.size > 5, 'Pets brings all its decks');
});

test('each way to ask is used 8 times, and one player doesn’t always get the same one', () => {
  const ids = pickDrops();
  for (const d of DROPS) assert.equal(ids.filter((id) => askOf(id) === d.id).length, 8);
  const seen = new Set(Array.from({ length: 20 }, () => pickDrops().filter((_, i) => i % 3 === 0).map(askOf).join()));
  assert.ok(seen.size > 1);
});

test('pictures from the last game wait their turn, and other games’ questions are no trouble', () => {
  const last = pickDrops(['Sports', 'Fast food orders', 'Colors', 'Desserts']);
  const next = pickDrops(['Sports', 'Fast food orders', 'Colors', 'Desserts'], [...last, 'dogs.adopt:golden,pug,husky,corgi', 'fastfood/burger|fastfood/pizza', 'x']);
  const had = new Set(last.flatMap(pics));
  // Sports has 36 pictures and shows 24, so the 12 left over all come up now.
  assert.ok(next.filter((id) => deckOf(id) === 'sports').flatMap(pics).filter((p) => !had.has(p)).length >= 12);
});

test('too few pictures: new fours first, then other decks, and never the same four twice', () => {
  registerDecks([ownPackDeck('m-tiny', 'Tiny', ['dogs/pug', 'cats/tabby', 'fastfood/tacos', 'shoes/hightop'])]);
  for (let i = 0; i < 30; i++) {
    const ids = pickDrops(['m-tiny']);
    assert.equal(ids.length, 24);
    assert.equal(ids.filter((id) => deckOf(id) === 'm-tiny').length, 1);
    const one = pickDrops(['Holidays', 'Coffee order']);
    assert.equal(new Set(one.map((id) => pics(id).sort().join())).size, 24);
    assert.ok(one.slice(0, 11).every((id) => ['holidays', 'coffee'].includes(deckOf(id))));
  }
  assert.ok(dropsRunShort(['m-tiny']));
  assert.ok(!dropsRunShort(FOUR));
  assert.ok(!pickDrops().some((id) => id.startsWith('m-')));
  unregisterDeck('m-tiny');
  const guest = getQuestion('m-tiny.drop1:dogs/pug,cats/tabby,fastfood/tacos,shoes/hightop');
  assert.equal(guest.pick, 'One has to go. Which?', 'a phone without the pack still shows it');
  assert.ok(guest.options.every((o) => o.label !== '?'));
});

test('under 13s get no dates or alcohol, and switched-off pictures stay away', () => {
  for (let i = 0; i < 30; i++) {
    const ids = pickDrops(['Date night', 'Drinks', 'Holidays', 'Desserts'], [], true);
    assert.ok(!ids.some((id) => deckOf(id) === 'datenight'));
    assert.doesNotMatch(ids.join(), /\b(beer|wine|margarita|whiskey|champagne|mojito|oktoberfest)\b/);
  }
  setOptionsOff(['dogs/pug']);
  for (let i = 0; i < 30; i++) assert.ok(!pickDrops(['Dogs']).flatMap(pics).includes('dogs/pug'));
  setOptionsOff([]);
});

test('the default categories fill a game without help', () => {
  assert.ok(!dropsRunShort(CATEGORIES.filter((c) => !packOf(c)).slice(0, 4)));
});

test('every way to ask is translated, with the name in it', () => {
  for (const lang of ['es', 'pt', 'fr', 'de'] as const) {
    applyLang(lang);
    for (const d of DROPS) {
      const q = getQuestion(`dogs.${d.id}:golden,pug,husky,corgi`);
      assert.notEqual(q.pick, d.pick);
      assert.notEqual(q.guess, d.guess);
      assert.match(guessText(q, 'Hanna'), /Hanna/);
      assert.equal(q.pick, t(d.pick));
    }
  }
  applyLang('en');
});
