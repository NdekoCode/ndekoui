'use client';

import { useState } from 'react';

import { ChevronDownIcon } from '@/registry/ndeko/lib/icons';
import { CONTROL_RECIPE } from '@/registry/ndeko/lib/recipes';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/registry/ndeko/ui/command';
import { Field, FieldDescription, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';
import { SelectedMark } from '@/registry/ndeko/ui/selected-mark';

type Country = {
  iso: string;
  name: string;
  dial: string;
  /** Fewest national digits of a complete number. */
  shortest: number;
  /** Lengths of the groups the national digits are written in. */
  groups: number[];
};

type PhoneNumber = {
  iso: string;
  /** National digits, without the country code. */
  digits: string;
};

type PhoneInputProps = {
  label: string;
  value: PhoneNumber;
  onValueChange: (value: PhoneNumber) => void;
  description?: string;
  error?: string;
  disabled?: boolean;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  className?: string;
};

const GROUP =
  'flex h-8 items-stretch focus-within:border-foreground/30 focus-within:ring-ring/25 dark:focus-within:border-foreground/25 focus-within:ring-[3px]';

const GROUP_INVALID =
  'border-destructive/60 ring-destructive/20 dark:ring-destructive/40';

const TRIGGER =
  'hover:bg-foreground/[0.03] focus-visible:bg-foreground/[0.06] data-popup-open:bg-foreground/[0.05] flex shrink-0 cursor-pointer items-center gap-1.5 rounded-l-md ps-1.5 pe-2 text-[13px] tabular-nums transition-colors duration-150 outline-none disabled:pointer-events-none disabled:opacity-50';

const CODE_TILE =
  'bg-foreground/[0.07] text-muted-foreground inline-flex h-5 w-7 shrink-0 items-center justify-center rounded-sm text-[11px] font-medium';

const SEPARATOR =
  'bg-foreground/12 dark:bg-foreground/15 w-(--hairline) shrink-0';

const FIELD =
  'h-full flex-1 rounded-l-none border-0 bg-transparent shadow-none ring-0 tabular-nums focus-visible:ring-0 dark:bg-transparent';

const PROBLEM =
  'text-destructive-ink text-xs transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:-translate-y-0.5 starting:opacity-0 motion-reduce:transition-none';

const SAMPLE_DIGITS = '20155501234567';

const SHORTEST_KNOWN_CODE = 4;

const HOME_ISO = 'US';

function country(
  iso: string,
  name: string,
  dial: string,
  shortest: number,
  groups: number[]
): Country {
  return { iso, name, dial, shortest, groups };
}

const COUNTRIES: Country[] = [
  country('AR', 'Argentina', '54', 10, [2, 4, 4]),
  country('AU', 'Australia', '61', 9, [3, 3, 3]),
  country('AT', 'Austria', '43', 9, [3, 3, 5]),
  country('BE', 'Belgium', '32', 8, [3, 2, 2, 2]),
  country('BR', 'Brazil', '55', 10, [2, 5, 4]),
  country('CM', 'Cameroon', '237', 9, [1, 2, 2, 2, 2]),
  country('CA', 'Canada', '1', 10, [3, 3, 4]),
  country('CL', 'Chile', '56', 9, [1, 4, 4]),
  country('CO', 'Colombia', '57', 10, [3, 3, 4]),
  country('CZ', 'Czechia', '420', 9, [3, 3, 3]),
  country('DK', 'Denmark', '45', 8, [2, 2, 2, 2]),
  country('CD', 'DR Congo', '243', 9, [3, 3, 3]),
  country('EG', 'Egypt', '20', 9, [3, 3, 4]),
  country('FI', 'Finland', '358', 7, [2, 3, 4]),
  country('FR', 'France', '33', 9, [1, 2, 2, 2, 2]),
  country('DE', 'Germany', '49', 7, [3, 4, 4]),
  country('GH', 'Ghana', '233', 9, [2, 3, 4]),
  country('IN', 'India', '91', 10, [5, 5]),
  country('IE', 'Ireland', '353', 7, [2, 3, 4]),
  country('IT', 'Italy', '39', 8, [3, 3, 4]),
  country('CI', 'Ivory Coast', '225', 10, [2, 2, 2, 2, 2]),
  country('JP', 'Japan', '81', 9, [2, 4, 4]),
  country('KE', 'Kenya', '254', 9, [3, 3, 3]),
  country('LU', 'Luxembourg', '352', 6, [3, 3, 3]),
  country('MX', 'Mexico', '52', 10, [2, 4, 4]),
  country('MA', 'Morocco', '212', 9, [1, 2, 2, 2, 2]),
  country('NL', 'Netherlands', '31', 9, [1, 4, 4]),
  country('NZ', 'New Zealand', '64', 8, [2, 3, 5]),
  country('NG', 'Nigeria', '234', 8, [3, 3, 4]),
  country('NO', 'Norway', '47', 8, [3, 2, 3]),
  country('PL', 'Poland', '48', 9, [3, 3, 3]),
  country('PT', 'Portugal', '351', 9, [3, 3, 3]),
  country('RW', 'Rwanda', '250', 9, [3, 3, 3]),
  country('SN', 'Senegal', '221', 9, [2, 3, 2, 2]),
  country('SG', 'Singapore', '65', 8, [4, 4]),
  country('ZA', 'South Africa', '27', 9, [2, 3, 4]),
  country('KR', 'South Korea', '82', 9, [2, 4, 4]),
  country('ES', 'Spain', '34', 9, [3, 3, 3]),
  country('SE', 'Sweden', '46', 7, [2, 3, 4]),
  country('CH', 'Switzerland', '41', 9, [2, 3, 2, 2]),
  country('GB', 'United Kingdom', '44', 9, [4, 6]),
  country('US', 'United States', '1', 10, [3, 3, 4]),
];

const COUNTRY_BY_ISO = new Map(COUNTRIES.map((listed) => [listed.iso, listed]));

function countryOf(iso: string): Country {
  return COUNTRY_BY_ISO.get(iso) ?? COUNTRY_BY_ISO.get(HOME_ISO)!;
}

function groupedOf(digits: string, groups: number[]) {
  const parts: string[] = [];
  let start = 0;
  for (const length of groups) {
    const part = digits.slice(start, start + length);
    if (part === '') {
      break;
    }
    parts.push(part);
    start += length;
  }
  return parts.join(' ');
}

function isPhoneEmpty(phone: PhoneNumber) {
  return phone.digits === '';
}

function isPhoneComplete(phone: PhoneNumber) {
  return phone.digits.length >= countryOf(phone.iso).shortest;
}

function internationalOf(phone: PhoneNumber) {
  const { dial, groups } = countryOf(phone.iso);
  const national = groupedOf(phone.digits, groups);
  return `+${dial} ${national}`;
}

function longestOf(listed: Country) {
  return listed.groups.reduce((total, length) => total + length, 0);
}

function digitsOf(text: string) {
  return text.replace(/\D/g, '');
}

/** The current country wins a shared code, then the longest code, then the last listed. */
function dialledCountryOf(digits: string, current: Country) {
  if (digits.startsWith(current.dial)) {
    return current;
  }
  let found: Country | null = null;
  for (const listed of COUNTRIES) {
    const isMatching = digits.startsWith(listed.dial);
    const foundLength = found?.dial.length ?? 0;
    if (isMatching && listed.dial.length >= foundLength) {
      found = listed;
    }
  }
  return found;
}

function nationalOf(digits: string, listed: Country): PhoneNumber {
  const longest = longestOf(listed);
  const hasTrunkZero = digits.length > longest && digits.startsWith('0');
  const start = hasTrunkZero ? 1 : 0;
  return { iso: listed.iso, digits: digits.slice(start, start + longest) };
}

function readPhone(text: string, current: Country): PhoneNumber {
  const digits = digitsOf(text);
  const isInternational = text.trimStart().startsWith('+');
  if (!isInternational) {
    return nationalOf(digits, current);
  }
  const dialled = dialledCountryOf(digits, current);
  if (!dialled) {
    return { iso: current.iso, digits: '' };
  }
  return nationalOf(digits.slice(dialled.dial.length), dialled);
}

function isTypedAtEnd(before: string, after: string) {
  const isLonger = after.startsWith(before);
  const isShorter = before.startsWith(after);
  return isLonger || isShorter;
}

/** Keeps the text as typed while the code is unfinished or the caret is in the middle. */
function draftOf(before: string, text: string) {
  const hasShortCode = digitsOf(text).length < SHORTEST_KNOWN_CODE;
  const isUnfinishedCode = text.startsWith('+') && hasShortCode;
  const isInTheMiddle = !isTypedAtEnd(before, text);
  const isKept = isUnfinishedCode || isInTheMiddle;
  return isKept ? text : null;
}

function PhoneInput({
  label,
  value,
  onValueChange,
  description,
  error,
  disabled = false,
  onBlur,
  className,
}: PhoneInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const current = countryOf(value.iso);
  const shown = draft ?? groupedOf(value.digits, current.groups);
  const isInvalid = Boolean(error);

  const typeText = (text: string) => {
    setDraft(draftOf(shown, text));
    onValueChange(readPhone(text, current));
  };

  const leave = (event: React.FocusEvent<HTMLInputElement>) => {
    setDraft(null);
    onBlur?.(event);
  };

  const pick = (picked: Country) => {
    setDraft(null);
    setIsOpen(false);
    onValueChange(nationalOf(value.digits, picked));
  };

  return (
    <Field className={className} disabled={disabled} invalid={isInvalid}>
      <FieldLabel>{label}</FieldLabel>
      <div className={cn(CONTROL_RECIPE, GROUP, isInvalid && GROUP_INVALID)}>
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger
            className={TRIGGER}
            disabled={disabled}
            aria-label={`Country, ${current.name}, +${current.dial}`}
          >
            <span className={CODE_TILE}>{current.iso}</span>
            {`+${current.dial}`}
            <ChevronDownIcon className='text-muted-foreground size-3.5' />
          </PopoverTrigger>
          <PopoverContent
            align='start'
            className='w-72 max-w-[calc(100vw-2rem)] p-0'
          >
            <Command label='Countries'>
              <CommandInput placeholder='Search a country or a code' />
              <CommandList className='max-h-64'>
                <CommandEmpty>No country matches your search.</CommandEmpty>
                <CommandGroup>
                  {COUNTRIES.map((listed) => (
                    <CommandItem
                      key={listed.iso}
                      value={`${listed.name} +${listed.dial} ${listed.iso}`}
                      onSelect={() => pick(listed)}
                    >
                      <span className={CODE_TILE}>{listed.iso}</span>
                      <span className='min-w-0 flex-1 truncate'>
                        {listed.name}
                      </span>
                      <span className='text-muted-foreground tabular-nums'>
                        {`+${listed.dial}`}
                      </span>
                      {listed.iso === current.iso && (
                        <SelectedMark label='Selected' />
                      )}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        <span aria-hidden='true' className={SEPARATOR} />
        <Input
          className={FIELD}
          type='tel'
          inputMode='tel'
          autoComplete='tel'
          disabled={disabled}
          value={shown}
          placeholder={groupedOf(SAMPLE_DIGITS, current.groups)}
          onValueChange={typeText}
          onBlur={leave}
        />
      </div>
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && (
        <p role='alert' className={PROBLEM}>
          {error}
        </p>
      )}
    </Field>
  );
}

export {
  COUNTRIES,
  countryOf,
  internationalOf,
  isPhoneComplete,
  isPhoneEmpty,
  PhoneInput,
  type Country,
  type PhoneInputProps,
  type PhoneNumber,
};
