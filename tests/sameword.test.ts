import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRoom, joinRoom } from '../src/game/engine.ts';
import { makeMove, startPlay, tickPlay } from '../src/game/play.ts';
import { dataOf, groupsFor, keyOf, pointsOn, sameWord as rules, type Try } from '../src/games/sameword/rules.ts';

const av = { emoji: 'A', color: '#f00' };
function started(n: number, turn = 0) {
  const r = createRoom('ABCD', 'p0', 'P0', av, 'party', 'sameword');
  for (let i = 1; i < n; i++) joinRoom(r, `p${i}`, `P${i}`, av);
  startPlay(rules, r, 'p0', { turn }, 0);
  return r;
}
type Room = ReturnType<typeof started>;
const late = (r: Room) => tickPlay(rules, r, r.state.phaseEndsAt + 1000);
const say = (r: Room, id: string, word: unknown) => makeMove(rules, r, id, r.state.step!, word, r.state.phaseStartedAt);
const tries = (r: Room, id: string) => (r.mine[id] as { tries: Try[] }).tries;

test('capitals, accents, spaces, hyphens and a last s do not matter, but spelling does', () => {
  for (const [a, b] of [['Ski trip', 'ski-trips'], ['Café', 'CAFE'], ['Straße', 'strasse'], ['Beach!', 'beach'], ['sk8', 'SK8s']] as const) assert.equal(keyOf(a), keyOf(b));
  assert.notEqual(keyOf('vacation'), keyOf('vacatoin'));
  assert.equal(keyOf('s'), 's');
});

test('everyone is in one group, and nobody meets the same partner twice in 4, 6 and 8', () => {
  for (let n = 2; n <= 8; n++) {
    const ids = Array.from({ length: n }, (_, i) => `p${i}`);
    for (const turn of [0, 5, 999]) {
      const met = new Set<string>();
      for (let r = 0; r < 3; r++) {
        const groups = groupsFor(ids, turn + r);
        assert.deepEqual(groups.flat().sort(), ids);
        assert.ok(groups.every((g) => g.length === 2 || (g.length === 3 && n % 2)));
        for (const g of groups) {
          const pair = [...g].sort().join();
          if (n > 3 && n % 2 === 0) assert.ok(!met.has(pair), `${n}: ${pair}`);
          met.add(pair);
        }
      }
    }
  }
});

test('fewer tries score more', () => {
  assert.deepEqual([1, 2, 3, 10, null].map(pointsOn), [15, 10, 9, 2, 0]);
});

test('only the partners see their words until the round ends', () => {
  const r = started(4);
  late(r);
  const [[a, b], [c, d]] = dataOf(r.state).groups as [[string, string], [string, string]];
  say(r, a, 'Beach');
  assert.equal(r.mine[b], undefined, 'nothing before both have typed');
  say(r, b, ' ski   trip ');
  say(r, c, 'Pizza');
  say(r, d, 'pizzas');
  assert.equal(r.state.phase, 'show');
  assert.deepEqual(tries(r, b)[0]!.words, { [a]: 'Beach', [b]: 'ski trip' });
  assert.doesNotMatch(JSON.stringify([r.state.data, r.mine[c]]), /Beach|ski/);
  assert.deepEqual(dataOf(r.state).solved, [null, 1]);
  late(r);
  // The pair that matched has nothing more to do.
  assert.throws(() => say(r, c, 'more'), /not your turn/);
  assert.throws(() => say(r, a, 'Ski-trips'), /already used/);
  assert.throws(() => say(r, a, ' ?! '), /Type a word/);
  assert.throws(() => say(r, a, 'x'.repeat(25)), /too long/);
  say(r, a, 'winter');
  say(r, b, 'WINTERS');
  late(r);
  assert.equal(r.state.phase, 'answer');
  assert.equal(dataOf(r.state).rounds[0]!.tries[0]!.length, 2);
  const score = Object.fromEntries(r.state.players.map((p) => [p.id, p.score]));
  assert.deepEqual([score[a], score[b], score[c], score[d]], [10, 10, 15, 15]);
});

test('running out of time uses up a try, hides the word that was typed, and allows it again', () => {
  const r = started(2);
  late(r);
  say(r, 'p0', 'beach');
  late(r);
  assert.deepEqual(tries(r, 'p0'), [{ words: {}, late: ['p1'] }]);
  late(r);
  assert.equal(r.state.step, '1:2:type');
  say(r, 'p0', 'beach');
  say(r, 'p1', 'beach');
  assert.deepEqual(dataOf(r.state).solved, [2]);
});

test('three have to match all together', () => {
  const r = started(3);
  late(r);
  ['sun', 'sun', 'moon'].forEach((w, i) => say(r, `p${i}`, w));
  assert.deepEqual(dataOf(r.state).solved, [null]);
});

test('a round stops after ten tries, and three rounds end the game', () => {
  const r = started(2);
  const steps: string[] = [];
  while (r.state.status === 'playing') {
    steps.push(r.state.phase!);
    late(r);
  }
  assert.equal(steps.filter((p) => p === 'type').length, 30);
  assert.equal(steps.filter((p) => p === 'answer').length, 3);
  assert.ok(!steps.includes('leaderboard'), 'two on the same side have nothing to rank');
  assert.equal(r.state.players[0]!.score, 0);
});

test('someone whose partner is gone waits for the next round', () => {
  const r = started(4);
  late(r);
  const [[a, b], [c, d]] = dataOf(r.state).groups as [[string, string], [string, string]];
  r.state.players.find((p) => p.id === b)!.away = true;
  say(r, a, 'one');
  say(r, c, 'two');
  say(r, d, 'three');
  late(r);
  late(r);
  assert.deepEqual([...r.state.movers!].sort(), [c, d].sort());
  say(r, c, 'four');
  say(r, d, 'four');
  late(r);
  assert.equal(r.state.phase, 'answer');
  late(r);
  late(r);
  assert.deepEqual(dataOf(r.state).groups.map((g) => g.length), [3], 'who is left plays on together');
});
