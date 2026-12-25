'use client';

import {
  EyeIcon,
  EyeOffIcon,
  MonitorIcon,
  PlusIcon,
  StickyNoteIcon,
  TextQuoteIcon,
  TypeIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import {
  Sidebar,
  SIDEBAR_ACTION,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/registry/ndeko/ui/sidebar';

import {
  addLayer,
  KIND_LABELS,
  KINDS,
  openScreen,
  screenOf,
  selectLayer,
  toggleVisible,
  type EditorProps,
  type Kind,
  type Layer,
} from './model';

const KIND_ICONS: Record<Kind, Icon> = {
  title: TypeIcon,
  text: TextQuoteIcon,
  note: StickyNoteIcon,
};

function eyeLabelOf(layer: Layer) {
  if (layer.isVisible) {
    return `Hide ${layer.text}`;
  }
  return `Show ${layer.text}`;
}

function textLookOf(isVisible: boolean) {
  if (isVisible) {
    return 'min-w-0 flex-1 truncate';
  }
  return 'text-muted-foreground min-w-0 flex-1 truncate line-through';
}

type LayerItemProps = EditorProps & {
  layer: Layer;
};

function LayerItem({ layer, editor, setEditor }: LayerItemProps) {
  const { id, isVisible } = layer;
  const KindIcon = KIND_ICONS[layer.kind];

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={editor.selected === id}
        onClick={() => setEditor((now) => selectLayer(now, id))}
      >
        <KindIcon />
        <span className={textLookOf(isVisible)}>{layer.text}</span>
      </SidebarMenuButton>
      <SidebarMenuAction
        label={eyeLabelOf(layer)}
        showsOnHover={isVisible}
        onClick={() => setEditor((now) => toggleVisible(now, id))}
      >
        {isVisible && <EyeIcon />}
        {!isVisible && <EyeOffIcon />}
      </SidebarMenuAction>
    </SidebarMenuItem>
  );
}

type AddItemProps = {
  kind: Kind;
  onAdd: () => void;
};

function AddItem({ kind, onAdd }: AddItemProps) {
  const KindIcon = KIND_ICONS[kind];

  return (
    <DropdownMenuItem onClick={onAdd}>
      <KindIcon />
      {KIND_LABELS[kind]}
    </DropdownMenuItem>
  );
}

type AddMenuProps = {
  onAdd: (kind: Kind) => void;
};

function AddMenu({ onAdd }: AddMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label='Add a layer'
        className={cn(SIDEBAR_ACTION, 'top-2.5 right-3')}
      >
        <PlusIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-40'>
        {KINDS.map((kind) => (
          <AddItem key={kind} kind={kind} onAdd={() => onAdd(kind)} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function LayersSidebar({ editor, setEditor }: EditorProps) {
  const { layers } = screenOf(editor);

  return (
    <Sidebar label='Screens and layers' width='15rem'>
      <SidebarHeader>
        <p className='flex h-8 items-center px-2 text-sm font-semibold'>
          Pier 9 signs
        </p>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Screens</SidebarGroupLabel>
          <SidebarMenu>
            {editor.screens.map((screen) => (
              <SidebarMenuItem key={screen.id}>
                <SidebarMenuButton
                  isActive={editor.screenId === screen.id}
                  keepsSheet
                  onClick={() => setEditor((now) => openScreen(now, screen.id))}
                >
                  <MonitorIcon />
                  <span className='min-w-0 flex-1 truncate'>{screen.name}</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>{screen.layers.length}</SidebarMenuBadge>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Layers</SidebarGroupLabel>
          <AddMenu onAdd={(kind) => setEditor((now) => addLayer(now, kind))} />
          <SidebarMenu>
            {layers.map((layer) => (
              <LayerItem
                key={layer.id}
                layer={layer}
                editor={editor}
                setEditor={setEditor}
              />
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
