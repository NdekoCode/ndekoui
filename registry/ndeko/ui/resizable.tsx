'use client';

import { motion, type PanInfo } from 'motion/react';
import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from 'react';

import { cn } from '@/registry/ndeko/lib/utils';

type Orientation = 'horizontal' | 'vertical';

type PanelRule = {
  /** First share of the group, in percent. */
  size: number;
  /** 10 by default. */
  min?: number;
  /** 100 by default. */
  max?: number;
  /** The share kept once the panel is pushed under half of its smallest size. */
  collapsesTo?: number;
};

type PanelRules = readonly PanelRule[];

type Sizes = readonly number[];

type Panels = { sizes: Sizes; openSizes: Sizes };

const GROUP = 'flex size-full min-h-0 min-w-0 overflow-hidden';

const GROUP_FLOW: Record<Orientation, string> = {
  horizontal: 'flex-row',
  vertical: 'flex-col',
};

const PANEL = 'min-h-0 min-w-0 overflow-hidden';

const HANDLE =
  'group/handle bg-border hover:bg-foreground/25 focus-visible:bg-primary data-resizing:bg-primary relative z-10 flex shrink-0 touch-none items-center justify-center transition-colors duration-150 outline-none select-none before:absolute';

const HANDLE_SHAPE: Record<Orientation, string> = {
  horizontal:
    'w-(--hairline) cursor-col-resize before:inset-y-0 before:-inset-x-1.5',
  vertical:
    'h-(--hairline) cursor-row-resize before:inset-x-0 before:-inset-y-1.5',
};

const GRIP =
  'bg-card hairline-ring ring-foreground/20 group-hover/handle:ring-foreground/40 group-focus-visible/handle:ring-primary group-data-resizing/handle:ring-primary pointer-events-none absolute rounded-full transition-[box-shadow] duration-150';

const GRIP_SHAPE: Record<Orientation, string> = {
  horizontal: 'h-7 w-1.5',
  vertical: 'h-1.5 w-7',
};

const SEPARATOR = {
  horizontal: 'vertical',
  vertical: 'horizontal',
} as const;

const KEY_STEP = 5;

const WHOLE = 100;

const DEFAULT_MIN = 10;

const KEY_DELTAS: Record<Orientation, Record<string, number>> = {
  horizontal: {
    ArrowLeft: -KEY_STEP,
    ArrowRight: KEY_STEP,
    Home: -WHOLE,
    End: WHOLE,
  },
  vertical: {
    ArrowUp: -KEY_STEP,
    ArrowDown: KEY_STEP,
    Home: -WHOLE,
    End: WHOLE,
  },
};

function fitOf(rule: PanelRule, wanted: number) {
  const { min = DEFAULT_MIN, max = WHOLE, collapsesTo } = rule;
  if (collapsesTo !== undefined) {
    const halfway = (min + collapsesTo) / 2;
    if (wanted < halfway) {
      return collapsesTo;
    }
  }
  const atLeastMin = Math.max(wanted, min);
  return Math.min(atLeastMin, max);
}

function firstPanelsOf(rules: PanelRules): Panels {
  const sizes = rules.map((rule) => rule.size);
  return { sizes, openSizes: sizes };
}

function movedSizesOf(
  rules: PanelRules,
  sizes: Sizes,
  handle: number,
  delta: number
) {
  const after = handle + 1;
  const isKnown = after < sizes.length;
  if (!isKnown) {
    return sizes;
  }
  const total = sizes[handle] + sizes[after];
  const wanted = fitOf(rules[handle], sizes[handle] + delta);
  const rest = fitOf(rules[after], total - wanted);
  const next = [...sizes];
  next[after] = rest;
  next[handle] = total - rest;
  return next;
}

function isCollapsedAt(rules: PanelRules, sizes: Sizes, index: number) {
  const collapsed = rules[index]?.collapsesTo;
  const isCollapsible = collapsed !== undefined;
  return isCollapsible && sizes[index] === collapsed;
}

function handleOf(index: number, count: number) {
  const isLast = index + 1 === count;
  if (isLast) {
    return Math.max(0, index - 1);
  }
  return index;
}

function grownSizesOf(
  rules: PanelRules,
  sizes: Sizes,
  index: number,
  growth: number
) {
  const handle = handleOf(index, sizes.length);
  const isBeforeHandle = index === handle;
  if (isBeforeHandle) {
    return movedSizesOf(rules, sizes, handle, growth);
  }
  return movedSizesOf(rules, sizes, handle, -growth);
}

function toggledOf(rules: PanelRules, panels: Panels, index: number): Panels {
  const { sizes, openSizes } = panels;
  if (isCollapsedAt(rules, sizes, index)) {
    const growth = openSizes[index] - sizes[index];
    return { openSizes, sizes: grownSizesOf(rules, sizes, index, growth) };
  }
  return { openSizes: sizes, sizes: grownSizesOf(rules, sizes, index, -WHOLE) };
}

function growingPanelOf(handle: number, delta: number) {
  if (delta < 0) {
    return handle + 1;
  }
  return handle;
}

function nudgedOf(
  rules: PanelRules,
  panels: Panels,
  handle: number,
  delta: number
): Panels {
  const growing = growingPanelOf(handle, delta);
  if (isCollapsedAt(rules, panels.sizes, growing)) {
    return toggledOf(rules, panels, growing);
  }
  const sizes = movedSizesOf(rules, panels.sizes, handle, delta);
  return { ...panels, sizes };
}

function collapsibleNear(rules: PanelRules, handle: number) {
  const sides = [handle, handle + 1];
  return sides.find((index) => rules[index]?.collapsesTo !== undefined);
}

