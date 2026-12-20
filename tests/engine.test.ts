import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createRoom,
  joinRoom,
  startGame,
  lockPick,
  submitGuess,
  tick,
  driverFor,
  playAgain,
  GameError,
  type ServerRoom,
} from '../src/game/engine.ts';
import { pointsFor, GRACE_MS, REVEAL_MS, SELECTION_MS } from '../src/game/rules.ts';
import { calloutFor, knowsPct, roundRecap } from '../src/game/highlights.ts';

const av = { emoji: '🦊', color: '#f00' };
const ids24 = Array.from({ length: 24 }, (_, i) => `q${i}`);

function room(n: number, mode: 'party' | 'duos' = 'party'): ServerRoom {
  const r = createRoom('ABCD', 'p0', 'P0', av, mode);
  for (let i = 1; i < n; i++) joinRoom(r, `p${i}`, `P${i}`, av);
  return r;
}

/** Drivers lock choice 0 for every question in the current round. */
function lockAll(r: ServerRoom, now: number) {
  for (const q of r.state.questions.filter((x) => x.round === r.state.round)) {
    lockPick(r, q.driverId, q.round, q.idx, 0, now);
  }
}

test('scoring matches the design doc table', () => {
  assert.equal(pointsFor(0, 1, 0), 1000);
  assert.equal(pointsFor(8000, 1, 0), 500);
  assert.equal(pointsFor(0, 1, 5), 1611);
  assert.equal(pointsFor(0, 2, 0), 2000);
  assert.equal(pointsFor(0, 2, 5), 3221);
  assert.equal(pointsFor(0, 3, 0), 3000);
  assert.equal(pointsFor(0, 3, 5), 4832);
  assert.equal(pointsFor(0, 3, 9), 4832, 'streak caps at 5');
  assert.equal(pointsFor(99999, 3, 0), 1500, 'late answers floor at half');
});

test('mode player limits', () => {
  assert.throws(() => startGame(room(2), 'p0', ids24, 0), GameError);
  assert.throws(() => startGame(room(3, 'duos'), 'p0', ids24, 0), GameError);
  startGame(room(2, 'duos'), 'p0', ids24, 0);
  startGame(room(8), 'p0', ids24, 0);
  const full = room(8);
  assert.throws(() => joinRoom(full, 'p9', 'x', av), GameError);
});

test('driver rotation is balanced over the game', () => {
  for (let n = 2; n <= 8; n++) {
    const r = room(n, n === 2 ? 'duos' : 'party');
    const counts = new Map<string, number>();
    for (let round = 1; round <= 3; round++)
      for (let i = 0; i < 8; i++) {
        const d = driverFor(r.state.players, round, i);
        counts.set(d, (counts.get(d) ?? 0) + 1);
      }
    const c = [...counts.values()];
    assert.equal(counts.size, n);
    assert.ok(Math.max(...c) - Math.min(...c) <= 1, `n=${n}`);
  }
});

test('selection ends early once everyone locks, then reveal → guess', () => {
  const r = room(3);
  startGame(r, 'p0', ids24, 0);
  assert.equal(r.state.status, 'selecting');
  lockAll(r, 1000);
  assert.equal(r.state.status, 'playing');
  assert.equal(r.state.phase, 'reveal');
  assert.equal(r.state.qIndex, 0);
  tick(r, 1000 + REVEAL_MS);
  assert.equal(r.state.phase, 'guess');
});

test('unpicked questions are dropped after the minute', () => {
  const r = room(3);
  startGame(r, 'p0', ids24, 0);
  const mine = r.state.questions.filter((q) => q.round === 1 && q.driverId === 'p0');
  for (const q of mine) lockPick(r, 'p0', 1, q.idx, 2, 100);
  assert.equal(r.state.status, 'selecting');
  assert.ok(!tick(r, SELECTION_MS));
  assert.ok(tick(r, SELECTION_MS + GRACE_MS));
  const played = r.state.questions.filter((q) => q.round === 1 && !q.dropped);
  assert.equal(played.length, mine.length);
  assert.equal(r.state.qIndex, mine[0].idx);
});

