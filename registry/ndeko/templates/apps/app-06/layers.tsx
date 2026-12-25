import {
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  UnlockIcon,
} from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';

import { isSelected, select, toggle, type Shape } from './model';
import type { Store } from './store';
import { TOOL_ICONS } from './tool-dock';

const ROW =
  'group/layer hover:bg-foreground/[0.04] data-chosen:bg-primary/10 data-chosen:text-primary-ink flex h-8 items-center rounded-md pe-0.5 transition-colors duration-150';

const PICK =
  'focus-visible:ring-ring/40 flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md px-2 text-start text-[13px] outline-none focus-visible:ring-[3px] [&>svg]:size-3.5 [&>svg]:shrink-0 [&>svg]:opacity-70';

const MARK =
  'text-muted-foreground size-7 opacity-0 group-hover/layer:opacity-100 focus-visible:opacity-100 aria-pressed:opacity-100 pointer-coarse:opacity-100';

function nameLookOf(isHidden: boolean) {
  if (isHidden) {
    return 'text-muted-foreground truncate';
  }
  return 'truncate';
}

function LayerRow({ store, shape }: { store: Store; shape: Shape }) {
  const { studio, act } = store;
  const { id, name, isHidden, isLocked } = shape;
  const isChosen = isSelected(studio, id);
  const KindIcon = TOOL_ICONS[shape.kind];

  function pick(event: React.MouseEvent) {
    const adds = event.shiftKey;
    act((studio) => select(studio, id, adds));
  }

  return (
    <li className={ROW} data-chosen={isChosen || undefined}>
      <button
        type='button'
        className={PICK}
        aria-pressed={isChosen}
        onClick={pick}
      >
        <KindIcon />
        <span className={nameLookOf(isHidden)}>{name}</span>
      </button>
      <Button
        variant='ghost'
        size='icon-sm'
        className={MARK}
        aria-label={`Lock ${name}`}
        aria-pressed={isLocked}
        onClick={() => act((studio) => toggle(studio, id, 'isLocked'))}
      >
        {isLocked && <LockIcon />}
        {!isLocked && <UnlockIcon />}
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        className={MARK}
        aria-label={`Hide ${name}`}
        aria-pressed={isHidden}
        onClick={() => act((studio) => toggle(studio, id, 'isHidden'))}
      >
        {isHidden && <EyeOffIcon />}
        {!isHidden && <EyeIcon />}
      </Button>
    </li>
  );
}

export function Layers({ store }: { store: Store }) {
  const { shapes } = store.studio;
  const topFirst = [...shapes].reverse();
  const isEmpty = shapes.length === 0;

  return (
    <div className='flex min-h-0 w-full flex-1 flex-col gap-2'>
      <div className='flex h-8 shrink-0 items-center justify-between px-2'>
        <h2 className='text-[13px] font-medium'>Layers</h2>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {countOf(shapes.length, 'layer')}
        </span>
      </div>
      {isEmpty && (
        <p className='text-muted-foreground px-2 text-[13px] text-balance'>
          The page is empty. Pick a shape below and draw on it.
        </p>
      )}
      {!isEmpty && (
        <ul className='flex min-h-0 flex-1 flex-col gap-px overflow-y-auto'>
          {topFirst.map((shape) => (
            <LayerRow key={shape.id} store={store} shape={shape} />
          ))}
        </ul>
      )}
    </div>
  );
}
