'use client';

import { motion, type PanInfo } from 'motion/react';
import { useRef, useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';

import {
  DAY_WIDTHS,
  endOf,
  isSamePlan,
  isTooEarly,
  moved,
  plansBefore,
  spanText,
  stretched,
  ticksOf,
  weekendsOf,
  type Plan,
  type Zoom,
} from './plan';

const SCROLLER =
  'bg-card hairline-ring ring-border overflow-x-auto overscroll-x-contain rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const SHEET =
  'relative w-[calc(var(--names)+var(--chart))] min-w-full [--names:8.5rem] sm:[--names:11rem]';

const NAME =
  'bg-card hairline-r border-border sticky start-0 z-20 flex w-(--names) shrink-0 items-center px-3';

const ROW =
  'group/row hover:bg-foreground/[0.02] flex h-10 transition-colors duration-150';

const TICK =
  'text-muted-foreground absolute inset-y-0 flex items-center gap-1 overflow-hidden ps-1.5 text-xs whitespace-nowrap tabular-nums';

const BAR =
  'focus-visible:ring-ring/50 relative flex h-6 w-full cursor-pointer items-center overflow-hidden rounded-md text-xs outline-none select-none focus-visible:ring-[3px] aria-pressed:ring-2 aria-pressed:ring-foreground/40';

const BAR_MOVES = 'cursor-grab touch-none active:cursor-grabbing';

const DIAMOND =
  'focus-visible:ring-ring/50 mx-auto block size-3.5 shrink-0 rotate-45 cursor-pointer rounded-[3px] outline-none focus-visible:ring-[3px] aria-pressed:ring-2 aria-pressed:ring-foreground/40';

const GRIP =
  'after:bg-foreground/40 absolute inset-y-0 end-0 flex w-2.5 cursor-ew-resize touch-none items-center justify-center opacity-0 transition-opacity duration-150 group-focus-within/bar:opacity-100 group-hover/bar:opacity-100 after:h-3 after:w-0.5 after:rounded-full pointer-coarse:opacity-100';

const PLACE =
  'group/bar absolute inset-y-0 start-0 z-10 flex items-center transition-transform duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const ROW_HEIGHT = 40;

const TURN = 6;

const ROOM_FOR_TEXT = 52;

const DAYS_BY_KEY: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

function linkPathOf(
  from: Plan,
  to: Plan,
  rows: [number, number],
  width: number
) {
  const [fromRow, toRow] = rows;
  const startX = endOf(from) * width;
  const endX = to.start * width;
  const startY = (fromRow + 0.5) * ROW_HEIGHT;
  const endY = (toRow + 0.5) * ROW_HEIGHT;
  const outX = startX + TURN;
  const inX = endX - TURN;
  const gapY = (fromRow + 1) * ROW_HEIGHT;
  const arrow = 'm-4 -3.5l4 3.5l-4 3.5';
  if (outX <= inX) {
    return `M${startX} ${startY}H${outX}V${endY}H${endX}${arrow}`;
  }
  return `M${startX} ${startY}H${outX}V${gapY}H${inX}V${endY}H${endX}${arrow}`;
}

function linksOf(plans: readonly Plan[], width: number) {
  return plans.flatMap((plan, row) =>
    plansBefore(plans, plan).map((from) => {
      const fromRow = plans.indexOf(from);
      return {
        id: `${from.id}-${plan.id}`,
        path: linkPathOf(from, plan, [fromRow, row], width),
        isBroken: plan.start < endOf(from),
      };
    })
  );
}

function linkClassOf(isBroken: boolean) {
  if (isBroken) {
    return 'stroke-destructive transition-colors duration-150';
  }
  return 'stroke-foreground/35 transition-colors duration-150';
}

function spanStyleOf(day: number, length: number, width: number) {
  return { left: day * width, width: length * width };
}

function tint(color: string, share: number) {
  return `color-mix(in oklab, ${color} ${share}%, var(--card))`;
}

function barTextOf(plan: Plan, width: number) {
  if (plan.length * width < ROOM_FOR_TEXT) {
    return '';
  }
  if (plan.progress > 0) {
    return `${plan.progress}%`;
  }
  return countOf(plan.length, 'day');
}

type GanttBarProps = {
  plan: Plan;
  firstDay: string;
  days: number;
  width: number;
  isEarly: boolean;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onGrab?: () => void;
  onChange?: (plan: Plan) => void;
};

function barLabelOf({
  plan,
  firstDay,
  isEarly,
  onChange,
}: Pick<GanttBarProps, 'plan' | 'firstDay' | 'isEarly' | 'onChange'>) {
  let label = `${plan.name}, ${spanText(firstDay, plan)}`;
  if (plan.isMilestone) {
    label += ', milestone';
  }
  if (plan.progress > 0) {
    label += `, ${plan.progress}% done`;
  }
  if (isEarly) {
    label += ', starts too early';
  }
  if (onChange) {
    label += '. Arrow keys move it, Shift and arrow keys change its length';
  }
  return label;
}

function GanttBar({
  plan,
  firstDay,
  days,
  width,
  isEarly,
  isSelected,
  onSelect,
  onGrab,
  onChange,
}: GanttBarProps) {
  const held = useRef(plan);
  const [isDragging, setIsDragging] = useState(false);
  const canChange = onChange !== undefined;
  const canStretch = canChange && !plan.isMilestone;

  function send(next: Plan) {
    if (!isSamePlan(next, plan)) {
      onChange?.(next);
    }
  }

  function grab() {
    held.current = plan;
    setIsDragging(true);
    onGrab?.();
  }

  function slide(_: PointerEvent, info: PanInfo) {
    const by = Math.round(info.offset.x / width);
    send(moved(held.current, by, days));
  }

  function stretch(_: PointerEvent, info: PanInfo) {
    const by = Math.round(info.offset.x / width);
    send(stretched(held.current, by, days));
  }

  function release() {
    setIsDragging(false);
  }

  function pressKey(event: React.KeyboardEvent) {
    const by = DAYS_BY_KEY[event.key];
    if (!by || !canChange) {
      return;
    }
    event.preventDefault();
    onGrab?.();
    if (event.shiftKey) {
      send(stretched(plan, by, days));
      return;
    }
    send(moved(plan, by, days));
  }

  const panHandlers = canChange && {
    onPanStart: grab,
    onPan: slide,
    onPanEnd: release,
  };
  const buttonProps = {
    type: 'button' as const,
    'aria-label': barLabelOf({ plan, firstDay, isEarly, onChange }),
    'aria-pressed': isSelected,
    onClick: () => onSelect(plan.id),
    onKeyDown: pressKey,
    ...panHandlers,
  };

  return (
    <div
      style={{
        transform: `translateX(${plan.start * width}px)`,
        width: plan.length * width,
      }}
      className={cn(PLACE, isDragging && 'transition-none')}
    >
      {plan.isMilestone && (
        <motion.button
          {...buttonProps}
          style={{ background: plan.color }}
          className={cn(DIAMOND, canChange && BAR_MOVES)}
        />
      )}
      {!plan.isMilestone && (
        <motion.button
          {...buttonProps}
          style={{ background: tint(plan.color, 24) }}
          className={cn(BAR, canChange && BAR_MOVES)}
        >
          <span
            aria-hidden='true'
            style={{
              background: tint(plan.color, 48),
              transform: `scaleX(${plan.progress / 100})`,
            }}
            className='absolute inset-0 origin-left transition-transform duration-200 motion-reduce:transition-none'
          />
          <span className='relative truncate px-2 tabular-nums'>
            {barTextOf(plan, width)}
          </span>
        </motion.button>
      )}
      {canStretch && (
        <motion.span
          aria-hidden='true'
          onPanStart={grab}
          onPan={stretch}
          onPanEnd={release}
          className={GRIP}
        />
      )}
    </div>
  );
}

type GanttChartProps = {
  label: string;
  plans: readonly Plan[];
  firstDay: string;
  days: number;
  zoom?: Zoom;
  today?: number;
  selected: string | null;
  onSelect: (id: string) => void;
  onGrab?: () => void;
  onChange?: (plan: Plan) => void;
};

export function GanttChart({
  label,
  plans,
  firstDay,
  days,
  zoom = 'Week',
  today,
  selected,
  onSelect,
  onGrab,
  onChange,
}: GanttChartProps) {
  const width = DAY_WIDTHS[zoom];
  const chartWidth = days * width;
  const chartStyle = { '--chart': `${chartWidth}px` } as React.CSSProperties;
  const ticks = ticksOf(zoom, firstDay, days);

  return (
    <div role='group' aria-label={label} className={SCROLLER}>
      <div style={chartStyle} className={SHEET}>
        <div className='hairline-b border-border flex h-9'>
          <div className={NAME} />
          <div aria-hidden='true' className='relative w-(--chart) shrink-0'>
            {ticks.map((tick) => (
              <span
                key={tick.day}
                style={spanStyleOf(tick.day, tick.length, width)}
                className={TICK}
              >
                {tick.number && (
                  <span className='text-foreground'>{tick.number}</span>
                )}
                {tick.label}
              </span>
            ))}
          </div>
        </div>
        <div className='relative'>
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-y-0 start-(--names) w-(--chart)'
          >
            {weekendsOf(zoom, firstDay, days).map((day) => (
              <span
                key={day}
                style={spanStyleOf(day, 1, width)}
                className='bg-foreground/[0.03] absolute inset-y-0'
              />
            ))}
            {ticks.map((tick) => (
              <span
                key={tick.day}
                style={spanStyleOf(tick.day, tick.length, width)}
                className='hairline-r border-border/60 absolute inset-y-0'
              />
            ))}
            {today !== undefined && (
              <span
                style={{ left: (today + 0.5) * width }}
                className='bg-primary absolute inset-y-0 w-px'
              />
            )}
            <svg
              width={chartWidth}
              height={plans.length * ROW_HEIGHT}
              fill='none'
              strokeWidth='1.5'
              strokeLinejoin='round'
              strokeLinecap='round'
              className='absolute start-0 top-0 overflow-visible'
            >
              {linksOf(plans, width).map((link) => (
                <path
                  key={link.id}
                  d={link.path}
                  className={linkClassOf(link.isBroken)}
                />
              ))}
            </svg>
          </div>
          <ul>
            {plans.map((plan) => (
              <li key={plan.id} className={ROW}>
                <div className={NAME}>
                  <span className='truncate text-[13px]' title={plan.name}>
                    {plan.name}
                  </span>
                </div>
                <div className='relative w-(--chart) shrink-0'>
                  <GanttBar
                    plan={plan}
                    firstDay={firstDay}
                    days={days}
                    width={width}
                    isEarly={isTooEarly(plans, plan)}
                    isSelected={selected === plan.id}
                    onSelect={onSelect}
                    onGrab={onGrab}
                    onChange={onChange}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
