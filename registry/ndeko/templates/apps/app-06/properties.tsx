import {
  CopyPlusIcon,
  MoveIcon,
  TrashIcon,
  UnlockIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button, buttonVariants } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { Input } from '@/registry/ndeko/ui/input';

import { holdTyping } from './dom';
import { NumberInput, PaintField, RangeField } from './fields';
import {
  align,
  deleteSelected,
  duplicate,
  onlySelectedOf,
  restack,
  setLook,
  toggle,
  type Edge,
  type Field,
  type Shape,
} from './model';
import type { Store } from './store';

const FIELDS: readonly Field[] = ['x', 'y', 'width', 'height'];

const EDGES: readonly { edge: Edge; name: string }[] = [
  { edge: 'left', name: 'Left of the page' },
  { edge: 'middle', name: 'Middle, side to side' },
  { edge: 'right', name: 'Right of the page' },
  { edge: 'top', name: 'Top of the page' },
  { edge: 'centre', name: 'Middle, top to bottom' },
  { edge: 'bottom', name: 'Bottom of the page' },
];

type ActionsProps = {
  store: Store;
  canRestack: boolean;
};

function ArrangeMenu({ store, canRestack }: ActionsProps) {
  const { act } = store;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          buttonVariants({ variant: 'outline', size: 'sm' }),
          'flex-1'
        )}
      >
        <MoveIcon />
        Arrange
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-56'>
        {EDGES.map(({ edge, name }) => (
          <DropdownMenuItem
            key={edge}
            onClick={() => act((studio) => align(studio, edge))}
          >
            {name}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={!canRestack}
          onClick={() => act((studio) => restack(studio, true))}
        >
          Bring forward
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!canRestack}
          onClick={() => act((studio) => restack(studio, false))}
        >
          Send backward
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Actions({ store, canRestack }: ActionsProps) {
  const { act } = store;

  return (
    <div className='flex items-center gap-1.5'>
      <ArrangeMenu store={store} canRestack={canRestack} />
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Duplicate'
        onClick={() => act(duplicate)}
      >
        <CopyPlusIcon />
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Delete'
        onClick={() => act(deleteSelected)}
      >
        <TrashIcon />
      </Button>
    </div>
  );
}

type ShapeFieldsProps = {
  store: Store;
  shape: Shape;
};

function LockedNote({ store, shape }: ShapeFieldsProps) {
  return (
    <>
      <p className='text-muted-foreground text-[13px] text-balance'>
        This layer is locked, so it stays where it is.
      </p>
      <Button
        variant='outline'
        size='sm'
        onClick={() =>
          store.act((studio) => toggle(studio, shape.id, 'isLocked'))
        }
      >
        <UnlockIcon />
        Unlock layer
      </Button>
    </>
  );
}

function ShapeFields({ store, shape }: ShapeFieldsProps) {
  const { act } = store;
  const roundest = Math.min(shape.width, shape.height) / 2;

  return (
    <>
      <Actions store={store} canRestack />
      <div className='flex flex-col gap-1.5'>
        {FIELDS.map((field) => (
          <NumberInput
            key={field}
            store={store}
            field={field}
            value={shape[field]}
          />
        ))}
      </div>
      {shape.kind === 'text' && (
        <label className='flex flex-col gap-1.5'>
          <span className='text-muted-foreground text-xs'>Words</span>
          <Input
            className='h-8'
            value={shape.text}
            onValueChange={(text) =>
              act((studio) => setLook(studio, 'text', text))
            }
            onKeyDown={holdTyping}
          />
        </label>
      )}
      <PaintField store={store} chosen={shape.paint} />
      <RangeField
        label='Opacity'
        value={shape.opacity}
        max={100}
        unit='%'
        onChange={(opacity) =>
          act((studio) => setLook(studio, 'opacity', opacity))
        }
      />
      {shape.kind === 'rectangle' && (
        <RangeField
          label='Corner radius'
          value={Math.min(shape.radius, roundest)}
          max={roundest}
          unit=' px'
          onChange={(radius) =>
            act((studio) => setLook(studio, 'radius', radius))
          }
        />
      )}
    </>
  );
}

function OneShape({ store, shape }: ShapeFieldsProps) {
  return (
    <>
      <Input
        aria-label='Layer name'
        className='h-8 shrink-0 font-medium'
        value={shape.name}
        onValueChange={(name) =>
          store.act((studio) => setLook(studio, 'name', name))
        }
        onKeyDown={holdTyping}
      />
      {shape.isLocked && <LockedNote store={store} shape={shape} />}
      {!shape.isLocked && <ShapeFields store={store} shape={shape} />}
    </>
  );
}

function Selection({ store }: { store: Store }) {
  const { studio } = store;
  const only = onlySelectedOf(studio);
  const count = studio.selected.length;
  if (only) {
    return <OneShape store={store} shape={only} />;
  }
  if (count > 1) {
    return (
      <>
        <h2 className='text-[13px] font-medium'>
          {countOf(count, 'layer selected', 'layers selected')}
        </h2>
        <Actions store={store} canRestack={false} />
        <PaintField store={store} />
      </>
    );
  }
  return (
    <>
      <h2 className='text-[13px] font-medium'>Nothing selected</h2>
      <p className='text-muted-foreground text-[13px] text-balance'>
        Choose a layer to change its place, colour and opacity. Hold Shift to
        choose several.
      </p>
    </>
  );
}

export function Properties({ store }: { store: Store }) {
  return (
    <div className='flex min-h-0 w-full flex-1 flex-col gap-4 overflow-y-auto p-1'>
      <Selection store={store} />
    </div>
  );
}
