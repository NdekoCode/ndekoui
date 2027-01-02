import {
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  FolderIcon,
  SearchIcon,
  UploadIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';

const LINE = 'block h-1.5 rounded-full bg-foreground/10';
const STRONG_LINE = 'block h-1.5 rounded-full bg-foreground/25';
const PRIMARY_PILL =
  'block h-5 rounded-full bg-primary shadow-[0_1px_2px_rgb(0_0_0/0.14),inset_0_1px_0_rgb(255_255_255/0.12)]';
const OUTLINE_PILL =
  'block h-5 rounded-full bg-card hairline-ring ring-foreground/15 shadow-[0_1px_2px_rgb(0_0_0/0.05)]';
const FIELD =
  'flex h-6 items-center gap-1.5 rounded-md bg-card px-2 hairline-ring ring-foreground/15 shadow-[0_1px_2px_rgb(0_0_0/0.05)] text-muted-foreground [&_svg]:size-3';
const RAISED = 'surface-raised rounded-lg';
const ICON_CIRCLE =
  'flex size-5 items-center justify-center rounded-full bg-card hairline-ring ring-foreground/15 text-muted-foreground [&_svg]:size-3';
const MINI_ORB =
  'block size-4 shrink-0 rounded-full bg-[radial-gradient(circle_at_50%_18%,color-mix(in_oklab,var(--orb)_62%,white),var(--orb)_58%,color-mix(in_oklab,var(--orb)_82%,black))] shadow-[0_0_0_2px_var(--popover),0_1px_3px_color-mix(in_oklab,var(--orb)_45%,transparent)]';

function Line({ className }: { className: string }) {
  return <span className={cn(LINE, className)} />;
}

function StrongLine({ className }: { className: string }) {
  return <span className={cn(STRONG_LINE, className)} />;
}

function Orb({ color }: { color: string }) {
  const style = { '--orb': color } as React.CSSProperties;
  return <span className={MINI_ORB} style={style} />;
}

function MiniChip({ color, className }: { color: string; className: string }) {
  const style = { '--chip': color } as React.CSSProperties;
  return (
    <span
      className={cn('chip-3d block h-3.5 rounded-[4px]', className)}
      style={style}
    />
  );
}

function MiniCheck({ checked }: { checked: boolean }) {
  if (checked) {
    return (
      <span className='bg-primary text-primary-foreground flex size-3.5 items-center justify-center rounded-[4px] [&_svg]:size-2.5'>
        <CheckIcon strokeWidth={3} />
      </span>
    );
  }
  return (
    <span className='bg-card hairline-ring ring-foreground/25 block size-3.5 rounded-[4px]' />
  );
}

function ButtonThumb() {
  return (
    <div className='flex items-center gap-2'>
      <span className={cn(PRIMARY_PILL, 'w-16')} />
      <span className={cn(OUTLINE_PILL, 'w-14')} />
      <span className={ICON_CIRCLE}>
        <SearchIcon />
      </span>
    </div>
  );
}

function DropdownThumb() {
  return (
    <div className='flex flex-col items-start gap-1.5'>
      <span className={cn(OUTLINE_PILL, 'w-16')} />
      <div className={cn(RAISED, 'flex w-32 flex-col gap-1 p-1')}>
        <div className='bg-foreground/5 flex h-4 items-center gap-1.5 rounded-[4px] px-1.5'>
          <Line className='w-14' />
          <span className='chip-3d ms-auto block size-2.5 rounded-full [--chip:var(--primary)]' />
        </div>
        <div className='flex h-4 items-center px-1.5'>
          <Line className='w-16' />
        </div>
        <div className='flex h-4 items-center px-1.5'>
          <span className='bg-destructive/30 block h-1.5 w-12 rounded-full' />
        </div>
      </div>
    </div>
  );
}

function InputThumb() {
  return (
    <div className='flex w-36 flex-col gap-1.5'>
      <StrongLine className='w-10' />
      <div className={FIELD}>
        <SearchIcon />
        <Line className='w-16' />
      </div>
      <Line className='w-24' />
    </div>
  );
}

function TextareaThumb() {
  return (
    <div className='flex w-36 flex-col gap-1.5'>
      <div className={cn(FIELD, 'h-14 flex-col items-start gap-1.5 py-2')}>
        <Line className='w-24' />
        <Line className='w-20' />
        <Line className='w-12' />
      </div>
      <span className='text-muted-foreground self-end text-[8px] tabular-nums'>
        42/180
      </span>
    </div>
  );
}

function SelectThumb() {
  return (
    <div className='flex w-32 flex-col gap-1.5'>
      <div className={FIELD}>
        <StrongLine className='w-14' />
        <ChevronsUpDownIcon className='ms-auto' />
      </div>
      <div className={cn(RAISED, 'flex flex-col gap-1 p-1')}>
        <div className='flex h-4 items-center px-1.5'>
          <Line className='w-12' />
        </div>
        <div className='bg-foreground/5 flex h-4 items-center rounded-[4px] px-1.5'>
          <Line className='w-16' />
        </div>
      </div>
    </div>
  );
}

function CheckboxThumb() {
  return (
    <div className='flex flex-col gap-2'>
      <div className='flex items-center gap-2'>
        <MiniCheck checked />
        <Line className='w-20' />
      </div>
      <div className='flex items-center gap-2'>
        <MiniCheck checked />
        <Line className='w-16' />
      </div>
      <div className='flex items-center gap-2'>
        <MiniCheck checked={false} />
        <Line className='w-24' />
      </div>
    </div>
  );
}

function RadioThumb() {
  return (
    <div className='flex flex-col gap-2'>
      <div className='flex items-center gap-2'>
        <span className='bg-primary flex size-3.5 items-center justify-center rounded-full'>
          <span className='block size-1.5 rounded-full bg-white' />
        </span>
        <Line className='w-20' />
      </div>
      <div className='flex items-center gap-2'>
        <span className='bg-card hairline-ring ring-foreground/25 block size-3.5 rounded-full' />
        <Line className='w-16' />
      </div>
      <div className='flex items-center gap-2'>
        <span className='bg-card hairline-ring ring-foreground/25 block size-3.5 rounded-full' />
        <Line className='w-24' />
      </div>
    </div>
  );
}

function SwitchThumb() {
  return (
    <div className='flex flex-col gap-2.5'>
      <div className='flex items-center gap-2'>
        <span className='bg-primary flex h-4 w-7 items-center justify-end rounded-full p-0.5'>
          <span className='block size-3 rounded-full bg-white shadow-sm' />
        </span>
        <Line className='w-16' />
      </div>
      <div className='flex items-center gap-2'>
        <span className='bg-foreground/15 flex h-4 w-7 items-center rounded-full p-0.5'>
          <span className='block size-3 rounded-full bg-white shadow-sm' />
        </span>
        <Line className='w-20' />
      </div>
    </div>
  );
}

function SliderThumb() {
  return (
    <div className='flex w-36 items-center gap-2'>
      <div className='bg-foreground/10 relative h-1 flex-1 rounded-full'>
        <span className='bg-primary absolute inset-y-0 left-0 w-3/5 rounded-full' />
        <span className='hairline-ring ring-foreground/15 absolute top-1/2 left-3/5 block size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.18)]' />
      </div>
      <span className='keycap-3d text-muted-foreground flex h-4 items-center rounded-[4px] px-1 text-[8px] font-medium tabular-nums'>
        60
      </span>
    </div>
  );
}

const CALENDAR_DAYS = Array.from({ length: 28 }, (_, index) => index + 1);

function calendarDayClass(day: number) {
  const isPicked = day === 12;
  const isInRange = day > 12 && day < 17;
  if (isPicked) {
    return 'bg-primary';
  }
  if (isInRange) {
    return 'bg-primary/15';
  }
  return 'bg-foreground/[0.07]';
}

function DatePickerThumb() {
  return (
    <div className={cn(RAISED, 'flex flex-col gap-1.5 p-2')}>
      <div className='text-muted-foreground flex items-center justify-between [&_svg]:size-2.5'>
        <ChevronLeftIcon />
        <StrongLine className='w-10' />
        <ChevronRightIcon />
      </div>
      <div className='grid grid-cols-7 gap-1'>
        {CALENDAR_DAYS.map((day) => (
          <span
            key={day}
            className={cn(
              'block size-2.5 rounded-[3px]',
              calendarDayClass(day)
            )}
          />
        ))}
      </div>
    </div>
  );
}

function FileUploadThumb() {
  return (
    <div className='hairline-border border-foreground/25 flex h-20 w-36 flex-col items-center justify-center gap-1.5 rounded-lg border-dashed'>
      <span className={ICON_CIRCLE}>
        <UploadIcon />
      </span>
      <Line className='w-16' />
    </div>
  );
}

function ImageCropperThumb() {
  return (
    <div className='bg-primary/15 relative h-20 w-32 overflow-hidden rounded-lg'>
      <span className='bg-warning/60 absolute top-3 right-5 size-4 rounded-full' />
      <span className='bg-primary/45 absolute -bottom-6 -left-4 h-14 w-24 rounded-[50%]' />
      <span className='bg-primary/30 absolute -right-6 -bottom-8 h-14 w-24 rounded-[50%]' />
      <span className='absolute inset-x-7 inset-y-3 rounded-[3px] border-2 border-white shadow-[0_0_0_999px_rgb(0_0_0/0.3)]' />
    </div>
  );
}

function DialogThumb() {
  return (
    <div className='bg-foreground/[0.06] flex h-24 w-40 items-center justify-center rounded-lg'>
      <div
        className={cn(RAISED, 'flex w-28 flex-col gap-1.5 rounded-xl p-2.5')}
      >
        <StrongLine className='w-14' />
        <Line className='w-20' />
        <div className='mt-1 flex justify-end gap-1'>
          <span className={cn(OUTLINE_PILL, 'h-3.5 w-8')} />
          <span className={cn(PRIMARY_PILL, 'h-3.5 w-9')} />
        </div>
      </div>
    </div>
  );
}

function PopoverThumb() {
  return (
    <div className='flex flex-col items-center gap-1.5'>
      <div
        className={cn(RAISED, 'flex w-28 flex-col gap-1.5 rounded-xl p-2.5')}
      >
        <StrongLine className='w-12' />
        <Line className='w-20' />
        <div className={cn(FIELD, 'h-4')}>
          <Line className='w-10' />
        </div>
      </div>
      <span className={cn(OUTLINE_PILL, 'w-14')} />
    </div>
  );
}

function TooltipThumb() {
  return (
    <div className='flex flex-col items-center gap-1.5'>
      <span className='from-popover hairline-ring ring-border flex h-5 items-center rounded-md bg-linear-to-b to-[color-mix(in_oklab,var(--popover),var(--primary)_9%)] px-2 shadow-md shadow-black/6'>
        <Line className='w-14' />
      </span>
      <span className={ICON_CIRCLE}>
        <SearchIcon />
      </span>
    </div>
  );
}

function NavbarThumb() {
  return (
    <div className='bg-card hairline-ring ring-border flex w-44 items-center gap-2 rounded-lg px-2 py-1.5'>
      <span className='gem-plate block size-3.5 rounded-[4px] [--gem:var(--primary)]' />
      <span className='bg-foreground/5 flex h-3.5 items-center rounded-[4px] px-1'>
        <Line className='w-6' />
      </span>
      <Line className='w-6' />
      <Line className='w-6' />
      <span className={cn(PRIMARY_PILL, 'ms-auto h-3.5 w-9')} />
    </div>
  );
}

function BreadcrumbThumb() {
  return (
    <div className='text-muted-foreground/60 flex items-center gap-1.5 [&_svg]:size-2.5'>
      <Line className='w-8' />
      <ChevronRightIcon />
      <Line className='w-10' />
      <ChevronRightIcon />
      <StrongLine className='w-12' />
    </div>
  );
}

function PaginationThumb() {
  return (
    <div className='text-muted-foreground flex items-center gap-1 text-[8px] font-medium tabular-nums'>
      <span className='flex size-5 items-center justify-center [&_svg]:size-3'>
        <ChevronLeftIcon />
      </span>
      <span className='flex size-5 items-center justify-center'>1</span>
      <span className='bg-card text-foreground hairline-ring ring-foreground/15 flex size-5 items-center justify-center rounded-full shadow-[0_1px_2px_rgb(0_0_0/0.05)]'>
        2
      </span>
      <span className='flex size-5 items-center justify-center'>3</span>
      <span className='flex size-5 items-center justify-center [&_svg]:size-3'>
        <ChevronRightIcon />
      </span>
    </div>
  );
}

function TabsThumb() {
  return (
    <div className='flex flex-col items-start gap-3'>
      <div className='bg-foreground/[0.05] flex items-center gap-0.5 rounded-md p-0.5'>
        <span className='bg-card hairline-ring ring-foreground/10 flex h-4 w-10 items-center justify-center rounded-[4px] shadow-[0_1px_2px_rgb(0_0_0/0.08)]'>
          <StrongLine className='w-6' />
        </span>
        <span className='flex h-4 w-10 items-center justify-center'>
          <Line className='w-6' />
        </span>
        <span className='flex h-4 w-10 items-center justify-center'>
          <Line className='w-6' />
        </span>
      </div>
      <div className='relative flex gap-3 pb-1.5'>
        <StrongLine className='w-8' />
        <Line className='w-8' />
        <Line className='w-8' />
        <span className='bg-primary absolute bottom-0 left-0 block h-0.5 w-8 rounded-full' />
      </div>
    </div>
  );
}

function StepperThumb() {
  return (
    <div className='flex w-40 items-center'>
      <span className='bg-primary text-primary-foreground flex size-4 items-center justify-center rounded-full [&_svg]:size-2.5'>
        <CheckIcon strokeWidth={3} />
      </span>
      <span className='bg-primary mx-1 block h-0.5 flex-1 rounded-full' />
      <span className='bg-primary text-primary-foreground flex size-4 items-center justify-center rounded-full text-[8px] font-medium'>
        2
      </span>
      <span className='bg-foreground/10 mx-1 block h-0.5 flex-1 rounded-full' />
      <span className='bg-foreground/[0.07] text-muted-foreground flex size-4 items-center justify-center rounded-full text-[8px] font-medium'>
        3
      </span>
    </div>
  );
}

const TABLE_STATUSES = [
  'var(--success)',
  'var(--warning)',
  'var(--info)',
  'var(--success)',
];

function TableThumb() {
  return (
    <div className='bg-card hairline-ring ring-border hairline-divide-y divide-border flex w-44 flex-col rounded-lg px-2 py-1'>
      <div className='flex h-4 items-center gap-2'>
        <Line className='bg-foreground/15 w-10' />
        <Line className='bg-foreground/15 ms-auto w-6' />
      </div>
      {TABLE_STATUSES.map((color, index) => (
        <div key={index} className='flex h-4 items-center gap-2'>
          <Line className='w-14' />
          <MiniChip color={color} className='ms-auto w-7' />
        </div>
      ))}
    </div>
  );
}

function TreeThumb() {
  return (
    <div className='text-muted-foreground flex flex-col gap-1.5 [&_svg]:size-3'>
      <div className='flex items-center gap-1'>
        <ChevronDownIcon />
        <FolderIcon />
        <StrongLine className='w-14' />
      </div>
      <div className='flex items-center gap-1 ps-4'>
        <ChevronDownIcon />
        <FolderIcon />
        <Line className='w-12' />
      </div>
      <div className='bg-primary/[0.08] flex items-center gap-1 rounded-[4px] py-0.5 ps-11 pe-1'>
        <Line className='w-12' />
      </div>
      <div className='flex items-center gap-1 ps-11'>
        <Line className='w-16' />
      </div>
    </div>
  );
}

function TimelineThumb() {
  return (
    <div className='relative flex flex-col gap-3 ps-5'>
      <span className='bg-primary/15 absolute top-1 bottom-1 left-1.5 block w-0.5 rounded-full' />
      <span className='bg-primary absolute top-1 left-1.5 block h-6 w-0.5 rounded-full' />
      {['w-20', 'w-16', 'w-24'].map((width, index) => (
        <div key={width} className='relative flex flex-col gap-1'>
          <span
            className={cn(
              'bg-card absolute top-0 -left-[18px] block size-2.5 rounded-full border-2',
              index < 2 && 'border-primary',
              index >= 2 && 'border-primary/25'
            )}
          />
          <StrongLine className='w-10' />
          <Line className={width} />
        </div>
      ))}
    </div>
  );
}

function AccordionThumb() {
  return (
    <div className='hairline-divide-y divide-border text-muted-foreground flex w-40 flex-col [&_svg]:size-3'>
      <div className='flex h-5 items-center'>
        <StrongLine className='w-20' />
        <ChevronDownIcon className='ms-auto' />
      </div>
      <div className='flex flex-col gap-1 py-1.5'>
        <div className='flex items-center'>
          <StrongLine className='w-24' />
          <ChevronDownIcon className='ms-auto rotate-180' />
        </div>
        <Line className='w-32' />
        <Line className='w-20' />
      </div>
      <div className='flex h-5 items-center'>
        <StrongLine className='w-16' />
        <ChevronDownIcon className='ms-auto' />
      </div>
    </div>
  );
}

const AVATAR_TINTS = [
  'bg-[color-mix(in_oklab,var(--primary)_25%,var(--muted))]',
  'bg-[color-mix(in_oklab,var(--success)_25%,var(--muted))]',
  'bg-[color-mix(in_oklab,var(--warning)_30%,var(--muted))]',
];

function AvatarThumb() {
  return (
    <div className='flex -space-x-1.5'>
      {AVATAR_TINTS.map((tint) => (
        <span
          key={tint}
          className={cn('ring-card block size-7 rounded-full ring-2', tint)}
        />
      ))}
      <span className='bg-muted text-muted-foreground ring-card flex size-7 items-center justify-center rounded-full text-[8px] font-medium ring-2'>
        +3
      </span>
    </div>
  );
}

function BadgeThumb() {
  return (
    <div className='grid grid-cols-3 gap-1.5'>
      <MiniChip color='var(--primary)' className='w-9' />
      <MiniChip color='var(--success)' className='w-9' />
      <MiniChip color='var(--warning)' className='w-9' />
      <MiniChip color='var(--info)' className='w-9' />
      <MiniChip color='var(--destructive)' className='w-9' />
      <MiniChip color='var(--muted-foreground)' className='w-9' />
    </div>
  );
}

function EventCalendarThumb() {
  return (
    <div className='bg-card hairline-ring ring-border grid w-44 grid-cols-5 gap-1 rounded-lg p-1.5'>
      <MiniChip color='var(--primary)' className='col-span-2 h-4' />
      <span />
      <MiniChip color='var(--success)' className='col-span-2 h-4' />
      <span />
      <MiniChip color='var(--warning)' className='col-span-3 h-4' />
      <span />
      <MiniChip color='var(--info)' className='h-4' />
      <span />
      <span />
      <MiniChip color='var(--primary)' className='col-span-2 h-4' />
    </div>
  );
}

function AlertThumb() {
  return (
    <div className='bg-card hairline-ring ring-border flex w-40 items-center gap-2 rounded-lg p-2'>
      <Orb color='var(--success)' />
      <div className='flex flex-1 flex-col gap-1'>
        <StrongLine className='w-14' />
        <Line className='w-20' />
      </div>
    </div>
  );
}

function BannerThumb() {
  return (
    <div className='surface-brand text-muted-foreground flex w-44 items-center gap-2 rounded-lg px-2 py-1.5 [&_svg]:size-2.5'>
      <StrongLine className='w-20' />
      <span className={cn(PRIMARY_PILL, 'ms-auto h-3.5 w-9')} />
      <XIcon />
    </div>
  );
}

function NotificationThumb() {
  return (
    <div className='relative h-16 w-40'>
      <div
        className={cn(
          RAISED,
          'absolute inset-x-3 top-0 h-10 rounded-xl opacity-60'
        )}
      />
      <div
        className={cn(
          RAISED,
          'absolute inset-x-0 top-3 flex items-center gap-2 rounded-xl p-2'
        )}
      >
        <Orb color='var(--info)' />
        <div className='flex flex-1 flex-col gap-1'>
          <StrongLine className='w-14' />
          <Line className='w-20' />
        </div>
      </div>
    </div>
  );
}

const AVATAR_DOT = 'keycap-3d block size-4 shrink-0 rounded-full';

function ActivityThumb() {
  return (
    <div className='flex w-44 flex-col gap-2.5'>
      <div className='flex items-center gap-2'>
        <span className={AVATAR_DOT} />
        <StrongLine className='w-10' />
        <Line className='w-16' />
      </div>
      <div className='flex items-center gap-2'>
        <span className={AVATAR_DOT} />
        <span className='bg-foreground/10 block h-3.5 w-9 rounded-[4px]' />
        <ChevronRightIcon className='text-muted-foreground size-2.5' />
        <MiniChip color='var(--primary)' className='w-9' />
      </div>
      <div className='flex items-center gap-2'>
        <span className={AVATAR_DOT} />
        <StrongLine className='w-12' />
        <Line className='w-12' />
      </div>
    </div>
  );
}

function SubtaskThumb() {
  return (
    <div className='flex w-40 flex-col gap-2.5'>
      <div className='flex items-center gap-2'>
        <span className='border-primary border-e-foreground/15 border-b-foreground/15 block size-4 rounded-full border-2' />
        <StrongLine className='w-8' />
      </div>
      <div className='flex flex-col gap-2'>
        <div className='flex items-center gap-2'>
          <MiniCheck checked />
          <span className='bg-foreground/25 block h-px w-20' />
        </div>
        <div className='flex items-center gap-2'>
          <MiniCheck checked />
          <span className='bg-foreground/25 block h-px w-16' />
        </div>
        <div className='flex items-center gap-2'>
          <MiniCheck checked={false} />
          <Line className='w-24' />
        </div>
        <div className='flex items-center gap-2'>
          <MiniCheck checked={false} />
          <Line className='w-14' />
        </div>
      </div>
    </div>
  );
}

function CommentThumb() {
  return (
    <div className='flex w-44 flex-col gap-2'>
      <div className='flex gap-2'>
        <span className={AVATAR_DOT} />
        <div className='flex flex-1 flex-col gap-1.5'>
          <StrongLine className='w-14' />
          <div className='flex items-center gap-1'>
            <Line className='w-8' />
            <span className='bg-primary/15 block h-2.5 w-9 rounded-[3px]' />
            <Line className='w-10' />
          </div>
          <div className='flex items-center gap-1'>
            <span className='bg-primary/15 ring-primary/30 block h-3.5 w-7 rounded-full ring-1' />
            <span className={cn(OUTLINE_PILL, 'h-3.5 w-5')} />
          </div>
        </div>
      </div>
      <div className='ms-6 flex items-center gap-2'>
        <span className='keycap-3d block size-3 shrink-0 rounded-full' />
        <Line className='w-20' />
      </div>
    </div>
  );
}

function TeamsThumb() {
  const presenceStyle = { '--chip': 'var(--success)' } as React.CSSProperties;
  return (
    <div className='flex w-44 flex-col gap-3'>
      <div className='flex items-center gap-2'>
        <MeshTile
          seed='Design system'
          color='var(--primary)'
          className='size-6 rounded-md'
        />
        <div className='flex flex-col gap-1'>
          <StrongLine className='w-16' />
          <Line className='w-10' />
        </div>
      </div>
      <div className='flex items-center'>
        <span className='keycap-3d ring-card block size-5 rounded-full ring-2' />
        <span className='keycap-3d ring-card relative -ms-1.5 block size-5 rounded-full ring-2'>
          <span
            className='chip-3d ring-card absolute -end-0.5 -bottom-0.5 block size-2 rounded-full ring-1'
            style={presenceStyle}
          />
        </span>
        <span className='keycap-3d ring-card -ms-1.5 block size-5 rounded-full ring-2' />
        <Line className='ms-2 w-8' />
      </div>
    </div>
  );
}

function ModalThumb() {
  return (
    <div className={cn(RAISED, 'flex w-44 flex-col gap-2.5 rounded-xl p-2.5')}>
      <StrongLine className='w-16' />
      <div className='flex items-center gap-1.5'>
        <div className={cn(FIELD, 'flex-1 gap-1')}>
          <MiniChip color='var(--primary)' className='w-6' />
          <MiniChip color='var(--warning)' className='w-6' />
          <MiniChip color='var(--info)' className='w-5' />
        </div>
        <span className={cn(PRIMARY_PILL, 'w-9')} />
      </div>
      <div className='flex items-center gap-2'>
        <span className='keycap-3d block size-4 rounded-full' />
        <Line className='w-16' />
      </div>
      <div className='flex items-center gap-2'>
        <span className='border-foreground/25 block size-4 rounded-full border border-dashed' />
        <Line className='w-12' />
      </div>
    </div>
  );
}

function AsideThumb() {
  return (
    <div className='bg-card hairline-ring ring-foreground/10 relative flex h-24 w-44 overflow-hidden rounded-lg'>
      <div className='flex flex-1 flex-col gap-1.5 p-2'>
        <Line className='w-14' />
        <Line className='w-10' />
        <Line className='w-12' />
      </div>
      <div
        className={cn(
          RAISED,
          'my-1 me-1 flex w-24 flex-col gap-2 rounded-md p-2'
        )}
      >
        <StrongLine className='w-14' />
        <div className='flex items-center justify-between'>
          <Line className='w-6' />
          <Line className='w-8' />
        </div>
        <div className='flex items-center justify-between'>
          <Line className='w-7' />
          <MiniChip color='var(--primary)' className='w-8' />
        </div>
        <div className='flex items-center justify-between'>
          <Line className='w-5' />
          <Line className='w-9' />
        </div>
      </div>
    </div>
  );
}

function seriesStyle(slot: number) {
  return { '--chip': `var(--series-${slot})` } as React.CSSProperties;
}

function seriesFill(slot: number) {
  return { backgroundColor: `var(--series-${slot})` } as React.CSSProperties;
}

function SeriesDot({ slot }: { slot: number }) {
  return (
    <span
      className='chip-3d block size-2.5 shrink-0 rounded-full'
      style={seriesStyle(slot)}
    />
  );
}

function PromptThumb() {
  return (
    <div className='bg-card hairline-ring ring-foreground/12 flex w-44 flex-col gap-3 rounded-xl p-2.5 shadow-[0_1px_2px_rgb(0_0_0/0.05)]'>
      <div className='flex flex-col gap-1.5'>
        <StrongLine className='w-28' />
        <Line className='w-20' />
      </div>
      <div className='flex items-center gap-1.5'>
        <span className={cn(OUTLINE_PILL, 'h-4 w-12')} />
        <span className={cn(OUTLINE_PILL, 'h-4 w-8')} />
        <span className='bg-foreground ms-auto block size-5 rounded-full' />
      </div>
    </div>
  );
}

function CitationMark({ label }: { label: string }) {
  return (
    <span className='bg-primary/15 text-primary-ink flex h-3 min-w-3 items-center justify-center rounded-[3px] px-0.5 text-[7px] font-semibold'>
      {label}
    </span>
  );
}

function AnswerThumb() {
  return (
    <div className='flex w-44 flex-col gap-2'>
      <div className='flex items-center gap-1'>
        <Line className='w-24' />
        <CitationMark label='1' />
      </div>
      <div className='flex items-center gap-1'>
        <Line className='w-16' />
        <CitationMark label='2' />
        <Line className='w-10' />
      </div>
      <Line className='w-28' />
      <div className='mt-1 flex items-center gap-1.5'>
        <span className={cn(OUTLINE_PILL, 'h-4 w-14')} />
        <span className={cn(OUTLINE_PILL, 'h-4 w-12')} />
      </div>
    </div>
  );
}

const LANES = [
  { slot: 1, start: 'ms-0', width: 'w-20' },
  { slot: 2, start: 'ms-6', width: 'w-16' },
  { slot: 3, start: 'ms-3', width: 'w-24' },
];

function AgentThumb() {
  return (
    <div className='flex w-44 flex-col gap-2.5'>
      {LANES.map((lane) => (
        <div key={lane.slot} className='flex items-center gap-2'>
          <SeriesDot slot={lane.slot} />
          <div className='bg-foreground/[0.05] flex h-3 flex-1 items-center rounded-full'>
            <span
              className={cn(
                'block h-3 rounded-full opacity-80',
                lane.start,
                lane.width
              )}
              style={seriesFill(lane.slot)}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

const RUN_ROWS = [
  { state: 'done', width: 'w-20' },
  { state: 'done', width: 'w-16' },
  { state: 'running', width: 'w-24' },
];

function RunMark({ state }: { state: string }) {
  if (state === 'running') {
    return (
      <span className='border-foreground/20 border-t-primary block size-3 shrink-0 rounded-full border-[1.5px]' />
    );
  }
  return <Orb color='var(--success)' />;
}

function RunThumb() {
  return (
    <div className='flex w-44 flex-col gap-2'>
      {RUN_ROWS.map((row, index) => (
        <div key={index} className='flex items-center gap-2'>
          <RunMark state={row.state} />
          <Line className={row.width} />
          <span className='text-muted-foreground ms-auto text-[8px] tabular-nums'>
            1.2s
          </span>
        </div>
      ))}
    </div>
  );
}

function ReviewThumb() {
  return (
    <div className={cn(RAISED, 'flex w-44 flex-col gap-2.5 rounded-xl p-2.5')}>
      <div className='bg-foreground/[0.04] flex h-5 items-center rounded-md px-1.5'>
        <span className='text-muted-foreground font-mono text-[7px]'>
          rm -rf ./cache
        </span>
      </div>
      <div className='flex items-center gap-1.5'>
        <MiniChip color='var(--warning)' className='w-8' />
        <span className={cn(OUTLINE_PILL, 'ms-auto h-4 w-9')} />
        <span className={cn(PRIMARY_PILL, 'h-4 w-10')} />
      </div>
    </div>
  );
}

const VOICE_BARS = ['h-2', 'h-4', 'h-6', 'h-3', 'h-5', 'h-2', 'h-4'];

function VoiceThumb() {
  return (
    <div className='flex items-center gap-4'>
      <span className='bg-card hairline-ring ring-foreground/15 flex size-12 items-center justify-center rounded-full shadow-[0_1px_2px_rgb(0_0_0/0.05)]'>
        <span className='bg-primary/80 block size-6 rounded-full' />
      </span>
      <div className='flex items-center gap-0.5'>
        {VOICE_BARS.map((height, index) => (
          <span
            key={index}
            className={cn('bg-foreground/30 block w-1 rounded-full', height)}
          />
        ))}
      </div>
    </div>
  );
}

const CHART_BARS = ['h-5', 'h-8', 'h-6', 'h-10', 'h-7', 'h-12', 'h-9'];

function CardThumb() {
  return (
    <div className='relative h-20 w-36'>
      <span className='bg-card hairline-ring ring-foreground/10 absolute inset-x-6 top-0 block h-14 rounded-lg' />
      <span className='bg-card hairline-ring ring-foreground/12 absolute inset-x-3 top-2 block h-14 rounded-lg shadow-[0_1px_2px_rgb(0_0_0/0.05)]' />
      <span className='bg-card hairline-ring ring-foreground/12 absolute inset-x-0 top-4 flex h-14 items-center gap-2 rounded-lg px-3 shadow-[0_1px_2px_rgb(0_0_0/0.05)]'>
        <Avatar seed='Ines Laurent' className='size-7' />
        <span className='flex flex-col gap-1.5'>
          <StrongLine className='w-14' />
          <Line className='w-9' />
        </span>
      </span>
    </div>
  );
}

function ChartThumb() {
  return (
    <div className='relative flex h-16 w-44 items-end gap-1.5'>
      {CHART_BARS.map((height, index) => (
        <span
          key={index}
          className={cn('bg-primary/80 block flex-1 rounded-t-[3px]', height)}
        />
      ))}
      <span className='border-foreground/30 absolute inset-x-0 bottom-7 border-t border-dashed' />
    </div>
  );
}

function BackgroundThumb() {
  return (
    <div className='relative h-20 w-44 overflow-hidden rounded-lg [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]'>
      <div className='absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:12px_12px]' />
      <span className='bg-primary/30 absolute top-6 left-12 block size-3' />
      <span className='bg-primary/20 absolute top-12 left-24 block size-3' />
    </div>
  );
}

function IllustrationThumb() {
  return (
    <div className='relative flex size-24 items-center justify-center'>
      <span className='border-foreground/15 absolute inset-0 rounded-full border' />
      <span className='border-foreground/10 absolute inset-5 rounded-full border' />
      <span className='keycap-3d flex size-7 items-center justify-center rounded-lg'>
        <span className='bg-primary block size-2.5 rounded-full' />
      </span>
      <span className='absolute top-1 left-9'>
        <SeriesDot slot={2} />
      </span>
      <span className='absolute right-2 bottom-5'>
        <SeriesDot slot={4} />
      </span>
      <span className='absolute bottom-7 left-6'>
        <SeriesDot slot={3} />
      </span>
    </div>
  );
}

function TextEffectThumb() {
  return (
    <div className='flex items-center gap-1'>
      <span className='text-foreground text-3xl font-semibold'>Type</span>
      <span className='bg-primary block h-7 w-0.5 rounded-full' />
    </div>
  );
}

function EffectThumb() {
  return (
    <div className='relative h-20 w-28'>
      <span className='bg-card hairline-ring ring-foreground/12 absolute inset-x-4 top-2 bottom-2 block origin-bottom -rotate-12 rounded-lg shadow-[0_1px_2px_rgb(0_0_0/0.05)]' />
      <span className='bg-card hairline-ring ring-foreground/12 absolute inset-x-4 top-2 bottom-2 block origin-bottom rotate-12 rounded-lg shadow-[0_1px_2px_rgb(0_0_0/0.05)]' />
      <span className='bg-card hairline-ring ring-foreground/12 absolute inset-x-4 top-1 bottom-3 flex flex-col gap-1.5 rounded-lg p-2 shadow-[0_1px_2px_rgb(0_0_0/0.05)]'>
        <StrongLine className='w-10' />
        <Line className='w-12' />
      </span>
    </div>
  );
}

function LoadingThumb() {
  return (
    <div className='relative flex w-44 flex-col gap-2 overflow-hidden'>
      <div className='flex items-center gap-2'>
        <span className='bg-foreground/10 block size-6 rounded-full' />
        <div className='flex flex-col gap-1.5'>
          <Line className='w-20' />
          <Line className='w-12' />
        </div>
      </div>
      <Line className='w-36' />
      <Line className='w-28' />
      <span className='via-card/80 absolute inset-y-0 left-12 block w-10 -skew-x-12 bg-gradient-to-r from-transparent to-transparent' />
    </div>
  );
}

const AUTH_KIT_SLOTS = [1, 2, 3, 4, 5, 6];

const TRADING_CANDLES = [
  'border-success bg-card block w-2 rounded-[2px] border-[1.5px] h-5 mb-3',
  'bg-destructive block w-2 rounded-[2px] h-7 mb-2',
  'border-success bg-card block w-2 rounded-[2px] border-[1.5px] h-4 mb-5',
  'border-success bg-card block w-2 rounded-[2px] border-[1.5px] h-8 mb-4',
  'bg-destructive block w-2 rounded-[2px] h-5 mb-7',
  'border-success bg-card block w-2 rounded-[2px] border-[1.5px] h-9 mb-6',
  'border-success bg-card block w-2 rounded-[2px] border-[1.5px] h-6 mb-9',
];

function AiStudioThumb() {
  return (
    <div className='flex w-36 flex-col gap-2'>
      <div className='grid grid-cols-2 gap-1.5'>
        <div className={cn(RAISED, 'flex flex-col gap-1.5 p-2')}>
          <div className='flex items-center gap-1'>
            <SeriesDot slot={1} />
            <StrongLine className='w-8' />
          </div>
          <Line className='w-12' />
          <Line className='w-9' />
        </div>
        <div className={cn(RAISED, 'flex flex-col gap-1.5 p-2')}>
          <div className='flex items-center gap-1'>
            <SeriesDot slot={3} />
            <StrongLine className='w-8' />
          </div>
          <Line className='w-10' />
          <Line className='w-12' />
        </div>
      </div>
      <div className='relative flex h-4 items-center'>
        <span className='bg-foreground/10 block h-1 w-full rounded-full' />
        <span className='bg-primary absolute left-0 block h-1 w-20 rounded-full' />
        <span className='bg-card hairline-ring ring-foreground/20 absolute left-[4.6rem] block size-3.5 rounded-full shadow-[0_1px_2px_rgb(0_0_0/0.14)]' />
      </div>
    </div>
  );
}

function AssistantThumb() {
  return (
    <div className='relative h-24 w-40'>
      <div className='flex flex-col gap-2 pt-1'>
        <StrongLine className='w-16' />
        <Line className='w-24' />
        <Line className='w-20' />
        <Line className='w-24' />
      </div>
      <div
        className={cn(
          RAISED,
          'absolute right-0 bottom-0 flex w-24 flex-col gap-2 p-2'
        )}
      >
        <div className='flex items-center gap-1.5'>
          <Orb color='var(--series-1)' />
          <StrongLine className='w-10' />
        </div>
        <span className='bg-primary/15 ms-auto block h-3 w-12 rounded-md rounded-br-xs' />
        <Line className='w-16' />
      </div>
    </div>
  );
}

function AudioPlayerThumb() {
  return (
    <div className='surface-raised flex w-36 flex-col gap-2 rounded-lg p-2'>
      <div className='flex items-center gap-2'>
        <MeshTile seed='low-tide' className='size-7 rounded-md' />
        <div className='flex flex-1 flex-col gap-1.5'>
          <StrongLine className='w-12' />
          <Line className='w-8' />
        </div>
        <span className='bg-primary block size-5 rounded-full' />
      </div>
      <div className='flex h-5 items-center justify-between'>
        <span className='bg-primary block h-2 w-1 rounded-full' />
        <span className='bg-primary block h-4 w-1 rounded-full' />
        <span className='bg-primary block h-3 w-1 rounded-full' />
        <span className='bg-primary block h-5 w-1 rounded-full' />
        <span className='bg-primary block h-3 w-1 rounded-full' />
        <span className='bg-foreground/20 block h-4 w-1 rounded-full' />
        <span className='bg-foreground/20 block h-2 w-1 rounded-full' />
        <span className='bg-foreground/20 block h-5 w-1 rounded-full' />
        <span className='bg-foreground/20 block h-3 w-1 rounded-full' />
        <span className='bg-foreground/20 block h-2 w-1 rounded-full' />
      </div>
    </div>
  );
}

function AuthKitThumb() {
  return (
    <div
      className={cn(
        RAISED,
        'flex w-36 flex-col items-center gap-2 rounded-xl p-3'
      )}
    >
      <span className='keycap-3d block size-5 rounded-md' />
      <StrongLine className='w-16' />
      <div className='flex w-full justify-between'>
        {AUTH_KIT_SLOTS.map((slot) => (
          <span
            key={slot}
            className='bg-card hairline-ring ring-foreground/15 block h-5 w-4 rounded-[4px]'
          />
        ))}
      </div>
      <span className={cn(PRIMARY_PILL, 'h-4 w-full rounded-md')} />
    </div>
  );
}

function AvatarGeneratorThumb() {
  return (
    <div className='flex items-center gap-2'>
      <Avatar seed='Mira Solberg' className='size-8' />
      <Avatar seed='Wen Zhao' className='size-11' />
      <Avatar seed='Noor Haddad' className='size-8' />
    </div>
  );
}

function CarouselThumb() {
  return (
    <div className='flex w-40 flex-col items-center gap-2'>
      <span className='flex w-full items-center justify-center gap-1.5'>
        <span className='bg-foreground/[0.06] block h-12 w-6 rounded-md' />
        <span className='bg-card hairline-ring ring-border flex h-16 w-20 items-end rounded-lg p-2'>
          <span className='bg-foreground/25 block h-1.5 w-10 rounded-full' />
        </span>
        <span className='bg-foreground/[0.06] block h-12 w-6 rounded-md' />
      </span>
      <span className='flex gap-1'>
        <span className='bg-foreground/20 block size-1.5 rounded-full' />
        <span className='bg-foreground block size-1.5 rounded-full' />
        <span className='bg-foreground/20 block size-1.5 rounded-full' />
      </span>
    </div>
  );
}

function CascaderThumb() {
  return (
    <div className={cn(RAISED, 'flex w-40 overflow-hidden')}>
      <div className='hairline-r border-border flex flex-1 flex-col gap-1.5 p-1.5'>
        <Line className='ml-1 w-7' />
        <div className='bg-foreground/[0.07] flex h-4 items-center justify-between rounded-xs px-1'>
          <StrongLine className='w-6' />
          <ChevronRightIcon className='size-2.5' />
        </div>
        <Line className='ml-1 w-5' />
        <Line className='ml-1 w-8' />
      </div>
      <div className='flex flex-1 flex-col gap-1.5 p-1.5'>
        <Line className='ml-1 w-8' />
        <Line className='ml-1 w-6' />
        <div className='bg-primary/12 flex h-4 items-center justify-between rounded-xs px-1'>
          <StrongLine className='w-7' />
          <CheckIcon className='text-primary-ink size-2.5' />
        </div>
        <Line className='ml-1 w-7' />
      </div>
    </div>
  );
}

function ColorPickerThumb() {
  return (
    <div className={cn(RAISED, 'flex w-28 flex-col gap-2 p-2')}>
      <div className='from-card to-primary relative h-10 rounded-md bg-linear-to-r'>
        <span className='absolute top-2 right-3 block size-2.5 rounded-full border-2 border-white shadow-sm' />
      </div>
      <div className='flex gap-1.5'>
        <SeriesDot slot={1} />
        <SeriesDot slot={2} />
        <SeriesDot slot={3} />
        <SeriesDot slot={4} />
        <SeriesDot slot={5} />
      </div>
    </div>
  );
}

function CommandPaletteThumb() {
  return (
    <div className={cn(RAISED, 'flex w-40 flex-col gap-1.5 p-2')}>
      <div className='hairline-b border-border flex h-5 items-center gap-1.5 pb-1.5'>
        <SearchIcon className='text-muted-foreground size-3' />
        <StrongLine className='w-12' />
      </div>
      <div className='bg-primary/12 flex h-5 items-center gap-2 rounded-md px-1.5'>
        <span className='bg-primary/60 block size-2.5 rounded-xs' />
        <StrongLine className='w-14' />
      </div>
      <div className='flex h-4 items-center gap-2 px-1.5'>
        <span className='bg-foreground/15 block size-2.5 rounded-xs' />
        <Line className='w-10' />
      </div>
      <div className='flex h-4 items-center gap-2 px-1.5'>
        <span className='bg-foreground/15 block size-2.5 rounded-xs' />
        <Line className='w-16' />
      </div>
    </div>
  );
}

function ContextMenuThumb() {
  return (
    <div className='relative h-24 w-36'>
      <span className='bg-card hairline-ring ring-border absolute start-0 top-0 flex h-20 w-28 flex-col gap-2 rounded-lg p-2.5'>
        <span className='bg-foreground/25 block h-1.5 w-12 rounded-full' />
        <span className='bg-foreground/10 block h-1.5 w-20 rounded-full' />
        <span className='bg-foreground/10 block h-1.5 w-16 rounded-full' />
      </span>
      <span className='surface-raised absolute end-0 bottom-0 flex w-20 flex-col gap-1 rounded-lg p-1.5'>
        <span className='bg-foreground/[0.06] flex h-4 items-center rounded-sm px-1'>
          <span className='bg-foreground/25 block h-1.5 w-10 rounded-full' />
        </span>
        <span className='flex h-4 items-center px-1'>
          <span className='bg-foreground/10 block h-1.5 w-12 rounded-full' />
        </span>
        <span className='flex h-4 items-center px-1'>
          <span className='bg-foreground/10 block h-1.5 w-8 rounded-full' />
        </span>
      </span>
    </div>
  );
}

function CryptoThumb() {
  return (
    <div className={cn(RAISED, 'flex w-36 flex-col gap-2.5 rounded-xl p-3')}>
      <div className='flex items-center justify-between'>
        <StrongLine className='h-2.5 w-14' />
        <Line className='w-6' />
      </div>
      <svg
        viewBox='0 0 120 28'
        aria-hidden='true'
        className='text-primary h-7 w-full'
      >
        <path
          d='M2 24 20 18 38 21 58 11 78 14 98 6 118 3'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </svg>
      <div className='flex items-center gap-2'>
        <SeriesDot slot={1} />
        <Line className='w-12' />
        <StrongLine className='ms-auto w-6' />
      </div>
      <div className='flex items-center gap-2'>
        <SeriesDot slot={2} />
        <Line className='w-9' />
        <StrongLine className='ms-auto w-8' />
      </div>
    </div>
  );
}

function DataGridThumb() {
  return (
    <div className={cn(RAISED, 'flex w-40 flex-col overflow-hidden')}>
      <div className='bg-foreground/[0.03] hairline-b border-border flex h-5 items-center gap-3 px-2'>
        <StrongLine className='w-10' />
        <StrongLine className='w-6' />
        <StrongLine className='ms-auto w-7' />
      </div>
      <div className='hairline-b border-border flex h-5 items-center gap-3 px-2'>
        <Line className='w-12' />
        <Line className='w-6' />
        <Line className='ms-auto w-5' />
      </div>
      <div className='bg-primary/10 hairline-b border-border flex h-5 items-center gap-3 px-2'>
        <Line className='w-9' />
        <Line className='w-7' />
        <span className='ring-primary bg-card ms-auto block h-3 w-8 rounded-xs ring-2' />
      </div>
      <div className='flex h-5 items-center gap-3 px-2'>
        <Line className='w-11' />
        <Line className='w-5' />
        <Line className='ms-auto w-6' />
      </div>
    </div>
  );
}

function DiffViewerThumb() {
  return (
    <div className={cn(RAISED, 'grid w-40 grid-cols-2 overflow-hidden')}>
      <div className='hairline-r border-border flex flex-col'>
        <div className='flex h-5 items-center px-2'>
          <Line className='w-10' />
        </div>
        <div className='bg-destructive/12 flex h-5 items-center px-2'>
          <StrongLine className='w-12' />
        </div>
        <div className='flex h-5 items-center px-2'>
          <Line className='w-8' />
        </div>
        <div className='flex h-5 items-center px-2'>
          <Line className='w-11' />
        </div>
      </div>
      <div className='flex flex-col'>
        <div className='flex h-5 items-center px-2'>
          <Line className='w-10' />
        </div>
        <div className='bg-success/15 flex h-5 items-center px-2'>
          <StrongLine className='w-14' />
        </div>
        <div className='bg-success/15 flex h-5 items-center px-2'>
          <StrongLine className='w-9' />
        </div>
        <div className='flex h-5 items-center px-2'>
          <Line className='w-11' />
        </div>
      </div>
    </div>
  );
}

function DockThumb() {
  return (
    <div className='flex h-24 w-40 flex-col items-center justify-end'>
      <div className={cn(RAISED, 'flex items-end gap-1.5 rounded-xl p-1.5')}>
        <span className='bg-foreground/10 block size-5 rounded-md' />
        <span className='bg-chart-2/40 block size-6 rounded-md' />
        <span className='bg-primary block size-9 rounded-lg' />
        <span className='bg-chart-3/40 block size-6 rounded-md' />
        <span className='bg-foreground/10 block size-5 rounded-md' />
      </div>
    </div>
  );
}

function DrawerThumb() {
  return (
    <div className='bg-foreground/[0.06] relative flex h-28 w-24 items-end overflow-hidden rounded-xl p-1'>
      <span className='bg-card hairline-ring ring-border flex w-full flex-col items-center gap-2 rounded-lg p-2'>
        <span className='bg-foreground/20 block h-1 w-6 rounded-full' />
        <span className='flex w-full flex-col gap-1.5'>
          <span className='bg-foreground/25 block h-1.5 w-10 rounded-full' />
          <span className='bg-foreground/10 block h-1.5 w-14 rounded-full' />
        </span>
        <span className='bg-primary block h-4 w-full rounded-md' />
      </span>
    </div>
  );
}

function EditorThumb() {
  return (
    <div className='flex w-36 flex-col items-start gap-1.5'>
      <div className={cn(RAISED, 'flex items-center gap-1.5 px-1.5 py-1')}>
        <span className='bg-foreground/40 block h-2.5 w-1 rounded-full' />
        <span className='bg-foreground/25 block h-2.5 w-0.5 rotate-12 rounded-full' />
        <span className='bg-primary block size-2.5 rounded-[3px]' />
      </div>
      <StrongLine className='w-20' />
      <div className='flex items-center gap-1'>
        <Line className='w-8' />
        <span className='bg-primary/25 block h-2.5 w-14 rounded-[2px]' />
        <Line className='w-6' />
      </div>
      <Line className='w-28' />
      <Line className='w-16' />
    </div>
  );
}

function EmojiPickerThumb() {
  return (
    <div className={cn(RAISED, 'flex w-32 flex-col gap-2 p-2')}>
      <div className='bg-foreground/[0.05] flex h-5 items-center gap-1 rounded-md px-1.5'>
        <SearchIcon className='text-muted-foreground size-3' />
        <Line className='w-10' />
      </div>
      <div className='grid grid-cols-5 justify-items-center gap-1.5'>
        <Orb color='var(--series-1)' />
        <Orb color='var(--series-2)' />
        <Orb color='var(--series-3)' />
        <Orb color='var(--series-4)' />
        <Orb color='var(--series-5)' />
        <Orb color='var(--series-3)' />
        <Orb color='var(--series-5)' />
        <Orb color='var(--series-1)' />
        <Orb color='var(--series-4)' />
        <Orb color='var(--series-2)' />
      </div>
    </div>
  );
}

function GanttThumb() {
  return (
    <div className='bg-card hairline-ring ring-border relative flex h-24 w-40 flex-col justify-center gap-2 overflow-hidden rounded-lg px-2'>
      <span className='bg-primary absolute inset-y-0 start-20 block w-px' />
      <span
        style={{
          background: 'color-mix(in oklab, var(--series-4) 45%, var(--card))',
        }}
        className='relative block h-3 w-14 rounded-sm'
      />
      <span
        style={{
          background: 'color-mix(in oklab, var(--series-1) 45%, var(--card))',
        }}
        className='relative ms-8 block h-3 w-16 rounded-sm'
      />
      <span
        style={{
          background: 'color-mix(in oklab, var(--series-2) 45%, var(--card))',
        }}
        className='relative ms-18 block h-3 w-12 rounded-sm'
      />
      <span
        style={{ background: 'var(--series-2)' }}
        className='relative ms-30 block size-2.5 rotate-45 rounded-[2px]'
      />
    </div>
  );
}

function KanbanThumb() {
  return (
    <div className='flex h-24 w-40 items-stretch gap-1.5'>
      <span className='bg-foreground/[0.04] flex flex-1 flex-col gap-1 rounded-md p-1'>
        <span className='flex items-center gap-1 px-0.5'>
          <span
            style={{ background: 'var(--series-3)' }}
            className='block size-1.5 shrink-0 rounded-full'
          />
          <span className='bg-foreground/10 block h-1.5 w-5 rounded-full' />
        </span>
        <span className='bg-card hairline-ring ring-border flex flex-col gap-1 rounded-md p-1.5'>
          <span className='bg-foreground/25 block h-1.5 w-6 rounded-full' />
        </span>
        <span className='bg-card hairline-ring ring-border flex flex-col gap-1 rounded-md p-1.5'>
          <span className='bg-foreground/25 block h-1.5 w-5 rounded-full' />
        </span>
      </span>
      <span className='bg-primary/10 relative flex flex-1 flex-col gap-1 rounded-md p-1'>
        <span className='flex items-center gap-1 px-0.5'>
          <span
            style={{ background: 'var(--series-1)' }}
            className='block size-1.5 shrink-0 rounded-full'
          />
          <span className='bg-foreground/10 block h-1.5 w-5 rounded-full' />
        </span>
        <span className='bg-card hairline-ring ring-border flex flex-col gap-1 rounded-md p-1.5'>
          <span className='bg-foreground/25 block h-1.5 w-6 rounded-full' />
        </span>
        <span className='surface-raised flex w-11 -rotate-3 rounded-md p-1.5'>
          <span className='bg-foreground/25 block h-1.5 w-7 rounded-full' />
        </span>
      </span>
      <span className='bg-foreground/[0.04] flex flex-1 flex-col gap-1 rounded-md p-1'>
        <span className='flex items-center gap-1 px-0.5'>
          <span
            style={{ background: 'var(--series-2)' }}
            className='block size-1.5 shrink-0 rounded-full'
          />
          <span className='bg-foreground/10 block h-1.5 w-5 rounded-full' />
        </span>
        <span className='bg-card hairline-ring ring-border flex flex-col gap-1 rounded-md p-1.5'>
          <span className='bg-foreground/25 block h-1.5 w-5 rounded-full' />
        </span>
      </span>
    </div>
  );
}

function MenubarThumb() {
  return (
    <div className='flex w-36 flex-col gap-1.5'>
      <span className='bg-card hairline-ring ring-border flex h-7 items-center gap-1 rounded-lg px-1.5'>
        <span className='bg-foreground/[0.08] flex h-4 items-center rounded-sm px-1.5'>
          <span className='bg-foreground/25 block h-1.5 w-5 rounded-full' />
        </span>
        <span className='flex px-1.5'>
          <span className='bg-foreground/10 block h-1.5 w-5 rounded-full' />
        </span>
        <span className='flex px-1.5'>
          <span className='bg-foreground/10 block h-1.5 w-5 rounded-full' />
        </span>
      </span>
      <span className='surface-raised flex w-20 flex-col gap-2 rounded-lg p-2'>
        <span className='flex justify-between'>
          <span className='bg-foreground/25 block h-1.5 w-8 rounded-full' />
          <span className='bg-foreground/10 block h-1.5 w-3 rounded-full' />
        </span>
        <span className='flex justify-between'>
          <span className='bg-foreground/10 block h-1.5 w-10 rounded-full' />
          <span className='bg-foreground/10 block h-1.5 w-3 rounded-full' />
        </span>
        <span className='flex justify-between'>
          <span className='bg-foreground/10 block h-1.5 w-7 rounded-full' />
          <span className='bg-foreground/10 block h-1.5 w-3 rounded-full' />
        </span>
      </span>
    </div>
  );
}

function NotesThumb() {
  return (
    <div className='flex items-start gap-2'>
      <div
        className={cn(RAISED, 'flex h-16 w-16 -rotate-3 flex-col gap-1.5 p-2')}
      >
        <StrongLine className='w-8' />
        <Line className='w-10' />
        <Line className='w-7' />
      </div>
      <div
        className={cn(
          RAISED,
          'mt-2 flex h-16 w-16 rotate-2 flex-col gap-1.5 p-2'
        )}
      >
        <StrongLine className='w-6' />
        <div className='flex items-center gap-1'>
          <MiniCheck checked={true} />
          <Line className='w-6' />
        </div>
        <div className='flex items-center gap-1'>
          <MiniCheck checked={false} />
          <Line className='w-7' />
        </div>
      </div>
    </div>
  );
}

function NumberFieldThumb() {
  return (
    <div className='bg-card hairline-ring ring-border flex h-9 w-32 items-center rounded-lg'>
      <span className='hairline-r border-border flex h-full w-8 items-center justify-center'>
        <span className='bg-foreground/50 block h-px w-2.5' />
      </span>
      <span className='flex-1 text-center text-sm font-medium tabular-nums'>
        24
      </span>
      <span className='hairline-l border-border relative flex h-full w-8 items-center justify-center'>
        <span className='bg-foreground/50 absolute block h-px w-2.5' />
        <span className='bg-foreground/50 absolute block h-2.5 w-px' />
      </span>
    </div>
  );
}

function PaymentThumb() {
  return (
    <div className='flex w-36 flex-col gap-2'>
      <div className='bg-primary flex h-18 flex-col justify-between rounded-lg p-2.5'>
        <span className='block h-3 w-4 rounded-[3px] bg-white/30' />
        <div className='flex gap-1.5'>
          <span className='block h-1.5 w-5 rounded-full bg-white/50' />
          <span className='block h-1.5 w-5 rounded-full bg-white/50' />
          <span className='block h-1.5 w-5 rounded-full bg-white/50' />
          <span className='block h-1.5 w-5 rounded-full bg-white/80' />
        </div>
      </div>
      <div className='grid grid-cols-2 gap-2'>
        <div className={FIELD}>
          <Line className='w-8' />
        </div>
        <div className={FIELD}>
          <Line className='w-5' />
        </div>
      </div>
    </div>
  );
}

function PhoneInputThumb() {
  return (
    <div className='bg-card hairline-ring ring-border flex h-9 w-36 items-center gap-2 rounded-lg px-2.5'>
      <span className='bg-foreground/[0.06] text-muted-foreground rounded-sm px-1 text-xs tabular-nums'>
        +33
      </span>
      <span className='text-xs font-medium tabular-nums'>6 12 34</span>
      <span className='bg-primary block h-3.5 w-px' />
    </div>
  );
}

function QueryBuilderThumb() {
  return (
    <div className='flex w-40 flex-col gap-1.5'>
      <div className='flex items-center gap-1.5'>
        <span className='bg-primary/12 text-primary-ink flex h-4 items-center rounded-full px-1.5'>
          <StrongLine className='w-4' />
        </span>
        <Line className='w-14' />
      </div>
      <div className='border-border ml-2 flex flex-col gap-1.5 border-l pl-2.5'>
        <div
          className={cn(
            RAISED,
            'flex h-5 items-center gap-1.5 rounded-md px-1.5'
          )}
        >
          <StrongLine className='w-7' />
          <Line className='w-4' />
          <StrongLine className='w-9' />
        </div>
        <div
          className={cn(
            RAISED,
            'flex h-5 items-center gap-1.5 rounded-md px-1.5'
          )}
        >
          <StrongLine className='w-9' />
          <Line className='w-4' />
          <StrongLine className='w-5' />
        </div>
      </div>
    </div>
  );
}

function QuestionnaireThumb() {
  return (
    <div className={cn(RAISED, 'flex w-36 flex-col gap-2 p-3')}>
      <div className='bg-foreground/10 h-1 w-full overflow-hidden rounded-full'>
        <span className='bg-primary block h-full w-3/5 rounded-full' />
      </div>
      <StrongLine className='w-20' />
      <div className='bg-primary/12 ring-primary flex h-5 items-center gap-1.5 rounded-md px-1.5 ring-1'>
        <MiniCheck checked={true} />
        <StrongLine className='w-12' />
      </div>
      <div className='hairline-ring ring-border flex h-5 items-center gap-1.5 rounded-md px-1.5'>
        <MiniCheck checked={false} />
        <Line className='w-14' />
      </div>
    </div>
  );
}

function RatingThumb() {
  return (
    <div className='bg-card hairline-ring ring-border flex flex-col items-center gap-2.5 rounded-xl px-4 py-3'>
      <span className='flex gap-1'>
        <svg
          viewBox='0 0 16 16'
          fill='currentColor'
          className='text-primary size-5'
        >
          <path d='M8 1.6l2 4.2 4.6.6-3.4 3.1.9 4.5L8 11.8 3.9 14l.9-4.5L1.4 6.4 6 5.8z' />
        </svg>
        <svg
          viewBox='0 0 16 16'
          fill='currentColor'
          className='text-primary size-5'
        >
          <path d='M8 1.6l2 4.2 4.6.6-3.4 3.1.9 4.5L8 11.8 3.9 14l.9-4.5L1.4 6.4 6 5.8z' />
        </svg>
        <svg
          viewBox='0 0 16 16'
          fill='currentColor'
          className='text-primary size-5'
        >
          <path d='M8 1.6l2 4.2 4.6.6-3.4 3.1.9 4.5L8 11.8 3.9 14l.9-4.5L1.4 6.4 6 5.8z' />
        </svg>
        <svg
          viewBox='0 0 16 16'
          fill='currentColor'
          className='text-primary size-5'
        >
          <path d='M8 1.6l2 4.2 4.6.6-3.4 3.1.9 4.5L8 11.8 3.9 14l.9-4.5L1.4 6.4 6 5.8z' />
        </svg>
        <svg
          viewBox='0 0 16 16'
          fill='currentColor'
          className='text-foreground/15 size-5'
        >
          <path d='M8 1.6l2 4.2 4.6.6-3.4 3.1.9 4.5L8 11.8 3.9 14l.9-4.5L1.4 6.4 6 5.8z' />
        </svg>
      </span>
      <span className='bg-foreground/10 block h-1.5 w-16 rounded-full' />
    </div>
  );
}

function ResizableThumb() {
  return (
    <div className='bg-card hairline-ring ring-border flex h-24 w-36 overflow-hidden rounded-lg'>
      <span className='flex w-12 flex-col gap-1.5 p-2'>
        <span className='bg-foreground/25 block h-1.5 w-6 rounded-full' />
        <span className='bg-foreground/10 block h-1.5 w-8 rounded-full' />
        <span className='bg-foreground/10 block h-1.5 w-5 rounded-full' />
      </span>
      <span className='bg-primary relative flex w-px items-center justify-center'>
        <span className='bg-card hairline-ring ring-primary absolute block h-5 w-1.5 rounded-full' />
      </span>
      <span className='bg-foreground/[0.03] flex flex-1 flex-col gap-1.5 p-2'>
        <span className='bg-foreground/25 block h-1.5 w-12 rounded-full' />
        <span className='bg-foreground/10 block h-1.5 w-16 rounded-full' />
        <span className='bg-foreground/10 block h-1.5 w-14 rounded-full' />
        <span className='bg-foreground/10 block h-1.5 w-9 rounded-full' />
      </span>
    </div>
  );
}

function ScrollspyThumb() {
  return (
    <div className='flex w-40 gap-4'>
      <div className='border-border flex flex-col gap-2.5 border-l pl-2.5'>
        <Line className='w-8' />
        <span className='bg-primary -ml-3 block h-2 w-0.5 rounded-full' />
        <Line className='w-9' />
        <Line className='w-6' />
      </div>
      <div className='flex flex-1 flex-col gap-2'>
        <StrongLine className='w-14' />
        <Line className='w-full' />
        <Line className='w-16' />
        <StrongLine className='mt-1 w-10' />
        <Line className='w-full' />
        <Line className='w-12' />
      </div>
    </div>
  );
}

function SidebarThumb() {
  return (
    <div className={cn(RAISED, 'flex h-24 w-40 overflow-hidden')}>
      <div className='bg-foreground/[0.04] flex w-14 flex-col gap-1.5 p-2'>
        <span className='chip-3d mb-1 block size-3.5 rounded-[4px] [--chip:var(--primary)]' />
        <span className='bg-foreground/[0.08] -mx-1 flex h-3.5 items-center rounded-[4px] px-1'>
          <StrongLine className='w-7' />
        </span>
        <Line className='w-8' />
        <Line className='w-6' />
        <span className='mt-auto flex items-center gap-1'>
          <span className='bg-foreground/15 block size-3 rounded-full' />
          <Line className='w-5' />
        </span>
      </div>
      <div className='flex flex-1 flex-col gap-2 p-2.5'>
        <StrongLine className='w-10' />
        <Line className='w-full' />
        <Line className='w-14' />
        <Line className='w-16' />
      </div>
    </div>
  );
}

function SignatureThumb() {
  return (
    <div className='flex w-32 flex-col gap-2'>
      <svg
        viewBox='0 0 120 40'
        fill='none'
        className='text-foreground/70 border-foreground/15 w-full border-b'
      >
        <path
          d='M6 30C14 6 24 2 22 18S10 36 18 30 34 12 38 16 32 32 42 26 54 14 56 20 58 32 70 24 84 16 114 22'
          stroke='currentColor'
          strokeWidth='2'
          strokeLinecap='round'
        />
      </svg>
      <div className='flex items-center justify-between'>
        <Line className='w-14' />
        <span className={cn(PRIMARY_PILL, 'w-10')} />
      </div>
    </div>
  );
}

function SortableThumb() {
  return (
    <div className='flex w-32 flex-col gap-1.5'>
      <span className='bg-card hairline-ring ring-border flex h-7 items-center gap-2 rounded-md px-2'>
        <span
          style={{ background: 'var(--series-1)' }}
          className='block size-2 shrink-0 rounded-full'
        />
        <span className='bg-foreground/10 block h-1.5 w-14 rounded-full' />
      </span>
      <span className='surface-raised flex h-7 translate-x-2 -rotate-2 items-center gap-2 rounded-md px-2'>
        <span
          style={{ background: 'var(--series-2)' }}
          className='block size-2 shrink-0 rounded-full'
        />
        <span className='bg-foreground/25 block h-1.5 w-16 rounded-full' />
      </span>
      <span className='bg-card hairline-ring ring-border flex h-7 items-center gap-2 rounded-md px-2'>
        <span
          style={{ background: 'var(--series-4)' }}
          className='block size-2 shrink-0 rounded-full'
        />
        <span className='bg-foreground/10 block h-1.5 w-12 rounded-full' />
      </span>
    </div>
  );
}

function TagsInputThumb() {
  return (
    <div className='bg-card hairline-ring ring-border flex w-36 flex-wrap items-center gap-1 rounded-lg p-2'>
      <span className='bg-foreground/[0.06] flex h-5 items-center rounded-sm px-1.5'>
        <span className='bg-foreground/25 block h-1.5 w-8 rounded-full' />
      </span>
      <span className='bg-foreground/[0.06] flex h-5 items-center rounded-sm px-1.5'>
        <span className='bg-foreground/25 block h-1.5 w-5 rounded-full' />
      </span>
      <span className='bg-foreground/[0.06] flex h-5 items-center rounded-sm px-1.5'>
        <span className='bg-foreground/25 block h-1.5 w-10 rounded-full' />
      </span>
      <span className='bg-primary block h-3.5 w-px' />
    </div>
  );
}

function TimePickerThumb() {
  return (
    <div className='surface-raised relative flex h-24 w-24 items-center justify-center gap-3 rounded-xl text-xs tabular-nums'>
      <span className='bg-foreground/[0.06] absolute inset-x-1.5 block h-6 rounded-md' />
      <span className='relative flex flex-col items-center gap-2'>
        <span className='text-muted-foreground/60'>08</span>
        <span className='font-medium'>09</span>
        <span className='text-muted-foreground/60'>10</span>
      </span>
      <span className='relative flex flex-col items-center gap-2'>
        <span className='text-muted-foreground/60'>15</span>
        <span className='font-medium'>30</span>
        <span className='text-muted-foreground/60'>45</span>
      </span>
    </div>
  );
}

function TourThumb() {
  return (
    <div className='relative h-24 w-40'>
      <div
        className={cn(
          RAISED,
          'absolute inset-x-0 top-0 flex h-16 gap-2 p-2 opacity-60'
        )}
      >
        <Line className='w-8' />
        <Line className='w-12' />
      </div>
      <span className='bg-card ring-primary absolute top-1.5 right-2 flex h-5 w-10 items-center justify-center rounded-md ring-2'>
        <StrongLine className='w-6' />
      </span>
      <div
        className={cn(
          RAISED,
          'absolute right-2 bottom-0 flex w-24 flex-col gap-1.5 p-2'
        )}
      >
        <StrongLine className='w-12' />
        <Line className='w-full' />
        <div className='flex items-center justify-between'>
          <div className='flex gap-0.5'>
            <span className='bg-primary block size-1 rounded-full' />
            <span className='bg-foreground/20 block size-1 rounded-full' />
            <span className='bg-foreground/20 block size-1 rounded-full' />
          </div>
          <span className='bg-primary block h-2.5 w-6 rounded-xs' />
        </div>
      </div>
    </div>
  );
}

function TraceThumb() {
  return (
    <div className='flex w-40 flex-col gap-2'>
      <div className='flex items-center gap-2'>
        <Line className='w-8' />
        <span className='block h-2.5 w-28 rounded-xs' style={seriesFill(1)} />
      </div>
      <div className='flex items-center gap-2'>
        <Line className='w-8' />
        <span
          className='ml-1 block h-2.5 w-10 rounded-xs'
          style={seriesFill(2)}
        />
      </div>
      <div className='flex items-center gap-2'>
        <Line className='w-8' />
        <span
          className='ml-9 block h-2.5 w-14 rounded-xs'
          style={seriesFill(3)}
        />
      </div>
      <div className='flex items-center gap-2'>
        <Line className='w-8' />
        <span
          className='ml-23 block h-2.5 w-5 rounded-xs'
          style={seriesFill(4)}
        />
      </div>
    </div>
  );
}

function TradingThumb() {
  return (
    <div
      className={cn(RAISED, 'relative flex w-36 flex-col gap-2 rounded-xl p-3')}
    >
      <div className='flex items-center justify-between'>
        <StrongLine className='w-10' />
        <span className='bg-success/15 block h-3 w-7 rounded-[4px]' />
      </div>
      <div className='relative flex h-16 items-end justify-between'>
        {TRADING_CANDLES.map((candle) => (
          <span key={candle} className={candle} />
        ))}
        <span className='border-primary/60 absolute inset-x-0 top-4 border-t border-dashed' />
      </div>
    </div>
  );
}

function UserMenuThumb() {
  return (
    <div className='flex flex-col items-start gap-1.5'>
      <div className={cn(RAISED, 'flex w-36 items-center gap-2 p-1.5')}>
        <Avatar seed='Naomi Adler' className='size-5' />
        <span className='flex flex-1 flex-col gap-1'>
          <StrongLine className='w-12' />
          <Line className='w-8' />
        </span>
        <ChevronsUpDownIcon className='text-muted-foreground size-3' />
      </div>
      <div className={cn(RAISED, 'flex w-36 flex-col gap-1 p-1')}>
        <div className='bg-foreground/5 flex h-4 items-center justify-between rounded-[4px] px-1.5'>
          <Line className='w-12' />
          <span className='bg-success block size-1.5 rounded-full' />
        </div>
        <div className='flex h-4 items-center px-1.5'>
          <Line className='w-16' />
        </div>
        <div className='flex h-4 items-center px-1.5'>
          <Line className='w-9' />
        </div>
      </div>
    </div>
  );
}

function VideoPlayerThumb() {
  return (
    <div className='surface-raised flex w-36 flex-col gap-2 rounded-lg p-1.5'>
      <div className='relative h-16 overflow-hidden rounded-md'>
        <MeshTile seed='first-ferry' className='size-full rounded-md' />
        <span className='bg-card absolute top-1/2 left-1/2 block size-6 -translate-x-1/2 -translate-y-1/2 rounded-full' />
      </div>
      <div className='flex h-1 gap-0.5'>
        <span className='bg-primary block w-10 rounded-full' />
        <span className='bg-foreground/15 block flex-1 rounded-full' />
        <span className='bg-foreground/15 block w-6 rounded-full' />
      </div>
      <div className='flex items-center justify-between'>
        <StrongLine className='w-12' />
        <Line className='w-6' />
      </div>
    </div>
  );
}

function WorkspaceSwitcherThumb() {
  return (
    <div className={cn(RAISED, 'flex w-36 flex-col gap-1 p-1')}>
      <div className='bg-foreground/5 flex h-6 items-center gap-2 rounded-[5px] px-1.5'>
        <MeshTile seed='Halden' className='size-4 rounded-[4px]' />
        <StrongLine className='w-12' />
        <span className='text-foreground ms-auto [&_svg]:size-3'>
          <CheckIcon />
        </span>
      </div>
      <div className='flex h-6 items-center gap-2 px-1.5'>
        <MeshTile seed='Harbor Freight Co' className='size-4 rounded-[4px]' />
        <Line className='w-16' />
      </div>
      <div className='flex h-6 items-center gap-2 px-1.5'>
        <MeshTile seed='Side projects' className='size-4 rounded-[4px]' />
        <Line className='w-10' />
      </div>
    </div>
  );
}

function BorderThumb() {
  return (
    <div className='relative h-20 w-36 overflow-hidden rounded-xl bg-[conic-gradient(from_210deg,transparent_0_62%,var(--primary)_82%,transparent_94%)] p-0.5 shadow-[0_0_18px_color-mix(in_oklab,var(--primary)_18%,transparent)]'>
      <div className='bg-card hairline-ring ring-foreground/12 flex size-full flex-col justify-center gap-2 rounded-[10px] px-4'>
        <StrongLine className='w-14' />
        <Line className='w-20' />
        <Line className='w-12' />
      </div>
    </div>
  );
}

const ROLLING_DIGITS = ['2', '4', '8'];

function NumberThumb() {
  return (
    <div className='flex items-center gap-1 font-semibold tabular-nums'>
      {ROLLING_DIGITS.map((digit, index) => (
        <span
          key={digit}
          className={cn(
            RAISED,
            'relative flex h-12 w-9 items-center justify-center overflow-hidden text-2xl'
          )}
        >
          <span className='text-foreground'>{digit}</span>
          {index === ROLLING_DIGITS.length - 1 && (
            <span className='text-primary absolute -bottom-4 text-2xl opacity-40'>
              9
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

function ScrollThumb() {
  return (
    <div className='flex h-28 items-center gap-3'>
      <div className='relative h-24 w-28'>
        <span className='bg-card hairline-ring ring-foreground/12 absolute inset-x-4 top-0 block h-10 rounded-lg' />
        <span className='bg-card hairline-ring ring-foreground/12 absolute inset-x-2 top-3 block h-12 rounded-lg shadow-[0_1px_2px_rgb(0_0_0/0.05)]' />
        <span
          className={cn(
            RAISED,
            'absolute inset-x-0 top-7 flex h-16 flex-col justify-center gap-2 px-3'
          )}
        >
          <StrongLine className='w-12' />
          <Line className='w-16' />
        </span>
      </div>
      <span className='bg-foreground/10 relative block h-24 w-1 rounded-full'>
        <span className='bg-primary absolute inset-x-0 top-0 block h-14 rounded-full' />
      </span>
    </div>
  );
}

const MARQUEE_ROWS = [
  ['w-12', 'w-16', 'w-10', 'w-14', 'w-12'],
  ['w-16', 'w-10', 'w-14', 'w-12', 'w-16'],
];

function MarqueeThumb() {
  return (
    <div className='flex w-full flex-col gap-2 mask-x-from-70% mask-x-to-100% py-1'>
      {MARQUEE_ROWS.map((widths, row) => (
        <div
          key={widths.join(' ')}
          className={cn(
            'flex justify-center gap-2',
            row === 0 && '-translate-x-4',
            row === 1 && 'translate-x-4'
          )}
        >
          {widths.map((width, index) => (
            <span
              key={`${width}-${index}`}
              className={cn(
                OUTLINE_PILL,
                'flex h-7 shrink-0 items-center gap-1.5 px-2',
                width
              )}
            >
              <span
                className={cn(
                  'block size-3 shrink-0 rounded-full',
                  index === row + 1 && 'bg-primary',
                  index !== row + 1 && 'bg-foreground/15'
                )}
              />
              <Line className='flex-1' />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function ImageThumb() {
  return (
    <div className='hairline-ring ring-foreground/12 relative h-24 w-36 overflow-hidden rounded-xl'>
      <div className='from-chart-2/25 to-chart-3/35 absolute inset-0 bg-linear-to-b' />
      <span className='bg-foreground/20 absolute -bottom-9 left-2 block size-20 rotate-45 rounded-lg' />
      <div className='from-primary/15 to-primary/50 absolute inset-y-0 right-0 w-1/2 overflow-hidden bg-linear-to-b'>
        <span className='bg-primary absolute right-3 -bottom-8 block size-16 rotate-45 rounded-lg' />
      </div>
      <span className='bg-popover absolute inset-y-0 left-1/2 block w-0.5 -translate-x-1/2' />
      <span className='bg-popover text-muted-foreground hairline-ring ring-foreground/15 absolute top-1/2 left-1/2 flex h-5 w-7 -translate-1/2 items-center justify-center rounded-full shadow-[0_1px_2px_rgb(0_0_0/0.14)] [&_svg]:size-2.5'>
        <ChevronLeftIcon />
        <ChevronRightIcon />
      </span>
    </div>
  );
}

function CursorThumb() {
  return (
    <div className='relative h-24 w-36'>
      <div
        className={cn(
          RAISED,
          'absolute inset-x-3 inset-y-3 flex rotate-3 flex-col justify-center gap-2 bg-[radial-gradient(circle_at_72%_60%,color-mix(in_oklab,var(--primary)_22%,transparent),transparent_60%)] px-4'
        )}
      >
        <StrongLine className='w-12' />
        <Line className='w-16' />
      </div>
      <svg
        viewBox='0 0 24 24'
        className='text-foreground stroke-popover absolute right-7 bottom-2 size-7 drop-shadow-sm'
      >
        <path
          fill='currentColor'
          strokeWidth='1.5'
          strokeLinejoin='round'
          d='M5 3.5 19 11l-6.1 1.9L10.4 19z'
        />
      </svg>
    </div>
  );
}

function DeviceThumb() {
  return (
    <div className='relative h-28 w-44'>
      <div
        className={cn(
          RAISED,
          'absolute top-2 left-0 flex h-22 w-36 flex-col overflow-hidden'
        )}
      >
        <div className='bg-foreground/[0.05] flex h-5 items-center gap-1 px-2'>
          <span className='bg-foreground/20 block size-1.5 rounded-full' />
          <span className='bg-foreground/20 block size-1.5 rounded-full' />
          <span className='bg-foreground/20 block size-1.5 rounded-full' />
          <Line className='mx-auto w-14' />
        </div>
        <div className='flex flex-col gap-2 p-3'>
          <StrongLine className='w-14' />
          <Line className='w-20' />
        </div>
      </div>
      <div className='bg-card ring-foreground/70 absolute right-1 bottom-0 flex h-24 w-12 flex-col items-center gap-2 rounded-xl px-1.5 pt-1.5 shadow-[0_4px_12px_rgb(0_0_0/0.12)] ring-2'>
        <span className='bg-foreground/70 block h-1 w-4 rounded-full' />
        <span className='bg-primary/80 block h-8 w-full rounded-md' />
        <Line className='w-7' />
        <Line className='w-5' />
      </div>
    </div>
  );
}

function TransitionThumb() {
  return (
    <div className='flex items-center gap-2'>
      <div className={cn(RAISED, 'flex h-9 w-12 items-center gap-1.5 px-2.5')}>
        <span className='bg-foreground/15 block size-3 shrink-0 rounded-[4px]' />
        <Line className='flex-1' />
      </div>
      <span className='text-muted-foreground [&_svg]:size-3.5'>
        <ChevronRightIcon />
      </span>
      <div className={cn(RAISED, 'flex h-20 w-24 flex-col gap-2 p-2.5')}>
        <span className='flex items-center gap-1.5'>
          <span className='bg-primary block size-3 shrink-0 rounded-[4px]' />
          <StrongLine className='flex-1' />
        </span>
        <Line className='w-16' />
        <Line className='w-12' />
        <Line className='w-14' />
      </div>
    </div>
  );
}

const THUMBNAILS: Record<string, () => React.ReactNode> = {
  accordion: AccordionThumb,
  activity: ActivityThumb,
  agent: AgentThumb,
  'ai-studio': AiStudioThumb,
  alert: AlertThumb,
  answer: AnswerThumb,
  aside: AsideThumb,
  assistant: AssistantThumb,
  'audio-player': AudioPlayerThumb,
  'auth-kit': AuthKitThumb,
  avatar: AvatarThumb,
  'avatar-generator': AvatarGeneratorThumb,
  background: BackgroundThumb,
  badge: BadgeThumb,
  banner: BannerThumb,
  breadcrumb: BreadcrumbThumb,
  button: ButtonThumb,
  'calendar-date-picker': DatePickerThumb,
  card: CardThumb,
  carousel: CarouselThumb,
  cascader: CascaderThumb,
  chart: ChartThumb,
  checkbox: CheckboxThumb,
  'color-picker': ColorPickerThumb,
  'command-palette': CommandPaletteThumb,
  comment: CommentThumb,
  'context-menu': ContextMenuThumb,
  crypto: CryptoThumb,
  'data-grid': DataGridThumb,
  dialog: DialogThumb,
  'diff-viewer': DiffViewerThumb,
  dock: DockThumb,
  drawer: DrawerThumb,
  dropdown: DropdownThumb,
  editor: EditorThumb,
  effect: EffectThumb,
  'emoji-picker': EmojiPickerThumb,
  'event-calendar': EventCalendarThumb,
  'file-upload': FileUploadThumb,
  gantt: GanttThumb,
  illustration: IllustrationThumb,
  'image-cropper': ImageCropperThumb,
  input: InputThumb,
  kanban: KanbanThumb,
  loading: LoadingThumb,
  menubar: MenubarThumb,
  modal: ModalThumb,
  navbar: NavbarThumb,
  notes: NotesThumb,
  notification: NotificationThumb,
  'number-field': NumberFieldThumb,
  pagination: PaginationThumb,
  payment: PaymentThumb,
  'phone-input': PhoneInputThumb,
  popover: PopoverThumb,
  prompt: PromptThumb,
  'query-builder': QueryBuilderThumb,
  questionnaire: QuestionnaireThumb,
  radio: RadioThumb,
  rating: RatingThumb,
  resizable: ResizableThumb,
  review: ReviewThumb,
  run: RunThumb,
  scrollspy: ScrollspyThumb,
  select: SelectThumb,
  sidebar: SidebarThumb,
  signature: SignatureThumb,
  slider: SliderThumb,
  sortable: SortableThumb,
  stepper: StepperThumb,
  subtask: SubtaskThumb,
  switch: SwitchThumb,
  table: TableThumb,
  tabs: TabsThumb,
  'tags-input': TagsInputThumb,
  teams: TeamsThumb,
  'text-effect': TextEffectThumb,
  textarea: TextareaThumb,
  'time-picker': TimePickerThumb,
  timeline: TimelineThumb,
  tooltip: TooltipThumb,
  tour: TourThumb,
  trace: TraceThumb,
  trading: TradingThumb,
  tree: TreeThumb,
  'user-menu': UserMenuThumb,
  'video-player': VideoPlayerThumb,
  voice: VoiceThumb,
  'workspace-switcher': WorkspaceSwitcherThumb,
  border: BorderThumb,
  number: NumberThumb,
  scroll: ScrollThumb,
  marquee: MarqueeThumb,
  image: ImageThumb,
  cursor: CursorThumb,
  device: DeviceThumb,
  transition: TransitionThumb,
};

export function CategoryThumbnail({ slug }: { slug: string }) {
  const Thumbnail = THUMBNAILS[slug];
  return (
    <div
      aria-hidden='true'
      className='flex h-44 items-center justify-center overflow-hidden'
    >
      {Thumbnail && <Thumbnail />}
    </div>
  );
}
