import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RELATIONS, wordsFor } from '../src/i18n/relations.ts';

test('under 13s never see dating words on the home screen', () => {
  for (const lang of Object.keys(RELATIONS) as (keyof typeof RELATIONS)[]) {
    const all = wordsFor(lang, false);
    const kid = wordsFor(lang, true);
    assert.deepEqual(all, RELATIONS[lang].words);
    assert.ok(!kid.includes(all[0]!) && !kid.includes(all[1]!), lang);
    assert.ok(kid.length >= 15, lang);
    assert.ok(!kid.some((w) => /crush/i.test(w)), lang);
  }
  assert.ok(wordsFor('de', true).includes('deinen besten Freund'));
});
