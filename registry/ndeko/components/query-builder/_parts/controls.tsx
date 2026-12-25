'use client';

import { XIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';

import {
  FIELDS,
  FIELD_LABELS,
  fieldNamed,
  isNumberField,
  isRuleReady,
  newRuleOf,
  ruleTextOf,
  type Rule,
} from './fields';
import {
  joinerOf,
  withNode,
  withoutNode,
  type Query,
  type RuleNode,
} from './query';

export const CARD =
  'bg-card hairline-ring ring-border flex w-full flex-col overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const ROW =
  'flex items-start gap-2 transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-opacity';

const JOINER =
  'text-muted-foreground flex h-8 w-11 shrink-0 items-center text-xs';

type WordSelectProps = {
  label: string;
  value: string;
  options: string[];
  onChoose: (value: string) => void;
};

function WordSelect({ label, value, options, onChoose }: WordSelectProps) {
  function choose(next: string | null) {
    if (next !== null) {
      onChoose(next);
    }
  }

  return (
    <Select value={value} onValueChange={choose}>
      <SelectTrigger
        size='sm'
        className='w-auto max-w-full min-w-0'
        aria-label={label}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

type RuleRowProps = {
  node: RuleNode;
  query: Query;
  onChange: (query: Query) => void;
};

export function RuleRow({ node, query, onChange }: RuleRowProps) {
  const { rule } = node;
  const { label, tests, options } = FIELDS[rule.field];
  const isNumber = isNumberField(rule.field);
  const isReady = isRuleReady(rule);

  function changeRule(change: Partial<Rule>) {
    onChange(withNode(query, { ...node, rule: { ...rule, ...change } }));
  }

  function changeField(next: string) {
    const field = fieldNamed(next);
    if (field !== rule.field) {
      changeRule(newRuleOf(field));
    }
  }

  return (
    <div role='group' aria-label={ruleTextOf(rule)} className={ROW}>
      <span className={JOINER}>{joinerOf(query, node)}</span>
      <div className='flex min-w-0 flex-1 flex-wrap items-center gap-1.5'>
        <WordSelect
          label='Field'
          value={label}
          options={FIELD_LABELS}
          onChoose={changeField}
        />
        <WordSelect
          label='Test'
          value={rule.test}
          options={tests}
          onChoose={(test) => changeRule({ test })}
        />
        {isNumber && (
          <Input
            size='sm'
            className='w-24 tabular-nums'
            inputMode='numeric'
            aria-label='Value'
            aria-invalid={!isReady}
            value={rule.value}
            onValueChange={(value) => changeRule({ value })}
          />
        )}
        {!isNumber && (
          <WordSelect
            label='Value'
            value={rule.value}
            options={options}
            onChoose={(value) => changeRule({ value })}
          />
        )}
        {!isReady && (
          <p role='alert' className='text-destructive-ink text-xs'>
            Enter a whole number
          </p>
        )}
      </div>
      <Button
        variant='ghost'
        size='icon'
        aria-label='Remove this rule'
        onClick={() => onChange(withoutNode(query, node.id))}
      >
        <XIcon />
      </Button>
    </div>
  );
}
