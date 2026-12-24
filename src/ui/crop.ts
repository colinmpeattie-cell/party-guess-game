// The math behind the crop screen, kept apart so it can be tested.

/** A crop, as fractions of the photo's width and height. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** What a finger is dragging: a corner, or the whole box. */
export type Grip = 'tl' | 'tr' | 'bl' | 'br' | 'move';

export const WHOLE: Box = { x: 0, y: 0, w: 1, h: 1 };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The biggest centered box of this shape (width / height) in a photo of `photo` shape. */
export function boxOf(ratio: number, photo: number): Box {
  const k = ratio / photo;
  const w = Math.min(1, k);
  const h = Math.min(1, 1 / k);
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
}

/** What a touch at (px, py) grabs, with the photo drawn at width by height and `reach` points of slack. */
export function gripAt(b: Box, px: number, py: number, width: number, height: number, reach: number): Grip {
  const corners = [
    ['tl', b.x, b.y],
    ['tr', b.x + b.w, b.y],
    ['bl', b.x, b.y + b.h],
    ['br', b.x + b.w, b.y + b.h],
  ] as const;
  const near = corners
    .map(([grip, x, y]) => ({ grip, d: Math.hypot(x * width - px, y * height - py) }))
    .sort((a, c) => a.d - c.d)[0]!;
  return near.d <= reach ? near.grip : 'move';
}

/** The box after dragging `grip` by (dx, dy), all in fractions. It stays inside the photo and never gets smaller than the minimum. */
export function dragBox(b: Box, grip: Grip, dx: number, dy: number, minW: number, minH: number): Box {
  if (grip === 'move') return { ...b, x: clamp(b.x + dx, 0, 1 - b.w), y: clamp(b.y + dy, 0, 1 - b.h) };
  let { x, y } = b;
  let right = b.x + b.w;
  let bottom = b.y + b.h;
  if (grip === 'tl' || grip === 'bl') x = clamp(x + dx, 0, Math.max(0, right - minW));
  else right = clamp(right + dx, Math.min(1, x + minW), 1);
  if (grip === 'tl' || grip === 'tr') y = clamp(y + dy, 0, Math.max(0, bottom - minH));
  else bottom = clamp(bottom + dy, Math.min(1, y + minH), 1);
  return { x, y, w: right - x, h: bottom - y };
}

/** The box in whole pixels of a photo that is width by height. */
export function toPixels(b: Box, width: number, height: number) {
  const originX = clamp(Math.round(b.x * width), 0, width - 1);
  const originY = clamp(Math.round(b.y * height), 0, height - 1);
  return {
    originX,
    originY,
    width: clamp(Math.round(b.w * width), 1, width - originX),
    height: clamp(Math.round(b.h * height), 1, height - originY),
  };
}
