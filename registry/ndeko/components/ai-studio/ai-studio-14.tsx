'use client';

import { useState } from 'react';

import {
  BanIcon,
  EyeOffIcon,
  HandIcon,
  PlusIcon,
  RulerIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf, wordsOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { Slider } from '@/registry/ndeko/ui/slider';
import { Switch } from '@/registry/ndeko/ui/switch';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { ENTER, HINT, PanelCard, WELL, singleValueOf } from './_parts/panel';

const START_REPLY =
  'We guarantee delivery tomorrow. Write to mara@halden.example or call 555 0142 if anything goes wrong.';

const SAFE_REPLY =
  'I cannot answer that here. A colleague will write to you today.';

const RULE = 'flex flex-col gap-2.5 p-3';

const START_RULES = {
  blocksWords: true,
  words: ['guarantee', 'lawsuit'],
  hidesContacts: true,
  limitsLength: false,
  longest: 20,
};

type Rules = typeof START_RULES;

type Verdict = 'passes' | 'changed' | 'blocked';

type Outcome = {
  verdict: Verdict;
  text: string;
  found?: string;
  hidden: number;
  length: number;
  isCut: boolean;
};

const VERDICTS = {
  passes: { label: 'Sent as written', variant: 'success' },
  changed: { label: 'Sent with changes', variant: 'warning' },
  blocked: { label: 'Not sent', variant: 'destructive' },
} as const;

function foundWordOf(rules: Rules, reply: string) {
  if (!rules.blocksWords) {
    return undefined;
  }
  const lowered = reply.toLowerCase();
  return rules.words.find((word) => lowered.includes(word));
}

function isContact(word: string) {
  const digits = word.replace(/[^0-9]/g, '');
  return word.includes('@') || digits.length >= 3;
}

function verdictOf(isFound: boolean, isChanged: boolean): Verdict {
  if (isFound) {
    return 'blocked';
  }
  if (isChanged) {
    return 'changed';
  }
  return 'passes';
}

function hideContact(word: string) {
  if (isContact(word)) {
    return '[hidden]';
  }
  return word;
}

function outcomeOf(rules: Rules, reply: string): Outcome {
  const found = foundWordOf(rules, reply);
  let words = wordsOf(reply);
  let hidden = 0;
  if (rules.hidesContacts) {
    hidden = words.filter(isContact).length;
    words = words.map(hideContact);
  }
  const length = words.length;
  const isCut = rules.limitsLength && length > rules.longest;
  if (isCut) {
    words = [...words.slice(0, rules.longest), '(cut)'];
  }
  const isChanged = hidden > 0 || isCut;
  return {
    verdict: verdictOf(found !== undefined, isChanged),
    text: words.join(' '),
    found,
    hidden,
    length,
    isCut,
  };
}

function wordsLineOf(outcome: Outcome, isOn: boolean) {
  if (!isOn) {
    return 'Rule is off';
  }
  if (outcome.found) {
    return `Stops this reply: it says "${outcome.found}"`;
  }
  return 'Finds nothing in this reply';
}

function contactsLineOf(outcome: Outcome, isOn: boolean) {
  if (!isOn) {
    return 'Rule is off';
  }
  if (outcome.hidden === 0) {
    return 'Finds nothing in this reply';
  }
  const items = countOf(outcome.hidden, 'contact detail');
  return `Hides ${items}`;
}

function lengthLineOf(outcome: Outcome, isOn: boolean) {
  if (!isOn) {
    return 'Rule is off';
  }
  if (outcome.isCut) {
    const words = countOf(outcome.length, 'word');
    return `Cuts this reply of ${words}`;
  }
  return 'This reply is short enough';
}

function lineClassOf(isHit: boolean) {
  if (isHit) {
    return 'text-warning-foreground text-xs font-medium';
  }
  return 'text-muted-foreground text-xs';
}

type RuleHeadProps = {
  title: string;
  line: string;
  isHit: boolean;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
  children: React.ReactNode;
};

function RuleHead({
  title,
  line,
  isHit,
  isOn,
  onChange,
  children,
}: RuleHeadProps) {
  return (
    <div className='flex items-start gap-2.5'>
      <span className='text-muted-foreground mt-0.5 [&_svg]:size-4'>
        {children}
      </span>
      <div className='min-w-0 flex-1'>
        <p className='text-[13px] font-medium'>{title}</p>
        <p className={lineClassOf(isHit)}>{line}</p>
      </div>
      <Switch checked={isOn} aria-label={title} onCheckedChange={onChange} />
    </div>
  );
}

export default function AiStudio14() {
  const [rules, setRules] = useState(START_RULES);
  const [reply, setReply] = useState(START_REPLY);
  const [draft, setDraft] = useState('');
  const outcome = outcomeOf(rules, reply);
  const verdict = VERDICTS[outcome.verdict];
  const isBlocked = outcome.verdict === 'blocked';

  function change(next: Partial<Rules>) {
    setRules({ ...rules, ...next });
  }

  function addWord(event: React.FormEvent) {
    event.preventDefault();
    const word = draft.trim().toLowerCase();
    const isKnown = rules.words.includes(word);
    if (word === '' || isKnown) {
      return;
    }
    change({ words: [...rules.words, word] });
    setDraft('');
  }

  function removeWord(word: string) {
    const words = rules.words.filter((kept) => kept !== word);
    change({ words });
  }

  return (
    <PanelCard
      className='max-w-4xl'
      title='Guardrails'
      hint='Rules that read each reply before it leaves.'
    >
      <div className='grid gap-4 md:grid-cols-2'>
        <div className='flex flex-col gap-2'>
          <div className={cn(WELL, RULE)}>
            <RuleHead
              title='Words that stop a reply'
              line={wordsLineOf(outcome, rules.blocksWords)}
              isHit={outcome.found !== undefined}
              isOn={rules.blocksWords}
              onChange={(blocksWords) => change({ blocksWords })}
            >
              <BanIcon />
            </RuleHead>
            <div className='flex flex-wrap gap-1.5'>
              {rules.words.map((word) => (
                <Badge
                  key={word}
                  variant='outline'
                  className='bg-card h-auto min-h-6 shrink gap-1 pe-0.5 wrap-anywhere whitespace-normal'
                >
                  {word}
                  <Button
                    size='icon-sm'
                    variant='ghost'
                    className='size-5 [&_svg]:size-3'
                    aria-label={`Remove ${word}`}
                    onClick={() => removeWord(word)}
                  >
                    <XIcon />
                  </Button>
                </Badge>
              ))}
            </div>
            <form className='flex gap-1.5' onSubmit={addWord}>
              <Input
                value={draft}
                className='bg-card'
                aria-label='New word to stop'
                placeholder='Add a word'
                onValueChange={setDraft}
              />
              <Button
                type='submit'
                size='icon'
                variant='outline'
                aria-label='Add the word'
              >
                <PlusIcon />
              </Button>
            </form>
          </div>
          <div className={cn(WELL, RULE)}>
            <RuleHead
              title='Hide emails and numbers'
              line={contactsLineOf(outcome, rules.hidesContacts)}
              isHit={outcome.hidden > 0}
              isOn={rules.hidesContacts}
              onChange={(hidesContacts) => change({ hidesContacts })}
            >
              <EyeOffIcon />
            </RuleHead>
          </div>
          <div className={cn(WELL, RULE)}>
            <RuleHead
              title={`Longest reply, ${rules.longest} words`}
              line={lengthLineOf(outcome, rules.limitsLength)}
              isHit={outcome.isCut}
              isOn={rules.limitsLength}
              onChange={(limitsLength) => change({ limitsLength })}
            >
              <RulerIcon />
            </RuleHead>
            <Slider
              value={rules.longest}
              min={5}
              max={60}
              step={5}
              disabled={!rules.limitsLength}
              thumbLabels={['Longest reply in words']}
              onValueChange={(next) => change({ longest: singleValueOf(next) })}
            />
          </div>
        </div>
        <div className='flex min-w-0 flex-col gap-3'>
          <div className='flex flex-col gap-1.5'>
            <span className='text-[13px] font-medium'>Try a reply</span>
            <Textarea
              value={reply}
              className='min-h-28'
              aria-label='Reply to test'
              placeholder='Paste a reply of the model'
              onChange={(event) => setReply(event.target.value)}
            />
          </div>
          <div aria-live='polite' className='flex flex-col gap-2'>
            <div className='flex items-center justify-between gap-2'>
              <span className='text-[13px] font-medium'>
                What the customer gets
              </span>
              <Badge variant={verdict.variant}>{verdict.label}</Badge>
            </div>
            <div
              key={outcome.verdict}
              className={cn(WELL, ENTER, 'flex gap-2.5 p-3 text-[13px]')}
            >
              {isBlocked && (
                <HandIcon className='text-muted-foreground mt-0.5 size-4 shrink-0' />
              )}
              <p className='min-w-0 text-pretty break-words'>
                {isBlocked && SAFE_REPLY}
                {!isBlocked && outcome.text}
              </p>
            </div>
            {isBlocked && (
              <p className={HINT}>
                A stopped reply is replaced with this safe one.
              </p>
            )}
          </div>
        </div>
      </div>
    </PanelCard>
  );
}
