'use client';

import { useEffect, useState, type KeyboardEvent } from 'react';

import {
  HourglassIcon,
  PhoneIcon,
  PhoneOffIcon,
  RotateCcwIcon,
  UploadCloudIcon,
} from '@/registry/ndeko/lib/icons';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';

const TICK_MS = 1000;

const FILES = 24;

const FAILS_AT = 15;

const FOCUS_SECONDS = 25 * 60;

const PILL =
  'group/pill hover:bg-foreground/5 focus-visible:ring-ring/40 aria-expanded:bg-foreground/[0.07] flex h-9 cursor-pointer items-center gap-2 rounded-full px-3 text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:size-4';

const DOCK = 'surface-raised w-fit max-w-full overflow-hidden rounded-[26px]';

const PANEL =
  'flex w-80 max-w-full flex-col gap-3 px-4 pt-4 pb-2 transition-opacity duration-200 starting:opacity-0';

const TRACK =
  'bg-foreground/[0.07] block h-1.5 w-full overflow-hidden rounded-full';

const FILL =
  'bg-primary block h-full origin-left rounded-full transition-transform duration-500 ease-linear motion-reduce:transition-none data-failed:bg-destructive';

const ACTIVITIES = [
  { value: 'upload', name: 'Upload', icon: UploadCloudIcon },
  { value: 'focus', name: 'Focus time', icon: HourglassIcon },
  { value: 'call', name: 'Call', icon: PhoneIcon },
] as const;

type Activity = (typeof ACTIVITIES)[number]['value'];

type Desk = {
  open: Activity | null;
  sent: number;
  hasFailed: boolean;
  wasRetried: boolean;
  focusLeft: number;
  isFocusPaused: boolean;
  callSeconds: number | null;
  isMuted: boolean;
};

const FIRST_DESK: Desk = {
  open: 'upload',
  sent: 9,
  hasFailed: false,
  wasRetried: false,
  focusLeft: FOCUS_SECONDS - 312,
  isFocusPaused: false,
  callSeconds: 147,
  isMuted: false,
};

const RETRIED = { hasFailed: false, wasRetried: true };

function uploadTickedOf(desk: Desk): Desk {
  const isStopped = desk.hasFailed || desk.sent === FILES;
  if (isStopped) {
    return desk;
  }
  const dropsNow = desk.sent === FAILS_AT && !desk.wasRetried;
  if (dropsNow) {
    return { ...desk, hasFailed: true };
  }
  return { ...desk, sent: desk.sent + 1 };
}

function focusTickedOf(desk: Desk): Desk {
  if (desk.isFocusPaused) {
    return desk;
  }
  return { ...desk, focusLeft: Math.max(desk.focusLeft - 1, 0) };
}

function callTickedOf(desk: Desk): Desk {
  if (desk.callSeconds === null) {
    return desk;
  }
  return { ...desk, callSeconds: desk.callSeconds + 1 };
}

function tickedOf(desk: Desk) {
  const uploaded = uploadTickedOf(desk);
  const focused = focusTickedOf(uploaded);
  return callTickedOf(focused);
}

function clockOf(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}

function uploadTextOf({ hasFailed, sent }: Desk) {
  if (hasFailed) {
    return 'Upload stopped';
  }
  if (sent === FILES) {
    return 'All files sent';
  }
  return `${sent} of ${FILES}`;
}

function callTextOf({ callSeconds }: Desk) {
  if (callSeconds === null) {
    return 'Call ended';
  }
  return clockOf(callSeconds);
}

function textOf(desk: Desk, activity: Activity) {
  switch (activity) {
    case 'upload':
      return uploadTextOf(desk);
    case 'focus':
      return clockOf(desk.focusLeft);
    case 'call':
      return callTextOf(desk);
  }
}

function presentIf(isPresent: boolean) {
  if (isPresent) {
    return '';
  }
  return undefined;
}

type PanelProps = {
  desk: Desk;
  onChange: (change: Partial<Desk>) => void;
};

