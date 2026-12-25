'use client';

import { useState } from 'react';

import { HistoryIcon } from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';

import { ChoiceSelect } from './choice-select';
import type { Console } from './console';
import { ALL_AREAS, AREA_FILTERS, shownLog } from './data';
import { PanelRow, RowPanel, SearchBox } from './panel';
import { usePageFocus } from './parts';

type AuditPageProps = {
  console: Console;
};

export function AuditPage({ console }: AuditPageProps) {
  const [text, setText] = useState('');
  const [area, setArea] = useState(ALL_AREAS);
  const { focusTitle } = usePageFocus();
  const shown = shownLog(console.log, text, area);
  const isEmpty = shown.length === 0;

  function clearFilters() {
    setText('');
    setArea(ALL_AREAS);
    focusTitle();
  }

  return (
    <>
      <div className='flex flex-wrap gap-2'>
        <SearchBox label='Search events' value={text} onValueChange={setText} />
        <div className='w-40 shrink-0'>
          <ChoiceSelect
            label='Filter by area'
            options={AREA_FILTERS}
            value={area}
            onChange={setArea}
          />
        </div>
      </div>
      <p
        aria-live='polite'
        className='text-muted-foreground text-xs tabular-nums'
      >
        {countOf(shown.length, 'event')}
      </p>
      {isEmpty && (
        <EmptyState
          title='No event matches'
          description='Try another word or area.'
          icon={<HistoryIcon />}
        >
          <Button variant='outline' onClick={clearFilters}>
            Clear the filters
          </Button>
        </EmptyState>
      )}
      {!isEmpty && (
        <RowPanel label='Events'>
          {shown.map((line) => (
            <PanelRow
              key={line.id}
              lead={<Avatar seed={line.who} className='size-9' />}
              title={line.text}
              line={`${line.who}, ${line.when}`}
            >
              <Badge variant='secondary'>{line.area}</Badge>
            </PanelRow>
          ))}
        </RowPanel>
      )}
    </>
  );
}
