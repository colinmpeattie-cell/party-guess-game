// What happens to a recording between the microphone and the speaker: cut, evened out and turned around. Plain numbers, so tests can run it.

/** Quieter than this, from -1 to 1, is a silent room and not someone speaking. */
const SILENCE = 0.004;
const PEAK = 0.9;
/** A quiet voice is made louder, but not so much that the room's hiss takes over. */
const MOST_GAIN = 30;

/** Each sample as a number from -1 to 1, with several channels mixed into one. */
export function samplesOf(data: ArrayBuffer, channels: number): Float32Array {
  const all = new Float32Array(data);
  if (channels < 2) return all;
  const out = new Float32Array(Math.floor(all.length / channels));
  for (let i = 0; i < out.length; i++) {
    let sum = 0;
    for (let c = 0; c < channels; c++) sum += all[i * channels + c]!;
    out[i] = sum / channels;
  }
  return out;
}

/** The voice in a recording: without the silence around it, at an even loudness, and reversed. Null if nobody spoke. */
export function flip(parts: Float32Array[], rate: number): Float32Array | null {
  const x = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    x.set(p, at);
    at += p.length;
  }
  // How loud each hundredth of a second is, around its own middle: some microphones have a constant offset.
  const n = Math.round(rate / 100);
  const loud: number[] = [];
  for (let from = 0; from + n <= x.length; from += n) {
    let sum = 0;
    let squares = 0;
    for (let i = from; i < from + n; i++) {
      sum += x[i]!;
      squares += x[i]! * x[i]!;
    }
    loud.push(Math.sqrt(Math.max(0, squares / n - (sum / n) ** 2)));
  }
  const sorted = [...loud].sort((a, b) => a - b);
  const top = sorted[Math.floor(sorted.length * 0.97)] ?? 0;
  const room = sorted[Math.floor(sorted.length * 0.1)] ?? 0;
  if (top < SILENCE) return null;
  // Speech stands out from the room; a click or a hum that never changes doesn't count.
  const line = Math.max(SILENCE / 2, top * 0.08, Math.min(room * 2, top * 0.4));
  const first = loud.findIndex((l) => l > line);
  const last = loud.findLastIndex((l) => l > line);
  if (first < 0 || last - first < 8) return null;
  // A tenth of a second around it, so soft starts and ends aren't cut off.
  const from = Math.max(0, first - 10) * n;
  const to = Math.min(x.length, (last + 11) * n);

  let mean = 0;
  for (let i = from; i < to; i++) mean += x[i]!;
  mean /= to - from;
  let peak = 0;
  for (let i = from; i < to; i++) peak = Math.max(peak, Math.abs(x[i]! - mean));
  const gain = Math.min(MOST_GAIN, PEAK / peak);
  const out = new Float32Array(to - from);
  for (let i = 0; i < out.length; i++) {
    // Soft edges, so it doesn't click.
    const edge = Math.min(1, i / n, (out.length - 1 - i) / n);
    out[i] = (x[to - 1 - i]! - mean) * gain * edge;
  }
  return out;
}

/** A plain 16-bit WAV file with one channel. */
export function wavOf(x: Float32Array, rate: number): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(44 + x.length * 2);
  const v = new DataView(bytes.buffer);
  const text = (at: number, s: string) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  v.setUint32(4, 36 + x.length * 2, true);
  text(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // plain samples
  v.setUint16(22, 1, true); // one channel
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  text(36, 'data');
  v.setUint32(40, x.length * 2, true);
  for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, x[i]!)) * 32767), true);
  return bytes;
}
