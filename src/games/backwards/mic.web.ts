// The microphone in a browser. See mic.ts. Nothing is written anywhere: the clip lives in the page's memory.

import { useRef } from 'react';
import type { Mic } from './mic.ts';

export const hearWords = async (_on: boolean) => {};

export function useMic(): Mic {
  const now = useRef<{ recorder: MediaRecorder; blobs: Blob[] } | null>(null);
  const open = () => navigator.mediaDevices.getUserMedia({ audio: { autoGainControl: true, noiseSuppression: false, echoCancellation: false } });
  const close = (s: MediaStream) => s.getTracks().forEach((t) => t.stop());
  return {
    async allow() {
      try {
        close(await open());
        return true;
      } catch {
        return false;
      }
    },
    async start() {
      const recorder = new MediaRecorder(await open());
      const blobs: Blob[] = [];
      recorder.ondataavailable = (e) => blobs.push(e.data);
      now.current = { recorder, blobs };
      await new Promise<void>((done) => {
        recorder.onstart = () => done();
        recorder.start();
      });
    },
    async stop() {
      const { recorder, blobs } = now.current!;
      now.current = null;
      await new Promise<void>((done) => {
        recorder.onstop = () => done();
        recorder.stop();
      });
      close(recorder.stream);
      const ctx = new OfflineAudioContext(1, 1, 44100);
      const sound = await ctx.decodeAudioData(await new Blob(blobs, { type: recorder.mimeType }).arrayBuffer());
      return { parts: [sound.getChannelData(0)], rate: sound.sampleRate };
    },
  };
}

const clips = new Set<string>();

export function keepClip(wav: Uint8Array<ArrayBuffer>): string {
  const url = URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }));
  clips.add(url);
  return url;
}

export function dropClips() {
  for (const url of clips) URL.revokeObjectURL(url);
  clips.clear();
}
