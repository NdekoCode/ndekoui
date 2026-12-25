export const SURFACE =
  'bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:bg-foreground/[0.03]';

const EMPTY =
  'flex flex-col items-center gap-2 px-4 py-8 text-center transition-opacity duration-200 starting:opacity-0';

const EMPTY_TILE =
  'keycap-3d text-muted-foreground flex size-10 items-center justify-center rounded-lg [&>svg]:size-5';

type EmptyNoteProps = {
  icon: React.ReactNode;
  title: string;
  hint: string;
  children: React.ReactNode;
};

export function EmptyNote({ icon, title, hint, children }: EmptyNoteProps) {
  return (
    <div className={EMPTY}>
      <span aria-hidden='true' className={EMPTY_TILE}>
        {icon}
      </span>
      <p className='text-[13px] font-medium'>{title}</p>
      <p className='text-muted-foreground text-xs text-pretty'>{hint}</p>
      {children}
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
