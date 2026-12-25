import { cn } from '@/registry/ndeko/lib/utils';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';

const ADDRESS = 'inline-flex max-w-full min-w-0 items-center gap-1';

const VALUE =
  'group/value focus-visible:ring-ring/25 min-w-0 rounded-sm px-1 font-mono text-[13px] break-all outline-none focus-visible:ring-[3px]';

const SHORT = 'whitespace-nowrap group-focus/value:hidden';

const FULL = 'hidden group-focus/value:inline';

const HEAD = 8;

const TAIL = 6;

export function shortAddressOf(address: string) {
  const characters = Array.from(address);
  const shortest = HEAD + TAIL + 1;
  if (characters.length <= shortest) {
    return address;
  }
  const head = characters.slice(0, HEAD).join('');
  const tail = characters.slice(-TAIL).join('');
  return `${head}…${tail}`;
}

export type AddressTextProps = {
  value: string;
  /** What the copy button does, as an action: "Copy address". */
  copyLabel?: string;
  isCopyable?: boolean;
  className?: string;
};

/** An address cut in its middle, shown whole while it has the focus. */
export function AddressText({
  value,
  copyLabel = 'Copy address',
  isCopyable = true,
  className,
}: AddressTextProps) {
  return (
    <span data-slot='address-text' className={cn(ADDRESS, className)}>
      <span tabIndex={0} className={VALUE}>
        <span className='sr-only'>{value}</span>
        <span aria-hidden='true' className={SHORT}>
          {shortAddressOf(value)}
        </span>
        <span aria-hidden='true' className={FULL}>
          {value}
        </span>
      </span>
      {isCopyable && <CopyButton text={value} label={copyLabel} />}
    </span>
  );
}
