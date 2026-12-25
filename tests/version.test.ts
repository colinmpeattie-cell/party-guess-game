import { test } from 'node:test';
import assert from 'node:assert/strict';
import { olderThan } from '../src/game/version.ts';

test('only a really older version is told to update', () => {
  assert.ok(olderThan('1.0.0', '1.0.1'));
  assert.ok(olderThan('1.9.0', '1.10.0'));
  assert.ok(olderThan('1.0', '1.0.1'));
  for (const [a, b] of [['1.0.0', '1.0.0'], ['1.0', '1.0.0'], ['2.0.0', '1.9.9'], ['', '1.0.0'], ['1.0.0', ''], ['1.0.0', 'soon']] as const) assert.ok(!olderThan(a, b), `${a} ${b}`);
});
