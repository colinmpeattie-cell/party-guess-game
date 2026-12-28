import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DECKS, PACKS } from '../src/game/decks.ts';
import { MORE } from '../src/game/moreDecks.ts';
import { DECK_TEXT } from '../src/i18n/decks.ts';
import { CATEGORIES, MOODS, freeThisWeek, CUSTOM_PROMPTS, canTurnOff, getOptionsOff, getQuestion, optionArt, ownPackDeck, packOf, pickGameQuestions, promptKey, questionsAvailable, registerDecks, setOptionsOff, unregisterDeck } from '../src/game/content.ts';

const short = new Set(MORE.map((m) => m.deck.id));

test('there are 121 categories of well formed decks', () => {
  assert.equal(CATEGORIES.length, 121);
  assert.equal(DECKS.filter((d) => d.group === 'Pets').length, 5);
  const deckIds = new Set<string>();
  for (const d of DECKS) {
    assert.ok(!deckIds.has(d.id), `duplicate deck ${d.id}`);
    deckIds.add(d.id);
    assert.ok(!d.id.includes('.') && !d.id.includes(':'), d.id);
    assert.ok(d.items.length >= (short.has(d.id) ? 12 : 15), `${d.id} needs more options`);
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
  // With every category on, each round uses 8 different decks.
  for (let r = 0; r < 3; r++) {
    const decks = ids.slice(r * 8, r * 8 + 8).map((id) => getQuestion(id).category);
    assert.equal(new Set(decks).size, 8);
  }
});

test('chosen decks come first and recent prompts are avoided', () => {
  const two = pickGameQuestions(['Shoes', 'Desserts']);
  const round1 = two.slice(0, 8).map((id) => getQuestion(id).category);
  assert.equal(round1.filter((c) => c === 'Shoes' || c === 'Desserts').length, 8, 'two decks are enough for a whole round');
  // Pets is a group: choosing it alone fills a whole game from its sub-decks,
  // and each question only mixes options from one sub-deck.
  const petNames = new Set(DECKS.filter((d) => d.group === 'Pets').map((d) => d.name));
  const pets = pickGameQuestions(['Pets']);
  assert.ok(pets.every((id) => petNames.has(getQuestion(id).category)));
  const first = pickGameQuestions();
  const second = pickGameQuestions(CATEGORIES, first);
  const seen = new Set(first.map(promptKey));
  assert.equal(second.filter((id) => seen.has(promptKey(id))).length, 0, 'enough prompts for two fresh games');
  assert.ok(questionsAvailable(['Pets']) >= 8);
  assert.ok(questionsAvailable(['Shoes']) >= 8);
  assert.ok(questionsAvailable(CATEGORIES) >= 8);
});

test('unknown ids do not crash', () => {
  assert.equal(getQuestion('col-1a').options.length, 4);
  assert.equal(getQuestion('nope.nope:a,b,c,d').options.length, 4);
});

test('custom photo decks play when chosen and never otherwise', () => {
  const items = Array.from({ length: 6 }, (_, i) => [`p${i + 1}`, `Photo ${i + 1}`, `https://x.test/p${i + 1}.jpg`] as const);
  registerDecks([{ id: 'c-test', name: 'Our Friends', look: 'photo', items, prompts: CUSTOM_PROMPTS }]);
  const ids = pickGameQuestions(['c-test']);
  assert.equal(ids.length, 24);
  assert.ok(ids.filter((i) => i.startsWith('c-test.')).length >= 6);
  const q = getQuestion(ids.find((i) => i.startsWith('c-test.'))!);
  assert.equal(q.category, 'Our Friends');
  assert.ok(q.options.every((o) => o.kind === 'image' && o.uri?.startsWith('https://x.test/')));
  assert.ok(!pickGameQuestions(CATEGORIES).some((i) => i.startsWith('c-test.')));
  unregisterDeck('c-test');
});

test('own packs of our pictures play when chosen, on every phone', () => {
  const keys = ['dogs/pug', 'fastfood/tacos', 'colors/teal', 'sports/golf', 'sunday/golf', 'cars/jeep'];
  assert.ok(keys.every((k) => optionArt(k)));
  assert.equal(optionArt('dogs/nope'), undefined);
  registerDecks([ownPackDeck('m-test', 'My mix', keys)]);
  for (let n = 0; n < 30; n++) {
    const mine = pickGameQuestions(['m-test']).filter((i) => i.startsWith('m-test.'));
    assert.equal(mine.length, 6);
    for (const id of mine) {
      const labels = getQuestion(id).options.map((o) => o.label);
      assert.equal(new Set(labels).size, 4, 'no two options with the same name');
      assert.ok(!labels.includes('?'));
    }
  }
  const id = pickGameQuestions(['m-test']).find((i) => i.startsWith('m-test.'))!;
  const host = getQuestion(id);
  assert.ok(!pickGameQuestions(CATEGORIES).some((i) => i.startsWith('m-test.')));
  unregisterDeck('m-test');
  const guest = getQuestion(id); // a phone that never saw the pack
  assert.deepEqual(guest.options, host.options);
  assert.equal(guest.pick, host.pick);
});

test('options switched off never come up, and a deck keeps at least 4', () => {
  const dogs = DECKS.find((d) => d.id === 'dogs')!.items.map((i) => `dogs/${i[0]}`);
  const offKeys = dogs.slice(4);
  setOptionsOff(offKeys.slice(1));
  assert.ok(canTurnOff(offKeys[0]!));
  setOptionsOff(offKeys);
  assert.ok(!canTurnOff(dogs[0]!), 'the last 4 cannot be switched off');
  const ids = Array.from({ length: 20 }, () => pickGameQuestions(['Dogs'])).flat().filter((i) => i.startsWith('dogs.'));
  assert.ok(ids.length > 0);
  for (const id of ids) for (const item of id.split(':')[1]!.split(',')) assert.ok(!getOptionsOff().has(`dogs/${item}`), id);
  setOptionsOff([]);
});

test('every category has a cover picture we ship', () => {
  const covers = readFileSync(new URL('../src/ui/Cover.tsx', import.meta.url), 'utf8');
  for (const c of CATEGORIES.filter((x) => x !== 'Colors')) {
    const key = MORE.find((m) => m.deck.name === c)?.cover ?? covers.match(new RegExp(`^  '?${c}'?: '([a-z]+/[A-Za-z0-9]+)'`, 'm'))?.[1];
    assert.ok(key && optionArt(key), `cover for ${c}`);
  }
});

test('every deck, option and prompt is translated', async () => {
  const { DECK_TEXT } = await import('../src/i18n/decks.ts');
  for (const [lang, texts] of Object.entries(DECK_TEXT)) {
    for (const d of DECKS) {
      const tx = texts![d.id];
      assert.ok(tx, `${lang} ${d.id}`);
      for (const i of d.items) assert.ok(tx.items[i[0]], `${lang} ${d.id} item ${i[0]}`);
      for (const p of d.prompts) {
        assert.ok(tx.prompts[p.id], `${lang} ${d.id} prompt ${p.id}`);
        assert.ok(tx.prompts[p.id]![1].includes('{name}'), `${lang} ${d.id} ${p.id} guess has {name}`);
      }
    }
  }
});

test('a host picks 4 categories that cover the whole game, 40 of them free', async () => {
  const { FREE_CATEGORIES, packOf } = await import('../src/game/content.ts');
  const { GAME_CATEGORIES } = await import('../src/game/decks.ts');
  assert.equal(GAME_CATEGORIES, 4);
  assert.equal(FREE_CATEGORIES.length, 40);
  assert.ok(CATEGORIES.filter((c) => !FREE_CATEGORIES.includes(c)).every((c) => packOf(c)));
  for (const four of [['Pets', 'Desserts', 'Travel destination', 'Superpower'], FREE_CATEGORIES.slice(0, 4), FREE_CATEGORIES.slice(8, 12)]) {
    const ids = pickGameQuestions(four);
    assert.equal(ids.length, 24);
    for (let r = 0; r < 3; r++) {
      const cats = ids.slice(r * 8, r * 8 + 8).map((id) => {
        const deck = DECKS.find((d) => d.id === id.split('.')[0])!;
        return deck.group ?? deck.name;
      });
      for (const c of four) assert.equal(cats.filter((x) => x === c).length, 2, `${c} twice in round ${r + 1}`);
    }
  }
});

test('dogs and cats are their own categories and still part of Pets', async () => {
  const { FREE_CATEGORIES } = await import('../src/game/content.ts');
  const deckOf = (id: string) => id.split('.')[0]!;
  const countRound = (ids: string[], r: number, decks: string[]) => ids.slice(r * 8, r * 8 + 8).filter((id) => decks.includes(deckOf(id))).length;
  assert.ok(FREE_CATEGORIES.includes('Dogs') && FREE_CATEGORIES.includes('Cats'));
  assert.deepEqual(CATEGORIES.filter((c) => c === 'Dogs' || c === 'Cats' || c === 'Pets').length, 3);
  // The picks are random, so repeat.
  const petDecks = new Set<string>();
  for (let n = 0; n < 50; n++) {
    const solo = pickGameQuestions(['Dogs', 'Cats', 'Desserts', 'Superpower']);
    const both = pickGameQuestions(['Pets', 'Dogs', 'Cats', 'Desserts']);
    assert.equal(new Set(both.map(promptKey)).size, 24, 'no prompt twice');
    for (let r = 0; r < 3; r++) {
      for (const d of ['dogs', 'cats', 'desserts', 'powers']) assert.equal(countRound(solo, r, [d]), 2, `${d} in round ${r + 1}`);
      for (const d of ['dogs', 'cats', 'desserts']) assert.equal(countRound(both, r, [d]), 2, `${d} in round ${r + 1}`);
      assert.equal(countRound(both, r, ['babies', 'smallpets', 'wildpets']), 2, 'Pets covers the other animals');
    }
    for (const id of pickGameQuestions(['Pets', 'Desserts', 'Travel destination', 'Superpower'])) petDecks.add(deckOf(id));
  }
  assert.ok(petDecks.has('dogs') && petDecks.has('cats'), 'Pets alone still includes dogs and cats');
});

test('questions a player wrote come up first and travel inside the question id', async () => {
  const { askGuess, cleanAsks } = await import('../src/game/content.ts');
  const keys = ['dogs/pug', 'fastfood/tacos', 'colors/teal', 'sports/golf', 'cars/jeep'];
  const asks = cleanAsks([' Who snores: a, b | c.d?  ', '', 'What would you order 100% of the time?', 'Who snores: a, b | c.d?', '¿Quién ronca más? 🐶']);
  assert.equal(asks.length, 3, 'blanks and repeats go');
  registerDecks([ownPackDeck('m-ask', 'My mix', keys, asks)]);
  const ids = pickGameQuestions(['m-ask', 'Desserts', 'Dogs', 'Cats']);
  assert.equal(ids.length, 24);
  const mine = ids.filter((i) => i.startsWith('m-ask.'));
  assert.equal(mine.length, 6, 'still 2 per round');
  const again = pickGameQuestions(['m-ask', 'Desserts', 'Dogs', 'Cats'], ids);
  for (const game of [ids, again]) assert.equal(game.filter((i) => asks.includes(getQuestion(i).pick)).length, 3, 'every written question is asked, every game');
  const unpaid = pickGameQuestions(['m-ask'], [], 8, false);
  assert.ok(!unpaid.some((i) => asks.includes(getQuestion(i).pick)), 'not without paying');
  const host = mine.map(getQuestion);
  unregisterDeck('m-ask');
  assert.deepEqual(mine.map(getQuestion).map((q) => [q.pick, q.guess, q.tier, q.options]), host.map((q) => [q.pick, q.guess, q.tier, q.options]), 'a guest sees the same');
  assert.equal(getQuestion('m-ask.q0:a,b,c,d:%E0%A4%A').id, 'm-ask.q0:a,b,c,d:%E0%A4%A', 'broken text does not crash');

  assert.equal(askGuess('What would you order?'), 'What would {name} order?');
  assert.equal(askGuess('Do you like it?'), 'Does {name} like it?');
  assert.equal(askGuess("What's your comfort food?"), "What's {name}'s comfort food?");
  assert.equal(askGuess('If you could keep one, which?'), 'If {name} could keep one, which?');
  assert.equal(askGuess('What do you eat when you cry?'), "{name}'s pick: What do you eat when you cry?");
  assert.equal(askGuess('Who would survive a zombie attack?'), "{name}'s pick: Who would survive a zombie attack?");
  assert.equal(askGuess('Which would make you cry?'), "{name}'s pick: Which would make you cry?");
});

test('a photo deck asks the questions its owner wrote', () => {
  const items = Array.from({ length: 5 }, (_, i) => [`p${i + 1}`, `Photo ${i + 1}`, `https://x.test/p${i + 1}.jpg`] as const);
  registerDecks([{ id: 'c-ask', name: 'Our Friends', look: 'photo', items, prompts: CUSTOM_PROMPTS, asks: ['Who is always late?'] }]);
  // Photo decks come with 4cast+, so the own pack switch does not touch them.
  const ids = pickGameQuestions(['c-ask'], [], 8, false);
  const q = ids.map(getQuestion).find((x) => x.pick === 'Who is always late?');
  assert.equal(q?.category, 'Our Friends');
  assert.ok(q?.options.every((o) => o.kind === 'image' && o.uri?.startsWith('https://x.test/')));
  unregisterDeck('c-ask');
});

test('the picker rows hold every category once', () => {
  assert.deepEqual(MOODS.flatMap((m) => m.categories).sort(), [...CATEGORIES].sort());
});

test('a paid category is free each week, and Holidays around New Year', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 400; i++) {
    const day = new Date(2027, 0, 4 + i);
    const c = freeThisWeek(day);
    assert.ok(packOf(c), c);
    // From Monday to Sunday nothing changes, unless a holiday starts or ends.
    if (day.getDay() !== 1 && ![11, 0, 1].includes(day.getMonth())) assert.equal(c, freeThisWeek(new Date(2027, 0, 3 + i)));
    seen.add(c);
  }
  assert.ok(seen.size > 50, 'a year without repeats');
  assert.equal(freeThisWeek(new Date(2026, 11, 25)), 'Holidays');
  assert.equal(freeThisWeek(new Date(2027, 1, 14)), 'Flowers');
});

