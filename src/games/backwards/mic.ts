// The microphone on a phone. Sound comes in as plain numbers and is only ever kept in memory. The one file is the
// reversed clip, because the phone can't play from memory; it goes when the turn ends.
// The browser has its own version, mic.web.ts.

import { useRef } from 'react';
import { requestRecordingPermissionsAsync, setAudioModeAsync, useAudioStream } from 'expo-audio';
import { Directory, File, Paths } from 'expo-file-system';
import { samplesOf } from './sound.ts';

export interface Mic {
  /** Asks the player, the first time. False if they said no. */
  allow(): Promise<boolean>;
  /** Resolves once it is listening. */
  start(): Promise<void>;
  stop(): Promise<{ parts: Float32Array[]; rate: number }>;
}

/** The app's own sounds follow the silent switch, but a word you can't hear can't be played. */
export const hearWords = (on: boolean) => setAudioModeAsync({ playsInSilentMode: on, allowsRecording: false, interruptionMode: 'mixWithOthers' }).catch(() => {});

export function useMic(): Mic {
  const parts = useRef<Float32Array[]>([]);
  const rate = useRef(44100);
  const { stream } = useAudioStream({
    sampleRate: 44100,
    channels: 1,
    onBuffer: (b) => {
      rate.current = b.sampleRate;
      parts.current.push(samplesOf(b.data, b.channels));
    },
  });
  return {
    allow: async () => (await requestRecordingPermissionsAsync()).granted,
    async start() {
      parts.current = [];
      await stream.start();
    },
    async stop() {
      // The last tenth of a second is still on its way.
      await new Promise((r) => setTimeout(r, 120));
      stream.stop();
      // While it records, an iPhone plays nothing.
      await hearWords(true);
      const heard = { parts: parts.current, rate: rate.current };
      parts.current = [];
      return heard;
    },
  };
}

const folder = () => new Directory(Paths.cache, 'say-it-backwards');
let made = 0;

/** Keeps a clip for this turn and gives its address. */
export function keepClip(wav: Uint8Array<ArrayBuffer>): string {
  folder().create({ intermediates: true, idempotent: true });
  // A new name each time, or the phone may play the one before.
  const file = new File(folder(), `${Date.now()}-${made++}.wav`);
  file.create();
  file.write(wav);
  return file.uri;
}

/** Deletes every clip, also any left by an app that was closed mid-turn. */
export function dropClips() {
  try {
    if (folder().exists) folder().delete();
  } catch (e) {
    console.warn('could not delete a recording', e);
  }
}
