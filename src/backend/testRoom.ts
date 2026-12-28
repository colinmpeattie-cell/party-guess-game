// A pretend room for checking the game without a second phone: made-up players
// pick and guess on their own. Two ways in: a build made with EXPO_PUBLIC_TEST_ROOM=1,
// at /host?test=3 (the number is how many players), and the code below.

import * as engine from '../game/engine.ts';
import type { Avatar, Mode } from '../game/types.ts';
import { guessMs } from '../game/rules.ts';
import { isKid } from './age.ts';
import type { GameBackend } from './types.ts';

const PLAYERS: { name: string; avatar: Avatar }[] = [
  { name: 'Hanna', avatar: { emoji: 'H', face: 'p:w:wavy:1:10:3:1:0', color: '#FF86B4' } },
  { name: 'Bobby', avatar: { emoji: 'B', face: 'robot', color: '#4FC3FF' } },
  { name: 'Marcus', avatar: { emoji: 'M', face: 'p:m:fade:5:0:0:2:1', color: '#FFCF26' } },
  { name: 'June', avatar: { emoji: 'J', face: 'bunny', color: '#9BDD45' } },
  { name: 'Theo', avatar: { emoji: 'T', face: 'trex', color: '#FF9A4D' } },
  { name: 'Nova', avatar: { emoji: 'N', face: 'p:w:bun:1:5:1:3:0', color: '#35C9B5' } },
  { name: 'Gizmo', avatar: { emoji: 'G', face: 'fox', color: '#4FC3FF' } },
];

/** How often they guess right. */
const ACCURACY = 0.45;

/**
 * Joining with this code opens a pretend room, so Apple's reviewer can play a whole game with one phone.
 * Nothing in the app mentions it, so the App Review notes must. A real room can't get it: their codes have no O.
 */
export const DEMO_CODE = 'DEMO';

export const TESTING = process.env.EXPO_PUBLIC_TEST_ROOM === '1';

export function createTestRoom(name: string, avatar: Avatar, mode: Mode, count: number): GameBackend {
  const me = 'me';
  const room = engine.createRoom('TEST', me, name, avatar, mode);

  room.state.builtIn = isKid();

  const listeners = new Set<() => void>();
  let snapshot = engine.cloneState(room.state);
  const emit = () => {
    snapshot = engine.cloneState(room.state);
    listeners.forEach((l) => l());
  };

  // They walk into the lobby one at a time, like friends do.
  PLAYERS.slice(0, count).forEach((b, i) =>
    setTimeout(() => {
      if (room.state.status !== 'lobby') return;
      engine.joinRoom(room, `fake${i}`, b.name, b.avatar);
      emit();
    }, 700 + i * 550),
  );

  // Each player gets a random delay per phase, decided once.
  const delays = new Map<string, number>();
  const delay = (k: string, max: number) => {
    if (!delays.has(k)) delays.set(k, 600 + Math.random() * max);
    return delays.get(k)!;
  };

  const runPlayers = (now: number) => {
    const s = room.state;
    if (s.status === 'selecting') {
      for (const q of s.questions) {
        if (q.round !== s.round || q.locked || !q.driverId.startsWith('fake')) continue;
        if (now - s.phaseStartedAt > delay(`pick:${q.round}:${q.idx}`, 4000)) {
          engine.lockPick(room, q.driverId, q.round, q.idx, Math.floor(Math.random() * 4), now);
          return true;
        }
      }
    }
    if (s.status === 'playing' && s.phase === 'guess') {
      const q = s.questions.find((x) => x.round === s.round && x.idx === s.qIndex)!;
      for (const p of s.players) {
        if (!p.id.startsWith('fake') || p.id === q.driverId || q.guessedIds.includes(p.id)) continue;
        if (now - s.phaseStartedAt > delay(`guess:${q.round}:${q.idx}:${p.id}`, guessMs(s.round) * 0.8)) {
          const answer = room.picks[`${q.round}:${q.idx}`];
          const choice = Math.random() < ACCURACY ? answer : Math.floor(Math.random() * 4);
          engine.submitGuess(room, p.id, q.round, q.idx, choice, now);
          return true;
        }
      }
    }
    return false;
  };

  const loop = setInterval(() => {
    const now = Date.now();
    let changed = false;
    try {
      // The clock first: after a pause, time may already be up for a guess.
      changed = engine.tick(room, now) || changed;
      changed = runPlayers(now) || changed;
    } catch (e) {
      console.warn('test room loop', e);
    }
    if (changed) emit();
  }, 100);

  const act = async (fn: () => void) => {
    fn();
    emit();
  };

  return {
    kind: 'test',
    code: 'TEST',
    playerId: me,
    getState: () => snapshot,
    subscribe(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    now: () => Date.now(),
    // Nobody's phone dies in a pretend room.
    takeHost: async () => {},
    setMode: (m) => act(() => engine.setMode(room, me, m)),
    removePlayer: (id) => act(() => engine.removePlayer(room, me, id)),
    startGame: (ids, adFree) => act(() => {
      room.state.adFree = adFree;
      engine.startGame(room, me, ids, Date.now());
    }),
    lockPick: (r, i, c) => act(() => engine.lockPick(room, me, r, i, c, Date.now())),
    submitGuess: (r, i, c) => act(() => engine.submitGuess(room, me, r, i, c, Date.now())),
    playAgain: () =>
      act(() => {
        engine.playAgain(room, me);
        delays.clear();
      }),
    async leave() {
      clearInterval(loop);
      listeners.clear();
    },
  };
}

