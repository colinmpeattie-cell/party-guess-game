// How the phone is being held, from its accelerometer: which way the number has to be turned to read
// upright, and whether the player is looking at the screen instead of holding it to their forehead.

export interface Pull {
  x: number;
  y: number;
  z: number;
}

export interface Hold {
  /** Degrees to turn the number by, clockwise. */
  turn: 0 | 90 | 180 | 270;
  /** The screen faces up, as when someone looks down at it. */
  faceUp: boolean;
  /** Smoothed, because heads and hands shake. */
  pull: Pull;
}

const KEEP = 0.6;
/** One side has to pull this much harder than the other before the number turns, so it doesn't flicker at an angle. */
const CLEARLY = 1.4;

/** `raw` is where gravity pulls, in g: x to the right of the phone, y to its top, z out of its screen. */
export function nextHold(was: Hold | null, raw: Pull): Hold {
  const mix = (a: number, b: number) => (was ? a * KEEP + b * (1 - KEEP) : b);
  const pull = { x: mix(was?.pull.x ?? 0, raw.x), y: mix(was?.pull.y ?? 0, raw.y), z: mix(was?.pull.z ?? 0, raw.z) };
  // It hides at the first sign, and comes back only once the phone is steady again.
  const faceUp = raw.z < -0.6 || (!!was?.faceUp && pull.z < -0.45);
  const [across, along] = [Math.abs(pull.x), Math.abs(pull.y)];
  let turn = was?.turn ?? 0;
  if (Math.max(across, along) > 0.5) {
    if (across > along * CLEARLY) turn = pull.x > 0 ? 270 : 90;
    else if (along > across * CLEARLY) turn = pull.y > 0 ? 180 : 0;
  }
  return { turn, faceUp, pull };
}
