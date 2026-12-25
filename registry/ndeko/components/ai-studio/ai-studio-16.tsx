'use client';

import { useState } from 'react';

import {
  ArrowDownIcon,
  ArrowUpIcon,
  RouteIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';
import { Switch } from '@/registry/ndeko/ui/switch';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { HINT, PanelCard, WELL } from './_parts/panel';

const FALLBACK = 'Alder Small';

const MODELS = ['Alder Large', 'Alder Small', 'Birch Mini', 'Cedar Pro'];

const RULE =
  'grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-2 p-3 transition-[background-color,opacity] duration-200';

const CODE_SAMPLE = 'Why does this fail? fn main() { let total = sum(items); }';

const SAMPLES = [
  { label: 'Short question', text: 'When do you open on Sunday?' },
  { label: 'Code', text: CODE_SAMPLE },
  {
    label: 'Personal data',
    text: 'Please update my address, my card ends in 4242 and my email is mara@halden.example',
  },
  {
    label: 'Long text',
    text: 'Here are the minutes of the meeting. We looked at the budget of the spring season, then at the two rooms that need new lights, and we agreed that the garden stays open during the works. Please turn this into five points for the team.',
  },
];

type Rule = {
  label: string;
  applies: (request: string) => boolean;
  model: string;
  isOn: boolean;
};

const START_RULES: Rule[] = [
  {
    label: 'Holds personal data',
    applies: (request) => /@|card/i.test(request),
    model: 'Cedar Pro',
    isOn: true,
  },
  {
    label: 'Holds code',
    applies: (request) => /\{|\(\)/.test(request),
    model: 'Alder Large',
    isOn: true,
  },
  {
    label: 'Is longer than 160 letters',
    applies: (request) => Array.from(request).length > 160,
    model: 'Alder Large',
    isOn: true,
  },
  {
    label: 'Is shorter than 40 letters',
    applies: (request) => Array.from(request).length < 40,
    model: 'Birch Mini',
    isOn: true,
  },
];

const NO_WINNER = -1;

function winnerOf(rules: Rule[], request: string) {
  if (request.trim() === '') {
    return NO_WINNER;
  }
  return rules.findIndex((rule) => rule.isOn && rule.applies(request));
}

function routeOf(rules: Rule[], winner: number, isBlank: boolean) {
  if (isBlank) {
    return 'Write a request to see where it goes.';
  }
  if (winner === NO_WINNER) {
    return `No rule applies, it goes to ${FALLBACK}`;
  }
  return `Rule ${winner + 1} sends it to ${rules[winner].model}`;
}

function verdictOf(
  rule: Rule,
  position: number,
  winner: number,
  isBlank: boolean
) {
  if (!rule.isOn) {
    return 'Off';
  }
  if (winner === position) {
    return 'Takes it';
  }
  const isAfter = winner !== NO_WINNER && position > winner;
  if (isAfter) {
    return 'Not reached';
  }
  if (isBlank) {
    return 'Waiting';
  }
  return 'Does not apply';
}

function verdictVariantOf(isWinner: boolean) {
  if (isWinner) {
    return 'success';
  }
  return 'secondary';
}

export default function AiStudio16() {
  const [rules, setRules] = useState(START_RULES);
  const [request, setRequest] = useState(CODE_SAMPLE);
  const isBlank = request.trim() === '';
  const winner = winnerOf(rules, request);
  const last = rules.length - 1;

  function edit(position: number, change: Partial<Rule>) {
    setRules(rules.with(position, { ...rules[position], ...change }));
  }

  function swap(position: number, target: number) {
    const moved = rules.with(target, rules[position]);
    setRules(moved.with(position, rules[target]));
  }

  return (
    <PanelCard
      className='max-w-2xl'
      title='Model router'
      hint='Rules are read from the top. The first that applies takes the request.'
      note='Fictional models. The tests are simple checks on the text.'
    >
      <div className='flex flex-col gap-2'>
        <div className='flex flex-wrap gap-1.5'>
          {SAMPLES.map((sample) => (
            <Button
              key={sample.label}
              size='sm'
              variant='outline'
              onClick={() => setRequest(sample.text)}
            >
              {sample.label}
            </Button>
          ))}
        </div>
        <Textarea
          value={request}
          aria-label='Request to route'
          placeholder='Write a request'
          onChange={(event) => setRequest(event.target.value)}
        />
      </div>
      <ol className='flex flex-col gap-1.5'>
        {rules.map((rule, position) => {
          const isWinner = position === winner;
          return (
            <li
              key={rule.label}
              className={cn(
                WELL,
                RULE,
                isWinner && 'bg-success/10',
                !rule.isOn && 'opacity-60'
              )}
            >
              <span className='text-muted-foreground text-xs tabular-nums'>
                {position + 1}
              </span>
              <div className='flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1'>
                <span className='text-[13px] font-medium'>{rule.label}</span>
                <Badge variant={verdictVariantOf(isWinner)}>
                  {verdictOf(rule, position, winner, isBlank)}
                </Badge>
              </div>
              <Switch
                checked={rule.isOn}
                aria-label={`Use the rule ${rule.label}`}
                onCheckedChange={(isOn) => edit(position, { isOn })}
              />
              <div className='col-span-2 col-start-2 flex items-center gap-1'>
                <RouteIcon className='text-muted-foreground size-3.5' />
                <Select
                  value={rule.model}
                  onValueChange={(model) =>
                    edit(position, { model: model ?? FALLBACK })
                  }
                >
                  <SelectTrigger
                    aria-label='Model for this rule'
                    className='bg-card me-auto w-40'
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MODELS.map((model) => (
                      <SelectItem key={model} value={model}>
                        {model}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  size='icon-sm'
                  variant='ghost'
                  disabled={position === 0}
                  focusableWhenDisabled
                  aria-label='Read this rule earlier'
                  onClick={() => swap(position, position - 1)}
                >
                  <ArrowUpIcon />
                </Button>
                <Button
                  size='icon-sm'
                  variant='ghost'
                  disabled={position === last}
                  focusableWhenDisabled
                  aria-label='Read this rule later'
                  onClick={() => swap(position, position + 1)}
                >
                  <ArrowDownIcon />
                </Button>
              </div>
            </li>
          );
        })}
      </ol>
      <p aria-live='polite' className='text-[13px] font-medium'>
        {routeOf(rules, winner, isBlank)}
      </p>
      <p className={HINT}>Everything else goes to {FALLBACK}.</p>
    </PanelCard>
  );
}
