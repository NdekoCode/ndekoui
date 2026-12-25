'use client';

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';

import {
  ChevronsRightIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import {
  compactOf,
  figureOf,
  percentChangeOf,
  TrendText,
} from '@/registry/ndeko/ui/sparkline';

const FALLBACK_WIDTH = 560;

const DEFAULT_HEIGHT = 300;

const DEFAULT_VISIBLE = 48;

const MIN_VISIBLE = 12;

const TIME_AXIS_HEIGHT = 22;

const VOLUME_SHARE = 0.2;

const VOLUME_GAP = 8;

const EXTENT_PADDING = 0.08;

const LINE_REACH = 1.5;

const BODY_SHARE = 0.64;

const MAX_BODY = 16;

const PRICE_TICKS = 5;

const PRICE_TAG_HEIGHT = 16;

const TIME_MARK_WIDTH = 88;

const TIME_MARK_EDGE = 26;

const ZOOM_IN = 0.75;

const ZOOM_OUT = 1.34;

const WHEEL_ZOOM_IN = 0.9;

const WHEEL_ZOOM_OUT = 1.12;

const LINE_STEPS_PER_PAGE = 10;

const NICE_FACTORS = [1, 2, 5, 10];

const PLOT =
  'focus-visible:ring-ring/25 absolute top-0 right-14 left-0 cursor-crosshair touch-pan-y rounded-md outline-none select-none focus-visible:ring-[3px] data-panning:cursor-grabbing';

const AXIS_LABEL =
  'text-muted-foreground pointer-events-none absolute text-[11px] leading-4 tabular-nums';

const PRICE_TAG =
  'pointer-events-none absolute right-0 w-[3.25rem] rounded-sm px-1 text-center text-[11px] leading-4 font-medium tabular-nums';

const LINE_LABEL =
  'bg-card hairline-ring absolute left-1 inline-flex max-w-[60%] -translate-y-1/2 items-center gap-1 rounded-sm px-1.5 text-[11px] leading-5 font-medium tabular-nums';

const LINE_HANDLE =
  'group/line focus-visible:ring-ring/25 pointer-events-auto absolute inset-x-0 -mt-3 h-6 cursor-ns-resize touch-none rounded-sm outline-none focus-visible:ring-[3px]';

const LINE_RULE =
  'absolute inset-x-0 top-3 border-t border-dashed transition-[border-color] duration-150 group-active/line:border-solid';

const AVERAGE_COLORS = [
  'var(--series-1)',
  'var(--series-2)',
  'var(--series-3)',
];

type Candle = {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

type LineTone = 'neutral' | 'brand' | 'up' | 'down';

type PriceLine = {
  id: string;
  label: string;
  price: number;
  tone?: LineTone;
  isDraggable?: boolean;
};

type LineMove = {
  id: string;
  price: number;
};

type ChartWindow = {
  hiddenAfter: number;
  count: number;
};

type Pan = {
  fromX: number;
  window: ChartWindow;
};

type LineGrab = {
  fromY: number;
  price: number;
};

type Extent = {
  min: number;
  max: number;
};

type LineHold = {
  id: string;
  extent: Extent;
};

type Frame = {
  width: number;
  height: number;
  priceHeight: number;
};

const NO_AVERAGES: readonly number[] = [];

const NO_LINES: readonly PriceLine[] = [];

const LINE_INKS: Record<LineTone, string> = {
  neutral: 'text-muted-foreground ring-foreground/15',
  brand: 'text-primary-ink ring-primary/40',
  up: 'text-success-foreground ring-success/40',
  down: 'text-destructive-ink ring-destructive/40',
};

const LINE_BORDERS: Record<LineTone, string> = {
  neutral: 'border-foreground/30',
  brand: 'border-primary',
  up: 'border-success',
  down: 'border-destructive',
};

const LINE_TAGS: Record<LineTone, string> = {
  neutral: 'bg-foreground text-background',
  brand: 'bg-primary text-primary-foreground',
  up: 'bg-[color-mix(in_oklab,var(--success)_18%,var(--card))] text-success-foreground',
  down: 'bg-[color-mix(in_oklab,var(--destructive)_18%,var(--card))] text-destructive-ink',
};

function clamped(value: number, lowest: number, highest: number) {
  const raised = Math.max(value, lowest);
  return Math.min(raised, highest);
}

function firstOf(window: ChartWindow, length: number) {
  const taken = window.hiddenAfter + window.count;
  return Math.max(length - taken, 0);
}

function boundedWindow(window: ChartWindow, length: number): ChartWindow {
  const lowest = Math.min(MIN_VISIBLE, length);
  const count = clamped(window.count, lowest, length);
  const mostHidden = length - count;
  const hiddenAfter = Math.min(window.hiddenAfter, mostHidden);
  return { hiddenAfter, count };
}

function zoomedWindow(
  window: ChartWindow,
  length: number,
  factor: number,
  anchor: number
): ChartWindow {
  const held = firstOf(window, length) + anchor * window.count;
  const lowest = Math.min(MIN_VISIBLE, length);
  const wantedCount = Math.round(window.count * factor);
  const count = clamped(wantedCount, lowest, length);
  const mostFirst = length - count;
  const wantedFirst = Math.round(held - anchor * count);
  const first = clamped(wantedFirst, 0, mostFirst);
  return { hiddenAfter: mostFirst - first, count };
}

function pannedWindow(
  window: ChartWindow,
  length: number,
  candles: number
): ChartWindow {
  const mostHidden = Math.max(length - window.count, 0);
  const wanted = window.hiddenAfter + candles;
  const hiddenAfter = clamped(wanted, 0, mostHidden);
  return { hiddenAfter, count: window.count };
}

function revealingWindow(window: ChartWindow, length: number, index: number) {
  const first = firstOf(window, length);
  const end = first + window.count;
  if (index < first) {
    const missing = first - index;
    return pannedWindow(window, length, missing);
  }
  if (index >= end) {
    const missing = index + 1 - end;
    return pannedWindow(window, length, -missing);
  }
  return window;
}

function topOf(extent: Extent, price: number, height: number) {
  const span = extent.max - extent.min;
  if (span <= 0) {
    return height / 2;
  }
  const share = (extent.max - price) / span;
  return share * height;
}

function priceAt(extent: Extent, top: number, height: number) {
  const share = top / height;
  const span = extent.max - extent.min;
  return extent.max - share * span;
}

function heldPriceOf(extent: Extent, price: number) {
  return clamped(price, extent.min, extent.max);
}

function heldTopOf(extent: Extent, price: number, height: number) {
  const heldPrice = heldPriceOf(extent, price);
  return topOf(extent, heldPrice, height);
}

function priceHeightOf(height: number, showsVolume: boolean) {
  if (!showsVolume) {
    return height;
  }
  const volumeHeight = height * VOLUME_SHARE;
  return height - volumeHeight - VOLUME_GAP;
}

function widenedByLines(extent: Extent, lines: readonly PriceLine[]) {
  const reach = (extent.max - extent.min) * LINE_REACH;
  const lowest = extent.min - reach;
  const highest = extent.max + reach;
  const widened = { ...extent };
  for (const line of lines) {
    const isNear = line.price >= lowest && line.price <= highest;
    if (line.isDraggable && isNear) {
      widened.min = Math.min(widened.min, line.price);
      widened.max = Math.max(widened.max, line.price);
    }
  }
  return widened;
}

function extentOf(
  candles: readonly Candle[],
  lines: readonly PriceLine[]
): Extent {
  if (candles.length === 0) {
    return { min: 0, max: 1 };
  }
  const lows = candles.map((candle) => candle.low);
  const highs = candles.map((candle) => candle.high);
  const min = Math.min(...lows);
  const max = Math.max(...highs);
  const widened = widenedByLines({ min, max }, lines);
  const span = Math.max(widened.max - widened.min, 0.01);
  const padding = span * EXTENT_PADDING;
  return { min: widened.min - padding, max: widened.max + padding };
}

function shownExtentOf(
  hold: LineHold | null,
  candles: readonly Candle[],
  lines: readonly PriceLine[]
) {
  const isHeldLineShown = lines.some((line) => line.id === hold?.id);
  if (hold && isHeldLineShown) {
    return hold.extent;
  }
  return extentOf(candles, lines);
}

function isUp(candle: Candle) {
  return candle.close >= candle.open;
}

function candlePathsOf(
  candles: readonly Candle[],
  extent: Extent,
  frame: Frame
) {
  const up = { wicks: '', bodies: '', volume: '' };
  const down = { wicks: '', bodies: '', volume: '' };
  const slot = frame.width / Math.max(candles.length, 1);
  const bodyWidth = clamped(slot * BODY_SHARE, 1, MAX_BODY);
  const freeRoom = frame.height - frame.priceHeight - VOLUME_GAP;
  const volumeRoom = Math.max(freeRoom, 0);
  const volumes = candles.map((candle) => candle.volume);
  const highestVolume = Math.max(1, ...volumes);
  const bottom = frame.height.toFixed(1);

  candles.forEach((candle, place) => {
    const middle = slot * (place + 0.5);
    const center = middle.toFixed(1);
    const left = (middle - bodyWidth / 2).toFixed(1);
    const right = (middle + bodyWidth / 2).toFixed(1);
    const high = topOf(extent, candle.high, frame.priceHeight).toFixed(1);
    const low = topOf(extent, candle.low, frame.priceHeight).toFixed(1);
    const open = topOf(extent, candle.open, frame.priceHeight);
    const close = topOf(extent, candle.close, frame.priceHeight);
    const bodyStart = Math.min(open, close);
    const bodyEnd = Math.max(open, close, bodyStart + 1);
    const bodyTop = bodyStart.toFixed(1);
    const bodyBottom = bodyEnd.toFixed(1);
    const volumeHeight = (candle.volume / highestVolume) * volumeRoom;
    const volumeTop = (frame.height - volumeHeight).toFixed(1);
    let paths = down;
    if (isUp(candle)) {
      paths = up;
    }
    paths.wicks += `M${center} ${high}V${bodyTop}M${center} ${bodyBottom}V${low}`;
    paths.bodies += `M${left} ${bodyTop}H${right}V${bodyBottom}H${left}Z`;
    paths.volume += `M${left} ${bottom}V${volumeTop}H${right}V${bottom}Z`;
  });

  return { up, down };
}

function averageAt(candles: readonly Candle[], index: number, period: number) {
  const end = index + 1;
  const hasCandles = period > 0 && end >= period;
  const isInside = end <= candles.length;
  if (!hasCandles || !isInside) {
    return undefined;
  }
  let total = 0;
  for (const candle of candles.slice(end - period, end)) {
    total += candle.close;
  }
  return total / period;
}

function averagePathOf(
  candles: readonly Candle[],
  window: ChartWindow,
  period: number,
  extent: Extent,
  frame: Frame
) {
  const first = firstOf(window, candles.length);
  const slot = frame.width / Math.max(window.count, 1);
  const points: string[] = [];
  for (let place = 0; place < window.count; place += 1) {
    const average = averageAt(candles, first + place, period);
    if (average === undefined) {
      continue;
    }
    const x = slot * (place + 0.5);
    const y = topOf(extent, average, frame.priceHeight);
    points.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  if (points.length === 0) {
    return '';
  }
  return `M${points.join('L')}`;
}

function niceStepOf(span: number) {
  const rough = Math.max(span / PRICE_TICKS, 0.0001);
  const exponent = Math.floor(Math.log10(rough));
  const magnitude = 10 ** exponent;
  const steps = NICE_FACTORS.map((factor) => factor * magnitude);
  const step = steps.find((candidate) => candidate >= rough);
  return step ?? magnitude * 10;
}

function priceTicksOf(extent: Extent, frame: Frame, decimals: number) {
  const step = niceStepOf(extent.max - extent.min);
  const ticks = [];
  let price = Math.ceil(extent.min / step) * step;
  while (price <= extent.max) {
    const text = figureOf(price, decimals);
    const top = topOf(extent, price, frame.priceHeight);
    ticks.push({ text, top });
    price += step;
  }
  return ticks;
}

function isUnderTag(top: number, tagTops: readonly number[]) {
  return tagTops.some((tagTop) => Math.abs(top - tagTop) < PRICE_TAG_HEIGHT);
}

function timeMarksOf(candles: readonly Candle[], first: number, width: number) {
  const slot = width / Math.max(candles.length, 1);
  const stride = Math.max(Math.ceil(TIME_MARK_WIDTH / slot), 1);
  const placed = candles.map((candle, place) => ({
    index: first + place,
    text: candle.label,
    left: slot * (place + 0.5),
  }));
  return placed.filter((mark) => {
    const isOnStride = mark.index % stride === 0;
    const isAfterStart = mark.left >= TIME_MARK_EDGE;
    const isBeforeEnd = mark.left <= width - TIME_MARK_EDGE;
    return isOnStride && isAfterStart && isBeforeEnd;
  });
}

function lastToneOf(last: Candle | undefined): LineTone {
  const isFalling = last !== undefined && !isUp(last);
  if (isFalling) {
    return 'down';
  }
  return 'up';
}

function steppedIndexOf(key: string, current: number, lastIndex: number) {
  switch (key) {
    case 'ArrowRight':
      return Math.min(current + 1, lastIndex);
    case 'ArrowLeft':
      return Math.max(current - 1, 0);
    case 'Home':
      return 0;
    case 'End':
      return lastIndex;
    default:
      return undefined;
  }
}

function zoomOfKey(key: string) {
  switch (key) {
    case '+':
    case '=':
      return ZOOM_IN;
    case '-':
    case '_':
      return ZOOM_OUT;
    default:
      return undefined;
  }
}

function linePriceOfKey(key: string, price: number, step: number) {
  const page = step * LINE_STEPS_PER_PAGE;
  switch (key) {
    case 'ArrowUp':
    case 'ArrowRight':
      return price + step;
    case 'ArrowDown':
    case 'ArrowLeft':
      return price - step;
    case 'PageUp':
      return price + page;
    case 'PageDown':
      return price - page;
    default:
      return undefined;
  }
}

function wheelFactorOf(delta: number) {
  if (delta < 0) {
    return WHEEL_ZOOM_IN;
  }
  return WHEEL_ZOOM_OUT;
}

function steppedPriceOf(price: number, step: number) {
  const steps = Math.round(price / step);
  return steps * step;
}

function spokenOf(candle: Candle, decimals: number) {
  const open = figureOf(candle.open, decimals);
  const high = figureOf(candle.high, decimals);
  const low = figureOf(candle.low, decimals);
  const close = figureOf(candle.close, decimals);
  const volume = compactOf(candle.volume);
  return `${candle.label}: open ${open}, high ${high}, low ${low}, close ${close}, volume ${volume}`;
}

function summaryOf(label: string) {
  return `${label}. Arrow keys read each candle, plus and minus zoom, drag to move through time. Filled candles close lower, hollow candles close higher.`;
}

// NOTE: the browser refuses the capture when the pointer is already gone; the drag then simply ends.
function capturePointer(event: PointerEvent<HTMLElement>) {
  try {
    event.currentTarget.setPointerCapture(event.pointerId);
  } catch {}
}

function panningOf(pan: Pan | null) {
  if (pan) {
    return 'true';
  }
  return undefined;
}

function centeredAcross(left: number) {
  return { transform: `translateX(calc(${left.toFixed(1)}px - 50%))` };
}

function centeredDown(top: number) {
  return { transform: `translateY(calc(${top.toFixed(1)}px - 50%))` };
}

function movedAcross(left: number) {
  return { transform: `translateX(${left.toFixed(1)}px)` };
}

function movedDown(top: number) {
  return { transform: `translateY(${top.toFixed(1)}px)` };
}

type CandleLayerProps = {
  candles: readonly Candle[];
  shownWindow: ChartWindow;
  extent: Extent;
  frame: Frame;
  averages: readonly number[];
  tickTops: readonly number[];
};

function CandleLayer({
  candles,
  shownWindow,
  extent,
  frame,
  averages,
  tickTops,
}: CandleLayerProps) {
  const first = firstOf(shownWindow, candles.length);
  const visible = candles.slice(first, first + shownWindow.count);
  const { up, down } = candlePathsOf(visible, extent, frame);

  return (
    <svg
      aria-hidden='true'
      viewBox={`0 0 ${frame.width} ${frame.height}`}
      preserveAspectRatio='none'
      className='pointer-events-none absolute inset-0 size-full overflow-hidden'
    >
      {tickTops.map((top, index) => (
        <path
          key={index}
          d={`M0 ${top.toFixed(1)}H${frame.width}`}
          className='stroke-foreground/[0.06] fill-none'
        />
      ))}
      <path d={up.volume} className='fill-success/25' />
      <path d={down.volume} className='fill-destructive/25' />
      <path d={up.wicks} className='stroke-success fill-none' />
      <path d={down.wicks} className='stroke-destructive fill-none' />
      <path d={up.bodies} className='fill-card stroke-success' />
      <path d={down.bodies} className='fill-destructive stroke-destructive' />
      {averages.map((period, index) => (
        <path
          key={period}
          d={averagePathOf(candles, shownWindow, period, extent, frame)}
          className='fill-none stroke-[1.5] [stroke-linejoin:round]'
          style={{ stroke: AVERAGE_COLORS[index % AVERAGE_COLORS.length] }}
        />
      ))}
    </svg>
  );
}

function Reading({ name, value }: { name: string; value: string }) {
  return (
    <span className='inline-flex gap-1'>
      <span className='text-muted-foreground'>{name}</span>
      <span>{value}</span>
    </span>
  );
}

function LineMark({ line }: { line: PriceLine }) {
  const tone = line.tone ?? 'neutral';

  return (
    <>
      <span className={cn(LINE_RULE, LINE_BORDERS[tone])} />
      <span className={cn(LINE_LABEL, LINE_INKS[tone], 'top-3')}>
        {line.label}
      </span>
    </>
  );
}

type LineHandleProps = {
  line: PriceLine;
  extent: Extent;
  height: number;
  top: number;
  decimals: number;
  step: number;
  onMove?: (move: LineMove) => void;
  onHold: (hold: LineHold | null) => void;
};

function LineHandle({
  line,
  extent,
  height,
  top,
  decimals,
  step,
  onMove,
  onHold,
}: LineHandleProps) {
  const grabRef = useRef<LineGrab | null>(null);
  const { id, price } = line;

  function moveTo(next: number) {
    const stepped = steppedPriceOf(next, step);
    onMove?.({ id, price: stepped });
  }

  function start(event: PointerEvent<HTMLElement>) {
    event.stopPropagation();
    capturePointer(event);
    grabRef.current = { fromY: event.clientY, price };
    onHold({ id, extent });
  }

  function drag(event: PointerEvent<HTMLElement>) {
    const grab = grabRef.current;
    if (!grab) {
      return;
    }
    const moved = event.clientY - grab.fromY;
    const pricePerPixel = (extent.max - extent.min) / height;
    const next = grab.price - moved * pricePerPixel;
    moveTo(heldPriceOf(extent, next));
  }

  function release() {
    grabRef.current = null;
    onHold(null);
  }

  function pressKey(event: KeyboardEvent<HTMLElement>) {
    const next = linePriceOfKey(event.key, price, step);
    if (next === undefined) {
      return;
    }
    event.preventDefault();
    moveTo(next);
  }

  return (
    <div
      role='slider'
      tabIndex={0}
      data-grab='line'
      aria-label={line.label}
      aria-orientation='vertical'
      aria-valuemin={Number(extent.min.toFixed(2))}
      aria-valuemax={Number(extent.max.toFixed(2))}
      aria-valuenow={Number(price.toFixed(2))}
      aria-valuetext={figureOf(price, decimals)}
      className={LINE_HANDLE}
      style={{ top }}
      onPointerDown={start}
      onPointerMove={drag}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={pressKey}
    >
      <LineMark line={line} />
    </div>
  );
}

function LineRow(props: Omit<LineHandleProps, 'top'>) {
  const { line, extent, height } = props;
  const exactTop = heldTopOf(extent, line.price, height);
  const top = Number(exactTop.toFixed(1));

  if (line.isDraggable) {
    return <LineHandle {...props} top={top} />;
  }
  return (
    <div className='absolute inset-x-0 -mt-3 h-6' style={{ top }}>
      <LineMark line={line} />
    </div>
  );
}

type AxisTagProps = {
  top: number;
  tone: LineTone;
  children: ReactNode;
};

function AxisTag({ top, tone, children }: AxisTagProps) {
  return (
    <span
      className={cn(PRICE_TAG, LINE_TAGS[tone])}
      style={{ top: 0, ...centeredDown(top) }}
    >
      {children}
    </span>
  );
}

type CandleChartProps = {
  candles: readonly Candle[];
  label: string;
  height?: number;
  showsVolume?: boolean;
  showsLastPrice?: boolean;
  averages?: readonly number[];
  lines?: readonly PriceLine[];
  onLineMove?: (move: LineMove) => void;
  lineStep?: number;
  decimals?: number;
  defaultVisible?: number;
  className?: string;
};

function CandleChart({
  candles,
  label,
  height = DEFAULT_HEIGHT,
  showsVolume = true,
  showsLastPrice = true,
  averages = NO_AVERAGES,
  lines = NO_LINES,
  onLineMove,
  lineStep = 0.05,
  decimals = 2,
  defaultVisible = DEFAULT_VISIBLE,
  className,
}: CandleChartProps) {
  const plotRef = useRef<HTMLDivElement>(null);
  const wheelRestRef = useRef(0);
  const [measuredWidth, setMeasuredWidth] = useState(FALLBACK_WIDTH);
  const [wantedWindow, setWantedWindow] = useState<ChartWindow>({
    hiddenAfter: 0,
    count: defaultVisible,
  });
  const [reading, setReading] = useState<number | null>(null);
  const [pointerTop, setPointerTop] = useState<number | null>(null);
  const [isReadingByKeys, setIsReadingByKeys] = useState(false);
  const [pan, setPan] = useState<Pan | null>(null);
  const [lineHold, setLineHold] = useState<LineHold | null>(null);

  const length = candles.length;
  const lastIndex = Math.max(length - 1, 0);
  const width = Math.max(measuredWidth, 1);
  const shownWindow = boundedWindow(wantedWindow, length);
  const priceHeight = priceHeightOf(height, showsVolume);
  const frame: Frame = { width, height, priceHeight };
  const first = firstOf(shownWindow, length);
  const visible = candles.slice(first, first + shownWindow.count);
  const slot = width / Math.max(visible.length, 1);
  const extent = shownExtentOf(lineHold, visible, lines);
  const ticks = priceTicksOf(extent, frame, decimals);
  const tickTops = ticks.map((tick) => tick.top);
  const timeMarks = timeMarksOf(visible, first, width);

  const isReading = reading !== null;
  const readIndex = Math.min(reading ?? lastIndex, lastIndex);
  const shown = candles.at(readIndex);
  const readPlace = Math.max(readIndex - first, 0);
  const guideLeft = slot * (readPlace + 0.5);
  const lastGuidePlace = width - TIME_MARK_EDGE;
  const raisedGuide = Math.max(guideLeft, TIME_MARK_EDGE);
  const timeTagLeft = Math.min(raisedGuide, lastGuidePlace);

  const last = candles.at(-1);
  const lastTone = lastToneOf(last);
  const lastTop = heldTopOf(extent, last?.close ?? 0, priceHeight);
  const isLastPriceShown = showsLastPrice && last !== undefined;
  const isPointerOnPrices = pointerTop !== null && pointerTop <= priceHeight;

  const tagTops = lines.map((line) =>
    heldTopOf(extent, line.price, priceHeight)
  );
  if (showsLastPrice) {
    tagTops.push(lastTop);
  }
  const freeTicks = ticks.filter((tick) => !isUnderTag(tick.top, tagTops));

  const isAtEnd = shownWindow.hiddenAfter === 0;
  const isClosest = shownWindow.count <= Math.min(MIN_VISIBLE, length);
  const isWidest = shownWindow.count >= length;
  const isSpoken = isReading && isReadingByKeys;
  let spoken = '';
  if (isSpoken && shown) {
    spoken = spokenOf(shown, decimals);
  }

  function changeWindow(change: (current: ChartWindow) => ChartWindow) {
    setWantedWindow((wanted) => {
      const current = boundedWindow(wanted, length);
      return change(current);
    });
  }

  function zoom(factor: number, anchor: number) {
    changeWindow((current) => zoomedWindow(current, length, factor, anchor));
  }

  function goToLatest() {
    changeWindow((current) => ({ hiddenAfter: 0, count: current.count }));
  }

  const turnWheel = useEffectEvent((event: WheelEvent) => {
    const { deltaX, deltaY } = event;
    const isSideways = Math.abs(deltaX) > Math.abs(deltaY);
    if (isSideways) {
      event.preventDefault();
      const rest = wheelRestRef.current - deltaX / slot;
      const whole = Math.trunc(rest);
      wheelRestRef.current = rest - whole;
      changeWindow((current) => pannedWindow(current, length, whole));
      return;
    }
    const isFocused = document.activeElement === plotRef.current;
    const isPinching = event.ctrlKey || event.metaKey;
    const mayZoom = isFocused || isPinching;
    if (!mayZoom) {
      return;
    }
    event.preventDefault();
    const anchor = clamped(event.offsetX / width, 0, 1);
    zoom(wheelFactorOf(deltaY), anchor);
  });

  // NOTE: React listens to the wheel passively, so only a native listener can stop the page scroll.
  useEffect(() => {
    const plot = plotRef.current;
    if (!plot) {
      return;
    }
    function takeWheel(event: WheelEvent) {
      turnWheel(event);
    }
    plot.addEventListener('wheel', takeWheel, { passive: false });
    return () => plot.removeEventListener('wheel', takeWheel);
  }, []);

  useEffect(() => {
    const plot = plotRef.current;
    if (!plot) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      setMeasuredWidth(entry.contentRect.width);
    });
    observer.observe(plot);
    return () => observer.disconnect();
  }, []);

  function press(event: PointerEvent<HTMLElement>) {
    const isPrimary = event.button === 0;
    if (!isPrimary) {
      return;
    }
    capturePointer(event);
    setPan({ fromX: event.clientX, window: shownWindow });
  }

  function point(event: PointerEvent<HTMLElement>) {
    const { offsetX, offsetY } = event.nativeEvent;
    const lastPlace = Math.max(visible.length - 1, 0);
    const place = clamped(Math.floor(offsetX / slot), 0, lastPlace);
    setIsReadingByKeys(false);
    setReading(first + place);
    setPointerTop(offsetY);
    if (!pan) {
      return;
    }
    const moved = event.clientX - pan.fromX;
    const candlesMoved = Math.round(moved / slot);
    const next = pannedWindow(pan.window, length, candlesMoved);
    setWantedWindow(next);
  }

  function leave(event: PointerEvent<HTMLElement>) {
    const isMouse = event.pointerType === 'mouse';
    if (!isMouse) {
      return;
    }
    setReading(null);
    setPointerTop(null);
  }

  function blur() {
    setIsReadingByKeys(false);
    setReading(null);
  }

  function pressKey(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      blur();
      return;
    }
    const factor = zoomOfKey(event.key);
    if (factor !== undefined) {
      event.preventDefault();
      zoom(factor, 0.5);
      return;
    }
    let current = Math.max(length - shownWindow.hiddenAfter - 1, 0);
    if (isReading) {
      current = readIndex;
    }
    const next = steppedIndexOf(event.key, current, lastIndex);
    if (next === undefined) {
      return;
    }
    event.preventDefault();
    setPointerTop(null);
    setIsReadingByKeys(true);
    setReading(next);
    changeWindow((current) => revealingWindow(current, length, next));
  }

  return (
    <div
      data-slot='candle-chart'
      className={cn('@container flex w-full min-w-0 flex-col gap-2', className)}
    >
      <div className='flex items-start justify-between gap-3'>
        <div className='flex min-h-10 min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 text-xs tabular-nums'>
          {shown && (
            <>
              <span className='font-medium'>{shown.label}</span>
              <Reading name='O' value={figureOf(shown.open, decimals)} />
              <Reading name='H' value={figureOf(shown.high, decimals)} />
              <Reading name='L' value={figureOf(shown.low, decimals)} />
              <Reading name='C' value={figureOf(shown.close, decimals)} />
              <TrendText value={percentChangeOf(shown.open, shown.close)} />
              {showsVolume && (
                <Reading name='Vol' value={compactOf(shown.volume)} />
              )}
            </>
          )}
          {averages.map((period, index) => {
            const average = averageAt(candles, readIndex, period);
            if (average === undefined) {
              return null;
            }
            const backgroundColor =
              AVERAGE_COLORS[index % AVERAGE_COLORS.length];
            return (
              <span key={period} className='inline-flex items-center gap-1'>
                <span
                  aria-hidden='true'
                  className='size-1.5 rounded-full'
                  style={{ backgroundColor }}
                />
                <span className='text-muted-foreground'>{`MA ${period}`}</span>
                <span>{figureOf(average, decimals)}</span>
              </span>
            );
          })}
        </div>
        <div className='flex shrink-0 items-center gap-0.5'>
          <Button
            variant='ghost'
            size='icon-sm'
            disabled={isWidest}
            aria-label='Zoom out'
            onClick={() => zoom(ZOOM_OUT, 0.5)}
          >
            <ZoomOutIcon />
          </Button>
          <Button
            variant='ghost'
            size='icon-sm'
            disabled={isClosest}
            aria-label='Zoom in'
            onClick={() => zoom(ZOOM_IN, 0.5)}
          >
            <ZoomInIcon />
          </Button>
          <Button
            variant='ghost'
            size='icon-sm'
            disabled={isAtEnd}
            aria-label='Go to the latest candle'
            onClick={goToLatest}
          >
            <ChevronsRightIcon />
          </Button>
        </div>
      </div>
      <div
        className='relative w-full'
        style={{ height: height + TIME_AXIS_HEIGHT }}
      >
        <div
          ref={plotRef}
          role='group'
          tabIndex={0}
          data-grab='plot'
          data-panning={panningOf(pan)}
          aria-label={summaryOf(label)}
          className={PLOT}
          style={{ height }}
          onPointerDown={press}
          onPointerMove={point}
          onPointerUp={() => setPan(null)}
          onPointerCancel={() => setPan(null)}
          onPointerLeave={leave}
          onKeyDown={pressKey}
          onBlur={blur}
        >
          <CandleLayer
            candles={candles}
            shownWindow={shownWindow}
            extent={extent}
            frame={frame}
            averages={averages}
            tickTops={tickTops}
          />
          {isReading && (
            <span
              aria-hidden='true'
              className='border-foreground/30 pointer-events-none absolute inset-y-0 left-0 border-l border-dashed'
              style={movedAcross(guideLeft)}
            />
          )}
          {pointerTop !== null && (
            <span
              aria-hidden='true'
              className='border-foreground/30 pointer-events-none absolute inset-x-0 top-0 border-t border-dashed'
              style={movedDown(pointerTop)}
            />
          )}
        </div>
        <div
          className='pointer-events-none absolute top-0 right-14 left-0'
          style={{ height: priceHeight }}
        >
          {isLastPriceShown && (
            <span
              aria-hidden='true'
              className={cn(
                'absolute inset-x-0 top-0 border-t border-dotted',
                LINE_BORDERS[lastTone]
              )}
              style={movedDown(lastTop)}
            />
          )}
          {lines.map((line) => (
            <LineRow
              key={line.id}
              line={line}
              extent={extent}
              height={priceHeight}
              decimals={decimals}
              step={lineStep}
              onMove={onLineMove}
              onHold={setLineHold}
            />
          ))}
        </div>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-y-0 right-0 w-14'
        >
          {freeTicks.map((tick, index) => (
            <span
              key={index}
              className={cn(AXIS_LABEL, 'top-0 right-1')}
              style={centeredDown(tick.top)}
            >
              {tick.text}
            </span>
          ))}
          {isLastPriceShown && (
            <AxisTag top={lastTop} tone={lastTone}>
              {figureOf(last.close, decimals)}
            </AxisTag>
          )}
          {lines.map((line) => (
            <AxisTag
              key={line.id}
              top={heldTopOf(extent, line.price, priceHeight)}
              tone={line.tone ?? 'neutral'}
            >
              {figureOf(line.price, decimals)}
            </AxisTag>
          ))}
          {isPointerOnPrices && (
            <AxisTag top={pointerTop} tone='neutral'>
              {figureOf(priceAt(extent, pointerTop, priceHeight), decimals)}
            </AxisTag>
          )}
        </div>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute right-14 bottom-0 left-0 h-4'
        >
          {timeMarks.map((mark) => (
            <span
              key={mark.index}
              className={cn(AXIS_LABEL, 'top-0 left-0 whitespace-nowrap')}
              style={centeredAcross(mark.left)}
            >
              {mark.text}
            </span>
          ))}
          {isReading && shown && (
            <span
              className='bg-foreground text-background absolute top-0 left-0 rounded-sm px-1 text-[11px] leading-4 font-medium whitespace-nowrap tabular-nums'
              style={centeredAcross(timeTagLeft)}
            >
              {shown.label}
            </span>
          )}
        </div>
      </div>
      <LiveRegion message={spoken} />
    </div>
  );
}

export {
  CandleChart,
  averageAt,
  type Candle,
  type CandleChartProps,
  type LineMove,
  type LineTone,
  type PriceLine,
};
