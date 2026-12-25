import {
  CircleIcon,
  MousePointerIcon,
  SquareIcon,
  TriangleIcon,
  TypeIcon,
  ZoomInIcon,
  ZoomOutIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';

import { KIND_NAMES, zoomBy, type Tool } from './model';
import type { Store } from './store';

const DOCK =
  'pointer-events-auto bg-popover hairline-ring ring-border flex items-center gap-0.5 rounded-full p-1 shadow-lg shadow-black/8';

const TOOL =
  'text-muted-foreground aria-pressed:bg-primary/10 aria-pressed:text-primary-ink rounded-full';

const TOOLS: readonly { tool: Tool; name: string; shortcut: string }[] = [
  { tool: 'select', name: 'Select', shortcut: 'V' },
  { tool: 'rectangle', name: KIND_NAMES.rectangle, shortcut: 'R' },
  { tool: 'ellipse', name: KIND_NAMES.ellipse, shortcut: 'O' },
  { tool: 'triangle', name: KIND_NAMES.triangle, shortcut: 'G' },
  { tool: 'text', name: KIND_NAMES.text, shortcut: 'T' },
];

export const TOOL_ICONS: Record<Tool, Icon> = {
  select: MousePointerIcon,
  rectangle: SquareIcon,
  ellipse: CircleIcon,
  triangle: TriangleIcon,
  text: TypeIcon,
};

export function ToolDock({ store }: { store: Store }) {
  const { studio, act } = store;
  const percent = Math.round(studio.zoom * 100);

  return (
    <div className='pointer-events-none absolute inset-x-0 bottom-3 z-10 flex flex-wrap justify-center gap-2 px-3'>
      <div role='toolbar' aria-label='Tools' className={DOCK}>
        {TOOLS.map(({ tool, name, shortcut }) => {
          const ToolIcon = TOOL_ICONS[tool];
          return (
            <Button
              key={tool}
              variant='ghost'
              size='icon'
              className={TOOL}
              title={`${name} (${shortcut})`}
              aria-label={name}
              aria-keyshortcuts={shortcut}
              aria-pressed={studio.tool === tool}
              onClick={() => act((studio) => ({ ...studio, tool }))}
            >
              <ToolIcon />
            </Button>
          );
        })}
      </div>
      <div role='group' aria-label='Zoom' className={DOCK}>
        <Button
          variant='ghost'
          size='icon'
          className={TOOL}
          aria-label='Zoom out'
          onClick={() => act((studio) => zoomBy(studio, false))}
        >
          <ZoomOutIcon />
        </Button>
        <button
          type='button'
          title='Fit the page'
          aria-label={`${percent} percent. Fit the page`}
          className='hover:bg-foreground/[0.05] focus-visible:ring-ring/40 h-9 w-14 cursor-pointer rounded-full text-[13px] tabular-nums transition-colors duration-150 outline-none focus-visible:ring-[3px]'
          onClick={() => act((studio) => ({ ...studio, isFitted: true }))}
        >
          {`${percent}%`}
        </button>
        <Button
          variant='ghost'
          size='icon'
          className={TOOL}
          aria-label='Zoom in'
          onClick={() => act((studio) => zoomBy(studio, true))}
        >
          <ZoomInIcon />
        </Button>
      </div>
    </div>
  );
}
