'use client';

import { useRef } from 'react';

import {
  TITLE_CHIP,
  TITLE_CHIP_ORB,
  useChipTurn,
} from '@/app/_site/title-chip';
import { StatusOrb, type StatusOrbTone } from '@/registry/ndeko/ui/status-orb';

/** The states a request goes through, in the order a person meets them. */
const TONES: StatusOrbTone[] = ['loading', 'warning', 'success', 'error'];

const SETTLED_TONE: StatusOrbTone = 'success';

function toneAt(index: number, isStill: boolean) {
  if (isStill) {
    return SETTLED_TONE;
  }
  return TONES[index];
}

/** A word of the home title in a pill, next to the status orb of the library running through its states. */
export function StateChip({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { index, isStill } = useChipTurn(ref, TONES.length);

  return (
    <span ref={ref} className={TITLE_CHIP}>
      <StatusOrb tone={toneAt(index, isStill)} className={TITLE_CHIP_ORB} />
      {children}
    </span>
  );
}
