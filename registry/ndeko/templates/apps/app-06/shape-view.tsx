import { PAINTS } from './data';
import { pointsOf, type Shape } from './model';

const BASELINE = 0.8;

const CLEAR = { fill: 'transparent' };

export function ShapeView({ shape }: { shape: Shape }) {
  const { kind, x, y, width, height } = shape;
  const style = {
    fill: PAINTS[shape.paint].value,
    opacity: shape.opacity / 100,
  };
  if (kind === 'rectangle') {
    return (
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={shape.radius}
        style={style}
      />
    );
  }
  if (kind === 'ellipse') {
    return (
      <ellipse
        cx={x + width / 2}
        cy={y + height / 2}
        rx={width / 2}
        ry={height / 2}
        style={style}
      />
    );
  }
  if (kind === 'triangle') {
    return <polygon points={pointsOf(shape)} style={style} />;
  }
  return (
    <>
      <rect x={x} y={y} width={width} height={height} style={CLEAR} />
      <text
        x={x}
        y={y + height * BASELINE}
        className='font-semibold select-none'
        style={{ ...style, fontSize: `${height}px` }}
      >
        {shape.text}
      </text>
    </>
  );
}
