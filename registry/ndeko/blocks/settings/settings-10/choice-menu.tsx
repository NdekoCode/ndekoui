'use client';

import { ChevronDownIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { buttonVariants } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';

export type Choice<Value extends string> = {
  id: Value;
  label: string;
};

type ChoiceMenuProps<Value extends string> = {
  label: string;
  value: Value;
  choices: readonly Choice<Value>[];
  onChange: (value: Value) => void;
  className?: string;
};

export function ChoiceMenu<Value extends string>({
  label,
  value,
  choices,
  onChange,
  className,
}: ChoiceMenuProps<Value>) {
  const current = choices.find((choice) => choice.id === value);
  const currentLabel = current?.label ?? '';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${label}: ${currentLabel}`}
        className={cn(
          buttonVariants({ variant: 'outline' }),
          'min-w-0 justify-between',
          className
        )}
      >
        <span className='truncate'>{currentLabel}</span>
        <ChevronDownIcon className='text-muted-foreground size-3.5 shrink-0' />
      </DropdownMenuTrigger>
      <DropdownMenuContent className='max-h-72 w-52 overflow-y-auto'>
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(id: Value) => onChange(id)}
        >
          {choices.map((choice) => (
            <DropdownMenuRadioItem
              key={choice.id}
              value={choice.id}
              closeOnClick
            >
              {choice.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
