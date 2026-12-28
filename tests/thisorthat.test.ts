import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRoom, joinRoom, playAgain } from '../src/game/engine.ts';
import { makeMove, startPlay, tickPlay } from '../src/game/play.ts';
import { GROWN_UP, KID_DECKS, optionArt, setOptionsOff } from '../src/game/content.ts';
import { PAIRS, PAIRS_PER_ROUND, dataOf, pointsFor, thisOrThat as rules, type Side } from '../src/games/thisorthat/rules.ts';
import { ROUNDS_OF_PAIRS, choosePairs, sidesOf } from '../src/games/thisorthat/pairs.ts';

const av = { emoji: 'A', color: '#f00' };
function started(n: number) {
  const r = createRoom('ABCD', 'p0', 'P0', av, 'party', 'thisorthat');
  for (let i = 1; i < n; i++) joinRoom(r, `p${i}`, `P${i}`, av);
  startPlay(rules, r, 'p0', { pairs: choosePairs() }, 0);
  return r;
}
const late = (r: ReturnType<typeof started>) => tickPlay(rules, r, r.state.phaseEndsAt + 1000);
const picks = (...sides: Side[]) => ({ picks: Object.fromEntries(sides.map((x, i) => [`p${i}`, x])) });

test('every pair is two different pictures we have, once, and fine for every age', () => {
  const all = ROUNDS_OF_PAIRS.flat();
  assert.ok(all.length >= 150, String(all.length));
  assert.equal(new Set(all.map((p) => sidesOf(p).sort().join('|'))).size, all.length);
  const kids = new Set(KID_DECKS.flatMap((d) => d.items.map((i) => `${d.id}/${i[0]}`)));
  for (const p of all) {
    const [a, b] = sidesOf(p);
    assert.notEqual(a, b);
    for (const k of [a, b]) {
      assert.ok(optionArt(k), k);
      if (!k.startsWith('datenight/')) assert.ok(kids.has(k), k);
      else assert.doesNotMatch(k, /wine|rooftop|candlelit/);
      assert.doesNotMatch(k, /thanksgiving|july4|superbowl/);
    }
  }
  assert.ok(GROWN_UP.includes('Date night'));
});

test('a game never shows a picture twice, and skips pairs seen lately and pictures switched off', () => {
  for (let i = 0; i < 100; i++) {
    const first = choosePairs();
    assert.equal(first.length, PAIRS);
    assert.equal(new Set(first.flatMap(sidesOf)).size, PAIRS * 2);
    const key = (p: string) => sidesOf(p).sort().join('|');
    const again = new Set(choosePairs(first).map(key));
    assert.ok(!first.some((p) => again.has(key(p))));
  }
  setOptionsOff(['powers/time']);
  for (let i = 0; i < 50; i++) assert.ok(!choosePairs().some((p) => p.includes('powers/time')));
  setOptionsOff([]);
});

test('a room with someone under 13 gets full rounds without date nights', () => {
  for (let i = 0; i < 100; i++) {
    const pairs = choosePairs([], true);
    assert.equal(pairs.length, PAIRS);
    assert.ok(!pairs.some((p) => /datenight|valentines/.test(p)));
    assert.ok(pairs.flatMap(sidesOf).every((k) => KID_DECKS.some((d) => d.items.some((i) => `${d.id}/${i[0]}` === k))));
  }
});

test('an exact split scores by round, and one off counts only when five or more picked', () => {
  assert.deepEqual([1, 2, 3].map((r) => pointsFor(2, picks(0, 0, 1), r)), [1000, 2000, 3000]);
  assert.equal(pointsFor(1, picks(0, 0, 1), 1), 0);
  assert.equal(pointsFor(3, picks(0, 0, 1, 1), 1), 0);
  assert.deepEqual([1, 2, 3].map((r) => pointsFor(3, picks(0, 0, 1, 1, 1), r)), [300, 600, 900]);
  assert.equal(pointsFor(4, picks(0, 0, 1, 1, 1), 1), 0);
});

test('picks stay secret until the reveal, and a step ends once everyone is done', () => {
  const r = started(3);
  late(r);
  assert.equal(r.state.phase, 'pick');
  makeMove(rules, r, 'p0', '0:pick', 0, r.state.phaseStartedAt);
  assert.throws(() => makeMove(rules, r, 'p0', '0:pick', 1, r.state.phaseStartedAt), /Already locked/);
  assert.throws(() => makeMove(rules, r, 'p1', '0:pick', 2, r.state.phaseStartedAt), /Bad choice/);
  assert.deepEqual(r.state.done, ['p0']);
  makeMove(rules, r, 'p1', '0:pick', 0, r.state.phaseStartedAt);
  makeMove(rules, r, 'p2', '0:pick', 1, r.state.phaseStartedAt);
  assert.equal(r.state.phase, 'guess');
  assert.deepEqual(dataOf(r.state).results, [], 'nothing about who picked what');
  assert.deepEqual(r.mine.p2, { pick: 1 });
  makeMove(rules, r, 'p0', '0:guess', 2, r.state.phaseStartedAt);
  makeMove(rules, r, 'p1', '0:guess', 3, r.state.phaseStartedAt);
  late(r);
  assert.equal(r.state.phase, 'answer');
  assert.deepEqual(r.state.players.map((p) => p.score), [1000, 0, 0]);
  assert.deepEqual(dataOf(r.state).results[0]!.picks, { p0: 0, p1: 0, p2: 1 });
});

test('someone too slow to pick can still guess, and a pair with one pick is skipped', () => {
  const r = started(3);
  late(r);
  makeMove(rules, r, 'p0', '0:pick', 0, r.state.phaseStartedAt);
  makeMove(rules, r, 'p1', '0:pick', 1, r.state.phaseStartedAt);
  late(r);
  assert.deepEqual(dataOf(r.state).voters, ['p0', 'p1']);
  makeMove(rules, r, 'p2', '0:guess', 1, r.state.phaseStartedAt);
  late(r);
  assert.equal(r.state.players[2]!.score, 1000);
  late(r);
  makeMove(rules, r, 'p0', '1:pick', 0, r.state.phaseStartedAt);
  late(r);
  assert.equal(r.state.phase, 'answer', 'no guessing step');
  assert.equal(r.state.players[2]!.streak, 1, 'and no streak lost');
});

test('three rounds of six, with a leaderboard after the first two', () => {
  const r = started(2);
  const seen: string[] = [];
  while (r.state.status === 'playing') {
    seen.push(r.state.phase!);
    assert.equal(r.state.round, Math.floor(dataOf(r.state).at / PAIRS_PER_ROUND) + 1);
    if (r.state.movers?.length !== 0) for (const id of ['p0', 'p1']) makeMove(rules, r, id, r.state.step!, 1, r.state.phaseStartedAt);
    else late(r);
  }
  assert.equal(seen.filter((p) => p === 'answer').length, 18);
  assert.equal(seen.filter((p) => p === 'reveal').length, 3);
  assert.equal(seen.filter((p) => p === 'leaderboard').length, 2);
  assert.equal(r.state.status, 'finished');
  playAgain(r, 'p0');
  assert.equal(r.state.data, null);
  assert.equal(r.state.game, 'thisorthat');
});
