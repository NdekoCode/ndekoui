import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

const LABEL = 'Start a project';

/**
 * Scripts whose letters join or stack (Arabic, Indic, Thai, Mongolian and
 * their neighbours) lose their shapes when each letter gets its own box, so
 * a label written in one rolls as a whole.
 */
const JOINED_SCRIPT = /[\u0600-\u109F\u1780-\u18AF\uFB50-\uFDFF\uFE70-\uFEFF]/u;

function rollingPiecesOf(label: string) {
  const isJoined = JOINED_SCRIPT.test(label);
  if (isJoined) {
    return [label];
  }
  return Array.from(label);
}

const LETTERS = rollingPiecesOf(LABEL);
const LETTER_STAGGER_MS = 12;

const ROLL =
  'transition-[translate] duration-300 ease-(--ease-out-strong) whitespace-pre';

function letterDelayOf(index: number) {
  const delay = index * LETTER_STAGGER_MS;
  return { transitionDelay: `${delay}ms` };
}

export default function Button57() {
  return (
    <Button variant='outline' aria-label={LABEL}>
      <span
        aria-hidden='true'
        dir='auto'
        className='relative flex overflow-hidden'
      >
        {LETTERS.map((letter, index) => (
          <span key={index} className='relative flex flex-col'>
            <span
              className={cn(ROLL, 'group-hover/button:-translate-y-full')}
              style={letterDelayOf(index)}
            >
              {letter}
            </span>
            <span
              className={cn(
                ROLL,
                'absolute inset-x-0 top-full group-hover/button:-translate-y-full'
              )}
              style={letterDelayOf(index)}
            >
              {letter}
            </span>
          </span>
        ))}
      </span>
    </Button>
  );
}
