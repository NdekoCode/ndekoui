import {
  ArrowDownRightIcon,
  ArrowUpRightIcon,
  MinusIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

const VIEW_WIDTH = 100;

const DEFAULT_HEIGHT = 28;

const INSET = 3;

const LINE =
  'fill-none stroke-[1.5] [stroke-linecap:round] [stroke-linejoin:round] transition-[stroke] duration-200';

const AREA = 'stroke-none transition-[fill] duration-200';

const TREND =
  'inline-flex items-center gap-0.5 whitespace-nowrap tabular-nums transition-colors duration-150 [&_svg]:size-3 [&_svg]:shrink-0';

const TREND_CHIP = 'rounded-sm px-1.5 py-0.5 text-xs font-medium';

const THOUSAND = 1_000;

const MILLION = 1_000_000;

const BILLION = 1_000_000_000;

const FLAT_BELOW = 0.005;

const EXACT_DECIMALS = 30;

type SparklineTone = 'auto' | 'up' | 'down' | 'neutral' | 'brand';

type ShownTone = Exclude<SparklineTone, 'auto'>;

type Trend = 'up' | 'down' | 'flat';

type SignDisplay = 'negative' | 'exceptZero';

const TREND_INKS: Record<Trend, string> = {
  up: 'text-success-foreground',
  down: 'text-destructive-ink',
  flat: 'text-muted-foreground',
};

const TREND_CHIPS: Record<Trend, string> = {
  up: 'bg-success/10',
  down: 'bg-destructive/10',
  flat: 'bg-foreground/5',
};

const TREND_ICONS = {
  up: ArrowUpRightIcon,
  down: ArrowDownRightIcon,
  flat: MinusIcon,
};

const TREND_TONES: Record<Trend, ShownTone> = {
  up: 'up',
  down: 'down',
  flat: 'neutral',
};

const STROKES: Record<ShownTone, string> = {
  up: 'stroke-success',
  down: 'stroke-destructive',
  brand: 'stroke-primary',
  neutral: 'stroke-foreground/40',
};

const FILLS: Record<ShownTone, string> = {
  up: 'fill-success/10',
  down: 'fill-destructive/10',
  brand: 'fill-primary/10',
  neutral: 'fill-foreground/5',
};

const formatters = new Map<string, Intl.NumberFormat>();

function formatterOf(
  decimals: number,
  signDisplay: SignDisplay,
  style: 'decimal' | 'currency' = 'decimal'
) {
  const key = `${decimals}-${signDisplay}-${style}`;
  const known = formatters.get(key);
  if (known) {
    return known;
  }
  const formatter = new Intl.NumberFormat('en-US', {
    style,
    currency: 'USD',
    signDisplay,
    roundingMode: 'halfEven',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  formatters.set(key, formatter);
  return formatter;
}

// NOTE: the long text holds the exact value of the number, so 1.005 is not rounded up as if it were a half.
function exactOf(value: number) {
  const text = value.toFixed(EXACT_DECIMALS);
  return text as Intl.StringNumericLiteral;
}

function figureOf(value: number, decimals: number) {
  const exact = exactOf(value);
  return formatterOf(decimals, 'negative').format(exact);
}

function moneyOf(value: number) {
  const exact = exactOf(value);
  return formatterOf(2, 'negative', 'currency').format(exact);
}

function signedMoneyOf(value: number) {
  const exact = exactOf(value);
  return formatterOf(2, 'exceptZero', 'currency').format(exact);
}

function signedPercentOf(value: number) {
  const exact = exactOf(value);
  const text = formatterOf(2, 'exceptZero').format(exact);
  return `${text}%`;
}

function scaledOf(value: number, unit: number, suffix: string) {
  const scaled = figureOf(value / unit, 1);
  return `${scaled}${suffix}`;
}

function compactOf(value: number) {
  const size = Math.abs(value);
  if (size >= BILLION) {
    return scaledOf(value, BILLION, 'B');
  }
  if (size >= MILLION) {
    return scaledOf(value, MILLION, 'M');
  }
  if (size >= THOUSAND) {
    return scaledOf(value, THOUSAND, 'K');
  }
  return figureOf(value, 0);
}

function percentChangeOf(from: number, to: number) {
  if (from === 0) {
    return 0;
  }
  const change = to - from;
  return (change / from) * 100;
}

function trendOf(value: number): Trend {
  if (value >= FLAT_BELOW) {
    return 'up';
  }
  if (value <= -FLAT_BELOW) {
    return 'down';
  }
  return 'flat';
}

function trendInkOf(trend: Trend) {
  return TREND_INKS[trend];
}

function directionOf(values: readonly number[]): Trend {
  const first = values.at(0) ?? 0;
  const last = values.at(-1) ?? 0;
  if (last > first) {
    return 'up';
  }
  if (last < first) {
    return 'down';
  }
  return 'flat';
}

function shownToneOf(
  tone: SparklineTone,
  values: readonly number[]
): ShownTone {
  if (tone === 'auto') {
    const direction = directionOf(values);
    return TREND_TONES[direction];
  }
  return tone;
}

function shareOf(value: number, highest: number, span: number) {
  if (span > 0) {
    return (highest - value) / span;
  }
  return 0.5;
}

function commandOf(isFirst: boolean) {
  if (isFirst) {
    return 'M';
  }
  return 'L';
}

function linePathOf(values: readonly number[], height: number) {
  const lowest = Math.min(...values);
  const highest = Math.max(...values);
  const span = highest - lowest;
  const lastIndex = Math.max(values.length - 1, 1);
  const step = VIEW_WIDTH / lastIndex;
  const drawnHeight = height - INSET * 2;
  const points = values.map((value, index) => {
    const x = step * index;
    const y = INSET + shareOf(value, highest, span) * drawnHeight;
    const command = commandOf(index === 0);
    return `${command}${x.toFixed(2)} ${y.toFixed(2)}`;
  });
  return points.join('');
}

function areaPathOf(line: string, height: number) {
  if (line === '') {
    return '';
  }
  return `${line}V${height}H0Z`;
}

type SparklineProps = {
  values: readonly number[];
  label: string;
  tone?: SparklineTone;
  isArea?: boolean;
  height?: number;
  className?: string;
};

function Sparkline({
  values,
  label,
  tone = 'auto',
  isArea = false,
  height = DEFAULT_HEIGHT,
  className,
}: SparklineProps) {
  const shownTone = shownToneOf(tone, values);
  const line = linePathOf(values, height);
  const area = areaPathOf(line, height);

  return (
    <span
      role='img'
      aria-label={label}
      className={cn('relative block w-full', className)}
      style={{ height }}
    >
      <svg
        aria-hidden='true'
        viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
        preserveAspectRatio='none'
        className='absolute inset-0 size-full overflow-visible'
      >
        {isArea && <path d={area} className={cn(AREA, FILLS[shownTone])} />}
        <path
          d={line}
          vectorEffect='non-scaling-stroke'
          className={cn(LINE, STROKES[shownTone])}
        />
      </svg>
    </span>
  );
}

type TrendTextProps = {
  value: number;
  text?: string;
  isChip?: boolean;
  className?: string;
};

function TrendText({ value, text, isChip = false, className }: TrendTextProps) {
  const trend = trendOf(value);
  const Icon = TREND_ICONS[trend];
  const shown = text ?? signedPercentOf(value);

  return (
    <span
      className={cn(
        TREND,
        isChip && TREND_CHIP,
        trendInkOf(trend),
        isChip && TREND_CHIPS[trend],
        className
      )}
    >
      <Icon />
      {shown}
    </span>
  );
}

export {
  Sparkline,
  TrendText,
  compactOf,
  figureOf,
  moneyOf,
  percentChangeOf,
  signedMoneyOf,
  signedPercentOf,
  trendInkOf,
  trendOf,
  type SparklineProps,
  type SparklineTone,
  type Trend,
  type TrendTextProps,
};
