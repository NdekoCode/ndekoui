import { CornerTiles, TRAY, TRAY_CELL } from '@/app/_site/tray';
import { LockIcon, NetworkIcon, type Icon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

type ValuePoint = {
  title: string;
  body: string;
  Glyph: Icon;
};

const POINTS: ValuePoint[] = [
  {
    title: 'Works where you already build',
    body: 'One address for every client on this page, from a terminal agent to an app builder. The same tools answer everywhere, so what your agent learns in Cursor holds in Claude.',
    Glyph: NetworkIcon,
  },
  {
    title: 'Read-only: it never changes your project',
    body: 'The server answers with names, source and commands, and holds no key to your files or accounts. Files change only when your agent runs the shadcn command, the same way they would if you ran it.',
    Glyph: LockIcon,
  },
];

export function ValuePoints() {
  return (
    <ul
      aria-label='Why connect it'
      className={cn(TRAY, 'grid gap-1.5 md:grid-cols-2')}
    >
      {POINTS.map((point) => (
        <li
          key={point.title}
          className={cn(TRAY_CELL, 'flex flex-col gap-1.5 p-5 pb-36')}
        >
          <h2 className='text-base font-medium'>{point.title}</h2>
          <p className='text-muted-foreground max-w-md text-sm text-pretty'>
            {point.body}
          </p>
          <CornerTiles Icon={point.Glyph} />
        </li>
      ))}
    </ul>
  );
}