test('one game never asks nearly the same question twice, and one category can fill it', () => {
  for (let i = 0; i < 60; i++) {
    const topics = pickGameQuestions().map((id) => promptKey(id).replace(/2$/, ''));
    assert.equal(new Set(topics).size, 24);
  }
  // The newer ones have half as many questions and top up from their row.
  for (const c of CATEGORIES.filter((x) => !MORE.some((m) => m.deck.name === x))) {
    const own = pickGameQuestions([c]);
    const decks = new Set(DECKS.filter((d) => d.name === c || d.group === c).map((d) => d.name));
    assert.ok(own.every((id) => decks.has(getQuestion(id).category)), c);
  }
});

test('every question is translated and keeps the name', () => {
  for (const [lang, decks] of Object.entries(DECK_TEXT)) {
    for (const d of DECKS) {
      for (const p of d.prompts) {
        const [pick, guess] = decks[d.id]?.prompts[p.id] ?? [];
        assert.ok(pick && guess?.includes('{name}'), `${lang} ${d.id}.${p.id}`);
      }
    }
  }
});

test('options have different names in every language', () => {
  for (const [lang, decks] of Object.entries(DECK_TEXT)) {
    for (const { deck } of MORE) {
      const names = Object.values(decks[deck.id]!.items);
      assert.equal(new Set(names).size, deck.items.length, `${lang} ${deck.id}`);
    }
  }
});

test('every row and pack name is translated', () => {
  for (const lang of ['es', 'pt', 'fr', 'de']) {
    const ui = readFileSync(new URL(`../src/i18n/ui.${lang}.ts`, import.meta.url), 'utf8');
    for (const name of [...MOODS.map((m) => m.name), ...PACKS.map((p) => p.name)]) assert.ok(ui.includes(`"${name}":`), `${lang} ${name}`);
  }
});

test('every deck is in one row of the picker', () => {
  for (const d of DECKS) assert.equal(MOODS.filter((m) => m.categories.includes(d.name) || (!!d.group && m.categories.includes(d.group))).length > 0, true, d.id);
});
