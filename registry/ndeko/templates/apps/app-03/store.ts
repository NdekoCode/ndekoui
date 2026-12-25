'use client';

import { useState } from 'react';

import { firstRecorder, type Recorder } from './model';

export type Store = {
  recorder: Recorder;
  act: (change: (recorder: Recorder) => Recorder) => void;
};

export function useStore(): Store {
  const [recorder, act] = useState(firstRecorder);
  return { recorder, act };
}
