import { cn } from '@/registry/ndeko/lib/utils';
import { AvatarArt, type ArtOptions } from '@/registry/ndeko/ui/avatar-art';

export const CARD =
  'bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

export const ENTER =
  'transition-[opacity,scale] duration-200 ease-(--ease-out-strong) starting:scale-95 starting:opacity-0 motion-reduce:transition-opacity motion-reduce:starting:scale-100';

const OPTION =
  'group focus-visible:ring-ring/30 flex cursor-pointer flex-col items-center gap-1.5 rounded-lg p-1.5 text-xs outline-none transition-[background-color,scale] duration-150 hover:bg-foreground/[0.04] focus-visible:ring-[3px] active:scale-[0.97] aria-pressed:bg-primary/10 aria-pressed:text-primary-ink motion-reduce:active:scale-100';

type ArtOptionProps = {
  options: ArtOptions;
  label: string;
  isSelected: boolean;
  onPick: () => void;
  showsLabel?: boolean;
  /** Classes of the picture. */
  className?: string;
};

export function ArtOption({
  options,
  label,
  isSelected,
  onPick,
  showsLabel = true,
  className,
}: ArtOptionProps) {
  return (
    <button
      type='button'
      aria-pressed={isSelected}
      aria-label={label}
      className={OPTION}
      onClick={onPick}
    >
      <AvatarArt options={options} className={cn('size-12', className)} />
      {showsLabel && <span className='max-w-full truncate'>{label}</span>}
    </button>
  );
}
