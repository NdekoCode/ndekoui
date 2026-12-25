'use client';

import {
  ChevronsUpDownIcon,
  MicIcon,
  MicOffIcon,
  PhoneIcon,
  PhoneOffIcon,
  VideoIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';

import { Face } from './face';
import {
  clockOf,
  isQuiet,
  ME,
  roomOf,
  STATUS_DOTS,
  STATUS_LABELS,
  STATUSES,
  withCallJoined,
  withCallLeft,
  withCameraToggled,
  withMicToggled,
  withStatus,
  type OfficeProps,
  type Status,
} from './model';

const BAR =
  'bg-card hairline-ring ring-border mx-3 mb-3 flex shrink-0 items-center gap-2 rounded-xl p-2 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const ME_BUTTON =
  'hover:bg-foreground/5 data-popup-open:bg-foreground/5 focus-visible:ring-ring/25 flex min-w-0 cursor-pointer items-center gap-2.5 rounded-lg p-1 pr-2 text-left outline-none transition-colors duration-150 focus-visible:ring-[3px]';

function micLabelOf(hasMic: boolean) {
  if (hasMic) {
    return 'Mute yourself';
  }
  return 'Turn the microphone on';
}

function cameraLabelOf(hasCamera: boolean) {
  if (hasCamera) {
    return 'Turn the camera off';
  }
  return 'Turn the camera on';
}

function toolLookOf(isOn: boolean) {
  if (isOn) {
    return 'secondary';
  }
  return 'ghost';
}

function MyStatus({ office, setOffice }: OfficeProps) {
  const { status, myRoom } = office;
  const label = STATUS_LABELS[status];

  function changeStatus(next: Status) {
    setOffice((current) => withStatus(current, next));
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Your status: ${label}`}
        className={ME_BUTTON}
      >
        <Face name={ME} status={status} />
        <span className='min-w-0'>
          <span className='block truncate text-[13px] font-medium'>
            You are in {roomOf(myRoom).name}
          </span>
          <span className='text-muted-foreground block truncate text-xs'>
            {label}
          </span>
        </span>
        <ChevronsUpDownIcon className='text-muted-foreground size-3.5 shrink-0' />
      </DropdownMenuTrigger>
      <DropdownMenuContent side='top' className='w-52'>
        <DropdownMenuRadioGroup value={status} onValueChange={changeStatus}>
          {STATUSES.map((choice) => (
            <DropdownMenuRadioItem key={choice} value={choice} closeOnClick>
              <span
                className={cn('size-2 rounded-full', STATUS_DOTS[choice])}
              />
              {STATUS_LABELS[choice]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function CallTools({
  seconds,
  office,
  setOffice,
}: OfficeProps & { seconds: number }) {
  const { hasMic, hasCamera } = office;

  return (
    <>
      <span className='text-muted-foreground hidden px-2 text-xs tabular-nums @lg:inline'>
        {clockOf(seconds)}
      </span>
      <Button
        variant={toolLookOf(hasMic)}
        size='icon'
        aria-label={micLabelOf(hasMic)}
        aria-pressed={hasMic}
        aria-keyshortcuts='M'
        onClick={() => setOffice(withMicToggled)}
      >
        {hasMic && <MicIcon />}
        {!hasMic && <MicOffIcon />}
      </Button>
      <Button
        variant={toolLookOf(hasCamera)}
        size='icon'
        aria-label={cameraLabelOf(hasCamera)}
        aria-pressed={hasCamera}
        aria-keyshortcuts='V'
        onClick={() => setOffice(withCameraToggled)}
      >
        <VideoIcon />
      </Button>
      <Button
        variant='outline'
        onClick={() => setOffice(withCallLeft)}
        className='text-destructive-ink'
      >
        <PhoneOffIcon />
        <span className='sr-only @lg:not-sr-only'>Leave the call</span>
      </Button>
    </>
  );
}

export function CallBar({ office, setOffice }: OfficeProps) {
  const { call, myRoom } = office;
  const isCalling = call !== null;

  return (
    <div role='group' aria-label='You' className={BAR}>
      <MyStatus office={office} setOffice={setOffice} />
      <div className='ml-auto flex items-center gap-1'>
        {isCalling && (
          <CallTools seconds={call} office={office} setOffice={setOffice} />
        )}
        {!isCalling && (
          <Button
            variant='outline'
            disabled={isQuiet(myRoom)}
            onClick={() => setOffice(withCallJoined)}
          >
            <PhoneIcon />
            <span className='sr-only @lg:not-sr-only'>Join the call</span>
          </Button>
        )}
      </div>
    </div>
  );
}
