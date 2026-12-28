import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRoom, joinRoom } from '../src/game/engine.ts';
import { makeMove, startPlay, tickPlay } from '../src/game/play.ts';
import { KID_DECKS, optionArt, setOptionsOff } from '../src/game/content.ts';
import { ITEMS, MONEY, TEAM, dataOf, draft20 as rules, turnOf, winnerOf } from '../src/games/draft20/rules.ts';
import { LISTS, chooseLineups, nextDrafters, noteMatch, remembered } from '../src/games/draft20/lists.ts';

const av = { emoji: 'A', color: '#f00' };
type Room = ReturnType<typeof createRoom>;
function started(n: number): Room {
  const r = createRoom('ABCD', 'p0', 'P0', av, 'party', 'draft20');
  for (let i = 1; i < n; i++) joinRoom(r, `p${i}`, `P${i}`, av);
  startPlay(rules, r, 'p0', { lineups: chooseLineups(), drafters: ['p0', 'p1'] }, 0);
  return r;
}
const late = (r: Room) => tickPlay(rules, r, r.state.phaseEndsAt + 1000);
const move = (r: Room, m: unknown, who = r.state.movers![0]!) => makeMove(rules, r, who, r.state.step!, m, r.state.phaseStartedAt);
/** Up to the first bid of a match with two. */
function bidding(n = 2): Room {
  const r = started(n);
  if (n > 2) move(r, ['p0', 'p1']);
  move(r, 0);
  late(r);
  assert.equal(r.state.phase, 'bid');
  return r;
}
/** From a sold pick to the next time someone is asked. */
const on = (r: Room) => {
  while (r.state.status === 'playing' && r.state.movers?.length === 0) late(r);
};

test('every list has pictures we have, each with its own name', () => {
  for (const [id, { items }] of Object.entries(LISTS)) {
    assert.ok(items.length >= 15, id);
    const names = items.map((k) => optionArt(k)?.label);
    assert.ok(names.every(Boolean), `${id}: ${items.filter((k) => !optionArt(k))}`);
    assert.equal(new Set(names).size, items.length, `${id}: ${names.filter((x, i) => names.indexOf(x) !== i)}`);
  }
});

test('four lists of ten different pictures, new ones first, and no dates or alcohol with someone under 13', () => {
  const kids = new Set(KID_DECKS.flatMap((d) => d.items.map((i) => `${d.id}/${i[0]}`)));
  for (let i = 0; i < 100; i++) {
    const all = chooseLineups([], true);
    assert.equal(new Set(all.map((l) => l.list)).size, 4);
    for (const { items } of all) {
      assert.equal(new Set(items).size, ITEMS);
      assert.ok(items.every((k) => kids.has(k)));
    }
    const [seen] = chooseLineups();
    const recent = remembered(seen!.list, seen!.items);
    assert.ok(!chooseLineups(recent).some((l) => l.list === seen!.list));
  }
  setOptionsOff(LISTS.homes!.items.slice(0, 10));
  for (let i = 0; i < 50; i++) assert.ok(!chooseLineups().some((l) => l.list === 'homes'));
  setOptionsOff([]);
});

test('two raise each other until one says take it, and the last bid is paid', () => {
  const r = bidding();
  assert.equal(turnOf(r.state), 0);
  assert.throws(() => move(r, 0), /Bad choice/, 'the opener has to bid');
  assert.throws(() => move(r, 21), /Bad choice/);
  assert.throws(() => move(r, 1, 'p1'), /not your turn/);
  move(r, 1);
  assert.throws(() => move(r, 1), /Bad choice/, 'a raise is higher');
  move(r, 4);
  move(r, 7);
  move(r, 0);
  const d = dataOf(r.state);
  assert.equal(r.state.phase, 'answer');
  assert.deepEqual(d.sold, { to: 0, paid: 7 });
  assert.deepEqual(d.cash, [MONEY - 7, MONEY]);
  assert.deepEqual(d.teams[0], [{ item: d.item, paid: 7 }]);
  on(r);
  assert.equal(turnOf(r.state), 1, 'they take turns opening');
});

test('a bid the other cannot beat is sold right away', () => {
  const r = bidding();
  move(r, 20);
  assert.deepEqual(dataOf(r.state).sold, { to: 0, paid: 20 });
});

