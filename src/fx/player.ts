// One sound that can be played. The app uses expo-audio. A browser gets its own player on Web Audio, because its
// audio elements start late on an iPhone, can't change volume there, and can't loop without a gap.

import { Asset } from 'expo-asset';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { Platform } from 'react-native';

export type Player = Pick<AudioPlayer, 'play' | 'pause' | 'seekTo' | 'remove' | 'volume' | 'loop' | 'playing'>;

const web = Platform.OS === 'web' && typeof window !== 'undefined' && !!window.AudioContext;

/** `source`: one of our files, or the address of a sound made on this phone. */
export const makePlayer = (source: number | string): Player => (web ? new WebPlayer(source) : createAudioPlayer(source));

/** Short enough to feel instant, long enough not to click. */
const EDGE = 0.03;

/**
 * A silent loop in an ordinary audio element. While one plays, an iPhone treats the page's sound like a video's and
 * plays it with the phone on silent. The setting for that, navigator.audioSession, is ignored inside an embedded page.
 */
function silence() {
  const rate = 8000;
  const wav = new DataView(new ArrayBuffer(44 + rate));
  const text = (at: number, s: string) => [...s].forEach((c, i) => wav.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  wav.setUint32(4, 36 + rate, true);
  text(8, 'WAVEfmt ');
  wav.setUint32(16, 16, true);
  wav.setUint16(20, 1, true); // plain samples
  wav.setUint16(22, 1, true); // one channel
  wav.setUint32(24, rate, true);
  wav.setUint32(28, rate, true);
  wav.setUint16(32, 1, true);
  wav.setUint16(34, 8, true);
  text(36, 'data');
  wav.setUint32(40, rate, true);
  for (let i = 44; i < wav.byteLength; i++) wav.setUint8(i, 128); // the middle, so no sound
  const el = new Audio(URL.createObjectURL(new Blob([wav], { type: 'audio/wav' })));
  el.loop = true;
  return el;
}

const all = new Set<WebPlayer>();

let shared: { ctx: AudioContext; out: AudioNode } | null = null;

function output() {
  if (shared) return shared;
  // The rate of all our files. Converting them can leave a click where a loop meets itself.
  const ctx = new AudioContext({ sampleRate: 44100 });
  // Sounds that land together get squeezed instead of crackling.
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -4;
  limit.knee.value = 4;
  limit.ratio.value = 20;
  limit.attack.value = 0.002;
  limit.release.value = 0.12;
  // The limiter also makes everything louder; this takes that back.
  const level = ctx.createGain();
  level.gain.value = 0.77;
  limit.connect(level).connect(ctx.destination);
  shared = { ctx, out: limit };

  // Browsers hold all sound until the first tap, and an iPhone stops it again after a call or a locked screen.
  const hush = silence();
  const wake = () => {
    if (hush.paused && !document.hidden) hush.play().catch(() => {});
    if (ctx.state === 'running' || document.hidden) return;
    ctx.resume().catch(() => {});
    // An iPhone may look at resume() only after the tap is over, but it always counts a sound started during one.
    const blip = ctx.createBufferSource();
    blip.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    blip.connect(ctx.destination);
    blip.start();
  };
  ctx.addEventListener('statechange', () => {
    if (ctx.state === 'running') for (const p of all) p.go();
  });
  const tapped = () => {
    wake();
    for (const p of all) p.unlock();
  };
  for (const e of ['touchend', 'click', 'keydown']) document.addEventListener(e, tapped, true);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return wake();
    hush.pause();
    ctx.suspend().catch(() => {});
  });
  return shared;
}

/**
 * The samples of a plain 16-bit WAV, which all our files are, just as they were drawn. A browser's own decoder may
 * trim or pad a file, which leaves a hole in a loop and can swallow a very short sound.
 */
function readWav(ctx: AudioContext, bytes: ArrayBuffer): AudioBuffer | null {
  const v = new DataView(bytes);
  const tag = (at: number) => String.fromCharCode(v.getUint8(at), v.getUint8(at + 1), v.getUint8(at + 2), v.getUint8(at + 3));
  if (v.byteLength < 44 || tag(0) !== 'RIFF' || tag(8) !== 'WAVE') return null;
  let channels = 0;
  let rate = 0;
  for (let at = 12; at + 8 <= v.byteLength; ) {
    const size = v.getUint32(at + 4, true);
    if (tag(at) === 'fmt ') {
      if (v.getUint16(at + 8, true) !== 1 || v.getUint16(at + 22, true) !== 16) return null;
      channels = v.getUint16(at + 10, true);
      rate = v.getUint32(at + 12, true);
    } else if (tag(at) === 'data') {
      const length = Math.floor(Math.min(size, v.byteLength - at - 8) / 2 / channels);
      if (!channels || !length) return null;
      const out = ctx.createBuffer(channels, length, rate);
      for (let c = 0; c < channels; c++) {
        const to = out.getChannelData(c);
        for (let i = 0, from = at + 8 + c * 2; i < length; i++, from += channels * 2) to[i] = v.getInt16(from, true) / 32768;
      }
      return out;
    }
    at += 8 + size + (size % 2);
  }
  return null;
}

