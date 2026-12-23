// Practice mode: the whole game runs on this phone against bots, using the
// same rules engine the tests cover. No Supabase needed.

import * as engine from '../game/engine.ts';
import type { Avatar, Mode } from '../game/types.ts';
import { guessMs } from '../game/rules.ts';
import type { GameBackend } from './types.ts';

const BOTS: { name: string; avatar: Avatar }[] = [
  { name: 'Robo Rita', avatar: { emoji: 'R', face: 'octopus', color: '#63F03C' } },
  { name: 'Bot Bobby', avatar: { emoji: 'B', face: 'robot', color: '#4FC3FF' } },
  { name: 'Chip', avatar: { emoji: 'C', face: 'skeleton', color: '#FF4F93' } },
  { name: 'Pixel', avatar: { emoji: 'P', face: 'alien', color: '#FF8A4C' } },
  { name: 'Sparky', avatar: { emoji: 'S', face: 'dragon', color: '#FFE05A' } },
  { name: 'Nova', avatar: { emoji: 'N', face: 'astronaut', color: '#1FC79A' } },
  { name: 'Gizmo', avatar: { emoji: 'G', face: 'gorilla', color: '#FFB020' } },
];

/** How often bots guess right. */
const BOT_ACCURACY = 0.45;

export function createPractice(name: string, avatar: Avatar, mode: Mode, botCount: number): GameBackend {
  const me = 'me';
  const room = engine.createRoom('BOTS', me, name, avatar, mode);
  BOTS.slice(0, botCount).forEach((b, i) => engine.joinRoom(room, `bot${i}`, b.name, b.avatar));

  const listeners = new Set<() => void>();
  let snapshot = engine.cloneState(room.state);
  const emit = () => {
    snapshot = engine.cloneState(room.state);
    listeners.forEach((l) => l());
  };

  // Each bot gets a random delay per phase, decided once.
  const delays = new Map<string, number>();
  const delay = (k: string, max: number) => {
    if (!delays.has(k)) delays.set(k, 600 + Math.random() * max);
    return delays.get(k)!;
  };

  const runBots = (now: number) => {
    const s = room.state;
    if (s.status === 'selecting') {
      for (const q of s.questions) {
        if (q.round !== s.round || q.locked || !q.driverId.startsWith('bot')) continue;
        if (now - s.phaseStartedAt > delay(`pick:${q.round}:${q.idx}`, 4000)) {
          engine.lockPick(room, q.driverId, q.round, q.idx, Math.floor(Math.random() * 4), now);
          return true;
        }
      }
    }
    if (s.status === 'playing' && s.phase === 'guess') {
      const q = s.questions.find((x) => x.round === s.round && x.idx === s.qIndex)!;
      for (const p of s.players) {
        if (!p.id.startsWith('bot') || p.id === q.driverId || q.guessedIds.includes(p.id)) continue;
        if (now - s.phaseStartedAt > delay(`guess:${q.round}:${q.idx}:${p.id}`, guessMs(s.round) * 0.8)) {
          const answer = room.picks[`${q.round}:${q.idx}`];
          const choice = Math.random() < BOT_ACCURACY ? answer : Math.floor(Math.random() * 4);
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
      changed = runBots(now) || changed;
      changed = engine.tick(room, now) || changed;
    } catch (e) {
      console.warn('practice loop', e);
    }
    if (changed) emit();
  }, 100);

  const act = async (fn: () => void) => {
    fn();
    emit();
  };

  return {
    kind: 'practice',
    code: 'BOTS',
    playerId: me,
    getState: () => snapshot,
    subscribe(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    now: () => Date.now(),
    setMode: (m) => act(() => engine.setMode(room, me, m)),
    removePlayer: (id) => act(() => engine.removePlayer(room, me, id)),
    startGame: (ids) => act(() => engine.startGame(room, me, ids, Date.now())),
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

