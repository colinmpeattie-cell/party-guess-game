// Online games over Supabase. The database runs the rules (supabase/schema.sql);
// this file reads this phone's room, listens for changes, and calls the
// database functions. Any phone can nudge the clock with `tick` once a phase
// has run out, so the game never depends on one phone staying awake.

import 'react-native-url-polyfill/auto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { RoomGameId } from '../games/list.ts';
import type { Avatar, Mode, Player, RoomState, RoundQuestion } from '../game/types.ts';
import { GRACE_MS } from '../game/rules.ts';
import type { GameBackend } from './types.ts';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isKid } from './age.ts';
import { myPicks } from './store.ts';

// The live 4cast project. The publishable key is meant to ship inside the app;
// the database rules in supabase/schema.sql decide what it can do. Set the
// EXPO_PUBLIC_ variables (e.g. in .env.local) to point at another project.
const URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://lorehvyjlzuqlqqflqdc.supabase.co';
const KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_maUmprbOdRgdcx-nvWzOtw_xkuGi9VE';

export const onlineConfigured = Boolean(URL && KEY);

let client: SupabaseClient | null = null;
function db(): SupabaseClient {
  if (!onlineConfigured) throw new Error('Online play is not set up yet. Add the Supabase keys to .env (see README).');
  client ??= createClient(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

/** Shared client, also used for custom deck photos in Storage. */
export function supabase(): SupabaseClient {
  return db();
}

/** Public URL of a file in a public Storage bucket. */
export function publicFileUrl(bucket: string, path: string): string {
  return `${URL}/storage/v1/object/public/${bucket}/${path}`;
}

/** Longer than any healthy call. A phone that changes from Wi-Fi to mobile data would otherwise hang for a minute. */
const TIMEOUT_MS = 8000;

export async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), TIMEOUT_MS);
  const { data, error } = await db().rpc(fn, args).abortSignal(stop.signal);
  clearTimeout(timer);
  if (error) {
    // P0001 is a "no" from the game's own rules, such as "That room is full." Anything else is a hiccup worth another try.
    if (error.code === 'P0001') throw Object.assign(new Error(error.message), { refused: true });
    console.warn(fn, error.code, error.message);
    throw new Error('Check your internet and try again.');
  }
  return data as T;
}

/** The oldest version that may still play, or null if the server doesn't say. */
export async function minVersion(): Promise<string | null> {
  if (!onlineConfigured) return null;
  try {
    const { data, error } = await db().rpc('min_version');
    return error ? null : (data as string);
  } catch {
    return null;
  }
}

interface Joined {
  code: string;
  player_id: string;
  token: string;
}

// The seat this phone holds in an online game, so it can rejoin after the
// app is closed or the phone locks.
const SEAT_KEY = 'onlineSeat.v1';

export async function savedSeat(): Promise<Joined | null> {
  const raw = await AsyncStorage.getItem(SEAT_KEY);
  return raw ? (JSON.parse(raw) as Joined) : null;
}

export async function forgetSeat(): Promise<void> {
  await AsyncStorage.removeItem(SEAT_KEY);
}

/** Rejoin the saved game if it is still running. Returns null if there is nothing to rejoin, and throws without a connection. */
export async function resumeOnline(): Promise<GameBackend | null> {
  if (!onlineConfigured) return null;
  const seat = await savedSeat();
  if (!seat) return null;
  try {
    const r = await rpc<{ code: string; status: string }>('rejoin', { p_player: seat.player_id, p_token: seat.token });
    if (!r?.code || r.status === 'finished') {
      await forgetSeat();
      return null;
    }
  } catch (e) {
    // Only the server can say the seat is gone. With no signal it is kept for another try.
    if (!(e as { refused?: boolean }).refused) throw e;
    await forgetSeat();
    return null;
  }
  return connect(seat);
}