class WebPlayer implements Player {
  loop = false;
  playing = false;
  private data: AudioBuffer | null = null;
  /** Used if the browser can't read the file this way. */
  private plain: AudioPlayer | null = null;
  private level: GainNode;
  private loud = 1;
  private now: { source: AudioBufferSourceNode; edge: GainNode; at: number } | null = null;
  private from = 0;
  private asked = 0;
  private unlocked = false;

  constructor(source: number | string) {
    const { ctx, out } = output();
    this.level = ctx.createGain();
    this.level.connect(out);
    all.add(this);
    this.load(ctx, source);
  }

  /** For a plain player: a phone wants each one touched by a tap before it plays on its own. */
  unlock() {
    const media = (this.plain as unknown as { media?: HTMLMediaElement } | null)?.media;
    if (!media?.paused) return;
    if (!this.unlocked) media.load();
    this.unlocked = true;
    if (this.playing && this.loop) this.plain?.play();
  }

  /** The browser lets sound through now. Music that waited for it starts. An effect only waits for the tap it belongs to, or they would all go off at once. */
  go() {
    if (!this.playing || this.now || this.plain) return;
    if (this.loop || performance.now() - this.asked < 250) this.start();
    else this.end();
  }

  private async load(ctx: AudioContext, source: number | string) {
    let file: Blob | null = null;
    try {
      file = await (await fetch(typeof source === 'string' ? source : Asset.fromModule(source).uri)).blob();
      const bytes = await file.arrayBuffer();
      this.data = readWav(ctx, bytes) ?? (await ctx.decodeAudioData(bytes));
    } catch (e) {
      console.warn('web audio failed, using a plain player', e);
      this.plain = createAudioPlayer(file ? { uri: URL.createObjectURL(file) } : source);
      this.plain.volume = this.loud;
      this.plain.loop = this.loop;
    }
    if (this.plain ? this.playing : this.level.context.state === 'running') this.start();
  }

  get volume() {
    return this.loud;
  }
  set volume(v: number) {
    this.loud = v;
    if (this.plain) this.plain.volume = v;
    this.level.gain.setTargetAtTime(v, this.level.context.currentTime, 0.015);
  }

  play() {
    if (this.playing && !this.plain) return;
    this.playing = true;
    this.asked = performance.now();
    if (this.plain) return this.plain.play();
    if (this.level.context.state === 'running') return this.start();
    // Held back by the browser until the first tap, see go().
    (this.level.context as AudioContext).resume().catch(() => {});
  }

  private start() {
    if (!this.playing || this.now) return;
    if (this.plain) return this.plain.play();
    if (!this.data) return;
    const late = (performance.now() - this.asked) / 1000;
    // A sound that comes late joins where it would have been by now.
    const from = this.from + (this.loop || late < 0.15 ? 0 : late);
    if (from >= this.data.duration && !this.loop) return this.end();
    const ctx = this.level.context;
    const source = ctx.createBufferSource();
    const edge = ctx.createGain();
    source.buffer = this.data;
    source.loop = this.loop;
    if (from > 0) {
      edge.gain.setValueAtTime(0, ctx.currentTime);
      edge.gain.linearRampToValueAtTime(1, ctx.currentTime + EDGE);
    }
    source.connect(edge).connect(this.level);
    source.start(0, from % this.data.duration);
    const mine = { source, edge, at: ctx.currentTime - from };
    source.onended = () => {
      if (this.now === mine) this.end();
    };
    this.now = mine;
  }

  private end() {
    this.now = null;
    this.playing = false;
    this.from = 0;
  }

  /** Lets go of what is heard now, over a few hundredths of a second. */
  private drop() {
    if (!this.now) return;
    const { source, edge } = this.now;
    const t = edge.context.currentTime;
    edge.gain.cancelScheduledValues(t);
    edge.gain.setTargetAtTime(0, t, EDGE / 3);
    source.stop(t + EDGE * 2);
    this.now = null;
  }

  pause() {
    this.plain?.pause();
    if (this.now && this.data) this.from = (this.level.context.currentTime - this.now.at) % this.data.duration;
    this.drop();
    this.playing = false;
  }

  /** For a sound that won't be played again. */
  remove() {
    this.pause();
    this.plain?.remove();
    all.delete(this);
  }

  async seekTo(seconds: number) {
    if (this.plain) return this.plain.seekTo(seconds);
    const was = this.playing;
    this.drop();
    this.playing = false;
    this.from = seconds;
    if (was) this.play();
  }
}
