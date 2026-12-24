import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bestAtKnowing } from '../src/game/highlights.ts';
import { CUSTOM_PROMPTS, coverDeck, getQuestion, registerDecks, setHidden } from '../src/game/content.ts';
import type { Deck } from '../src/game/decks.ts';
import type { Player, RoomState, RoundQuestion } from '../src/game/types.ts';

const player = (id: string, rank: number) => ({ id, name: id, rank, seat: rank, score: 0 }) as unknown as Player;
const asked = (idx: number, right: Record<string, boolean>) =>
  ({ round: 1, idx, driverId: 'me', dropped: false, results: Object.fromEntries(Object.entries(right).map(([k, correct]) => [k, { choice: 0, correct, points: 0 }])) }) as unknown as RoundQuestion;
const room = (questions: RoundQuestion[]) => ({ players: [player('me', 1), player('ana', 2), player('dev', 3)], questions }) as unknown as RoomState;

test('the best at knowing you is whoever guessed you right most often', () => {
  const best = bestAtKnowing(room([asked(0, { ana: true, dev: true }), asked(1, { ana: false, dev: true })]), 'me');
  assert.equal(best?.player.id, 'dev');
  assert.equal(best?.pct, 100);
});

test('a tie goes to the better placed player', () => {
  assert.equal(bestAtKnowing(room([asked(0, { ana: true, dev: true })]), 'me')?.player.id, 'ana');
});

test('nobody is best when nobody guessed you right', () => {
  assert.equal(bestAtKnowing(room([asked(0, { ana: false, dev: false })]), 'me'), null);
  assert.equal(bestAtKnowing(room([]), 'me'), null);
});

test('a hidden photo deck keeps its questions but shows no photo, label or name', () => {
  const deck: Deck = { id: 'c-hidden1', name: 'Rude name', look: 'photo', prompts: CUSTOM_PROMPTS, items: [1, 2, 3, 4].map((n) => [`p${n}`, `rude ${n}`, `https://x/${n}.jpg`] as const) };
  registerDecks([coverDeck(deck)]);
  const q = getQuestion('c-hidden1.a:p1,p2,p3,p4');
  assert.equal(q.options.length, 4);
  assert.doesNotMatch(JSON.stringify(q), /rude|https/i);
});

test('typed questions carry their maker, and hiding the pack or the maker covers the text', () => {
  const id = (deck: string, maker: string) => `${deck}.q0:dogs/pug,dogs/beagle,dogs/husky,dogs/corgi:${encodeURIComponent('Rude: who?')}${maker && `:${maker}`}`;
  assert.match(getQuestion(id('m-theirs1', 'maker-1')).guess, /Rude: who\?/);
  setHidden({ decks: ['m-theirs1'], makers: ['maker-2'] });
  for (const q of [id('m-theirs1', ''), id('m-theirs1', 'maker-1'), id('m-other11', 'maker-2')]) {
    assert.equal(getQuestion(q).options.length, 4);
    assert.doesNotMatch(JSON.stringify({ ...getQuestion(q), id: '' }), /rude/i);
  }
  assert.match(getQuestion(id('m-other11', 'maker-1')).pick, /Rude/);
  setHidden({ decks: [], makers: [] });
});
