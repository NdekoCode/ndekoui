'use client';

import { useState } from 'react';

import { SendIcon, UndoIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf, wordsOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { ENTER, HINT, PanelCard, WELL, useDelay } from './_parts/panel';

const UNDO_MS = 6_000;

type Tone = 'warm' | 'plain' | 'firm';

type Length = 'short' | 'medium' | 'long';

const TONES: Segment<Tone>[] = [
  { value: 'warm', label: 'Warm' },
  { value: 'plain', label: 'Plain' },
  { value: 'firm', label: 'Firm' },
];

const LENGTHS: Segment<Length>[] = [
  { value: 'short', label: 'Short' },
  { value: 'medium', label: 'Medium' },
  { value: 'long', label: 'Long' },
];

const VOICES = {
  warm: {
    hello: 'Hello Mara,',
    reason:
      'I hope the new shop is coming together well. I am writing about the sample we sent on Wednesday.',
    detail:
      'The paper comes from the same mill as last year, so the colour should match what you have on the shelves.',
    ask: 'Could you tell me by Friday if it works for you?',
    offer: 'If it does not, I would be happy to send two others at no cost.',
    close: 'Warm regards,\nIda',
  },
  plain: {
    hello: 'Hello Mara,',
    reason: 'We sent you a paper sample on Wednesday.',
    detail: "It comes from the same mill as last year's order.",
    ask: 'Please let me know by Friday if it works.',
    offer: 'I can send two other samples if you need them.',
    close: 'Regards,\nIda',
  },
  firm: {
    hello: 'Mara,',
    reason: 'We still need your answer on the paper sample sent on Wednesday.',
    detail: 'The mill keeps our place in its schedule until Friday at noon.',
    ask: 'Please confirm by then, or the order moves to next month.',
    offer: 'If the sample is wrong, tell me today and I will send another.',
    close: 'Ida',
  },
};

function draftOf(tone: Tone, length: Length) {
  const voice = VOICES[tone];
  const parts = [voice.hello, voice.reason];
  if (length === 'long') {
    parts.push(voice.detail);
  }
  parts.push(voice.ask);
  if (length !== 'short') {
    parts.push(voice.offer);
  }
  parts.push(voice.close);
  return parts.join('\n\n');
}

type Phase = 'writing' | 'leaving' | 'sent';

export default function Assistant04() {
  const [tone, setTone] = useState<Tone>('warm');
  const [length, setLength] = useState<Length>('medium');
  const [edited, setEdited] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('writing');
  const text = edited ?? draftOf(tone, length);
  const isBlank = text.trim() === '';
  const words = wordsOf(text);

  useDelay(phase === 'leaving', UNDO_MS, () => setPhase('sent'));

  function writeAnother() {
    setPhase('writing');
    setEdited(null);
  }

  return (
    <PanelCard
      className='max-w-xl'
      title='Reply to Mara Lind'
      hint='About the paper sample, not answered for five days.'
      note='Nothing leaves this page.'
    >
      {phase !== 'writing' && (
        <div
          role='status'
          className={cn(
            WELL,
            ENTER,
            'flex flex-wrap items-center gap-3 p-4 text-[13px]'
          )}
        >
          {phase === 'sent' && (
            <>
              <span className='min-w-0 flex-1'>Sent to Mara Lind.</span>
              <Button variant='outline' onClick={writeAnother}>
                Write another
              </Button>
            </>
          )}
          {phase === 'leaving' && (
            <>
              <span className='min-w-0 flex-1'>Leaves in a few seconds.</span>
              <Button variant='outline' onClick={() => setPhase('writing')}>
                <UndoIcon />
                Bring it back
              </Button>
            </>
          )}
        </div>
      )}
      {phase === 'writing' && (
        <>
          <div className='flex flex-wrap gap-x-6 gap-y-3'>
            <div className='flex flex-col gap-1.5'>
              <span className={HINT}>Tone</span>
              <Segments
                value={tone}
                segments={TONES}
                label='Tone'
                onValueChange={setTone}
              />
            </div>
            <div className='flex flex-col gap-1.5'>
              <span className={HINT}>Length</span>
              <Segments
                value={length}
                segments={LENGTHS}
                label='Length'
                onValueChange={setLength}
              />
            </div>
          </div>
          <Textarea
            value={text}
            className='min-h-72 leading-relaxed'
            aria-label='Email'
            onChange={(event) => setEdited(event.target.value)}
          />
          {edited !== null && (
            <div
              className={cn(
                WELL,
                ENTER,
                'flex flex-wrap items-center gap-2 px-3 py-2 text-xs'
              )}
            >
              <span className='min-w-0 flex-1'>
                Your changes are kept. Tone and length no longer rewrite the
                text.
              </span>
              <Button variant='ghost' onClick={() => setEdited(null)}>
                Drop my changes
              </Button>
            </div>
          )}
          <div className='flex items-center gap-2'>
            <span
              aria-live='polite'
              className={cn(HINT, 'me-auto tabular-nums')}
            >
              {countOf(words.length, 'word')}
            </span>
            <CopyButton text={text} label='Copy the email' />
            <Button disabled={isBlank} onClick={() => setPhase('leaving')}>
              <SendIcon />
              Send email
            </Button>
          </div>
        </>
      )}
    </PanelCard>
  );
}
