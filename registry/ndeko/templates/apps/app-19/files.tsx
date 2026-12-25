'use client';

import { FileSpreadsheetIcon, FileTextIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';

import { currentOf, outputsOf, type DeskProps, type Output } from './model';

const ROW =
  'focus-visible:ring-ring/25 flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-2 text-left text-[13px] font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:size-4 [&_svg]:shrink-0';

function rowLookOf(isOpen: boolean) {
  if (isOpen) {
    return 'bg-foreground/[0.07]';
  }
  return 'hover:bg-foreground/[0.03]';
}

type FileRowProps = {
  name: string;
  isOpen: boolean;
  onOpen: () => void;
};

function FileRow({ name, isOpen, onOpen }: FileRowProps) {
  const isTable = name.endsWith('.csv');

  return (
    <li>
      <button
        type='button'
        aria-pressed={isOpen}
        onClick={onOpen}
        className={cn(ROW, rowLookOf(isOpen))}
      >
        {isTable && <FileSpreadsheetIcon />}
        {!isTable && <FileTextIcon />}
        <span className='truncate'>{name}</span>
      </button>
    </li>
  );
}

function shownFileOf(outputs: readonly Output[], wanted: string | null) {
  const found = outputs.find((output) => output.name === wanted);
  return found ?? outputs.at(-1);
}

export function Files({ desk, setDesk }: DeskProps) {
  const outputs = outputsOf(currentOf(desk));
  const shown = shownFileOf(outputs, desk.openFile);
  const isEmpty = outputs.length === 0;

  function open(name: string) {
    setDesk((current) => ({ ...current, openFile: name }));
  }

  return (
    <div className='flex h-full min-h-0 flex-col gap-3 p-3'>
      <h2 className='px-2 pt-1 text-sm font-medium'>Files from this run</h2>
      {isEmpty && (
        <EmptyState
          title='No file yet'
          description='Files appear here as steps finish.'
        />
      )}
      <ul aria-label='Files' className='flex flex-col gap-px'>
        {outputs.map((output) => (
          <FileRow
            key={output.name}
            name={output.name}
            isOpen={output === shown}
            onOpen={() => open(output.name)}
          />
        ))}
      </ul>
      {shown && (
        <section
          aria-label={shown.name}
          className='bg-foreground/[0.03] flex min-h-0 flex-col gap-2 overflow-y-auto rounded-lg p-3'
        >
          <div className='flex items-center gap-2'>
            <h3 className='min-w-0 flex-1 truncate text-xs font-medium'>
              {shown.name}
            </h3>
            <CopyButton text={shown.lines.join('\n')} label='Copy this file' />
          </div>
          {shown.lines.map((line) => (
            <p key={line} className='text-[13px] wrap-anywhere'>
              {line}
            </p>
          ))}
        </section>
      )}
    </div>
  );
}
