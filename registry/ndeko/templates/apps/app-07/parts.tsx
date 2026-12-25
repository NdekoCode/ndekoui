'use client';

import { toast } from 'sonner';

import {
  FileSpreadsheetIcon,
  FileTextIcon,
  FolderIcon,
  ImageIcon,
  MusicIcon,
  VideoIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';

import { focusLater } from './dom';
import {
  deletedWith,
  deleteItems,
  KIND_COLOR,
  movedTo,
  moveTo,
  nameOf,
  restore,
  type FileItem,
  type Kind,
} from './model';
import type { Store } from './store';

const PICTURE =
  'relative grid place-items-center overflow-hidden rounded-lg bg-[color-mix(in_oklab,var(--kind)_12%,var(--card))] text-[var(--kind)]';

export const KIND_ICON: Record<Kind, Icon> = {
  folder: FolderIcon,
  image: ImageIcon,
  document: FileTextIcon,
  sheet: FileSpreadsheetIcon,
  audio: MusicIcon,
  video: VideoIcon,
};

export function kindStyleOf(kind: Kind) {
  return { '--kind': KIND_COLOR[kind] } as React.CSSProperties;
}

function offerUndo(store: Store, title: string, items: FileItem[]) {
  function undo() {
    store.act((cabinet) => restore(cabinet, items));
  }

  toast(title, { action: { label: 'Undo', onClick: undo } });
}

export function deleteWithUndo(store: Store, ids: number[]) {
  if (ids.length === 0) {
    return;
  }
  const gone = deletedWith(store.cabinet, ids);
  store.act((cabinet) => deleteItems(cabinet, ids));
  offerUndo(store, `${countOf(ids.length, 'item')} deleted`, gone);
  focusLater('[data-file]');
}

export function moveWithUndo(store: Store, folder: number) {
  const origins = movedTo(store.cabinet, folder);
  store.act((cabinet) => moveTo(cabinet, folder));
  if (origins.length === 0) {
    return;
  }
  const items = countOf(origins.length, 'item');
  const name = nameOf(store.cabinet, folder);
  offerUndo(store, `${items} moved to ${name}`, origins);
}

type PictureProps = {
  item: FileItem;
  className: string;
};

export function Picture({ item, className }: PictureProps) {
  const KindIcon = KIND_ICON[item.kind];
  const isImage = item.kind === 'image';

  return (
    <span
      aria-hidden='true'
      className={cn(PICTURE, className)}
      style={kindStyleOf(item.kind)}
    >
      {isImage && (
        <MeshTile
          seed={`file-${item.id}`}
          className='absolute inset-0 size-full'
        />
      )}
      {!isImage && <KindIcon />}
    </span>
  );
}
