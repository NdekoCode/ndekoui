'use client';

import { useState } from 'react';

import {
  CheckIcon,
  DownloadIcon,
  PencilIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import {
  SignatureInk,
  SignaturePad,
  signatureSvg,
  type Stroke,
} from '@/registry/ndeko/ui/signature-pad';

import { CARD, ENTER, isSigned } from './_parts/ink';

const FILE_INK = '#111827';

type Pen = 'fine' | 'medium' | 'bold';

const PEN_WEIGHTS: Record<Pen, number> = { fine: 5, medium: 8, bold: 13 };

const PENS: Segment<Pen>[] = [
  { value: 'fine', label: 'Fine' },
  { value: 'medium', label: 'Medium' },
  { value: 'bold', label: 'Bold' },
];

function fileAddressOf(strokes: Stroke[]) {
  const svg = signatureSvg(strokes, FILE_INK);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function problemOf(strokes: Stroke[]) {
  if (strokes.length === 0) {
    return 'Draw your signature first';
  }
  return 'This is only a dot. Draw your full signature';
}

export default function Signature01() {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [pen, setPen] = useState<Pen>('medium');
  const [isSaved, setIsSaved] = useState(false);
  const [problem, setProblem] = useState('');
  const weight = PEN_WEIGHTS[pen];

  function save() {
    if (isSigned(strokes)) {
      setIsSaved(true);
      return;
    }
    setProblem(problemOf(strokes));
  }

  function changeStrokes(next: Stroke[]) {
    setStrokes(next);
    setProblem('');
  }

  return (
    <section
      aria-label='Your signature'
      className={cn(CARD, 'flex w-full max-w-md flex-col gap-4 p-4')}
    >
      {isSaved ? (
        <div key='saved' className={cn(ENTER, 'flex flex-col gap-4')}>
          <div
            role='status'
            className='flex items-center gap-2 text-sm font-medium'
          >
            <span className='bg-success/10 text-success-foreground flex size-5 items-center justify-center rounded-full'>
              <CheckIcon className='size-3' />
            </span>
            Signature saved
          </div>
          <div className='bg-foreground/[0.03] rounded-lg p-4'>
            <SignatureInk strokes={strokes} weight={weight} />
          </div>
          <div className='flex flex-wrap justify-end gap-2'>
            <Button variant='ghost' onClick={() => setIsSaved(false)}>
              <PencilIcon />
              Change it
            </Button>
            <Button
              variant='outline'
              nativeButton={false}
              render={
                <a href={fileAddressOf(strokes)} download='signature.svg' />
              }
            >
              <DownloadIcon />
              Download SVG
            </Button>
          </div>
        </div>
      ) : (
        <div key='pad' className={cn(ENTER, 'flex flex-col gap-4')}>
          <div className='flex items-center justify-between gap-3'>
            <h3 className='text-sm font-medium'>Your signature</h3>
            <Segments
              label='Pen'
              value={pen}
              segments={PENS}
              onValueChange={setPen}
            />
          </div>
          <SignaturePad
            strokes={strokes}
            weight={weight}
            invalid={problem !== ''}
            onStrokesChange={changeStrokes}
          />
          <div className='flex items-center justify-between gap-3'>
            <p role='alert' className='text-destructive-ink text-xs'>
              {problem}
            </p>
            <Button onClick={save}>Save signature</Button>
          </div>
        </div>
      )}
    </section>
  );
}
