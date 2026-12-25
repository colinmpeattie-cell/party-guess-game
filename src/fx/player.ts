// One sound that can be played. The app uses expo-audio. A browser gets its own player on Web Audio, because its
// audio elements start late on an iPhone, can't change volume there, and can't loop without a gap.

import { Asset } from 'expo-asset';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { Platform } from 'react-native';

export type Player = Pick<AudioPlayer, 'play' | 'pause' | 'seekTo' | 'volume' | 'loop' | 'playing'>;

const web = Platform.OS === 'web' && typeof window !== 'undefined' && !!window.AudioContext;

export const makePlayer = (source: number): Player => (web ? new WebPlayer(source) : createAudioPlayer(source));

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
    if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  };
  for (const e of ['touchend', 'click', 'keydown']) document.addEventListener(e, wake, true);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return wake();
    hush.pause();
    ctx.suspend().catch(() => {});
  });
  return shared;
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

  constructor(source: number) {
    const { ctx, out } = output();
    this.level = ctx.createGain();
    this.level.connect(out);
    this.load(ctx, source);
  }

  private async load(ctx: AudioContext, source: number) {
    try {
      const file = await fetch(Asset.fromModule(source).uri);
      this.data = await ctx.decodeAudioData(await file.arrayBuffer());
    } catch (e) {
      console.warn('web audio failed, using a plain player', e);
      this.plain = createAudioPlayer(source);
      this.plain.loop = this.loop;
    }
    if (this.playing) this.start();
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
    if (this.playing) return;
    this.playing = true;
    this.asked = performance.now();
    if (this.level.context.state === 'running') return this.start();
    // Held back by the browser. Music waits for a tap. An effect only waits for the tap it belongs to, or
    // they would all go off at once.
    const asked = this.asked;
    (this.level.context as AudioContext).resume().then(
      () => {
        if (this.asked !== asked) return;
        if (this.loop || performance.now() - asked < 250) this.start();
        else if (!this.now) this.end();
      },
      () => {},
    );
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

  async seekTo(seconds: number) {
    if (this.plain) return this.plain.seekTo(seconds);
    const was = this.playing;
    this.drop();
    this.playing = false;
    this.from = seconds;
    if (was) this.play();
  }
}
