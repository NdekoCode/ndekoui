'use client';

import {
  expandAllFeature,
  hotkeysCoreFeature,
  syncDataLoaderFeature,
  type ItemInstance,
  type TreeInstance,
} from '@headless-tree/core';
import { useState } from 'react';

import {
  FileIcon,
  FileTextIcon,
  FolderIcon,
  ListCollapseIcon,
  SearchIcon,
} from '@/registry/ndeko/lib/icons';
import { Input } from '@/registry/ndeko/ui/input';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/registry/ndeko/ui/sidebar';
import {
  Tree,
  TreeItem,
  TreeItemLabel,
  useTree,
} from '@/registry/ndeko/ui/tree';

import { DemoFrame, PageBar } from './_parts/demo';

type FileNode = {
  path: string;
  name: string;
  size: string;
  children: FileNode[];
};

function nameIn(path: string) {
  const lastSlash = path.lastIndexOf('/');
  return path.slice(lastSlash + 1);
}

function file(path: string, size: string): FileNode {
  return { path, name: nameIn(path), size, children: [] };
}

function folder(path: string, children: FileNode[]): FileNode {
  return { path, name: nameIn(path), size: '', children };
}

const ROOT = folder('store', [
  folder('store/src', [
    folder('store/src/pages', [
      file('store/src/pages/cart.rs', '4 KB'),
      file('store/src/pages/checkout.rs', '9 KB'),
      file('store/src/pages/home.rs', '3 KB'),
    ]),
    folder('store/src/ui', [
      file('store/src/ui/button.rs', '2 KB'),
      file('store/src/ui/price_tag.rs', '1 KB'),
    ]),
    file('store/src/main.rs', '1 KB'),
  ]),
  folder('store/assets', [
    file('store/assets/logo.svg', '2 KB'),
    file('store/assets/theme.css', '6 KB'),
  ]),
  file('store/Cargo.toml', '1 KB'),
  file('store/README.md', '2 KB'),
]);

const OPEN_AT_START = ['store/src', 'store/src/pages'];

const INDENT = 14;

function withDescendants(node: FileNode): FileNode[] {
  return [node, ...node.children.flatMap(withDescendants)];
}

const NODES = withDescendants(ROOT);

function isFolder(node: FileNode) {
  return node.children.length > 0;
}

const FILES = NODES.filter((node) => !isFolder(node));

function nodeOf(path: string) {
  const found = NODES.find((node) => node.path === path);
  return found ?? ROOT;
}

function childPathsOf(path: string) {
  return nodeOf(path).children.map((child) => child.path);
}

function filesMatching(query: string) {
  const wanted = query.trim().toLowerCase();
  return FILES.filter((node) => node.path.toLowerCase().includes(wanted));
}

function folderOf(path: string) {
  const lastSlash = path.lastIndexOf('/');
  return path.slice(0, lastSlash);
}

const FILTER =
  'text-muted-foreground pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2';

const NO_FILE = 'text-muted-foreground px-2 py-6 text-center text-[13px]';

function rowTintOf(isActive: boolean) {
  if (isActive) {
    return 'bg-foreground/[0.07]';
  }
  return undefined;
}

type FileRowProps = {
  item: ItemInstance<FileNode>;
  isActive: boolean;
};

function FileRow({ item, isActive }: FileRowProps) {
  const isGroup = item.isFolder();

  return (
    <TreeItem item={item}>
      <TreeItemLabel className={rowTintOf(isActive)}>
        {isGroup && (
          <FolderIcon className='text-muted-foreground size-4 shrink-0' />
        )}
        {!isGroup && (
          <FileIcon className='text-muted-foreground size-4 shrink-0' />
        )}
        <span className='truncate'>{item.getItemName()}</span>
      </TreeItemLabel>
    </TreeItem>
  );
}

type FileTreeProps = {
  tree: TreeInstance<FileNode>;
  active: string;
};

function FileTree({ tree, active }: FileTreeProps) {
  return (
    <>
      <SidebarGroupAction
        label='Close every folder'
        onClick={() => tree.collapseAll()}
      >
        <ListCollapseIcon />
      </SidebarGroupAction>
      <Tree tree={tree} indent={INDENT} aria-label='Project files'>
        {tree.getItems().map((item) => (
          <FileRow
            key={item.getId()}
            item={item}
            isActive={active === item.getId()}
          />
        ))}
      </Tree>
    </>
  );
}

type FoundFilesProps = {
  query: string;
  active: string;
  onOpen: (path: string) => void;
};

function FoundFiles({ query, active, onOpen }: FoundFilesProps) {
  const files = filesMatching(query);
  if (files.length === 0) {
    return <p className={NO_FILE}>No file matches this filter</p>;
  }

  return (
    <SidebarMenu>
      {files.map((found) => (
        <SidebarMenuItem key={found.path}>
          <SidebarMenuButton
            isActive={active === found.path}
            onClick={() => onOpen(found.path)}
          >
            <FileIcon />
            <span className='min-w-0 truncate'>{found.name}</span>
            <span className='text-muted-foreground min-w-0 flex-1 truncate text-xs font-normal'>
              {folderOf(found.path)}
            </span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

export default function Sidebar06() {
  const [active, setActive] = useState('store/src/pages/checkout.rs');
  const [query, setQuery] = useState('');
  const tree = useTree<FileNode>({
    initialState: { expandedItems: OPEN_AT_START },
    rootItemId: ROOT.path,
    getItemName: (item) => item.getItemData().name,
    isItemFolder: (item) => isFolder(item.getItemData()),
    dataLoader: { getItem: nodeOf, getChildren: childPathsOf },
    onPrimaryAction: (item) => {
      if (!item.isFolder()) {
        setActive(item.getId());
      }
    },
    features: [syncDataLoaderFeature, hotkeysCoreFeature, expandAllFeature],
  });
  const hasQuery = query.trim() !== '';
  const openFile = nodeOf(active);

  function clearOnEscape(event: React.KeyboardEvent) {
    const isEscape = event.key === 'Escape';
    if (isEscape && hasQuery) {
      event.stopPropagation();
      setQuery('');
    }
  }

  return (
    <DemoFrame>
      <SidebarProvider contained breakpoint='compact' className='h-full'>
        <Sidebar label='Project files' width='16rem'>
          <SidebarHeader>
            <div className='relative'>
              <SearchIcon className={FILTER} />
              <Input
                className='pl-7'
                aria-label='Filter files'
                placeholder='Filter files'
                value={query}
                onValueChange={setQuery}
                onKeyDown={clearOnEscape}
              />
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Harbor store</SidebarGroupLabel>
              {hasQuery && (
                <FoundFiles query={query} active={active} onOpen={setActive} />
              )}
              {!hasQuery && <FileTree tree={tree} active={active} />}
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <PageBar title={openFile.name}>
            <span className='text-muted-foreground text-xs tabular-nums'>
              {openFile.size}
            </span>
          </PageBar>
          <div className='flex flex-1 flex-col items-center justify-center gap-2 px-6 pb-12 text-center'>
            <FileTextIcon className='text-muted-foreground size-6' />
            <p className='font-mono text-xs break-all'>{openFile.path}</p>
            <p className='text-muted-foreground text-[13px]'>
              The editor would open this file here.
            </p>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </DemoFrame>
  );
}