export async function createOnline(name: string, avatar: Avatar, mode: Mode, game: RoomGameId = '4cast'): Promise<GameBackend> {
  const j = await rpc<Joined>('create_room', { p_name: name, p_avatar: avatar, p_mode: mode, p_built_in: isKid() });
  await AsyncStorage.setItem(SEAT_KEY, JSON.stringify(j));
  if (game !== '4cast') {
    try {
      await rpc('set_game', { p_player: j.player_id, p_token: j.token, p_game: game });
    } catch (e) {
      // Without its game the room is no use, so home doesn't offer to go back to it.
      await AsyncStorage.removeItem(SEAT_KEY);
      rpc('leave_room', { p_player: j.player_id, p_token: j.token }).catch(() => {});
      throw e;
    }
  }
  return connect(j);
}

export async function joinOnline(code: string, name: string, avatar: Avatar): Promise<GameBackend> {
  const j = await rpc<Joined>('join_room', { p_code: code, p_name: name, p_avatar: avatar, p_built_in: isKid() });
  await AsyncStorage.setItem(SEAT_KEY, JSON.stringify(j));
  return connect(j);
}

const ms = (t: string | null) => (t ? Date.parse(t) : 0);

function toPlayer(r: any, serverNow: number): Player {
  return {
    away: serverNow - ms(r.last_seen) > 15_000,
    id: r.id,
    name: r.name,
    avatar: r.avatar,
    seat: r.seat,
    isHost: r.is_host,
    score: r.score,
    streak: r.streak,
    lastDelta: r.last_delta,
    prevRank: r.prev_rank,
    rank: r.rank,
  };
}

function toQuestion(r: any): RoundQuestion {
  return {
    round: r.round,
    idx: r.idx,
    driverId: r.driver_id,
    questionId: r.question_id,
    locked: r.locked,
    dropped: r.dropped,
    answer: r.answer,
    guessedIds: r.guessed_ids ?? [],
    results: r.results,
  };
}