function UploadPanel({ desk, onChange }: PanelProps) {
  const { sent, hasFailed } = desk;
  const isSent = sent === FILES;
  const isSending = !hasFailed && !isSent;
  const share = (sent / FILES).toFixed(3);

  return (
    <div className={PANEL}>
      <div className='flex items-baseline justify-between gap-2'>
        <h3 className='text-sm font-medium'>Shop window photos</h3>
        <p className='text-muted-foreground text-xs tabular-nums'>
          {uploadTextOf(desk)}
        </p>
      </div>
      <span className={TRACK}>
        <span
          data-failed={presentIf(hasFailed)}
          className={FILL}
          style={{ transform: `scaleX(${share})` }}
        />
      </span>
      {hasFailed && (
        <div role='alert' className='flex items-center justify-between gap-2'>
          <p className='text-destructive-ink text-xs'>
            The connection dropped after 15 files.
          </p>
          <Button size='sm' variant='outline' onClick={() => onChange(RETRIED)}>
            <RotateCcwIcon />
            Go on
          </Button>
        </div>
      )}
      {isSending && (
        <p className='text-muted-foreground text-xs'>
          You can close this, the upload goes on.
        </p>
      )}
      {isSent && (
        <div className='flex items-center justify-between gap-2'>
          <p className='text-success-foreground text-xs'>
            24 photos are in the shared folder.
          </p>
          <Button
            size='sm'
            variant='ghost'
            onClick={() => onChange({ ...RETRIED, sent: 0 })}
          >
            Send again
          </Button>
        </div>
      )}
    </div>
  );
}

function FocusPanel({ desk, onChange }: PanelProps) {
  const { focusLeft, isFocusPaused } = desk;

  return (
    <div className={PANEL}>
      <div className='flex items-center justify-between gap-2'>
        <div className='flex flex-col'>
          <h3 className='text-sm font-medium'>Write the spring menu</h3>
          <p className='text-muted-foreground text-xs'>
            Notifications wait until the end
          </p>
        </div>
        <p className='text-2xl font-semibold tabular-nums'>
          {clockOf(focusLeft)}
        </p>
      </div>
      <div className='flex gap-1.5'>
        <Button
          size='sm'
          variant='outline'
          onClick={() => onChange({ isFocusPaused: !isFocusPaused })}
        >
          {isFocusPaused ? 'Resume' : 'Pause'}
        </Button>
        <Button
          size='sm'
          variant='ghost'
          onClick={() => onChange({ focusLeft: FOCUS_SECONDS })}
        >
          Start over
        </Button>
      </div>
    </div>
  );
}

function CallPanel({ desk, onChange }: PanelProps) {
  const { callSeconds, isMuted } = desk;

  return (
    <div className={PANEL}>
      <div className='flex items-center gap-3'>
        <Avatar seed='Tove Lindahl' className='size-9' />
        <div className='flex min-w-0 flex-1 flex-col'>
          <h3 className='truncate text-sm font-medium'>Tove Lindahl</h3>
          <p className='text-muted-foreground text-xs tabular-nums'>
            {callTextOf(desk)}
          </p>
        </div>
        {callSeconds === null ? (
          <Button
            size='sm'
            variant='outline'
            onClick={() => onChange({ callSeconds: 0 })}
          >
            <PhoneIcon />
            Call back
          </Button>
        ) : (
          <div className='flex gap-1.5'>
            <Button
              size='sm'
              variant='outline'
              aria-pressed={isMuted}
              onClick={() => onChange({ isMuted: !isMuted })}
            >
              {isMuted ? 'Unmute' : 'Mute'}
            </Button>
            <Button
              size='sm'
              variant='destructive'
              onClick={() => onChange({ callSeconds: null, isMuted: false })}
            >
              <PhoneOffIcon />
              Hang up
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Dock04() {
  const [desk, setDesk] = useState(FIRST_DESK);
  const { open } = desk;

  useEffect(() => {
    const timer = setInterval(() => setDesk(tickedOf), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  function change(next: Partial<Desk>) {
    setDesk((current) => ({ ...current, ...next }));
  }

  function toggle(activity: Activity) {
    if (open === activity) {
      change({ open: null });
      return;
    }
    change({ open: activity });
  }

  function pressKey(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      change({ open: null });
    }
  }

  return (
    <section
      aria-label='Activity dock'
      className='flex h-56 w-full max-w-md items-end justify-center'
      onKeyDown={pressKey}
    >
      <div className={DOCK}>
        <AnimatedSize>
          {open === 'upload' && <UploadPanel desk={desk} onChange={change} />}
          {open === 'focus' && <FocusPanel desk={desk} onChange={change} />}
          {open === 'call' && <CallPanel desk={desk} onChange={change} />}
          <div className='flex items-center justify-center gap-0.5 p-1.5'>
            {ACTIVITIES.map(({ value, name, icon: Icon }) => (
              <button
                key={value}
                type='button'
                aria-label={name}
                aria-expanded={open === value}
                className={PILL}
                onClick={() => toggle(value)}
              >
                <Icon />
                <span className='tabular-nums'>{textOf(desk, value)}</span>
              </button>
            ))}
          </div>
        </AnimatedSize>
      </div>
    </section>
  );
}
