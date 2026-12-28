import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRoom, joinRoom, playAgain } from '../src/game/engine.ts';
import { makeMove, startPlay, tickPlay } from '../src/game/play.ts';
import { roomGames } from '../src/games/list.ts';
import { TEAM_MS, backwards as rules, dataOf } from '../src/games/backwards/rules.ts';
import { flip, samplesOf, wavOf } from '../src/games/backwards/sound.ts';
import { LEVELS, MAX_LAPS, MAX_WORDS, chooseWords, playedKey } from '../src/games/backwards/words.ts';

const av = { emoji: 'A', color: '#f00' };
type Room = ReturnType<typeof createRoom>;
function started(n: number, guesser = 'p1'): Room {
  const r = createRoom('ABCD', 'p0', 'P0', av, 'party', 'backwards');
  for (let i = 1; i < n; i++) joinRoom(r, `p${i}`, `P${i}`, av);
  startPlay(rules, r, 'p0', { words: chooseWords(Math.max(2, n - 1)), guesser }, 0);
  return r;
}
const now = (r: Room) => r.state.phaseStartedAt;
const late = (r: Room) => tickPlay(rules, r, r.state.phaseEndsAt + 1000);
const move = (r: Room, m: unknown) => makeMove(rules, r, r.state.movers![0]!, r.state.step!, m, now(r));
/** A whole turn, up to and including its answer. */
function turn(r: Room, got: boolean) {
  move(r, true);
  move(r, true);
  move(r, true);
  move(r, got);
  assert.equal(r.state.phase, 'answer');
  late(r);
}
const scores = (r: Room) => r.state.players.map((p) => p.score);

test('150 different words, each with both clips, and nothing else in the folder', () => {
  const words = LEVELS.flat();
  assert.deepEqual(LEVELS.map((l) => l.length), [50, 50, 50]);
  assert.equal(new Set(words.map((w) => w.toLowerCase())).size, 150);
  const map = readFileSync(new URL('../src/games/backwards/clips.ts', import.meta.url), 'utf8');
  for (const w of words) assert.ok(map.includes(`'${w}': [`), w);
  const files = [...map.matchAll(/words\/([a-z-]+(?:\.back)?\.mp3)/g)].map((m) => m[1]!);
  assert.equal(files.length, 300);
  for (const f of files) assert.ok(existsSync(new URL(`../assets/words/${f}`, import.meta.url)), f);
  assert.equal(readdirSync(new URL('../assets/words', import.meta.url)).length, 300);
});

test('a game starts with short words, repeats none, and leaves words played lately for last', () => {
  for (const speakers of [2, 3, 7]) {
    const words = chooseWords(speakers);
    assert.equal(words.length, speakers * MAX_LAPS);
    assert.ok(words.length <= MAX_WORDS);
    assert.equal(new Set(words).size, words.length);
    assert.ok(words.slice(0, speakers * 2).every((w) => LEVELS[0]!.includes(w)));
    assert.ok(words.slice(speakers * 4).every((w) => LEVELS[2]!.includes(w)));
  }
  const first = chooseWords(2);
  assert.ok(!chooseWords(2, first.map(playedKey)).some((w) => first.includes(w)));
});

test('the host picks the guesser, who never speaks or scores', () => {
  const r = started(4);
  assert.deepEqual(r.state.movers, ['p0']);
  assert.throws(() => makeMove(rules, r, 'p0', 'choose', { guesser: 'nobody', target: 3 }, 0), /Bad choice/);
  assert.throws(() => makeMove(rules, r, 'p0', 'choose', { guesser: 'p2', target: 4 }, 0), /Bad choice/);
  move(r, { guesser: 'p2', target: 5 });
  assert.deepEqual(dataOf(r.state).order, ['p0', 'p1', 'p3']);
  assert.equal(dataOf(r.state).target, 5);
  turn(r, true);
  assert.deepEqual(scores(r), [1, 0, 0, 0]);
  assert.equal(dataOf(r.state).speaker, 'p1');
});

test('if the host does nothing, the suggested guesser and first to 3 it is', () => {
  const r = started(3);
  late(r);
  assert.equal(dataOf(r.state).guesser, 'p1');
  assert.equal(dataOf(r.state).target, 3);
  assert.equal(r.state.phase, 'ready');
});

test('only the speaker gets the word before the guess is over', () => {
  const r = started(3);
  late(r);
  const words = (r.hidden as { words: string[] }).words;
  for (const phase of ['ready', 'speak', 'guess']) {
    assert.equal(r.state.phase, phase);
    assert.deepEqual(r.mine, { p0: { word: words[0] } });
    assert.equal(dataOf(r.state).word, null);
    assert.ok(!JSON.stringify(r.state).includes(`"${words[0]}"`));
    move(r, true);
  }
  assert.equal(r.state.phase, 'judge');
  assert.equal(dataOf(r.state).word, words[0]);
  assert.deepEqual(r.state.movers, ['p1'], 'the neutral guesser decides');
});

test('a lap is always finished, and a tie takes one more', () => {
  const r = started(3);
  late(r);
  for (let i = 0; i < 6; i++) turn(r, true);
  assert.deepEqual(scores(r), [3, 0, 3]);
  assert.equal(r.state.status, 'playing', 'three each is a tie');
  turn(r, true);
  assert.equal(r.state.status, 'playing', 'p2 still gets a turn');
  turn(r, false);
  assert.equal(r.state.status, 'finished');
  assert.deepEqual(r.state.players.map((p) => p.rank), [1, 3, 2]);
  playAgain(r, 'p0');
  assert.equal(r.hidden, null);
});

