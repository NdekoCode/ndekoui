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
  value: Value;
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
  const current = choices.find((choice) => choice.value === value);
  const look = buttonVariants({ variant: 'outline' });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(look, 'min-w-0 justify-between', className)}
        aria-label={`${label}: ${current?.label}`}
      >
        <span className='truncate'>{current?.label}</span>
        <ChevronDownIcon className='text-muted-foreground size-3.5 shrink-0' />
      </DropdownMenuTrigger>
      <DropdownMenuContent className='max-h-72 w-52 overflow-y-auto'>
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {choices.map((choice) => (
            <DropdownMenuRadioItem
              key={choice.value}
              value={choice.value}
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
