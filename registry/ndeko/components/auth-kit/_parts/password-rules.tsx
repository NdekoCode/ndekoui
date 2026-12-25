'use client';

import { CheckIcon, CircleIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Swap } from '@/registry/ndeko/ui/chat-motion';

const MIN_LENGTH = 10;

const LONG_LENGTH = 14;

const PERSONAL_MIN_LENGTH = 3;

export const RULE_COUNT = 4;

export const TOP_LEVEL = 4;

const RULE =
  'text-muted-foreground flex items-center gap-2 text-xs transition-colors duration-150';

const BAR =
  'bg-foreground/10 h-1 flex-1 rounded-full transition-colors duration-200 motion-reduce:transition-none';

const LEVEL_WORDS = ['Not typed yet', 'Weak', 'Fair', 'Good', 'Strong'];

const LEVEL_FILLS = [
  'bg-success',
  'bg-destructive',
  'bg-warning',
  'bg-info',
  'bg-success',
];

const BARS = Array.from({ length: TOP_LEVEL }, (_, index) => index);

export type PasswordRule = {
  label: string;
  isMet: boolean;
};

function lengthOf(text: string) {
  return Array.from(text).length;
}

function namesOwner(password: string, email: string) {
  const [local] = email.trim().toLowerCase().split('@');
  const isTelling = lengthOf(local) >= PERSONAL_MIN_LENGTH;
  return isTelling && password.toLowerCase().includes(local);
}

export function rulesOf(password: string, email: string): PasswordRule[] {
  const hasPassword = password !== '';
  const hasUppercase = /\p{Uppercase}/u.test(password);
  const hasLowercase = /\p{Lowercase}/u.test(password);
  const isPersonal = namesOwner(password, email);
  return [
    {
      label: 'At least 10 characters',
      isMet: lengthOf(password) >= MIN_LENGTH,
    },
    { label: 'One number', isMet: /[0-9]/.test(password) },
    { label: 'Upper and lower case', isMet: hasUppercase && hasLowercase },
    { label: 'Not your email', isMet: hasPassword && !isPersonal },
  ];
}

export function areMet(rules: PasswordRule[]) {
  return rules.every((rule) => rule.isMet);
}

function metCountOf(rules: PasswordRule[]) {
  return rules.filter((rule) => rule.isMet).length;
}

export function levelOf(password: string, rules: PasswordRule[]) {
  if (password === '') {
    return 0;
  }
  const isLong = lengthOf(password) >= LONG_LENGTH;
  const isStrong = areMet(rules) && isLong;
  if (isStrong) {
    return TOP_LEVEL;
  }
  const atLeastOne = Math.max(metCountOf(rules), 1);
  return Math.min(atLeastOne, TOP_LEVEL - 1);
}

function ruleGlyphOf(isMet: boolean) {
  if (isMet) {
    return (
      <span className='bg-success/15 text-success-foreground flex size-4 items-center justify-center rounded-full'>
        <CheckIcon strokeWidth={2.5} className='size-2.5' />
      </span>
    );
  }
  return <CircleIcon className='text-muted-foreground/60 size-4' />;
}

type RuleListProps = {
  rules: PasswordRule[];
  className?: string;
};

export function RuleList({ rules, className }: RuleListProps) {
  const summary = `${metCountOf(rules)} of ${RULE_COUNT} password rules met`;

  return (
    <div className={className}>
      <ul className='grid gap-x-4 gap-y-1.5 sm:grid-cols-2'>
        {rules.map((rule) => (
          <li
            key={rule.label}
            className={cn(RULE, rule.isMet && 'text-foreground')}
          >
            <Swap swapKey={String(rule.isMet)}>{ruleGlyphOf(rule.isMet)}</Swap>
            {rule.label}
          </li>
        ))}
      </ul>
      <span aria-live='polite' className='sr-only'>
        {summary}
      </span>
    </div>
  );
}

type StrengthMeterProps = {
  level: number;
};

export function StrengthMeter({ level }: StrengthMeterProps) {
  return (
    <div className='flex items-center gap-3 pt-2.5'>
      <div aria-hidden='true' className='flex flex-1 gap-1'>
        {BARS.map((index) => (
          <span
            key={index}
            className={cn(BAR, index < level && LEVEL_FILLS[level])}
          />
        ))}
      </div>
      <span className='text-muted-foreground w-20 text-end text-xs'>
        <span className='sr-only'>Password strength: </span>
        {LEVEL_WORDS[level]}
      </span>
    </div>
  );
}