/** Sizes of a group's panels. Keep `rules` outside the component: the functions change with it. */
function usePanels(rules: PanelRules) {
  const [panels, setPanels] = useState(() => firstPanelsOf(rules));
  const { sizes } = panels;

  const actions = useMemo(() => {
    function reset() {
      const first = firstPanelsOf(rules);
      setPanels((current) => ({ ...current, sizes: first.sizes }));
    }

    function toggle(index: number) {
      setPanels((current) => toggledOf(rules, current, index));
    }

    function fold(index: number) {
      setPanels((current) => {
        if (isCollapsedAt(rules, current.sizes, index)) {
          return current;
        }
        return toggledOf(rules, current, index);
      });
    }

    function moveHandle(from: Sizes, handle: number, delta: number) {
      const next = movedSizesOf(rules, from, handle, delta);
      setPanels((current) => ({ ...current, sizes: next }));
    }

    function nudge(handle: number, delta: number) {
      setPanels((current) => nudgedOf(rules, current, handle, delta));
    }

    return { reset, toggle, fold, moveHandle, nudge };
  }, [rules]);

  return {
    ...actions,
    rules,
    sizes,
    sizeOf: (index: number) => sizes[index] ?? 0,
    isCollapsed: (index: number) => isCollapsedAt(rules, sizes, index),
  };
}

type PanelLayout = ReturnType<typeof usePanels>;

type GroupContextType = {
  layout: PanelLayout;
  orientation: Orientation;
  groupRef: RefObject<HTMLDivElement | null>;
};

const GroupContext = createContext<GroupContextType | null>(null);

function useGroup() {
  const group = useContext(GroupContext);
  if (!group) {
    throw new Error('Resizable parts must be used within a ResizableGroup');
  }
  return group;
}

type ResizableGroupProps = {
  layout: PanelLayout;
  orientation?: Orientation;
  className?: string;
  children: React.ReactNode;
};

function ResizableGroup({
  layout,
  orientation = 'horizontal',
  className,
  children,
}: ResizableGroupProps) {
  const groupRef = useRef<HTMLDivElement>(null);

  return (
    <GroupContext.Provider value={{ layout, orientation, groupRef }}>
      <div
        ref={groupRef}
        data-slot='resizable-group'
        className={cn(GROUP, GROUP_FLOW[orientation], className)}
      >
        {children}
      </div>
    </GroupContext.Provider>
  );
}

function presentIf(isPresent: boolean) {
  if (isPresent) {
    return '';
  }
  return undefined;
}

type ResizablePanelProps = {
  index: number;
  className?: string;
  children: React.ReactNode;
};

function ResizablePanel({ index, className, children }: ResizablePanelProps) {
  const { layout } = useGroup();
  const size = layout.sizeOf(index);

  return (
    <div
      data-slot='resizable-panel'
      data-collapsed={presentIf(layout.isCollapsed(index))}
      inert={size === 0}
      style={{ flex: `${size} 1 0px` }}
      className={cn(PANEL, className)}
    >
      {children}
    </div>
  );
}

function shareTravelledOf(
  info: PanInfo,
  group: HTMLElement,
  orientation: Orientation
) {
  if (orientation === 'vertical') {
    return info.offset.y / group.offsetHeight;
  }
  return info.offset.x / group.offsetWidth;
}

type ResizableHandleProps = {
  /** The handle sits after the panel of this index. */
  index: number;
  label: string;
  withGrip?: boolean;
  className?: string;
};

function ResizableHandle({
  index,
  label,
  withGrip = false,
  className,
}: ResizableHandleProps) {
  const { layout, orientation, groupRef } = useGroup();
  const [isResizing, setIsResizing] = useState(false);
  const startSizes = useRef<Sizes>([]);
  const rule = layout.rules[index];
  const lowest = rule.collapsesTo ?? rule.min ?? DEFAULT_MIN;

  function startResize() {
    startSizes.current = layout.sizes;
    setIsResizing(true);
  }

  function resize(_: PointerEvent, info: PanInfo) {
    const group = groupRef.current;
    if (!group) {
      return;
    }
    const share = shareTravelledOf(info, group, orientation);
    layout.moveHandle(startSizes.current, index, share * WHOLE);
  }

  function pressKey(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      const near = collapsibleNear(layout.rules, index);
      if (near !== undefined) {
        event.preventDefault();
        layout.toggle(near);
      }
      return;
    }
    const delta = KEY_DELTAS[orientation][event.key];
    if (delta === undefined) {
      return;
    }
    event.preventDefault();
    layout.nudge(index, delta);
  }

  return (
    <motion.div
      data-slot='resizable-handle'
      role='separator'
      tabIndex={0}
      aria-label={label}
      aria-orientation={SEPARATOR[orientation]}
      aria-valuenow={Math.round(layout.sizeOf(index))}
      aria-valuemin={lowest}
      aria-valuemax={rule.max ?? WHOLE}
      data-resizing={presentIf(isResizing)}
      onPanStart={startResize}
      onPan={resize}
      onPanEnd={() => setIsResizing(false)}
      onKeyDown={pressKey}
      onDoubleClick={layout.reset}
      className={cn(HANDLE, HANDLE_SHAPE[orientation], className)}
    >
      {withGrip && (
        <span
          aria-hidden='true'
          className={cn(GRIP, GRIP_SHAPE[orientation])}
        />
      )}
    </motion.div>
  );
}

export {
  ResizableGroup,
  ResizableHandle,
  ResizablePanel,
  usePanels,
  type Orientation,
  type PanelLayout,
  type PanelRule,
  type ResizableGroupProps,
  type ResizableHandleProps,
  type ResizablePanelProps,
};
