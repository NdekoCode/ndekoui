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
  options: string[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
};

export function ChoiceSelect({
  label,
  options,
  value,
  onValueChange,
  className,
}: ChoiceSelectProps) {
  function change(next: string | null) {
    if (next) {
      onValueChange(next);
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
