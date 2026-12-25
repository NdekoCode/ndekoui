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

const TRIGGER = buttonVariants({ variant: 'outline' });

type ChoiceMenuProps = {
  label: string;
  value: number;
  choices: string[];
  onChange: (value: number) => void;
  className?: string;
};

export function ChoiceMenu({
  label,
  value,
  choices,
  onChange,
  className,
}: ChoiceMenuProps) {
  const current = choices[value];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(TRIGGER, 'min-w-0 justify-between', className)}
        aria-label={`${label}: ${current}`}
      >
        <span className='truncate'>{current}</span>
        <ChevronDownIcon className='text-muted-foreground size-3.5 shrink-0' />
      </DropdownMenuTrigger>
      <DropdownMenuContent className='max-h-72 w-52 overflow-y-auto'>
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {choices.map((choice, index) => (
            <DropdownMenuRadioItem key={choice} value={index} closeOnClick>
              {choice}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
