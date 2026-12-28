// Everything heard and recorded in one turn, on the phone of whoever speaks. The recording lives here and goes with it.

import { useCallback, useEffect, useRef, useState } from 'react';
import { gameNow } from '../../backend/store.ts';
import { feel } from '../../fx/feedback.ts';
import { makePlayer, type Player } from '../../fx/player.ts';
import { CLIPS } from './clips.ts';
// No extension, so the browser build picks mic.web.ts.
import { dropClips, hearWords, keepClip, useMic } from './mic';
import { flip, wavOf } from './sound.ts';

export const RECORD_MS = 4_000;
/** The start sound rings out before the microphone listens, or it would be in the recording. */
const RECORD_AFTER = 450;
const GAP = 450;

export type SpeakStage = 'word' | 'back' | 'try' | 'recording' | 'working' | 'done';
interface Clip {
  source: number | string;
  ms: number;
}

/** `mine`: this phone's player speaks. `pretend`: a made-up room, where this phone also plays the others. */
export function useTurn({ mine, pretend, word }: { mine: boolean; pretend: boolean; word: string | null }) {
  const [stage, setStage] = useState<SpeakStage>('word');
  const [playing, setPlaying] = useState(false);
  const [second, setSecond] = useState(false);
  const [again, setAgain] = useState(0);
  const [replayed, setReplayed] = useState(false);
  const [heard, setHeard] = useState<boolean | null>(null);
  const [span, setSpan] = useState<{ phaseStartedAt: number; phaseEndsAt: number } | null>(null);
  const [recorded, setRecorded] = useState<Clip | null>(null);

  const mic = useMic();
  const micRef = useRef(mic);
  useEffect(() => {
    micRef.current = mic;
  });
  const players = useRef(new Map<number | string, Player>());
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const listening = useRef(false);
  const noMic = useRef(false);
  const gone = useRef(false);
  /** The word being played, which for a made-up speaker is only known once they are done. */
  const spoken = useRef(word);
  const clip = useRef<Clip | null>(null);

  const later = useCallback((ms: number, f: () => void) => {
    const id = setTimeout(() => {
      timers.current.delete(id);
      f();
    }, ms);
    timers.current.add(id);
  }, []);

  const ready = useCallback((source: number | string) => {
    const had = players.current.get(source);
    if (had) return had;
    const p = makePlayer(source);
    players.current.set(source, p);
    return p;
  }, []);

  const start = useCallback(
    ({ source, ms }: Clip, then?: () => void) => {
      const p = ready(source);
      p.seekTo(0).catch(() => {});
      p.play();
      setPlaying(true);
      later(ms + 100, () => {
        setPlaying(false);
        then?.();
      });
    },
    [ready, later],
  );

  const speaks = mine || pretend;
  useEffect(() => {
    gone.current = false;
    const all = players.current;
    const waiting = timers.current;
    if (speaks) {
      dropClips();
      hearWords(true);
    }
    return () => {
      gone.current = true;
      waiting.forEach(clearTimeout);
      waiting.clear();
      if (listening.current) micRef.current.stop().catch(() => {}).finally(() => hearWords(false));
      listening.current = false;
      for (const p of all.values()) p.remove();
      all.clear();
      if (!speaks) return;
      dropClips();
      hearWords(false);
    };
  }, [speaks]);

  // The clips are loaded while the ears are being covered.
  useEffect(() => {
    if (!word || !CLIPS[word]) return;
    spoken.current = word;
    ready(CLIPS[word][0]);
    ready(CLIPS[word][1]);
  }, [word, ready]);

  const keep = useCallback((c: Clip) => {
    clip.current = c;
    setRecorded(c);
  }, []);

  const listen = useCallback(() => {
    const c = CLIPS[spoken.current ?? ''];
    if (!c) return setStage('try');
    later(500, () =>
      start({ source: c[0], ms: c[2] }, () =>
        later(GAP, () => {
          setStage('back');
          start({ source: c[1], ms: c[2] }, () => later(200, () => setStage('try')));
        }),
      ),
    );
  }, [later, start]);

  const hearAgain = () => {
    const c = CLIPS[spoken.current ?? ''];
    if (!c || playing) return;
    setAgain((n) => n + 1);
    start({ source: c[1], ms: c[2] });
  };

  const stop = async () => {
    if (!listening.current) return;
    listening.current = false;
    setStage('working');
    let got: Clip | null = null;
    try {
      if (noMic.current) got = asSpoken();
      else {
        const { parts, rate } = await micRef.current.stop();
        // Too late: the turn is over, so what was heard is let go.
        if (gone.current) return;
        const back = flip(parts, rate);
        if (back) got = { source: keepClip(wavOf(back, rate)), ms: Math.round((back.length / rate) * 1000) };
      }
    } catch (e) {
      console.warn('recording failed', e);
    }
    setHeard(!!got);
    if (!got) {
      feel('nope');
      return setStage('try');
    }
    keep(got);
    ready(got.source);
    feel('recorded');
    setStage('done');
  };

  const record = async () => {
    if (listening.current || stage !== 'try') return;
    listening.current = true;
    setHeard(null);
    setStage('working');
    feel('record');
    await new Promise((r) => setTimeout(r, RECORD_AFTER));
    try {
      if (!noMic.current && listening.current) await micRef.current.start();
    } catch (e) {
      console.warn('microphone failed', e);
      listening.current = false;
      setHeard(false);
      hearWords(true);
      return setStage('try');
    }
    // The turn ended in the meantime.
    if (gone.current || !listening.current) {
      if (!noMic.current) micRef.current.stop().catch(() => {});
      return;
    }
    const now = gameNow();
    setSpan({ phaseStartedAt: now, phaseEndsAt: now + RECORD_MS });
    setStage('recording');
    later(RECORD_MS, () => stop());
  };

  /** Out of time while recording: nothing is kept. */
  const halt = useCallback(() => {
    if (!listening.current) return;
    listening.current = false;
    if (!noMic.current) micRef.current.stop().catch(() => {});
  }, []);

  /** Without a voice, a pretend room says the word perfectly. */
  const asSpoken = (): Clip | null => {
    const c = CLIPS[spoken.current ?? ''];
    return c ? { source: c[0], ms: c[2] } : null;
  };

  const play = () => {
    if (clip.current) start(clip.current);
  };

  const pretendTo = useCallback(
    (said: string) => {
      const c = CLIPS[said];
      if (!c) return;
      spoken.current = said;
      keep({ source: c[0], ms: c[2] });
      later(600, () => start({ source: c[0], ms: c[2] }));
    },
    [keep, later, start],
  );

  /** At the end: the word, then the attempt. */
  const laugh = useCallback(() => {
    const c = CLIPS[spoken.current ?? ''];
    const mineToo = clip.current;
    if (!c || !mineToo) return;
    later(900, () =>
      start({ source: c[0], ms: c[2] }, () => {
        if (mineToo.source === c[0]) return;
        later(GAP, () => {
          setSecond(true);
          start(mineToo);
        });
      }),
    );
  }, [later, start]);

  return {
    stage,
    playing,
    /** The attempt is being played at the end, after the word. */
    second,
    /** How often the reversed word was heard again. */
    again,
    /** The guesser had their second listen. */
    replayed,
    /** False when the last recording had no voice in it. */
    heard,
    /** When the recording started and has to end. */
    span,
    recorded: !!recorded,
    /** Asks for the microphone. A pretend room goes on without one. */
    async allow() {
      const yes = await micRef.current.allow().catch(() => false);
      // Asking can leave the phone set up for recording.
      hearWords(true);
      noMic.current = !yes;
      return yes || pretend;
    },
    listen,
    hearAgain,
    record,
    stop,
    halt,
    play,
    replay() {
      setReplayed(true);
      play();
    },
    pretendTo,
    laugh,
  };
}

export type TurnSound = ReturnType<typeof useTurn>;
