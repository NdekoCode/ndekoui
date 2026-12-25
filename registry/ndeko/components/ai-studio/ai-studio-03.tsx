'use client';

import { useState } from 'react';

import { HistoryIcon, RotateCcwIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { ENTER, PICK, PanelCard, WELL } from './_parts/panel';

const ROW =
  'flex w-full items-center gap-2.5 px-2.5 py-2 hover:bg-foreground/[0.04]';

const LINE = 'flex gap-2 px-3 py-1 font-mono text-xs leading-relaxed';

type Version = {
  number: number;
  author: string;
  when: string;
  note: string;
  text: string;
};

const START_VERSIONS: Version[] = [
  {
    number: 1,
    author: 'Ines Okafor',
    when: '3 June',
    note: 'First draft',
    text: 'You answer questions about our shop.\nBe polite.\nAnswer in one paragraph.',
  },
  {
    number: 2,
    author: 'Tomas Lind',
    when: '9 June',
    note: 'Name the refund rule',
    text: 'You answer questions about our shop.\nBe polite.\nRefunds are possible for 30 days.\nAnswer in one paragraph.',
  },
  {
    number: 3,
    author: 'Ines Okafor',
    when: '14 June',
    note: 'Shorter replies, no guessing',
    text: 'You answer questions about our shop.\nBe polite and brief.\nRefunds are possible for 30 days.\nIf you do not know, say so.\nAnswer in two sentences.',
  },
  {
    number: 4,
    author: 'Priya Nair',
    when: '21 June',
    note: 'Hand over billing questions',
    text: 'You answer questions about our shop.\nBe polite and brief.\nRefunds are possible for 30 days.\nPass billing questions to a person.\nIf you do not know, say so.\nAnswer in two sentences.',
  },
];

type Change = 'same' | 'added' | 'removed';

type DiffLine = {
  change: Change;
  text: string;
};

const MARKS: Record<Change, string> = {
  same: ' ',
  added: '+',
  removed: '-',
};

const LINE_CLASSES: Record<Change, string> = {
  same: 'text-muted-foreground',
  added: 'bg-success/10 text-success-foreground',
  removed: 'bg-destructive/10 text-destructive-ink line-through',
};

function linesOf(text: string) {
  if (text === '') {
    return [];
  }
  return text.split('\n');
}

function commonLengthsOf(before: string[], after: string[]) {
  const width = after.length + 1;
  const height = before.length + 1;
  const table = Array.from({ length: height }, () =>
    new Array<number>(width).fill(0)
  );
  for (let row = before.length - 1; row >= 0; row -= 1) {
    for (let column = after.length - 1; column >= 0; column -= 1) {
      const isSame = before[row] === after[column];
      const below = table[row + 1][column];
      const beside = table[row][column + 1];
      const diagonal = table[row + 1][column + 1];
      table[row][column] = Math.max(below, beside);
      if (isSame) {
        table[row][column] = diagonal + 1;
      }
    }
  }
  return table;
}

function diffOf(before: string, after: string) {
  const old = linesOf(before);
  const fresh = linesOf(after);
  const table = commonLengthsOf(old, fresh);
  const lines: DiffLine[] = [];
  let row = 0;
  let column = 0;
  while (row < old.length && column < fresh.length) {
    if (old[row] === fresh[column]) {
      lines.push({ change: 'same', text: old[row] });
      row += 1;
      column += 1;
      continue;
    }
    const dropsOld = table[row + 1][column] >= table[row][column + 1];
    if (dropsOld) {
      lines.push({ change: 'removed', text: old[row] });
      row += 1;
      continue;
    }
    lines.push({ change: 'added', text: fresh[column] });
    column += 1;
  }
  for (const text of old.slice(row)) {
    lines.push({ change: 'removed', text });
  }
  for (const text of fresh.slice(column)) {
    lines.push({ change: 'added', text });
  }
  return lines;
}

function diffAt(versions: Version[], picked: number) {
  const shown = versions[picked - 1];
  if (picked === 1) {
    return diffOf('', shown.text);
  }
  const before = versions[picked - 2];
  return diffOf(before.text, shown.text);
}

function changedCountOf(lines: DiffLine[], change: Change) {
  return lines.filter((line) => line.change === change).length;
}

function summaryOf(lines: DiffLine[]) {
  const added = changedCountOf(lines, 'added');
  const removed = changedCountOf(lines, 'removed');
  const isUnchanged = added + removed === 0;
  if (isUnchanged) {
    return 'Same text as the version before';
  }
  const addedLabel = countOf(added, 'line');
  return `${addedLabel} added, ${removed} removed`;
}

export default function AiStudio03() {
  const [versions, setVersions] = useState(START_VERSIONS);
  const [picked, setPicked] = useState(START_VERSIONS.length);
  const [notice, setNotice] = useState('');
  const live = versions.length;
  const lines = diffAt(versions, picked);

  function restore() {
    const number = versions.length + 1;
    const restored = {
      number,
      author: 'You',
      when: 'Just now',
      note: `Restore version ${picked}`,
      text: versions[picked - 1].text,
    };
    setVersions([...versions, restored]);
    setPicked(number);
    setNotice(`Version ${number} is now live`);
  }

  return (
    <PanelCard
      className='max-w-3xl'
      title='Prompt versions'
      hint='Each version is compared with the one before it.'
    >
      <div className='grid gap-4 md:grid-cols-[14rem_minmax(0,1fr)]'>
        <ul className='flex flex-col gap-0.5'>
          {versions.toReversed().map((version) => {
            const isPicked = version.number === picked;
            return (
              <li key={version.number} className={ENTER}>
                <button
                  type='button'
                  aria-pressed={isPicked}
                  className={cn(
                    PICK,
                    ROW,
                    isPicked &&
                      'bg-foreground/[0.06] hover:bg-foreground/[0.06]'
                  )}
                  onClick={() => setPicked(version.number)}
                >
                  <Avatar seed={version.author} className='size-6' />
                  <span className='min-w-0 flex-1'>
                    <span className='flex items-center gap-1.5 text-[13px] font-medium'>
                      Version {version.number}
                      {version.number === live && (
                        <Badge variant='success'>Live</Badge>
                      )}
                    </span>
                    <span className='text-muted-foreground block truncate text-xs'>
                      {version.when}, {version.note}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className='flex min-w-0 flex-col gap-3'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <span className='flex items-center gap-1.5 text-[13px] [&_svg]:size-3.5'>
              <HistoryIcon />
              {summaryOf(lines)}
            </span>
            <Button
              variant='outline'
              disabled={picked === live}
              onClick={restore}
            >
              <RotateCcwIcon />
              Restore this version
            </Button>
          </div>
          <ol key={picked} className={cn(WELL, 'overflow-hidden py-2')}>
            {lines.map((line, index) => (
              <li key={index} className={cn(LINE, LINE_CLASSES[line.change])}>
                <span aria-hidden='true' className='w-2 shrink-0 select-none'>
                  {MARKS[line.change]}
                </span>
                <span className='min-w-0 break-words'>{line.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <LiveRegion message={notice} />
    </PanelCard>
  );
}
