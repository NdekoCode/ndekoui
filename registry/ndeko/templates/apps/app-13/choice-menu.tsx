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

type ChoiceMenuProps<Choice extends string> = {
  label: string;
  value: Choice;
  choices: readonly Choice[];
  onChange: (choice: Choice) => void;
  className?: string;
};

export function ChoiceMenu<Choice extends string>({
  label,
  value,
  choices,
  onChange,
  className,
}: ChoiceMenuProps<Choice>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${label}: ${value}`}
        className={cn(
          buttonVariants({ variant: 'outline' }),
          'min-w-0 justify-between',
          className
        )}
      >
        <span className='truncate'>{value}</span>
        <ChevronDownIcon className='text-muted-foreground size-3.5 shrink-0' />
      </DropdownMenuTrigger>
      <DropdownMenuContent className='max-h-72 w-52 overflow-y-auto'>
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {choices.map((choice) => (
            <DropdownMenuRadioItem key={choice} value={choice} closeOnClick>
              {choice}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
