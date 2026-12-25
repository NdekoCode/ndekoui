'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';

type ChoiceSelectProps = {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

export function ChoiceSelect({
  label,
  options,
  value,
  onChange,
  className,
}: ChoiceSelectProps) {
  function change(next: string | null) {
    if (next !== null) {
      onChange(next);
    }
  }

  return (
    <Select value={value} onValueChange={change}>
      <SelectTrigger aria-label={label} className={cn('w-full', className)}>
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
