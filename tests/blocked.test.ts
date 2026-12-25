import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isBlocked } from '../src/game/blocked.ts';
import { DECKS } from '../src/game/decks.ts';
import { DECKS_DE } from '../src/i18n/decks.de.ts';
import { DECKS_ES } from '../src/i18n/decks.es.ts';
import { DECKS_FR } from '../src/i18n/decks.fr.ts';
import { DECKS_PT } from '../src/i18n/decks.pt.ts';

test('blocks clear cases, also when they are disguised', () => {
  for (const text of ['Fuck', 'motherfuckers', 'f u c k you', 'f.u.c.k', 'fuuuuck', 'sh!t', 'pu55y', 'Hijo de Puta', 'Arschloch!', 'enculé', 'Who has the big tits?']) assert.ok(isBlocked(text), text);
});

test('leaves ordinary names, labels and questions alone', () => {
  for (const text of ['', 'Dick', 'Scunthorpe', 'Cassandra', 'Maine Coon', 'Zu dick?', 'Negro', 'cocktail', 'shiitake', 'Essex', 'Class of 2024', '455', 'Who would survive a zombie attack?', 'Really!!', '😀', '日本', 'Qui pédale le plus vite ?', 'O que ele pede?'])
    assert.ok(!isBlocked(text), text);
});

test('our own words in every language pass', () => {
  const strings = (x: unknown): string[] => (typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : []);
  assert.deepEqual(strings([DECKS, DECKS_DE, DECKS_ES, DECKS_FR, DECKS_PT]).filter(isBlocked), []);
});
