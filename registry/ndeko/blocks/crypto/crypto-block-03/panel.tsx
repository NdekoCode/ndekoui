export const SURFACE =
  'bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:bg-foreground/[0.03]';

type DetailRowProps = {
  label: string;
  children: React.ReactNode;
};

export function DetailRow({ label, children }: DetailRowProps) {
  return (
    <div className='flex items-baseline justify-between gap-4 text-[13px]'>
      <span className='text-muted-foreground shrink-0'>{label}</span>
      <span className='min-w-0 text-end tabular-nums'>{children}</span>
    </div>
  );
}

type IllustrativeProps = {
  text?: string;
};

export function Illustrative({
  text = 'Illustrative prices',
}: IllustrativeProps) {
  return <p className='text-muted-foreground text-xs'>{text}</p>;
}
