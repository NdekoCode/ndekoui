'use client';

import { CheckIcon } from '@/registry/ndeko/lib/icons';
import { RadioGroup, RadioGroupItem } from '@/registry/ndeko/ui/radio-group';

const HIDDEN_RADIO = 'absolute inset-0 size-full opacity-0';

export const COLORS = [
  {
    name: 'First colour',
    value: 'color-mix(in oklab, var(--series-1) 82%, black)',
  },
  {
    name: 'Second colour',
    value: 'color-mix(in oklab, var(--series-2) 82%, black)',
  },
  {
    name: 'Third colour',
    value: 'color-mix(in oklab, var(--series-3) 82%, black)',
  },
  {
    name: 'Fourth colour',
    value: 'color-mix(in oklab, var(--series-4) 82%, black)',
  },
  {
    name: 'Fifth colour',
    value: 'color-mix(in oklab, var(--series-5) 82%, black)',
  },
];

type ChoiceChipsProps = {
  label: string;
  options: readonly string[];
  value: string;
  onValueChange: (value: string) => void;
};

export function ChoiceChips({
  label,
  options,
  value,
  onValueChange,
}: ChoiceChipsProps) {
  return (
    <div className='flex flex-col gap-2'>
      <p className='text-[13px] font-medium'>{label}</p>
      <RadioGroup
        aria-label={label}
        value={value}
        onValueChange={onValueChange}
        className='flex flex-wrap gap-1.5'
      >
        {options.map((option) => (
          <label
            key={option}
            className='hairline-ring ring-foreground/12 bg-card text-muted-foreground hover:text-foreground has-data-checked:bg-primary/[0.08] has-data-checked:text-primary-ink has-data-checked:ring-primary/40 has-focus-visible:ring-ring/25 relative flex h-8 cursor-pointer items-center rounded-full px-3 text-[13px] font-medium transition-[background-color,color,scale] duration-150 active:scale-[0.97] has-focus-visible:ring-[3px] motion-reduce:active:scale-100'
          >
            <RadioGroupItem value={option} className={HIDDEN_RADIO} />
            {option}
          </label>
        ))}
      </RadioGroup>
    </div>
  );
}

type ColorChoiceProps = {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
};

export function ColorChoice({ label, value, onValueChange }: ColorChoiceProps) {
  return (
    <div className='flex flex-col gap-2'>
      <p className='text-[13px] font-medium'>{label}</p>
      <RadioGroup
        aria-label={label}
        value={value}
        onValueChange={onValueChange}
        className='flex flex-wrap gap-2'
      >
        {COLORS.map((color) => (
          <label
            key={color.value}
            style={{ background: color.value }}
            className='has-focus-visible:ring-ring/40 group relative flex size-7 cursor-pointer items-center justify-center rounded-full transition-[scale] duration-150 active:scale-[0.94] has-focus-visible:ring-[3px] motion-reduce:active:scale-100'
          >
            <RadioGroupItem
              value={color.value}
              aria-label={color.name}
              className={HIDDEN_RADIO}
            />
            <CheckIcon
              strokeWidth={2.5}
              className='size-3.5 scale-60 text-white opacity-0 transition-[scale,opacity] duration-150 group-has-data-checked:scale-100 group-has-data-checked:opacity-100'
            />
          </label>
        ))}
      </RadioGroup>
    </div>
  );
}
