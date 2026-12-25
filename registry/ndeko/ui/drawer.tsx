'use client';

import { Dialog as DrawerPrimitive } from '@base-ui/react/dialog';
import { motion, type PanInfo } from 'motion/react';
import {
  createContext,
  useContext,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react';

import { OVERLAY_BACKDROP } from '@/registry/ndeko/lib/recipes';
import { cn } from '@/registry/ndeko/lib/utils';

type WithClassName<Props> = Omit<Props, 'className'> & { className?: string };

type SnapPoints = readonly number[];

type Landing = number | 'close';

const POPUP =
  'pointer-events-none fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-lg outline-none transition-[translate] duration-300 ease-(--ease-drawer) data-ending-style:translate-y-full data-ending-style:duration-200 data-starting-style:translate-y-full motion-reduce:transition-none';

const PANEL =
  'bg-card text-card-foreground hairline-ring ring-border pointer-events-auto relative flex max-h-[92dvh] flex-col rounded-t-2xl shadow-xl shadow-black/8 after:absolute after:inset-x-0 after:top-full after:h-40 after:bg-card';

const PANEL_SETTLES =
  'transition-[translate] duration-300 ease-(--ease-drawer) motion-reduce:transition-none';

const GRIP =
  'group/grip flex h-7 w-full shrink-0 cursor-grab touch-none items-center justify-center rounded-t-2xl outline-none active:cursor-grabbing';

const GRIP_BAR =
  'bg-foreground/20 group-hover/grip:bg-foreground/35 group-focus-visible/grip:bg-primary h-1 w-9 rounded-full transition-colors duration-150';

const GRIP_ROW = '1.75rem';

const WHOLE = 100;

const STRETCH = 0.2;

const THROW_SECONDS = 0.18;

const CLOSE_SHARE = 0.35;

const NO_SNAP_POINTS: SnapPoints = [];

function stretchedOf(distance: number, roomAbove: number) {
  const past = -roomAbove - distance;
  if (past <= 0) {
    return distance;
  }
  return -roomAbove - past * STRETCH;
}

function landingOf(
  snapPoints: SnapPoints,
  snap: number,
  thrown: number,
  panelHeight: number
): Landing {
  if (snapPoints.length === 0) {
    const isFar = thrown > panelHeight * CLOSE_SHARE;
    if (isFar) {
      return 'close';
    }
    return 0;
  }
  const viewport = panelHeight / Math.max(...snapPoints);
  const shown = snapPoints[snap] - thrown / viewport;
  let landing: Landing = 'close';
  let nearest = Math.abs(shown);
  snapPoints.forEach((point, index) => {
    const distance = Math.abs(shown - point);
    if (distance < nearest) {
      nearest = distance;
      landing = index;
    }
  });
  return landing;
}

function neighbourOf(
  snapPoints: SnapPoints,
  snap: number,
  isUp: boolean
): Landing {
  if (isUp) {
    const last = Math.max(0, snapPoints.length - 1);
    return Math.min(last, snap + 1);
  }
  if (snap === 0) {
    return 'close';
  }
  return snap - 1;
}

function clickedOf(snapPoints: SnapPoints, snap: number): Landing {
  if (snapPoints.length < 2) {
    return 'close';
  }
  const isHighest = snap + 1 === snapPoints.length;
  if (isHighest) {
    return 0;
  }
  return snap + 1;
}

function hiddenShareOf(snapPoints: SnapPoints, snap: number) {
  if (snapPoints.length === 0) {
    return 0;
  }
  return Math.max(...snapPoints) - snapPoints[snap];
}

function panelStyleOf(snapPoints: SnapPoints, snap: number, pulled: number) {
  const hidden = hiddenShareOf(snapPoints, snap) * WHOLE;
  const translate = `0 calc(${hidden}dvh + ${pulled}px)`;
  if (snapPoints.length === 0) {
    return { translate };
  }
  const height = Math.max(...snapPoints) * WHOLE;
  return { height: `${height}dvh`, translate };
}

function bodyStyleOf(snapPoints: SnapPoints, snap: number) {
  if (snapPoints.length === 0) {
    return undefined;
  }
  const height = snapPoints[snap] * WHOLE;
  return { height: `calc(${height}dvh - ${GRIP_ROW})` };
}

function gripLabelOf(snapPoints: SnapPoints, snap: number) {
  if (snapPoints.length < 2) {
    return 'Close the drawer';
  }
  const percent = Math.round(snapPoints[snap] * WHOLE);
  return `Resize the drawer, ${percent}% of the screen. Use the up and down arrows`;
}

const DrawerActionsContext =
  createContext<RefObject<DrawerPrimitive.Root.Actions | null> | null>(null);

type DrawerProps = Omit<DrawerPrimitive.Root.Props, 'actionsRef'>;

function Drawer(props: DrawerProps) {
  const actionsRef = useRef<DrawerPrimitive.Root.Actions>(null);

  return (
    <DrawerActionsContext.Provider value={actionsRef}>
      <DrawerPrimitive.Root actionsRef={actionsRef} {...props} />
    </DrawerActionsContext.Provider>
  );
}

function DrawerTrigger(props: DrawerPrimitive.Trigger.Props) {
  return <DrawerPrimitive.Trigger data-slot='drawer-trigger' {...props} />;
}

function DrawerClose(props: DrawerPrimitive.Close.Props) {
  return <DrawerPrimitive.Close data-slot='drawer-close' {...props} />;
}

type DrawerPanelProps = {
  snapPoints: SnapPoints;
  defaultSnap: number;
  onSnapChange?: (snap: number) => void;
  children: React.ReactNode;
};

function DrawerPanel({
  snapPoints,
  defaultSnap,
  onSnapChange,
  children,
}: DrawerPanelProps) {
  const actionsRef = useContext(DrawerActionsContext);
  const panelRef = useRef<HTMLDivElement>(null);
  const wasDragged = useRef(false);
  const [snap, setSnap] = useState(defaultSnap);
  const [pulled, setPulled] = useState<number | null>(null);
  const isPulled = pulled !== null;

  function land(landing: Landing) {
    if (landing === 'close') {
      actionsRef?.current?.close();
      return;
    }
    setPulled(null);
    if (landing !== snap) {
      setSnap(landing);
      onSnapChange?.(landing);
    }
  }

  function panelHeightOf() {
    return panelRef.current?.offsetHeight ?? 0;
  }

  function distanceOf(info: PanInfo) {
    if (snapPoints.length === 0) {
      return stretchedOf(info.offset.y, 0);
    }
    const viewport = panelHeightOf() / Math.max(...snapPoints);
    const roomAbove = viewport * hiddenShareOf(snapPoints, snap);
    return stretchedOf(info.offset.y, roomAbove);
  }

  function release(info: PanInfo) {
    const thrown = distanceOf(info) + info.velocity.y * THROW_SECONDS;
    land(landingOf(snapPoints, snap, thrown, panelHeightOf()));
  }

  function press(event: PointerEvent<HTMLButtonElement>) {
    // NOTE: with the pointer captured, a drag released over the backdrop is not a press outside.
    event.currentTarget.setPointerCapture(event.pointerId);
    wasDragged.current = false;
  }

  function clickGrip() {
    if (!wasDragged.current) {
      land(clickedOf(snapPoints, snap));
    }
    wasDragged.current = false;
  }

  function pressKey(event: KeyboardEvent) {
    const isUp = event.key === 'ArrowUp';
    const isDown = event.key === 'ArrowDown';
    const isArrow = isUp || isDown;
    if (!isArrow) {
      return;
    }
    event.preventDefault();
    land(neighbourOf(snapPoints, snap, isUp));
  }

  return (
    <div
      ref={panelRef}
      className={cn(PANEL, !isPulled && PANEL_SETTLES)}
      style={panelStyleOf(snapPoints, snap, pulled ?? 0)}
    >
      <motion.button
        type='button'
        aria-label={gripLabelOf(snapPoints, snap)}
        className={GRIP}
        onPointerDown={press}
        onPanStart={() => {
          wasDragged.current = true;
        }}
        onPan={(_, info) => setPulled(distanceOf(info))}
        onPanEnd={(_, info) => release(info)}
        onClick={clickGrip}
        onKeyDown={pressKey}
      >
        <span className={GRIP_BAR} />
      </motion.button>
      <div
        className='flex min-h-0 flex-col'
        style={bodyStyleOf(snapPoints, snap)}
      >
        {children}
      </div>
    </div>
  );
}

type DrawerContentProps = WithClassName<DrawerPrimitive.Popup.Props> & {
  /** Shares of the screen the drawer stops at, from the lowest to the highest. */
  snapPoints?: SnapPoints;
  /** Index of the first snap point. */
  defaultSnap?: number;
  onSnapChange?: (snap: number) => void;
};

function DrawerContent({
  snapPoints = NO_SNAP_POINTS,
  defaultSnap = 0,
  onSnapChange,
  className,
  children,
  ...props
}: DrawerContentProps) {
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Backdrop className={OVERLAY_BACKDROP} />
      <DrawerPrimitive.Popup
        data-slot='drawer-content'
        className={cn(POPUP, className)}
        {...props}
      >
        <DrawerPanel
          snapPoints={snapPoints}
          defaultSnap={defaultSnap}
          onSnapChange={onSnapChange}
        >
          {children}
        </DrawerPanel>
      </DrawerPrimitive.Popup>
    </DrawerPrimitive.Portal>
  );
}

function DrawerHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='drawer-header'
      className={cn('flex shrink-0 flex-col gap-1 px-5 pb-3', className)}
      {...props}
    />
  );
}

function DrawerBody({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='drawer-body'
      className={cn(
        'min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4',
        className
      )}
      {...props}
    />
  );
}

function DrawerFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='drawer-footer'
      className={cn(
        'flex shrink-0 flex-col gap-2 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]',
        className
      )}
      {...props}
    />
  );
}

function DrawerTitle({
  className,
  ...props
}: WithClassName<DrawerPrimitive.Title.Props>) {
  return (
    <DrawerPrimitive.Title
      data-slot='drawer-title'
      className={cn('text-base font-semibold text-balance', className)}
      {...props}
    />
  );
}

function DrawerDescription({
  className,
  ...props
}: WithClassName<DrawerPrimitive.Description.Props>) {
  return (
    <DrawerPrimitive.Description
      data-slot='drawer-description'
      className={cn('text-muted-foreground text-[13px]', className)}
      {...props}
    />
  );
}

export {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  type DrawerContentProps,
  type DrawerProps,
};
