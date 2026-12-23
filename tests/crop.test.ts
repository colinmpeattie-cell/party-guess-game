import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WHOLE, boxOf, dragBox, gripAt, toPixels, type Grip } from '../src/ui/crop.ts';

test('quick shapes are centered and have the right shape', () => {
  for (const photo of [16 / 9, 1, 3 / 4]) {
    for (const ratio of [0.72, 1]) {
      const b = boxOf(ratio, photo);
      assert.ok(Math.abs((b.w * photo) / b.h - ratio) < 1e-9);
      assert.ok(Math.abs(b.x * 2 + b.w - 1) < 1e-9 && Math.abs(b.y * 2 + b.h - 1) < 1e-9);
      assert.ok(Math.max(b.w, b.h) === 1, 'as big as it can be');
    }
  }
});

test('a touch grabs the nearest corner, or moves the box', () => {
  assert.equal(gripAt(WHOLE, 5, 5, 300, 400, 40), 'tl');
  assert.equal(gripAt(WHOLE, 310, 390, 300, 400, 40), 'br');
  assert.equal(gripAt(WHOLE, 150, 200, 300, 400, 40), 'move');
});

test('dragging never leaves the photo or gets too small', () => {
  const from = { x: 0.2, y: 0.3, w: 0.5, h: 0.4 };
  for (const grip of ['tl', 'tr', 'bl', 'br', 'move'] as Grip[]) {
    for (const dx of [-2, -0.1, 0, 0.1, 2]) {
      for (const dy of [-2, 0.1, 2]) {
        const b = dragBox(from, grip, dx, dy, 0.15, 0.15);
        assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= 1 + 1e-9 && b.y + b.h <= 1 + 1e-9, `${grip} ${dx} ${dy}`);
        assert.ok(b.w >= 0.15 - 1e-9 && b.h >= 0.15 - 1e-9, `${grip} ${dx} ${dy}`);
        const px = toPixels(b, 1001, 333);
        assert.ok(px.originX + px.width <= 1001 && px.originY + px.height <= 333);
      }
    }
  }
  assert.deepEqual(dragBox(from, 'move', 9, 9, 0.1, 0.1), { ...from, x: 0.5, y: 0.6 });
});
