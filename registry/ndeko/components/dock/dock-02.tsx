'use client';

import { useId, useState, type KeyboardEvent, type PointerEvent } from 'react';

import {
  CircleIcon,
  MousePointerIcon,
  SquareIcon,
  StickyNoteIcon,
  Trash2Icon,
  TypeIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Kbd } from '@/registry/ndeko/ui/kbd';
import { focusOn } from '@/registry/ndeko/ui/page-moves';

const CELL_PX = 36;

const NUDGE_PX = 8;

const SELECT = 0;

const BOARD =
  'bg-card hairline-ring ring-border focus-visible:ring-ring/50 relative h-96 w-full touch-manipulation overflow-hidden rounded-xl outline-none';

const DOCK =
  'surface-raised absolute inset-x-0 bottom-3 mx-auto flex w-fit max-w-[calc(100%-1rem)] items-center gap-1 rounded-full p-1';

const TOOL =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/40 aria-checked:text-primary-foreground relative z-10 flex size-9 cursor-pointer items-center justify-center rounded-full outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:size-4';

const THUMB =
  'bg-primary absolute top-0 left-0 size-9 rounded-full transition-transform duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const SHAPE =
  'absolute flex items-center justify-center transition-[opacity,scale] duration-200 ease-(--ease-out-strong) starting:scale-75 starting:opacity-0 motion-reduce:transition-opacity';

const TOOLS = [
  {
    key: 'v',
    name: 'Select',
    icon: MousePointerIcon,
    size: { width: 0.0, height: 0.0 },
    look: '',
  },
  {
    key: 'r',
    name: 'Rectangle',
    icon: SquareIcon,
    size: { width: 112.0, height: 72.0 },
    look: 'bg-chart-1/15 hairline-ring ring-chart-1/50 rounded-lg',
  },
  {
    key: 'o',
    name: 'Ellipse',
    icon: CircleIcon,
    size: { width: 80.0, height: 80.0 },
    look: 'bg-chart-2/15 hairline-ring ring-chart-2/50 rounded-full',
  },
  {
    key: 't',
    name: 'Text',
    icon: TypeIcon,
    size: { width: 96.0, height: 28.0 },
    look: 'text-sm font-medium',
  },
  {
    key: 'n',
    name: 'Note',
    icon: StickyNoteIcon,
    size: { width: 96.0, height: 96.0 },
    look: 'bg-chart-3/15 hairline-ring ring-chart-3/40 rounded-md p-2 text-xs',
  },
];

type Shape = { id: number; tool: number; x: number; y: number };

type Board = {
  tool: number;
  shapes: readonly Shape[];
  picked: number | null;
  nextId: number;
};

const FIRST_BOARD: Board = {
  tool: 1,
  shapes: [
    { id: 1, tool: 1, x: 120, y: 90 },
    { id: 2, tool: 4, x: 230, y: 170 },
  ],
  picked: null,
  nextId: 3,
};

function placedOf(board: Board, x: number, y: number): Board {
  const { tool, shapes, nextId } = board;
  if (tool === SELECT) {
    return { ...board, picked: null };
  }
  const shape = { id: nextId, tool, x, y };
  return {
    ...board,
    shapes: [...shapes, shape],
    picked: shape.id,
    nextId: nextId + 1,
  };
}

function withoutPicked(board: Board): Board {
  const shapes = board.shapes.filter((shape) => shape.id !== board.picked);
  return { ...board, shapes, picked: null };
}

function nudgedOf(board: Board, x: number, y: number): Board | null {
  if (board.picked === null) {
    return null;
  }
  const shapes = board.shapes.map((shape) => {
    if (shape.id !== board.picked) {
      return shape;
    }
    return { ...shape, x: shape.x + x, y: shape.y + y };
  });
  return { ...board, shapes };
}

function pressedOf(board: Board, key: string): Board | null {
  const letter = key.toLowerCase();
  const tool = TOOLS.findIndex((candidate) => candidate.key === letter);
  if (tool >= 0) {
    return { ...board, tool };
  }
  switch (key) {
    case 'ArrowLeft':
      return nudgedOf(board, -NUDGE_PX, 0);
    case 'ArrowRight':
      return nudgedOf(board, NUDGE_PX, 0);
    case 'ArrowUp':
      return nudgedOf(board, 0, -NUDGE_PX);
    case 'ArrowDown':
      return nudgedOf(board, 0, NUDGE_PX);
    case 'Backspace':
    case 'Delete':
      return withoutPicked(board);
    case 'Escape':
      return { ...board, picked: null };
    default:
      return null;
  }
}

