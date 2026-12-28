// Plays whole games in a throwaway Postgres on this computer and checks that the database scores
// them exactly like the TypeScript rules. Never touches a real database.
//   node --experimental-strip-types scripts/test-db.mjs [game id]
// Needs Postgres 15 or newer installed. As root it runs Postgres as the "postgres" user.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, chmodSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
import * as engine from '../src/game/engine.ts';
import * as play from '../src/game/play.ts';
import { RULES } from '../src/games/rules.ts';
import { SETUPS } from '../src/games/setups.ts';
import { pickDrops } from '../src/games/onehastogo/questions.ts';
import { keyOf } from '../src/games/sameword/rules.ts';
import { roomGames, asksQuestions } from '../src/games/list.ts';

const root = new URL('..', import.meta.url).pathname;
const bins = (() => {
  try {
    const base = '/usr/lib/postgresql';
    return `${base}/${readdirSync(base).sort((a, b) => b - a)[0]}/bin/`;
  } catch {
    return '';
  }
})();
const dir = mkdtempSync(`${tmpdir()}/4cast-db-`);
chmodSync(dir, 0o777);
const asPg = process.getuid?.() === 0 ? ['setpriv', '--reuid=postgres', '--regid=postgres', '--clear-groups'] : [];
const pg = (cmd, args) => {
  const [bin, ...rest] = [...asPg, bins + cmd, ...args];
  return execFileSync(bin, rest, { cwd: dir, stdio: ['ignore', 'ignore', 'pipe'] });
};
const psql = (sql) => execFileSync('psql', ['-h', dir, '-U', 'postgres', '-qAtX', '-v', 'ON_ERROR_STOP=1', '-f', '-'], { input: sql, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
const json = (v) => ({ json: JSON.stringify(v) });
const lit = (v) => (v === null ? 'null' : v.json ? `'${v.json.replaceAll("'", "''")}'::jsonb` : typeof v === 'object' ? `'${JSON.stringify(v).replaceAll("'", "''")}'::jsonb` : typeof v === 'string' ? `'${v.replaceAll("'", "''")}'` : String(v));
// Everything a phone does runs as "anon", with only the rights a phone has.
const rpc = (fn, ...args) => {
  const out = psql(`set role anon; select to_json(x) from public.${fn}(${args.map(lit).join(', ')}) x;`);
  return out ? JSON.parse(out) : null;
};
const refused = (fn, ...args) => assert.throws(() => rpc(fn, ...args), `${fn} should be refused`);

pg('initdb', ['-D', `${dir}/data`, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8']);
pg('pg_ctl', ['-D', `${dir}/data`, '-o', `-k ${dir} -c listen_addresses='' -c fsync=off`, '-l', `${dir}/log`, '-w', 'start']);
try {
  // Stand-ins for what Supabase brings along.
  psql(`create role anon; create role authenticated; create schema realtime; create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit int, allowed_mime_types text[]);
    create table storage.objects (bucket_id text, name text);
    create function realtime.send(jsonb, text, text, boolean) returns void language sql as 'select null::void';`);
  const file = (f) => psql(readFileSync(root + f, 'utf8'));
  const added = ['supabase/photo_decks.sql', 'supabase/games.sql', ...readdirSync(`${root}supabase/games`).map((f) => `supabase/games/${f}`)];
  file('supabase/schema.sql');
  added.forEach(file);
  // A room that is open while the update runs again must survive it.
  const old = rpc('create_room', 'Old', { face: 'cat' }, 'party', false);
  added.forEach(file);
  assert.equal(rpc('room_state', old.player_id, old.token).room.game, '4cast');
  for (const t of ['rooms', 'players', 'moves', 'secrets', 'games', 'player_secrets']) assert.throws(() => psql(`set role anon; select * from public.${t}`), /permission denied/);
  // Nothing but the app's own functions may be called by a phone.
  const open = psql(`select string_agg(p.proname, ' ' order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like '\\_%' and has_function_privilege('anon', p.oid, 'execute')`);
  assert.equal(open, '', 'helper functions a phone can call');

  const wanted = process.argv[2];
  const games = Object.keys(RULES).filter((g) => (wanted ? g === wanted : true));
  const drops = !wanted || wanted === 'onehastogo';
  assert.ok(games.length || drops, `no such game: ${wanted}`);
  for (const game of games) for (const n of [2, 3, 6, 8]) playBoth(game, n);
  if (drops) for (const n of [2, 3, 8]) playQuestions('onehastogo', n, pickDrops([], [], true));
  if (games.includes('thisorthat')) leaving();
  if (games.includes('wordchain')) leavingChain();
  if (games.includes('draft20')) drafterLeaves();
  if (games.includes('sameword')) words();
  assert.ok(roomGames(false).every((g) => asksQuestions(g.id) || RULES[g.id]), 'an open game has no rules');
} finally {
  pg('pg_ctl', ['-D', `${dir}/data`, '-m', 'immediate', 'stop']);
  rmSync(dir, { recursive: true, force: true });
}

function playBoth(game, n) {
  const seats = [rpc('create_room', 'P0', { face: 'cat' }, 'party', false)];
  for (let i = 1; i < n; i++) seats.push(rpc('join_room', seats[0].code, `P${i}`, { face: 'dog' }, false));
  const code = seats[0].code;
  const ids = seats.map((s) => s.player_id);
  const seat = Object.fromEntries(seats.map((s) => [s.player_id, [s.player_id, s.token]]));
  const host = seat[ids[0]];
  refused('set_game', ...seat[ids[1]], game);
  rpc('set_game', ...host, game);
  const room = engine.createRoom(code, ids[0], 'P0', { face: 'cat' }, 'party', game);
  for (let i = 1; i < n; i++) engine.joinRoom(room, ids[i], `P${i}`, { face: 'dog' });
  const rules = RULES[game];
  const { send: setup } = SETUPS[game](room.state, []);
  refused('start_play', ...seat[ids[1]], setup, false);
  refused('start_play', ...host, {}, false);
  let now = 1_000_000;
  play.startPlay(rules, room, ids[0], setup, now);
  rpc('start_play', ...host, setup, false);
  // What a game draws at random when it starts is only the database's to know, so the other side takes it over.
  if (room.hidden) room.hidden = JSON.parse(psql(`select public._hidden('${code}')`));

  // A clock over several steps (data.until) runs in real time here and in jumps there, so the database gets the same time left.
  const sameClock = () => room.state.data?.until && psql(`update public.rooms set data = data || jsonb_build_object('until', _ms(now()) + ${room.state.data.until - now}) where code = '${code}' and data ->> 'until' is not null`);
  const noClock = (d) => (d?.until ? { ...d, until: true } : d);
  const compare = () => {
    const db = rpc('room_state', ...host);
    const s = room.state;
    const mine = { data: noClock(s.data), done: [...s.done].sort(), movers: s.movers, need: s.need, step: s.step, phase: s.phase, round: s.round, status: s.status, my: (s.step && room.moves[s.step]?.[ids[0]]) ?? null, secret: s.status === 'finished' ? null : (room.mine[ids[0]] ?? null), ms: s.status !== 'playing' ? 0 : s.phaseEndsAt - s.phaseStartedAt, players: s.players.map((p) => [p.id, p.score, p.rank, p.prevRank, p.lastDelta, p.streak]) };
    const r = db.room;
    const theirs = { data: noClock(r.data), done: [...db.done].sort(), movers: r.movers, need: r.need, step: r.step, phase: r.phase, round: r.round, status: r.status, my: db.my_move, secret: r.status === 'finished' ? null : db.mine, ms: r.status !== 'playing' ? 0 : Math.round(Date.parse(r.phase_ends_at) - Date.parse(r.phase_started_at)), players: db.players.map((p) => [p.id, p.score, p.rank, p.prev_rank, p.last_delta, p.streak]) };
    // Lists of players may come in any order.
    const sorted = (x) => JSON.parse(JSON.stringify(x), (_, v) => (Array.isArray(v) && v.length && v.every((e) => ids.includes(e)) ? [...v].sort() : v));
    assert.deepEqual(sorted(theirs), sorted(mine), `${game} with ${n} at ${s.step}`);
    sameClock();
  };
  compare();
  let steps = 0;
  while (room.state.status === 'playing') {
    assert.ok(++steps < 500, 'the game never ends');
    const { step } = room.state;
    // Everyone's phone keeps checking in, also while it isn't their turn.
    psql('update public.players set last_seen = now()');
    const movers = [...(room.state.movers ?? ids)].sort(() => Math.random() - 0.5);
    for (const id of movers) {
      // Now and then someone runs out of time.
      if (room.state.step !== step || Math.random() < 0.12) continue;
      const { move } = rules.fake(room, id);
      if (move === undefined) continue;
      play.makeMove(rules, room, id, step, move, now);
      rpc('make_move', ...seat[id], step, json(move));
      if (room.state.step === step) {
        refused('make_move', ...seat[id], step, json(move));
        compare();
      }
    }
    if (room.state.step === step) {
      now = room.state.phaseEndsAt + 1000;
      // Before the rules move on, because the last step may take the clock away.
      sameClock();
      play.tickPlay(rules, room, now);
      psql(`update public.rooms set phase_ends_at = now() - interval '1 second' where code = '${code}'`);
      rpc('tick', code);
    }
    compare();
  }
  engine.playAgain(room, ids[0]);
  rpc('play_again', ...host);
  compare();
  console.log(`${game} with ${n} players: ${steps} steps, same in both`);
}

/** A game on the original's engine. Points depend on the clock, so this compares who was right and what comes next. */
function playQuestions(game, n, questions) {
  const mode = n === 2 ? 'duos' : 'party';
  const seats = [rpc('create_room', 'P0', { face: 'cat' }, mode, true)];
  for (let i = 1; i < n; i++) seats.push(rpc('join_room', seats[0].code, `P${i}`, { face: 'dog' }, true));
  const code = seats[0].code;
  const ids = seats.map((s) => s.player_id);
  const seat = Object.fromEntries(seats.map((s) => [s.player_id, [s.player_id, s.token]]));
  rpc('set_game', ...seat[ids[0]], game);
  refused('start_play', ...seat[ids[0]], {}, false);
  const room = engine.createRoom(code, ids[0], 'P0', { face: 'cat' }, mode, game);
  for (let i = 1; i < n; i++) engine.joinRoom(room, ids[i], `P${i}`, { face: 'dog' });
  // A room with someone under 13 waits a moment after the last one joins.
  psql(`update public.players set joined_at = now() - interval '1 minute' where room_code = '${code}'`);
  let now = 1_000_000;
  engine.startGame(room, ids[0], questions, now);
  rpc('start_game', ...seat[ids[0]], `{${questions.map((q) => `"${q}"`).join(',')}}`, false);

  const compare = () => {
    const db = rpc('room_state', ...seat[ids[0]]);
    const s = room.state;
    const r = db.room;
    const right = (results) => results && Object.fromEntries(Object.entries(results).map(([id, x]) => [id, [x.choice, x.correct]]));
    assert.deepEqual(
      [r.game, r.status, r.phase, r.round, r.q_index, db.questions.map((q) => [q.driver_id, q.question_id, q.locked, q.dropped, q.answer, right(q.results)])],
      [s.game, s.status, s.phase, s.round, s.qIndex, s.questions.map((q) => [q.driverId, q.questionId, q.locked, q.dropped, q.answer, right(q.results)])],
      `${game} with ${n}`,
    );
  };
  const timeUp = () => {
    now = room.state.phaseEndsAt + 1000;
    engine.tick(room, now);
    psql(`update public.rooms set phase_ends_at = now() - interval '1 second' where code = '${code}'`);
    rpc('tick', code);
  };
  compare();
  let steps = 0;
  while (room.state.status !== 'finished') {
    assert.ok(++steps < 500, 'the game never ends');
    const s = room.state;
    if (s.status === 'selecting') {
      const { round } = s;
      for (const q of s.questions.filter((x) => x.round === round)) {
        // Now and then someone runs out of time.
        if (Math.random() < 0.1) continue;
        const choice = Math.floor(Math.random() * 4);
        engine.lockPick(room, q.driverId, round, q.idx, choice, now);
        rpc('lock_pick', ...seat[q.driverId], round, q.idx, choice);
      }
      if (s.status === 'selecting') timeUp();
    } else if (s.phase === 'guess') {
      const { round, qIndex } = s;
      const { driverId } = s.questions.find((q) => q.round === round && q.idx === qIndex);
      for (const id of ids.filter((x) => x !== driverId)) {
        if (Math.random() < 0.12) continue;
        const choice = Math.floor(Math.random() * 4);
        engine.submitGuess(room, id, round, qIndex, choice, now);
        rpc('submit_guess', ...seat[id], round, qIndex, choice);
      }
      if (s.phase === 'guess') timeUp();
    } else timeUp();
    compare();
  }
  engine.playAgain(room, ids[0]);
  rpc('play_again', ...seat[ids[0]]);
  compare();
  console.log(`${game} with ${n} players: ${steps} steps, same in both`);
}

/** Someone who leaves is no longer waited for, and a screen that waits for nobody keeps its time. */
function leaving() {
  const seats = [rpc('create_room', 'P0', { face: 'cat' }, 'party', false)];
  for (let i = 1; i < 4; i++) seats.push(rpc('join_room', seats[0].code, `P${i}`, { face: 'dog' }, false));
  const [host, second, third, fourth] = seats.map((s) => [s.player_id, s.token]);
  const phase = () => rpc('room_state', ...second).room.phase;
  const skip = () => {
    psql(`update public.rooms set phase_ends_at = now() - interval '1 second' where code = '${seats[0].code}'`);
    rpc('tick', seats[0].code);
  };
  rpc('set_game', ...host, 'thisorthat');
  // A phone that hasn't heard of the switch yet would start the original.
  assert.throws(() => psql(`set role anon; select public.start_game('${host[0]}', '${host[1]}', array_fill('q'::text, array[24]))`), /not ready/);
  rpc('start_play', ...host, SETUPS.thisorthat({}, []).send, false);
  rpc('leave_room', ...fourth);
  assert.equal(phase(), 'reveal');
  skip();
  for (const p of [host, second]) rpc('make_move', ...p, '0:pick', json(0));
  assert.equal(phase(), 'pick');
  rpc('leave_room', ...third);
  assert.equal(phase(), 'guess');
  rpc('make_move', ...second, '0:guess', json(2));
  rpc('leave_room', ...host);
  assert.equal(phase(), 'answer');
  const { room, players } = rpc('room_state', ...second);
  assert.equal(room.host_id, second[0]);
  assert.equal(players.find((p) => p.id === second[0]).score, 1000);
  console.log('leaving mid-game: nobody is waited for');
}

/** In Word Chain a typist who left loses the turn and is passed over, and the game ends once a whole side is gone. */
function leavingChain() {
  const seats = [rpc('create_room', 'P0', { face: 'cat' }, 'party', false)];
  for (let i = 1; i < 3; i++) seats.push(rpc('join_room', seats[0].code, `P${i}`, { face: 'dog' }, false));
  const [host, second, third] = seats.map((s) => [s.player_id, s.token]);
  const room = () => rpc('room_state', ...host).room;
  const skip = () => {
    psql(`update public.rooms set phase_ends_at = now() - interval '1 second' where code = '${seats[0].code}'`);
    rpc('tick', seats[0].code);
  };
  rpc('set_game', ...host, 'wordchain');
  refused('start_play', ...host, { chains: [0, 1, 2, 2], first: 0 }, false);
  refused('start_play', ...host, { chains: [0, 1, 2, 9999], first: 0 }, false);
  rpc('start_play', ...host, { chains: [0, 1, 2, 3], first: 0 }, false);
  skip();
  // The host and the third are one side: camp, fire, work.
  rpc('make_move', ...host, '1:turn', json('FIRE'));
  skip();
  assert.deepEqual(room().movers, [third[0]]);
  rpc('leave_room', ...third);
  assert.deepEqual([room().phase, room().data.last.guess], ['answer', null]);
  skip();
  rpc('make_move', ...second, '3:turn', json('WOOD'));
  skip();
  assert.deepEqual(room().movers, [host[0]]);
  rpc('make_move', ...host, '4:turn', json('WORE'));
  assert.equal(room().data.last.lost, true);
  rpc('leave_room', ...second);
  skip();
  assert.equal(room().status, 'finished');
  assert.ok(room().data.words.every((w) => !w.includes('OUT')));
  console.log('leaving Word Chain: the turn passes on, and an empty side ends it');
}

/** A match goes on without a drafter who left: they are asked only briefly, and let every pick go. */
function drafterLeaves() {
  const seats = [rpc('create_room', 'P0', { face: 'cat' }, 'party', false)];
  for (let i = 1; i < 3; i++) seats.push(rpc('join_room', seats[0].code, `P${i}`, { face: 'dog' }, false));
  const [host, second, third] = seats.map((s) => [s.player_id, s.token]);
  const room = () => rpc('room_state', ...third).room;
  const skip = () => {
    psql(`update public.rooms set phase_ends_at = now() - interval '1 second' where code = '${seats[0].code}'`);
    rpc('tick', seats[0].code);
  };
  rpc('set_game', ...host, 'draft20');
  const { send } = SETUPS.draft20({ code: 'X', players: seats.map((s) => ({ id: s.player_id })) }, []);
  rpc('start_play', ...host, { ...send, drafters: [host[0], second[0]] }, false);
  rpc('make_move', ...host, 'who', json([host[0], second[0]]));
  rpc('make_move', ...second, 'category', json(0));
  skip();
  rpc('make_move', ...host, '0:bid:0', json(3));
  assert.equal(room().step, '0:bid:3');
  rpc('leave_room', ...second);
  assert.deepEqual(room().data.sold, { to: 0, paid: 3 });
  let asked = 0;
  for (let i = 0; room().status === 'playing' && i < 60; i++) {
    const r = room();
    if (r.movers?.[0] === second[0]) {
      asked++;
      assert.equal(Math.round(Date.parse(r.phase_ends_at) - Date.parse(r.phase_started_at)), 1500);
    }
    if (r.phase === 'vote') rpc('make_move', ...third, 'vote', json(1));
    else skip();
  }
  assert.ok(asked);
  const { data } = room();
  assert.deepEqual(data.teams.map((t) => t.length), [5, 5]);
  assert.equal(data.winner, 1);
  console.log('a drafter leaves: the match goes on, and the vote counts');
}

/** Say the Same Word: both sides agree on what is the same word, a partner who leaves isn't waited for, and words can be reported. */
function words() {
  for (const w of ['Ski trip', 'ski-trips', 'CAFÉ', 'Straße', 's', 'Beach!', 'I’m', 'Ñandú', 'ÇA VA', '?!', '😀', 'sk8s', 'L\u200bA', 'Ελλάδα', 'ЗИМА'])
    assert.equal(psql(`select public._sameword_key(${lit(w)})`), keyOf(w), w);
  const seats = [rpc('create_room', 'P0', { face: 'cat' }, 'party', false)];
  for (let i = 1; i < 4; i++) seats.push(rpc('join_room', seats[0].code, `P${i}`, { face: 'dog' }, false));
  const [a, b, c, d] = seats.map((s) => [s.player_id, s.token]);
  const room = () => rpc('room_state', ...a).room;
  const skip = () => {
    psql(`update public.rooms set phase_ends_at = now() - interval '1 second' where code = '${seats[0].code}'`);
    rpc('tick', seats[0].code);
  };
  rpc('set_game', ...a, 'sameword');
  // The first round is 2 with 3 and 1 with 4.
  rpc('start_play', ...a, { turn: 0 }, false);
  skip();
  assert.equal(rpc('report_words', b[0], seats[0].player_id, 'hateful'), false, 'nothing typed yet');
  refused('make_move', ...b, '1:1:type', json('?!'));
  refused('make_move', ...b, '1:1:type', json('x'.repeat(25)));
  refused('make_move', ...b, '1:1:type', json({ word: 'x' }));
  rpc('make_move', ...b, '1:1:type', json('Beach'));
  rpc('make_move', ...c, '1:1:type', json('Snow'));
  rpc('make_move', ...a, '1:1:type', json('Pizza'));
  assert.equal(room().phase, 'type');
  rpc('leave_room', ...d);
  assert.equal(room().phase, 'show');
  assert.doesNotMatch(JSON.stringify(rpc('room_state', ...a)), /Beach|Snow/);
  assert.match(JSON.stringify(rpc('room_state', ...b)), /Beach.*Snow|Snow.*Beach/);
  skip();
  assert.deepEqual([...room().movers].sort(), [b[0], c[0]].sort());
  refused('make_move', ...b, '1:2:type', json('snows'));
  assert.equal(rpc('report_words', b[0], seats[0].player_id, 'hateful'), true);
  assert.equal(psql(`select question from public.deck_reports where deck_id like 'w-%'`), 'Beach');
  rpc('leave_room', ...c);
  rpc('make_move', ...b, '1:2:type', json('winter'));
  skip();
  assert.equal(room().phase, 'answer');
  console.log('words: matched alike, partners who leave and reports work');
}
