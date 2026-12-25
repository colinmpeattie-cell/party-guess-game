import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRoom, joinRoom, playAgain } from '../src/game/engine.ts';
import { makeMove, startPlay, tickPlay } from '../src/game/play.ts';
import { KID_DECKS, optionArt, setOptionsOff } from '../src/game/content.ts';
import { DECKS } from '../src/game/decks.ts';
import { knowsCount } from '../src/game/highlights.ts';
import { PLACES, TOPICS, blindRanking as rules, dataOf, listOf, samePlaces } from '../src/games/blindranking/rules.ts';
import { chooseTopics } from '../src/games/blindranking/topics.ts';

const av = { emoji: 'A', color: '#f00' };
const TOPIC = ['pizza/a', 'pizza/b', 'pizza/c', 'pizza/d', 'pizza/e'];
function started(n: number) {
  const r = createRoom('ABCD', 'p0', 'P0', av, 'party', 'blindranking');
  for (let i = 1; i < n; i++) joinRoom(r, `p${i}`, `P${i}`, av);
  startPlay(rules, r, 'p0', { topics: [TOPIC, TOPIC, TOPIC] }, 0);
  return r;
}
type Room = ReturnType<typeof started>;
const late = (r: Room) => tickPlay(rules, r, r.state.phaseEndsAt + 1000);
const move = (r: Room, id: string, x: unknown) => makeMove(rules, r, id, r.state.step!, x, r.state.phaseStartedAt);
/** Each player places the five pictures in these places, from the topic card on. */
const place = (r: Room, ...orders: number[][]) => {
  late(r);
  for (let n = 0; n < PLACES; n++) orders.forEach((o, i) => move(r, `p${i}`, o[n]));
};

test('topics are three different decks of five pictures we have, and skip what is switched off or grown up', () => {
  const kids = new Set(KID_DECKS.flatMap((d) => d.items.map((i) => `${d.id}/${i[0]}`)));
  setOptionsOff(['pizza/pepperoni']);
  for (let i = 0; i < 200; i++) {
    const topics = chooseTopics([], i % 2 === 0);
    assert.equal(topics.length, TOPICS);
    const decks = topics.map((t) => t[0]!.split('/')[0]);
    assert.equal(new Set(decks).size, TOPICS);
    assert.ok(decks.filter((d) => DECKS.find((x) => x.id === d)!.group === 'Pets').length <= 1);
    for (const [n, t] of topics.entries()) {
      assert.equal(new Set(t).size, PLACES);
      for (const k of t) {
        assert.ok(optionArt(k), k);
        assert.equal(k.split('/')[0], decks[n]);
        assert.notEqual(k, 'pizza/pepperoni');
        if (i % 2 === 0) assert.ok(kids.has(k), k);
      }
    }
  }
  setOptionsOff([]);
});

test('the next games bring other topics', () => {
  const first = chooseTopics(['dogs/pug|dogs/husky', 'dogs.adopt:golden,pug']);
  const decks = (t: string[][]) => t.map((x) => x[0]!.split('/')[0]!);
  const second = chooseTopics(first.flat());
  assert.ok(!decks(second).some((d) => decks(first).includes(d)));
});

test('nobody gets a picture before its turn, or sees another list while placing', () => {
  const r = started(3);
  assert.equal(dataOf(r.state).topic, 'pizza');
  assert.deepEqual(dataOf(r.state).shown, []);
  late(r);
  assert.deepEqual(dataOf(r.state).shown, ['pizza/a']);
  move(r, 'p0', 2);
  assert.ok(!JSON.stringify(r.state).includes('pizza/b'));
  move(r, 'p1', 0);
  move(r, 'p2', 4);
  assert.equal(r.state.step, '0:1:place');
  assert.deepEqual(dataOf(r.state).lists, {});
  assert.deepEqual(listOf({ ...r.state, mine: r.mine.p0 }), [null, null, 0, null, null]);
  assert.throws(() => move(r, 'p0', 2), /Bad choice/);
  for (const bad of [5, -1, 1.5, '1', null]) assert.throws(() => move(r, 'p0', bad), /Bad choice/);
});

test('out of time puts the picture in the lowest open place', () => {
  const r = started(3);
  late(r);
  move(r, 'p0', 4);
  late(r);
  late(r);
  assert.deepEqual((r.mine.p0 as { list: unknown }).list, [null, null, null, 1, 0]);
  assert.deepEqual((r.mine.p1 as { list: unknown }).list, [null, null, null, 1, 0]);
});

test('voting: lists of who played, points, ties and the leaderboard', () => {
  const r = started(4);
  late(r);
  for (let n = 0; n < PLACES; n++) {
    for (const id of ['p0', 'p1', 'p2']) move(r, id, n);
    late(r);
  }
  assert.equal(r.state.phase, 'vote');
  assert.deepEqual(Object.keys(dataOf(r.state).lists).sort(), ['p0', 'p1', 'p2']);
  assert.throws(() => move(r, 'p0', 'p0'), /Bad choice/);
  assert.throws(() => move(r, 'p0', 'p3'), /Bad choice/);
  assert.throws(() => move(r, 'p0', 'toString'), /Bad choice/);
  move(r, 'p0', 'p1');
  move(r, 'p1', 'p0');
  move(r, 'p2', 'p1');
  move(r, 'p3', 'p1');
  assert.equal(r.state.phase, 'answer');
  assert.deepEqual(r.state.players.map((p) => p.score), [1, 3, 0, 0]);
  late(r);
  assert.equal(r.state.phase, 'leaderboard');
  late(r);
  assert.equal(r.state.step, '1:topic');
  assert.deepEqual(r.mine, {});
});

test('with fewer than two lists there is no vote', () => {
  const r = started(3);
  late(r);
  move(r, 'p0', 0);
  for (let n = 0; n < PLACES; n++) late(r);
  assert.equal(r.state.phase, 'answer');
  assert.deepEqual(r.state.players.map((p) => p.score), [0, 0, 0]);
});

test('two play as a team: a point each for every picture in the same place, out of 15', () => {
  const r = started(2);
  place(r, [0, 1, 2, 3, 4], [0, 1, 2, 4, 3]);
  assert.equal(r.state.phase, 'answer', 'no vote');
  assert.deepEqual(r.state.players.map((p) => p.score), [3, 3]);
  late(r);
  assert.equal(r.state.step, '1:topic', 'no leaderboard');
  place(r, [0, 1, 2, 3, 4], [0, 1, 2, 3, 4]);
  late(r);
  // One of the two is gone for a whole topic: nothing to compare.
  late(r);
  for (let n = 0; n < PLACES; n++) {
    move(r, 'p0', n);
    late(r);
  }
  assert.deepEqual(r.state.players.map((p) => p.score), [8, 8]);
  late(r);
  assert.equal(r.state.status, 'finished');
  assert.deepEqual(knowsCount(r.state, 'p0', 'p1'), { right: 8, total: 15 });
  assert.deepEqual(samePlaces([[0, 1, 2, 3, 4]]), []);
  playAgain(r, 'p0');
  assert.equal(r.hidden, null);
});