function hintOf({ shapes, picked, tool }: Board) {
  if (shapes.length === 0) {
    return 'The board is empty. Pick a shape, then press anywhere.';
  }
  if (picked !== null) {
    return 'Arrow keys move the shape, Delete removes it.';
  }
  if (tool === SELECT) {
    return 'Press a shape to pick it.';
  }
  return 'Press anywhere on the board to place it.';
}

function shapeStyleOf(shape: Shape) {
  const { width, height } = TOOLS[shape.tool].size;
  return {
    left: shape.x - width / 2,
    top: shape.y - height / 2,
    width,
    height,
  };
}

function shapeTextOf(tool: number) {
  switch (tool) {
    case 3:
      return 'A title';
    case 4:
      return 'Ask Suri about the crates';
    default:
      return '';
  }
}

export default function Dock02() {
  const boardId = useId();
  const [board, setBoard] = useState(FIRST_BOARD);
  const thumbLeft = board.tool * CELL_PX;

  function pressKey(event: KeyboardEvent) {
    const isCommand = event.metaKey || event.ctrlKey;
    if (isCommand) {
      return;
    }
    const next = pressedOf(board, event.key);
    if (!next) {
      return;
    }
    event.preventDefault();
    setBoard(next);
    const hasRemoved = next.shapes.length < board.shapes.length;
    if (hasRemoved) {
      focusOn(boardId);
    }
  }

  function remove() {
    setBoard(withoutPicked(board));
    focusOn(boardId);
  }

  function place(event: PointerEvent) {
    if (event.button !== 0) {
      return;
    }
    const { offsetX, offsetY } = event.nativeEvent;
    setBoard(placedOf(board, offsetX, offsetY));
  }

  return (
    <section
      aria-label='Drawing board'
      className='flex w-full max-w-2xl flex-col gap-2'
      onKeyDown={pressKey}
    >
      <div
        id={boardId}
        tabIndex={0}
        role='group'
        aria-label='Board, letters choose a tool'
        className={BOARD}
        onPointerDown={place}
      >
        {board.shapes.map((shape) => {
          const tool = TOOLS[shape.tool];
          const isPicked = shape.id === board.picked;
          return (
            <button
              key={shape.id}
              type='button'
              aria-label={tool.name}
              aria-pressed={isPicked}
              className={cn(
                SHAPE,
                tool.look,
                isPicked && 'outline-primary outline-2 outline-offset-2'
              )}
              style={shapeStyleOf(shape)}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() =>
                setBoard({ ...board, tool: SELECT, picked: shape.id })
              }
            >
              <span className='pointer-events-none text-center'>
                {shapeTextOf(shape.tool)}
              </span>
            </button>
          );
        })}
        <div
          className={DOCK}
          onPointerDown={(event) => event.stopPropagation()}
        >
          <div role='radiogroup' aria-label='Tools' className='relative flex'>
            <span
              aria-hidden='true'
              className={THUMB}
              style={{ transform: `translateX(${thumbLeft}px)` }}
            />
            {TOOLS.map(({ name, key, icon: Icon }, index) => (
              <button
                key={key}
                type='button'
                role='radio'
                aria-checked={index === board.tool}
                aria-label={name}
                aria-keyshortcuts={key}
                title={name}
                className={TOOL}
                onClick={() => setBoard({ ...board, tool: index })}
              >
                <Icon />
              </button>
            ))}
          </div>
          <span aria-hidden='true' className='bg-border mx-1 h-5 w-px' />
          <Button
            variant='ghost'
            size='icon'
            aria-label='Delete the picked shape'
            disabled={board.picked === null}
            onClick={remove}
          >
            <Trash2Icon />
          </Button>
        </div>
      </div>
      <div className='text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-xs'>
        <p role='status'>{hintOf(board)}</p>
        <p aria-hidden='true' className='flex items-center gap-1'>
          {TOOLS.map(({ key }) => (
            <Kbd key={key}>{key.toUpperCase()}</Kbd>
          ))}
        </p>
      </div>
    </section>
  );
}