test('with one out of money, the other takes a pick for $1 or gives it away', () => {
  const r = bidding();
  move(r, 20);
  on(r);
  assert.equal(r.state.phase, 'offer');
  assert.deepEqual(r.state.movers, ['p1']);
  move(r, 0);
  assert.deepEqual(dataOf(r.state).sold, { to: 0, paid: 0 });
  on(r);
  late(r);
  assert.deepEqual(dataOf(r.state).sold, { to: 1, paid: 1 }, 'out of time takes it');
});

test('with both out of money, the rest is handed out in turn', () => {
  const r = bidding();
  move(r, 19);
  move(r, 0);
  on(r);
  move(r, 20);
  assert.deepEqual(dataOf(r.state).cash, [1, 0]);
  on(r);
  assert.equal(r.state.phase, 'offer');
  move(r, 1);
  const d = () => dataOf(r.state);
  assert.deepEqual(d().cash, [0, 0]);
  late(r);
  assert.deepEqual([d().at, d().sold], [3, { to: 1, paid: 0 }]);
  late(r);
  assert.deepEqual([d().at, d().sold], [4, { to: 0, paid: 0 }]);
});

test('out of time: the opener bids $1, and the other one lets it go', () => {
  const r = bidding();
  late(r);
  assert.deepEqual(dataOf(r.state).bid, { by: 0, amount: 1 });
  late(r);
  assert.deepEqual(dataOf(r.state).sold, { to: 0, paid: 1 });
});

test('what comes next stays secret, and both teams always end with five', () => {
  for (let i = 0; i < 200; i++) {
    const r = started(2 + (i % 3));
    while (r.state.status === 'playing') {
      const d = dataOf(r.state);
      if (d.list && d.at < ITEMS - 1) assert.ok(!JSON.stringify(r.state).includes(`"${(r.hidden as string[])[ITEMS - 1]}"`));
      const id = r.state.movers?.find((x) => !r.state.done.includes(x));
      if (id && Math.random() < 0.9) move(r, rules.fake(r, id).move, id);
      else late(r);
    }
    const d = dataOf(r.state);
    assert.deepEqual(d.teams.map((t) => t.length), [TEAM, TEAM]);
    d.teams.forEach((t, k) => assert.equal(t.reduce((sum, p) => sum + p.paid, 0), MONEY - d.cash[k]!));
    assert.equal(new Set(d.teams.flat().map((p) => p.item)).size, ITEMS);
    assert.equal(d.votes === null, r.state.players.length === 2);
  }
});

test('the host settles who drafts, everyone else votes, and a tie goes to more money left', () => {
  const r = started(4);
  assert.deepEqual(r.state.movers, ['p0']);
  assert.throws(() => move(r, ['p1', 'p1']), /Bad choice/);
  assert.throws(() => move(r, ['p1', 'nobody']), /Bad choice/);
  move(r, ['p2', 'p3']);
  assert.deepEqual(r.state.movers, ['p3'], 'the second one chooses the list');
  move(r, 0);
  while (r.state.phase !== 'vote') {
    if (r.state.movers!.length) move(r, r.state.phase === 'bid' ? (dataOf(r.state).bid ? 0 : 1) : 1);
    else late(r);
  }
  assert.deepEqual(r.state.movers, ['p0', 'p1']);
  move(r, 1, 'p0');
  assert.equal(dataOf(r.state).votes, null, 'votes stay secret');
  move(r, 1, 'p1');
  assert.equal(r.state.status, 'finished');
  assert.equal(dataOf(r.state).winner, 1);
  assert.deepEqual(r.state.players.map((p) => p.rank), [2, 2, 2, 1]);
  assert.equal(winnerOf({ a: 0, b: 1 }, [3, 5]), 1);
  assert.equal(winnerOf({ a: 0, b: 1 }, [5, 5]), null);
  assert.equal(winnerOf({ a: 0 }, [0, 5]), 0);
});

test('the winner stays on against whoever has waited the longest', () => {
  const s = { code: 'WXYZ', players: started(4).state.players };
  assert.notEqual(...nextDrafters(s));
  noteMatch('WXYZ', 1, ['p0', 'p1'], 'p1');
  noteMatch('WXYZ', 2, ['p1', 'p2'], 'p1');
  for (let i = 0; i < 20; i++) assert.deepEqual(nextDrafters(s), ['p1', 'p3']);
  noteMatch('WXYZ', 3, ['p1', 'p3'], null);
  assert.equal(nextDrafters(s)[0], 'p0', 'after a draw both step down');
});
