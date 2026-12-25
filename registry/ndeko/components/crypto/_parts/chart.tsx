import { cn } from '@/registry/ndeko/lib/utils';

const VIEW_WIDTH = 100;

const VIEW_HEIGHT = 40;

const INSET = 3;

function commandOf(index: number) {
  if (index === 0) {
    return 'M';
  }
  return 'L';
}

export function linePathOf(values: readonly number[]) {
  const low = Math.min(...values);
  const high = Math.max(...values);
  const span = Math.max(high - low, Number.EPSILON);
  const drawnHeight = VIEW_HEIGHT - 2 * INSET;
  const last = Math.max(values.length - 1, 1);
  const points = values.map((value, index) => {
    const x = (index / last) * VIEW_WIDTH;
    const share = (value - low) / span;
    const y = VIEW_HEIGHT - INSET - share * drawnHeight;
    return `${commandOf(index)}${x.toFixed(2)} ${y.toFixed(2)}`;
  });
  return points.join('');
}

export function areaPathOf(values: readonly number[]) {
  const line = linePathOf(values);
  return `${line}L${VIEW_WIDTH} ${VIEW_HEIGHT}L0 ${VIEW_HEIGHT}Z`;
}

const CHART = 'block w-full overflow-visible';

const LINE =
  'stroke-primary fill-none stroke-[1.75] [stroke-linecap:round] [stroke-linejoin:round]';

const AREA = 'fill-primary/10 stroke-none';

type TrendChartProps = {
  values: readonly number[];
  label: string;
  className?: string;
};

export function TrendChart({ values, label, className }: TrendChartProps) {
  return (
    <svg
      role='img'
      aria-label={label}
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      preserveAspectRatio='none'
      className={cn(CHART, className)}
    >
      <path d={areaPathOf(values)} className={AREA} />
      <path
        d={linePathOf(values)}
        vectorEffect='non-scaling-stroke'
        className={LINE}
      />
    </svg>
  );
}
