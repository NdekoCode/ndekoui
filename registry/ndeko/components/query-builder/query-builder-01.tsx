'use client';

import { useState } from 'react';

import {
  FolderPlusIcon,
  PlusIcon,
  Trash2Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments } from '@/registry/ndeko/ui/segments';

import { CARD, RuleRow } from './_parts/controls';
import { CUSTOMERS, newRuleOf } from './_parts/fields';
import {
  ROOT,
  canNest,
  childrenOf,
  cleared,
  isQueryEmpty,
  joinerOf,
  matchingOf,
  queryOf,
  queryTextOf,
  rootOf,
  withGroup,
  withNewRule,
  withNode,
  withoutNode,
  type GroupNode,
  type Query,
} from './_parts/query';

const GROUP = 'flex flex-col gap-2';

const NESTED =
  'bg-foreground/[0.025] hairline-ring ring-border min-w-0 flex-1 rounded-lg p-2.5';

const JOINER =
  'text-muted-foreground flex h-12 w-11 shrink-0 max-sm:h-8 items-center text-xs';

const BUSY_CUSTOMERS = queryOf([
  { field: 'orders', test: 'is over', value: '20' },
]);

const FIRST_QUERY = withGroup(BUSY_CUSTOMERS, ROOT, [
  { field: 'town', test: 'is', value: 'Harbor Row' },
  { field: 'plan', test: 'is', value: 'Weekly' },
]);

type Join = 'all' | 'any';

const JOINS: { value: Join; label: string }[] = [
  { value: 'all', label: 'All of these' },
  { value: 'any', label: 'Any of these' },
];

function joinOf(group: GroupNode): Join {
  if (group.takesAny) {
    return 'any';
  }
  return 'all';
}

function groupLabelOf(group: GroupNode) {
  if (group.parent === ROOT) {
    return 'Group of rules';
  }
  return 'Inner group of rules';
}

type GroupProps = {
  group: GroupNode;
  query: Query;
  onChange: (query: Query) => void;
};

function GroupHead({ group, query, onChange }: GroupProps) {
  function changeJoin(join: Join) {
    onChange(withNode(query, { ...group, takesAny: join === 'any' }));
  }

  return (
    <div className='flex items-center justify-between gap-2'>
      <Segments
        label='How the rules join'
        value={joinOf(group)}
        segments={JOINS}
        onValueChange={changeJoin}
      />
      {group.id !== ROOT && (
        <Button
          variant='ghost'
          size='icon'
          aria-label='Remove this group'
          onClick={() => onChange(withoutNode(query, group.id))}
        >
          <Trash2Icon />
        </Button>
      )}
    </div>
  );
}

function GroupFoot({ group, query, onChange }: GroupProps) {
  function addGroup() {
    onChange(withGroup(query, group.id, [newRuleOf('town')]));
  }

  return (
    <div className='flex flex-wrap items-center gap-1'>
      <Button
        variant='ghost'
        size='sm'
        onClick={() => onChange(withNewRule(query, group.id))}
      >
        <PlusIcon />
        Rule
      </Button>
      {canNest(query, group) && (
        <Button variant='ghost' size='sm' onClick={addGroup}>
          <FolderPlusIcon />
          Group
        </Button>
      )}
    </div>
  );
}

function GroupNodes({ group, query, onChange }: GroupProps) {
  return childrenOf(query, group.id).map((node) => (
    <div key={node.id}>
      {node.kind === 'rule' && (
        <RuleRow node={node} query={query} onChange={onChange} />
      )}
      {node.kind === 'group' && (
        <NestedGroup group={node} query={query} onChange={onChange} />
      )}
    </div>
  ));
}

function NestedGroup(props: GroupProps) {
  const { group, query } = props;

  return (
    <div className='flex items-start gap-2 transition-opacity duration-200 max-sm:flex-col max-sm:items-stretch max-sm:gap-0 starting:opacity-0'>
      <span className={JOINER}>{joinerOf(query, group)}</span>
      <div
        role='group'
        aria-label={groupLabelOf(group)}
        className={cn(GROUP, NESTED)}
      >
        <GroupHead {...props} />
        <GroupNodes {...props} />
        <GroupFoot {...props} />
      </div>
    </div>
  );
}

export default function QueryBuilder01() {
  const [query, setQuery] = useState(FIRST_QUERY);
  const root = { group: rootOf(query), query, onChange: setQuery };
  const isEmpty = isQueryEmpty(query);

  return (
    <section aria-label='Find customers' className={cn(CARD, 'max-w-2xl')}>
      <div className={cn(GROUP, 'p-4')}>
        <GroupHead {...root} />
        <GroupNodes {...root} />
        {isEmpty && (
          <p className='text-muted-foreground py-4 text-center text-[13px]'>
            No rule yet, so every customer matches.
          </p>
        )}
        <GroupFoot {...root} />
      </div>
      <footer className='hairline-t border-border flex flex-col gap-2 px-4 py-3'>
        <div className='flex items-center justify-between gap-2'>
          <p role='status' className='text-[13px] font-medium tabular-nums'>
            {`${matchingOf(query).length} of ${CUSTOMERS.length} customers`}
          </p>
          <div className='flex items-center gap-1'>
            <Button
              variant='ghost'
              size='sm'
              disabled={isEmpty}
              onClick={() => setQuery(cleared(query))}
            >
              Clear
            </Button>
            <Button
              variant='ghost'
              size='sm'
              onClick={() => setQuery(FIRST_QUERY)}
            >
              Start again
            </Button>
          </div>
        </div>
        <p className='text-muted-foreground font-mono text-xs wrap-break-word'>
          {queryTextOf(query)}
        </p>
      </footer>
    </section>
  );
}
