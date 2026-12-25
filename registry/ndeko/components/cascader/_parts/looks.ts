export const TRIGGER =
  'bg-background hairline-ring ring-border focus-visible:ring-ring/50 data-popup-open:ring-ring/50 flex h-9 w-full cursor-pointer items-center gap-2 rounded-md px-3 text-left text-[13px] outline-none transition-shadow duration-150 focus-visible:ring-[3px] [&_svg]:text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0';

export const POPUP = 'w-auto max-w-[calc(100vw-2rem)] overflow-hidden p-0';

export const COLUMN =
  'hairline-r border-border flex w-28 shrink-0 flex-col gap-px overflow-y-auto p-1 sm:w-40 transition-[opacity,translate] duration-200 ease-(--ease-out-strong) last:border-r-0 starting:-translate-x-2 starting:opacity-0 motion-reduce:transition-opacity';

export const OPTION =
  'hover:bg-foreground/5 data-on:bg-foreground/[0.07] data-lit:inset-ring-ring/50 data-lit:inset-ring-2 flex h-8 w-full shrink-0 cursor-pointer items-center gap-2 rounded-md px-2 text-left text-[13px] outline-none select-none [&_svg]:size-3.5 [&_svg]:shrink-0';

export function presentIf(isPresent: boolean) {
  if (isPresent) {
    return '';
  }
  return undefined;
}
