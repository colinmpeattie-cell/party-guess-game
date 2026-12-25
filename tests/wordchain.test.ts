import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRoom, joinRoom } from '../src/game/engine.ts';
import { makeMove, startPlay, tickPlay } from '../src/game/play.ts';
import { isBlocked } from '../src/game/blocked.ts';
import { openGames, roomGames } from '../src/games/list.ts';
import { applyLang } from '../src/i18n/core.ts';
import { CHAINS, chooseChains, played } from '../src/games/wordchain/chains.ts';
import { WORDS, dataOf, wordChain as rules, wordFrom } from '../src/games/wordchain/rules.ts';

const av = { emoji: 'A', color: '#f00' };
/** Plays chains 0 to 3, and side 0 starts. */
function started(n: number) {
  const r = createRoom('ABCD', 'p0', 'P0', av, 'party', 'wordchain');
  for (let i = 1; i < n; i++) joinRoom(r, `p${i}`, `P${i}`, av);
  startPlay(rules, r, 'p0', { chains: [0, 1, 2, 3], first: 0 }, 0);
  return r;
}
type Room = ReturnType<typeof started>;
const late = (r: Room) => tickPlay(rules, r, r.state.phaseEndsAt + 1000);
const wordNow = (r: Room) => CHAINS[dataOf(r.state).chain]![dataOf(r.state).at]!;
/** Waits for the next turn, then answers it. */
function answer(r: Room, right: boolean) {
  while (r.state.status === 'playing' && r.state.phase !== 'turn') late(r);
  if (r.state.status !== 'playing') return;
  makeMove(rules, r, r.state.movers![0]!, r.state.step!, right ? wordNow(r) : 'X', r.state.phaseStartedAt);
}

test('at least 60 chains of 7 different words, and the database has the same ones', () => {
  assert.ok(CHAINS.length >= 60);
  const sql = readFileSync(new URL('../supabase/games/wordchain.sql', import.meta.url), 'utf8');
  assert.deepEqual([...sql.matchAll(/^ {2}\((\d+), '([A-Z ]+)'\)/gm)].map((m) => [Number(m[1]), m[2]]), CHAINS.map((c, i) => [i, c.join(' ')]));
  for (const c of CHAINS) {
    assert.equal(c.length, WORDS);
    assert.equal(new Set(c).size, WORDS, c.join(' '));
    for (const w of c) assert.match(w, /^[A-Z]{2,8}$/);
    assert.ok(!isBlocked(c.join(' ')));
  }
});

test('a game never has a word twice, and skips chains played lately', () => {
  for (let i = 0; i < 200; i++) {
    const first = chooseChains();
    assert.equal(first.length, 4);
    const words = first.flatMap((c) => CHAINS[c]!);
    assert.equal(new Set(words).size, words.length);
    const again = chooseChains(played(first));
    assert.ok(!first.slice(0, 3).some((c) => again.includes(c)));
  }
  // Also once every chain has been played.
  const all = CHAINS.map((_, i) => `wordchain/${i}`);
  assert.equal(chooseChains(all).length, 4);
});

test('the whole word or only the missing letters both work', () => {
  assert.equal(wordFrom('', 'F___'), 'F');
  assert.equal(wordFrom('f', 'F___'), 'F');
  assert.equal(wordFrom('fire', 'F___'), 'FIRE');
  assert.equal(wordFrom('ire', 'F___'), 'FIRE');
  assert.equal(wordFrom('Fi-re!', 'FI__'), 'FIRE');
  assert.equal(wordFrom('pepper', 'P_____'), 'PEPPER');
  assert.equal(wordFrom('fireman', 'F___'), 'FIRE');
});

test('no phone sees a hidden letter', () => {
  const r = started(2);
  assert.deepEqual(dataOf(r.state).words, ['CAMP', 'F___', 'W___', 'O__', 'S___', 'W___', 'W__']);
  assert.ok(!JSON.stringify([r.state, r.mine]).includes('FIRE'));
  assert.ok(!JSON.stringify(r.state).includes('chains'));
});

test('right goes on, wrong opens a letter and passes the turn', () => {
  const r = started(2);
  answer(r, true);
  assert.deepEqual(dataOf(r.state).score, [1, 0]);
  assert.deepEqual(r.state.players.map((p) => p.score), [1, 0]);
  late(r);
  assert.deepEqual(r.state.movers, ['p0'], 'the same side again');
  assert.throws(() => makeMove(rules, r, 'p1', r.state.step!, 'WORK', r.state.phaseStartedAt), /not your turn/);
  assert.throws(() => makeMove(rules, r, 'p0', r.state.step!, 'work', r.state.phaseStartedAt), /Bad choice/);
  answer(r, false);
  assert.equal(dataOf(r.state).words[2], 'WO__');
  late(r);
  assert.deepEqual(r.state.movers, ['p1']);
  late(r);
  assert.deepEqual(dataOf(r.state).last, { guess: null, right: false, lost: false }, 'out of time counts as wrong');
  assert.equal(dataOf(r.state).words[2], 'WOR_');
  answer(r, false);
  assert.deepEqual([dataOf(r.state).words[2], dataOf(r.state).last!.lost, dataOf(r.state).owners[2]], ['WORK', true, null]);
  late(r);
  assert.deepEqual([r.state.movers, dataOf(r.state).at], [['p1'], 3], 'the next word goes to the other side');
});

test('teams take every other player, and teammates take turns', () => {
  const r = started(5);
  assert.deepEqual(dataOf(r.state).sides, [['p0', 'p2', 'p4'], ['p1', 'p3']]);
  const typists: string[] = [];
  for (const right of [true, true, true, false, true, false]) {
    answer(r, right);
    typists.push(dataOf(r.state).typist!);
  }
  assert.deepEqual(typists, ['p0', 'p2', 'p4', 'p0', 'p1', 'p3']);
  assert.deepEqual(r.state.players.map((p) => p.score), [3, 1, 3, 1, 3]);
});

test('three chains with a board after the first two, and the sides take turns starting', () => {
  const r = started(2);
  const seen: string[] = [];
  const starts: number[] = [];
  while (r.state.status === 'playing') {
    seen.push(r.state.phase!);
    if (r.state.phase === 'reveal') starts.push(dataOf(r.state).side);
    if (r.state.phase === 'turn') answer(r, true);
    else late(r);
  }
  assert.deepEqual(starts, [0, 1, 0]);
  assert.equal(seen.filter((p) => p === 'leaderboard').length, 2);
  assert.deepEqual(dataOf(r.state).score, [12, 6]);
});

test('a tie gets a fourth chain, and its first solved word wins', () => {
  const r = started(2);
  // Side 0 solves the first chain and side 1 the second. Nobody gets a word of the third.
  while (dataOf(r.state).chain < 3) {
    if (r.state.phase === 'turn') answer(r, dataOf(r.state).chain < 2);
    else late(r);
  }
  assert.deepEqual(dataOf(r.state).score, [6, 6]);
  assert.equal(dataOf(r.state).side, 1);
  answer(r, false);
  answer(r, true);
  late(r);
  assert.equal(r.state.status, 'finished');
  assert.deepEqual(dataOf(r.state).score, [7, 6]);
});

test('hidden from players under 13 and from languages without chains', () => {
  const has = () => [roomGames(false), openGames()].every((l) => l.some((g) => g.id === 'wordchain'));
  assert.ok(has());
  assert.ok(![...roomGames(true), ...openGames(true)].some((g) => g.id === 'wordchain'));
  applyLang('de');
  assert.ok(!has());
  applyLang('en');
});
