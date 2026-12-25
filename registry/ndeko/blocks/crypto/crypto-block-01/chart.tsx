import { cn } from '@/registry/ndeko/lib/utils';

const VIEW_WIDTH = 100;

const VIEW_HEIGHT = 40;

const INSET = 3;

const CHART = 'block w-full overflow-visible';

const LINE =
  'stroke-primary fill-none stroke-[1.75] [stroke-linecap:round] [stroke-linejoin:round]';

const AREA = 'fill-primary/10 stroke-none';

function linePathOf(values: readonly number[]) {
  const low = Math.min(...values);
  const high = Math.max(...values);
  const span = Math.max(high - low, Number.EPSILON);
  const drawnHeight = VIEW_HEIGHT - 2 * INSET;
  const lastIndex = Math.max(values.length - 1, 1);
  const points = values.map((value, index) => {
    const x = (index / lastIndex) * VIEW_WIDTH;
    const share = (value - low) / span;
    const y = VIEW_HEIGHT - INSET - share * drawnHeight;
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  });
  return `M${points.join('L')}`;
}

type TrendChartProps = {
  values: readonly number[];
  label: string;
  className?: string;
};

export function TrendChart({ values, label, className }: TrendChartProps) {
  const line = linePathOf(values);
  const area = `${line}L${VIEW_WIDTH} ${VIEW_HEIGHT}L0 ${VIEW_HEIGHT}Z`;

  return (
    <svg
      role='img'
      aria-label={label}
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      preserveAspectRatio='none'
      className={cn(CHART, className)}
    >
      <path d={area} className={AREA} />
      <path d={line} vectorEffect='non-scaling-stroke' className={LINE} />
    </svg>
  );
}
