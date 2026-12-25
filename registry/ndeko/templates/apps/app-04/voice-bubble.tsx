import { PauseIcon, PlayIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

import {
  clockOf,
  heardOf,
  isSounding,
  seekVoice,
  toggleVoice,
  VOICE_BARS,
  voiceHeightOf,
  voiceSecondsOf,
} from './model';
import type { Store } from './store';

const PLAY =
  'bg-primary text-primary-foreground focus-visible:ring-ring/25 grid size-8 shrink-0 cursor-pointer place-items-center rounded-full outline-none transition-[scale] duration-150 active:scale-[0.97] focus-visible:ring-[3px]';

const BAR =
  'h-full min-w-0 flex-1 origin-center rounded-full transition-colors duration-150';

const BARS = Array.from({ length: VOICE_BARS }, (_, bar) => bar);

function barToneOf(isHeard: boolean) {
  if (isHeard) {
    return 'bg-primary';
  }
  return 'bg-foreground/20';
}

function playLabelOf(isPlaying: boolean) {
  if (isPlaying) {
    return 'Pause the voice message';
  }
  return 'Play the voice message';
}

export function VoiceBubble({ store, id }: { store: Store; id: number }) {
  const { chat, act } = store;
  const seconds = voiceSecondsOf(chat, id);
  const heard = heardOf(chat, id);
  const isPlaying = isSounding(chat, id);
  const part = heard / Math.max(seconds, 1);
  const reached = part * VOICE_BARS;
  const left = seconds - heard;

  function seek(event: React.ChangeEvent<HTMLInputElement>) {
    const percent = event.target.valueAsNumber;
    act((chat) => seekVoice(chat, id, percent / 100));
  }

  return (
    <div className='bg-foreground/[0.05] flex w-full max-w-72 items-center gap-2.5 rounded-2xl p-2 pe-3.5'>
      <button
        type='button'
        aria-label={playLabelOf(isPlaying)}
        className={PLAY}
        onClick={() => act((chat) => toggleVoice(chat, id))}
      >
        {isPlaying && <PauseIcon className='size-3.5' />}
        {!isPlaying && <PlayIcon className='size-3.5' />}
      </button>
      <div className='has-focus-visible:ring-ring/25 relative flex h-7 min-w-0 flex-1 items-center gap-[2px] rounded-sm has-focus-visible:ring-[3px]'>
        {BARS.map((bar) => (
          <span
            key={bar}
            aria-hidden='true'
            className={cn(BAR, barToneOf(bar < reached))}
            style={{ transform: `scaleY(${voiceHeightOf(id, bar)})` }}
          />
        ))}
        <input
          type='range'
          min={0}
          max={100}
          value={Math.round(part * 100)}
          aria-label='Position in the voice message'
          aria-valuetext={`${clockOf(heard)} of ${clockOf(seconds)}`}
          className='absolute inset-0 h-full w-full cursor-pointer opacity-0'
          onChange={seek}
        />
      </div>
      <span className='text-muted-foreground w-8 text-end text-xs tabular-nums'>
        {clockOf(left)}
      </span>
    </div>
  );
}
