import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRoom, joinRoom, playAgain } from '../src/game/engine.ts';
import { makeMove, startPlay, tickPlay } from '../src/game/play.ts';
import { ASK_MS, COUNT_MS, dataOf, myNumber as rules, needsLine, turnsEach } from '../src/games/mynumber/rules.ts';
import { nextHold, type Hold, type Pull } from '../src/games/mynumber/hold.ts';

const av = { emoji: 'A', color: '#f00' };
function started(n: number, spin = 0) {
  const r = createRoom('ABCD', 'p0', 'P0', av, 'party', 'mynumber');
  for (let i = 1; i < n; i++) joinRoom(r, `p${i}`, `P${i}`, av);
  startPlay(rules, r, 'p0', { spin }, 0);
  return r;
}
type Room = ReturnType<typeof started>;
const late = (r: Room) => tickPlay(rules, r, r.state.phaseEndsAt + 1000);
const act = (r: Room, id: string, move: unknown) => makeMove(rules, r, id, r.state.step!, move, r.state.phaseStartedAt);
const secret = (r: Room) => (r.hidden as { numbers: number[] }).numbers[dataOf(r.state).at]!;

test('everyone gets as many turns, in seat order from whoever goes first', () => {
  assert.deepEqual([2, 3, 4, 5, 8].map(turnsEach), [3, 2, 2, 1, 1]);
  assert.deepEqual(dataOf(started(3, 4).state).turns, ['p1', 'p2', 'p0', 'p1', 'p2', 'p0']);
  assert.equal(dataOf(started(2).state).turns.length, 6);
  assert.equal(dataOf(started(8).state).turns.length, 8);
  for (const spin of [-1, 1.5, '1', null, 10_000]) assert.throws(() => started(2, spin as number), /Bad choice/);
});

test('numbers are 1 to 100 and never repeat in a game', () => {
  for (let i = 0; i < 300; i++) {
    const { numbers } = started(8).hidden as { numbers: number[] };
    assert.equal(new Set(numbers).size, 8);
    assert.ok(numbers.every((n) => Number.isInteger(n) && n >= 1 && n <= 100));
  }
});

test('nobody gets the number before Ready, and it is taken back before the guess', () => {
  const r = started(3);
  assert.deepEqual(r.mine, {});
  assert.throws(() => act(r, 'p1', true), /not your turn/);
  assert.throws(() => act(r, 'p0', 5), /Bad choice/);
  act(r, 'p0', true);
  assert.equal(r.state.phase, 'ask');
  assert.equal(r.state.phaseEndsAt - r.state.phaseStartedAt, COUNT_MS + ASK_MS);
  const number = secret(r);
  assert.deepEqual(r.mine, { p0: { number }, p1: { number }, p2: { number } });
  assert.equal(JSON.stringify(r.state.data).includes('number'), false);
  act(r, 'p0', true);
  assert.equal(r.state.phase, 'guess');
  assert.deepEqual(r.mine, {});
  for (const bad of [0, 101, 2.5, true, '7', null]) assert.throws(() => act(r, 'p0', bad), /Bad choice/);
  act(r, 'p0', number);
  assert.deepEqual(dataOf(r.state).results, [{ number, guess: number, off: 0 }]);
  assert.deepEqual(r.state.players.map((p) => p.score), [100, 0, 0]);
});

test('the further off, the fewer points, and no guess is 50 off', () => {
  const r = started(2);
  act(r, 'p0', true);
  late(r);
  assert.equal(r.state.phase, 'guess', 'the minute ran out');
  const number = secret(r);
  act(r, 'p0', number > 50 ? number - 7 : number + 7);
  assert.equal(r.state.players[0]!.score, 93);
  late(r);
  late(r);
  assert.equal(r.state.phase, 'answer', 'never tapped Ready');
  assert.deepEqual({ ...dataOf(r.state).results[1]!, number: 0 }, { number: 0, guess: null, off: 50 });
  assert.equal(r.state.players[1]!.score, 50);
});

test('a leaderboard after each time around but the last, then the results', () => {
  for (const [n, boards] of [[2, 2], [4, 1], [6, 0]] as const) {
    const r = started(n);
    const seen: string[] = [];
    while (r.state.status === 'playing') {
      seen.push(r.state.phase!);
      if (r.state.phase === 'leaderboard') assert.ok(r.state.players.every((p) => p.lastDelta > 0));
      late(r);
    }
    assert.equal(seen.filter((p) => p === 'leaderboard').length, boards);
    assert.equal(seen.filter((p) => p === 'answer').length, n * turnsEach(n));
    playAgain(r, 'p0');
    assert.equal(r.hidden, null);
  }
});

test('numbers that read as another one upside down get a line', () => {
  assert.deepEqual([6, 9, 66, 68, 90, 100, 8, 11, 47, 69].filter(needsLine), [6, 9, 66, 68, 90, 69]);
});

test('the number turns with the phone, and hides when someone looks at it', () => {
  const hold = (pull: Pull, was: Hold | null = null) => {
    let h = was;
    for (let i = 0; i < 20; i++) h = nextHold(h, pull);
    return h!;
  };
  const upright = hold({ x: 0, y: -1, z: 0.1 });
  assert.deepEqual([upright.turn, upright.faceUp], [0, false]);
  assert.equal(hold({ x: 1, y: 0, z: 0 }).turn, 270);
  assert.equal(hold({ x: -1, y: 0, z: 0 }).turn, 90);
  assert.equal(hold({ x: 0, y: 1, z: 0 }).turn, 180);
  // At a slant it keeps the way it had.
  assert.equal(hold({ x: 0.7, y: -0.7, z: 0 }, upright).turn, 0);
  // It hides on the first reading, and needs more than one to come back.
  const looking = nextHold(upright, { x: 0, y: -0.6, z: -0.8 });
  assert.equal(looking.faceUp, true);
  const down = hold({ x: 0, y: 0, z: -1 }, looking);
  assert.equal(nextHold(down, { x: 0, y: -1, z: 0 }).faceUp, true);
  assert.equal(hold({ x: 0, y: -1, z: 0 }, down).faceUp, false);
});
