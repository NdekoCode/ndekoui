'use client';

import { cn } from '@/registry/ndeko/lib/utils';

import {
  screenOf,
  selectLayer,
  type Align,
  type EditorProps,
  type Layer,
  type Scale,
} from './model';

const SCREEN =
  'bg-card hairline-ring ring-border @container/screen mx-auto flex aspect-video w-full max-w-3xl flex-col justify-center gap-1 rounded-xl p-[5%] shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const LAYER =
  'focus-visible:ring-ring/25 w-full cursor-pointer rounded-md px-2 py-1 outline-none transition-[background-color,box-shadow] duration-150 focus-visible:ring-[3px]';

const SCALE_LOOK: Record<Scale, string> = {
  small: 'text-xs @lg/screen:text-sm',
  medium: 'text-sm @lg/screen:text-xl',
  large: 'text-xl font-semibold text-balance @lg/screen:text-4xl',
};

const ALIGN_LOOK: Record<Align, string> = {
  start: 'text-left',
  middle: 'text-center',
  end: 'text-right',
};

function selectionLookOf(isSelected: boolean) {
  if (isSelected) {
    return 'ring-primary bg-primary/5 ring-2';
  }
  return 'hover:bg-foreground/[0.04]';
}

type StageLayerProps = {
  layer: Layer;
  isSelected: boolean;
  onSelect: () => void;
};

function StageLayer({ layer, isSelected, onSelect }: StageLayerProps) {
  return (
    <button
      type='button'
      aria-pressed={isSelected}
      onClick={onSelect}
      className={cn(
        LAYER,
        SCALE_LOOK[layer.scale],
        ALIGN_LOOK[layer.align],
        selectionLookOf(isSelected)
      )}
    >
      {layer.text}
    </button>
  );
}

export function Stage({ editor, setEditor }: EditorProps) {
  const screen = screenOf(editor);
  const shown = screen.layers.filter((layer) => layer.isVisible);
  const isEmpty = shown.length === 0;

  return (
    <div
      role='group'
      aria-label={`Preview of ${screen.name}`}
      className={SCREEN}
    >
      {shown.map((layer) => (
        <StageLayer
          key={layer.id}
          layer={layer}
          isSelected={editor.selected === layer.id}
          onSelect={() => setEditor((now) => selectLayer(now, layer.id))}
        />
      ))}
      {isEmpty && (
        <p className='text-muted-foreground text-center text-[13px] text-balance'>
          This screen is blank. Show a layer or add one from the list.
        </p>
      )}
    </div>
  );
}
