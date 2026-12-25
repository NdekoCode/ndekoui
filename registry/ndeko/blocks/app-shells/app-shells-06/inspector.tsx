'use client';

import { Field as FieldPrimitive } from '@base-ui/react/field';
import { useId } from 'react';

import {
  ArrowDownIcon,
  ArrowUpIcon,
  MousePointerClickIcon,
  Trash2Icon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Segments } from '@/registry/ndeko/ui/segments';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
} from '@/registry/ndeko/ui/sidebar';
import { Switch } from '@/registry/ndeko/ui/switch';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import {
  ALIGNS,
  canMove,
  changeLook,
  changeText,
  moveLayer,
  removeLayer,
  SCALES,
  selectedLayerOf,
  toggleVisible,
  type EditorProps,
  type Layer,
} from './model';

type LayerFormProps = EditorProps & {
  layer: Layer;
};

function LayerForm({ layer, editor, setEditor }: LayerFormProps) {
  const switchId = useId();

  return (
    <div className='flex flex-col gap-5 px-4 pb-4'>
      <Field className='gap-0'>
        <FieldLabel className='mb-1.5'>Words on screen</FieldLabel>
        <FieldPrimitive.Control
          render={<Textarea rows={3} />}
          aria-label='Words on screen'
          value={layer.text}
          onValueChange={(text) => setEditor((now) => changeText(now, text))}
        />
      </Field>
      <div className='flex flex-col gap-1.5'>
        <p className='text-[13px] font-medium'>Size</p>
        <Segments
          label='Size'
          value={layer.scale}
          segments={SCALES}
          onValueChange={(scale) =>
            setEditor((now) => changeLook(now, { scale }))
          }
        />
      </div>
      <div className='flex flex-col gap-1.5'>
        <p className='text-[13px] font-medium'>Alignment</p>
        <Segments
          label='Alignment'
          value={layer.align}
          segments={ALIGNS}
          onValueChange={(align) =>
            setEditor((now) => changeLook(now, { align }))
          }
        />
      </div>
      <div className='flex items-center justify-between gap-3'>
        <label htmlFor={switchId} className='text-[13px] font-medium'>
          Shown on screen
        </label>
        <Switch
          id={switchId}
          checked={layer.isVisible}
          onCheckedChange={() =>
            setEditor((now) => toggleVisible(now, layer.id))
          }
        />
      </div>
      <div className='flex items-center gap-1'>
        <Button
          variant='outline'
          size='icon-sm'
          disabled={!canMove(editor, -1)}
          aria-label='Move the layer up'
          onClick={() => setEditor((now) => moveLayer(now, -1))}
        >
          <ArrowUpIcon />
        </Button>
        <Button
          variant='outline'
          size='icon-sm'
          disabled={!canMove(editor, 1)}
          aria-label='Move the layer down'
          onClick={() => setEditor((now) => moveLayer(now, 1))}
        >
          <ArrowDownIcon />
        </Button>
        <Button
          variant='ghost'
          size='sm'
          onClick={() => setEditor(removeLayer)}
          className='text-destructive-ink ml-auto'
        >
          <Trash2Icon />
          Remove layer
        </Button>
      </div>
    </div>
  );
}

export function Inspector({ editor, setEditor }: EditorProps) {
  const layer = selectedLayerOf(editor);

  return (
    <Sidebar side='right' label='Inspector' width='17rem'>
      <SidebarHeader>
        <p className='flex h-8 items-center px-2 text-sm font-semibold'>
          Inspector
        </p>
      </SidebarHeader>
      <SidebarContent>
        {layer && (
          <LayerForm layer={layer} editor={editor} setEditor={setEditor} />
        )}
        {!layer && (
          <EmptyState
            icon={<MousePointerClickIcon />}
            title='No layer selected'
            description='Pick a layer on the screen to change it here.'
          />
        )}
      </SidebarContent>
    </Sidebar>
  );
}
