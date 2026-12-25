'use client';

import { useEffect, useState } from 'react';

const SAMPLE_COUNT = 512;

const LOUDNESS = 3.4;

export type RecorderNews =
  | { kind: 'asking' }
  | { kind: 'on' }
  | { kind: 'blocked' }
  | { kind: 'ready'; address: string };

type Listener = (news: RecorderNews) => void;

type Session = {
  stream: MediaStream;
  context: AudioContext;
  analyser: AnalyserNode;
  samples: Uint8Array<ArrayBuffer>;
  recorder: MediaRecorder;
};

function stopTracks(stream: MediaStream | undefined) {
  stream?.getTracks().forEach((track) => track.stop());
}

function levelOf({ analyser, samples }: Session) {
  analyser.getByteTimeDomainData(samples);
  let sum = 0;
  for (const sample of samples) {
    const centred = (sample - 128) / 128;
    sum += centred * centred;
  }
  const mean = sum / samples.length;
  const loudness = Math.sqrt(mean) * LOUDNESS;
  return Math.min(1, loudness);
}

function createRecorder() {
  let session: Session | undefined;
  let address: string | undefined;
  let attempt = 0;

  function release() {
    stopTracks(session?.stream);
    void session?.context.close();
    session = undefined;
  }

  function discard() {
    attempt += 1;
    release();
    if (address !== undefined) {
      URL.revokeObjectURL(address);
      address = undefined;
    }
  }

  function open(stream: MediaStream, tell: Listener) {
    const recorder = new MediaRecorder(stream);
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    const samples = new Uint8Array(SAMPLE_COUNT);
    analyser.fftSize = SAMPLE_COUNT;
    context.createMediaStreamSource(stream).connect(analyser);
    recorder.ondataavailable = (event) => {
      const isDiscarded = session?.recorder !== recorder;
      if (isDiscarded) {
        return;
      }
      release();
      address = URL.createObjectURL(event.data);
      tell({ kind: 'ready', address });
    };
    recorder.start();
    session = { stream, context, analyser, samples, recorder };
  }

  async function start(tell: Listener) {
    discard();
    const token = attempt;
    let stream: MediaStream | undefined;
    tell({ kind: 'asking' });
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (token !== attempt) {
        stopTracks(stream);
        return;
      }
      open(stream, tell);
      tell({ kind: 'on' });
    } catch {
      stopTracks(stream);
      if (token === attempt) {
        tell({ kind: 'blocked' });
      }
    }
  }

  function pause() {
    session?.recorder.pause();
  }

  function resume() {
    session?.recorder.resume();
  }

  function finish() {
    session?.recorder.stop();
  }

  // NOTE: how loud the microphone is right now, between 0 and 1.
  function level() {
    if (!session) {
      return 0;
    }
    return levelOf(session);
  }

  return { discard, finish, level, pause, resume, start };
}

export function useRecorder() {
  const [recorder] = useState(createRecorder);

  useEffect(() => recorder.discard, [recorder]);

  return recorder;
}