async function connect(j: Joined): Promise<GameBackend> {
  const sb = db();
  const { code, player_id: playerId, token } = j;
  myPicks.clear();
  const listeners = new Set<() => void>();
  let state: RoomState | null = null;
  let offset = 0; // server clock minus local clock
  let closed = false;

  // Estimate the server clock from the quickest of a few round trips.
  async function syncClock() {
    let best = Infinity;
    for (let i = 0; i < 3; i++) {
      const t0 = Date.now();
      const server = Number(await rpc<number>('server_now', {}));
      const t1 = Date.now();
      if (t1 - t0 < best) {
        best = t1 - t0;
        offset = server - (t0 + t1) / 2;
      }
    }
  }

  let loading = false;
  let dirty = false;
  async function refresh() {
    if (closed) return;
    if (loading) {
      dirty = true;
      return;
    }
    loading = true;
    try {
      const { room: r, players, questions, done, my_move, mine } = await rpc<{ room: any; players: any[]; questions: any[]; done?: string[]; my_move?: unknown; mine?: unknown }>('room_state', { p_player: playerId, p_token: token });
      state = {
        code,
        hostId: r.host_id,
        game: r.game ?? '4cast',
        mode: r.mode,
        status: r.status,
        round: r.round,
        qIndex: r.q_index,
        phase: r.phase,
        phaseStartedAt: ms(r.phase_started_at),
        phaseEndsAt: ms(r.phase_ends_at),
        builtIn: r.built_in,
        adFree: r.ad_free,
        players: players.map((p) => toPlayer(p, Date.now() + offset)),
        questions: questions.map(toQuestion),
        step: r.step ?? null,
        movers: r.movers ?? null,
        need: r.need ?? null,
        done: done ?? [],
        myMove: my_move ?? null,
        mine: mine ?? null,
        data: r.data ?? null,
      };
      listeners.forEach((l) => l());
    } catch (e) {
      console.warn('refresh failed', e);
      // The host removed this player, so the room is closed to them. The lobby shows it once they are off the list.
      if (state && (e as Error).message === 'You are not in this game.') {
        state = { ...state, players: state.players.filter((p) => p.id !== playerId) };
        listeners.forEach((l) => l());
      }
    } finally {
      loading = false;
      if (dirty) {
        dirty = false;
        refresh();
      }
    }
  }

  const channel = sb
    .channel(`room-${code}`)
    .on('broadcast', { event: 'changed' }, refresh)
    .subscribe();

  async function loadMyPicks() {
    try {
      const rows = await rpc<{ round: number; idx: number; choice: number }[]>('my_picks', { p_player: playerId, p_token: token });
      for (const r of rows ?? []) myPicks.set(`${r.round}:${r.idx}`, r.choice);
    } catch {}
  }

  await Promise.all([syncClock().catch(() => {}), refresh(), loadMyPicks()]);

  // Coming back from a locked screen or another app: resync the clock and state.
  const appState = AppState.addEventListener('change', (st) => {
    if (st === 'active' && !closed) {
      syncClock().catch(() => {});
      refresh();
    }
  });

  const now = () => Date.now() + offset;

  // Nudge the server when the current phase should be over.
  let lastTick = 0;
  const ticker = setInterval(() => {
    if (!state || state.status === 'lobby' || state.status === 'finished') return;
    const waits = state.step ? state.movers?.length !== 0 : state.status === 'selecting' || state.phase === 'guess';
    const grace = waits ? GRACE_MS : 0;
    const t = now();
    if (t >= state.phaseEndsAt + grace + 100 && Date.now() - lastTick > 700) {
      lastTick = Date.now();
      rpc('tick', { p_code: code }).then(refresh, (e) => console.warn('tick failed', e));
    }
  }, 200);

  // Safety net in case a realtime event is missed.
  const poll = setInterval(refresh, 3000);

  // Tell the server this phone is still here.
  const beat = setInterval(() => {
    if (AppState.currentState === 'active') rpc('heartbeat', { p_player: playerId, p_token: token }).catch(() => {});
  }, 4000);

  const auth = { p_player: playerId, p_token: token };

  return {
    kind: 'online',
    code,
    playerId,
    getState: () => state,
    subscribe(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    now,
    async setMode(mode) {
      await rpc('set_mode', { ...auth, p_mode: mode });
      refresh();
    },
    async setGame(game) {
      await rpc('set_game', { ...auth, p_game: game });
      refresh();
    },
    async startPlay(setup, adFree) {
      await rpc('start_play', { ...auth, p_setup: setup, p_ad_free: adFree });
      refresh();
    },
    async move(step, move) {
      await rpc('make_move', { ...auth, p_step: step, p_move: move });
      refresh();
    },
    async takeHost() {
      await rpc('take_host', auth);
      refresh();
    },
    async removePlayer(target) {
      await rpc('remove_player', { ...auth, p_target: target });
      refresh();
    },
    async startGame(ids, adFree) {
      await rpc('start_game', { ...auth, p_question_ids: ids, p_ad_free: adFree });
      refresh();
    },
    async lockPick(round, idx, choice) {
      await rpc('lock_pick', { ...auth, p_round: round, p_idx: idx, p_choice: choice });
      refresh();
    },
    async submitGuess(round, idx, choice) {
      await rpc('submit_guess', { ...auth, p_round: round, p_idx: idx, p_choice: choice });
      refresh();
    },
    async playAgain() {
      await rpc('play_again', auth);
      myPicks.clear();
      refresh();
    },
    async leave() {
      closed = true;
      clearInterval(ticker);
      clearInterval(poll);
      clearInterval(beat);
      appState.remove();
      listeners.clear();
      // Joining another room saves that seat before this one is left.
      if ((await savedSeat())?.player_id === playerId) await forgetSeat();
      sb.removeChannel(channel);
      await rpc('leave_room', auth).catch(() => {});
    },
  };
}