test('guesses score by speed and streak; driver is neutral; all-guessed ends early', () => {
  const r = room(3);
  startGame(r, 'p0', ids24, 0);
  lockAll(r, 0);
  tick(r, REVEAL_MS); // guess phase starts at 2000
  const q = r.state.questions[0];
  assert.equal(q.driverId, 'p0');
  submitGuess(r, 'p1', 1, 0, 0, 2000); // instant, correct
  assert.throws(() => submitGuess(r, 'p0', 1, 0, 0, 2000), GameError);
  submitGuess(r, 'p2', 1, 0, 3, 3000); // wrong
  assert.equal(r.state.phase, 'answer', 'ends early when all guessed');
  const [p0, p1, p2] = r.state.players;
  assert.equal(p1.score, 1000);
  assert.equal(p1.streak, 1);
  assert.equal(p2.score, 0);
  assert.equal(p0.score, 0);
  assert.equal(q.answer, 0);
  assert.deepEqual(q.results!['p2'], { choice: 3, correct: false, points: 0 });
  assert.equal(p1.rank, 1);
  assert.equal(p0.rank, 2);
  assert.equal(calloutFor(r.state.players)?.kind, 'newLeader');
});

test('a missed guess resets the streak and records null', () => {
  const r = room(3);
  startGame(r, 'p0', ids24, 0);
  lockAll(r, 0);
  let t = 0;
  // Play the whole round with p1 always right and fast, p2 never answering.
  while (r.state.status === 'playing') {
    t += 10_000;
    if (r.state.phase === 'guess') {
      const q = r.state.questions.find((x) => x.round === 1 && x.idx === r.state.qIndex)!;
      if (q.driverId !== 'p1') submitGuess(r, 'p1', 1, q.idx, 0, r.state.phaseStartedAt);
    }
    tick(r, t);
  }
  assert.equal(r.state.status, 'recap');
  const p2 = r.state.players[2];
  assert.equal(p2.score, 0);
  const anyMissed = r.state.questions.find((q) => q.round === 1 && q.driverId !== 'p2')!;
  assert.equal(anyMissed.results!['p2'].choice, null);
  const recap = roundRecap(r.state, 1);
  assert.equal(recap.bestGuesser?.player.id, 'p1');
  // Recap → round 2 selection → … → finished
  tick(r, (t += 10_000));
  assert.equal(r.state.status, 'selecting');
  assert.equal(r.state.round, 2);
});

test('duos: full game, each drives 12, percentages', () => {
  const r = room(2, 'duos');
  startGame(r, 'p0', ids24, 0);
  let t = 0;
  let guard = 0;
  while (r.state.status !== 'finished' && guard++ < 1000) {
    t += 10_000;
    if (r.state.status === 'selecting') lockAll(r, t);
    if (r.state.phase === 'guess') {
      const q = r.state.questions.find((x) => x.round === r.state.round && x.idx === r.state.qIndex)!;
      const guesser = q.driverId === 'p0' ? 'p1' : 'p0';
      // p0 always right; p1 right only in round 1.
      const choice = guesser === 'p0' || r.state.round === 1 ? 0 : 1;
      submitGuess(r, guesser, q.round, q.idx, choice, r.state.phaseStartedAt + 1000);
    } else tick(r, t);
  }
  assert.equal(r.state.status, 'finished');
  const drives = r.state.questions.filter((q) => q.driverId === 'p0').length;
  assert.equal(drives, 12);
  assert.equal(knowsPct(r.state, 'p0', 'p1'), 100);
  assert.equal(knowsPct(r.state, 'p1', 'p0'), 33);
});

test('play again resets scores and returns to the lobby', () => {
  const r = room(2, 'duos');
  startGame(r, 'p0', ids24, 0);
  r.state.status = 'finished';
  r.state.players[0].score = 5000;
  assert.throws(() => playAgain(r, 'p1'), GameError);
  playAgain(r, 'p0');
  assert.equal(r.state.status, 'lobby');
  assert.equal(r.state.questions.length, 0);
  assert.equal(r.state.players[0].score, 0);
  startGame(r, 'p0', ids24, 1);
  assert.equal(r.state.status, 'selecting');
});