test('no microphone or no time costs the turn, and no answer from the guesser counts as missed', () => {
  const r = started(3);
  late(r);
  move(r, false);
  assert.deepEqual([r.state.phase, dataOf(r.state).turns.at(-1)!.said], ['answer', false]);
  late(r);
  move(r, true);
  late(r);
  assert.equal(dataOf(r.state).turns.at(-1)!.said, false);
  late(r);
  move(r, true);
  move(r, true);
  late(r);
  assert.equal(r.state.phase, 'judge');
  late(r);
  assert.deepEqual([dataOf(r.state).turns.at(-1)!.got, dataOf(r.state).turns.at(-1)!.said], [false, true]);
  assert.deepEqual(scores(r), [0, 0, 0]);
});

test('two players swap roles, share the score, and may finish a word that has started', () => {
  const r = started(2);
  assert.equal(r.state.phase, 'ready', 'nothing to choose');
  assert.deepEqual([dataOf(r.state).speaker, dataOf(r.state).guesser], ['p0', 'p1']);
  turn(r, true);
  assert.deepEqual([dataOf(r.state).speaker, dataOf(r.state).guesser], ['p1', 'p0']);
  assert.deepEqual(scores(r), [1, 1]);
  const { until } = dataOf(r.state);
  assert.equal(until, TEAM_MS);
  // The clock runs out during this word.
  Object.assign(r.state, { phaseStartedAt: until! - 1000, phaseEndsAt: until! + 44_000 });
  move(r, true);
  Object.assign(r.state, { phaseStartedAt: until! + 5000 });
  move(r, true);
  move(r, true);
  move(r, true);
  assert.deepEqual(scores(r), [2, 2]);
  late(r);
  assert.equal(r.state.status, 'finished');
});

test('people who left are skipped, and without the guesser the game ends', () => {
  const r = started(5);
  late(r);
  r.state.players.find((p) => p.id === 'p2')!.away = true;
  turn(r, false);
  assert.equal(dataOf(r.state).speaker, 'p3');
  assert.equal(dataOf(r.state).at, 2);
  r.state.players.find((p) => p.id === 'p1')!.away = true;
  turn(r, false);
  assert.equal(r.state.status, 'finished');
});

test('a game nobody scores in still ends', () => {
  const r = started(3);
  late(r);
  let turns = 0;
  for (; r.state.status === 'playing'; turns++) turn(r, false);
  assert.equal(turns, 2 * MAX_LAPS);
});

test('rooms with someone under 13 are not offered it', () => {
  assert.ok(roomGames(false).some((g) => g.id === 'backwards'));
  assert.ok(!roomGames(true).some((g) => g.id === 'backwards'));
  const r = createRoom('ABCD', 'p0', 'P0', av, 'party', 'backwards');
  joinRoom(r, 'p1', 'P1', av);
  r.state.builtIn = true;
  assert.throws(() => startPlay(rules, r, 'p0', { words: chooseWords(2) }, 0), /only our own decks/);
});

const RATE = 44100;
/** Hiss, with a tone that rises in pitch from `from` to `to` seconds. */
const take = (from: number, to: number, seconds = 3, loud = 0.05) =>
  Float32Array.from({ length: seconds * RATE }, (_, i) => {
    const s = i / RATE - from;
    return Math.sin(i * 12.9898) * 0.0008 + (s >= 0 && s < to - from ? loud * Math.sin(2 * Math.PI * (200 + 300 * s) * s) : 0);
  });
/** How often the wave goes up through zero, which is its pitch. */
const pitch = (x: Float32Array) => x.reduce((n, v, i) => n + (i && v >= 0 && x[i - 1]! < 0 ? 1 : 0), 0);

test('a recording comes back reversed, without the silence, and louder', () => {
  const x = take(0.8, 1.8);
  // In pieces, as it comes from the microphone.
  const parts = Array.from({ length: 30 }, (_, i) => x.slice(i * 4410, (i + 1) * 4410));
  const back = flip(parts, RATE)!;
  assert.ok(Math.abs(back.length / RATE - 1.2) < 0.05, String(back.length / RATE));
  assert.ok(Math.max(...back) > 0.8);
  // The tone rose, so reversed it falls.
  const piece = Math.round(RATE * 0.3);
  assert.ok(pitch(back.slice(piece / 2, piece * 1.5)) > pitch(back.slice(-piece * 1.5, -piece / 2)) * 1.3);
});

test('silence and a short click are not a voice', () => {
  assert.equal(flip([take(9, 9)], RATE), null);
  assert.equal(flip([], RATE), null);
  assert.equal(flip([take(1, 1.03)], RATE), null);
});

test('stereo becomes one channel, and the file is a plain WAV', () => {
  assert.deepEqual([...samplesOf(Float32Array.of(0.5, 0, 1, 0.5).buffer, 2)], [0.25, 0.75]);
  const v = new DataView(wavOf(Float32Array.of(0, 1, -2), RATE).buffer);
  assert.equal(v.byteLength, 50);
  assert.deepEqual([v.getUint32(24, true), v.getUint32(40, true), v.getInt16(46, true), v.getInt16(48, true)], [RATE, 6, 32767, -32767]);
});
