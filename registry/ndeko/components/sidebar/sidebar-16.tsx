'use client';

import { motion, type PanInfo } from 'motion/react';
import { useRef, useState } from 'react';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarProvider,
  useSidebar,
} from '@/registry/ndeko/ui/sidebar';

import { BrandRow, DemoFrame, PageButton, PageView } from './_parts/demo';
import { pageOf, pagesOf } from './_parts/pages';

const MAIN = ['inbox', 'tasks', 'orders', 'customers', 'reports', 'files'];

const DEFAULT_WIDTH = 240;

const MIN_WIDTH = 180;

const MAX_WIDTH = 340;

const FOLD_BELOW = 130;

const KEY_STEP = 10;

const EDGE =
  'group/edge absolute inset-y-0 right-0 z-20 hidden w-2.5 cursor-col-resize touch-none justify-end outline-none in-data-[slot=sidebar]:flex';

const EDGE_LINE =
  'group-hover/edge:bg-foreground/20 group-focus-visible/edge:bg-primary group-data-dragging/edge:bg-primary h-full w-0.5 bg-transparent transition-colors duration-150';

function boundedOf(width: number) {
  const atLeast = Math.max(width, MIN_WIDTH);
  return Math.min(atLeast, MAX_WIDTH);
}

function draggingMarkOf(isDragging: boolean) {
  if (isDragging) {
    return '';
  }
  return undefined;
}

function widthTextOf(isOpen: boolean, width: number) {
  if (!isOpen) {
    return 'Folded to icons';
  }
  return `${Math.round(width)} pixels wide`;
}

function widthFromKey(key: string, width: number) {
  switch (key) {
    case 'ArrowLeft':
      return boundedOf(width - KEY_STEP);
    case 'ArrowRight':
      return boundedOf(width + KEY_STEP);
    case 'Home':
      return MIN_WIDTH;
    case 'End':
      return MAX_WIDTH;
    default:
      return undefined;
  }
}

type ResizeEdgeProps = {
  width: number;
  isOpen: boolean;
  isResizing: boolean;
  onResize: (width: number, isOpen: boolean) => void;
  onResizingChange: (isResizing: boolean) => void;
};

function ResizeEdge({
  width,
  isOpen,
  isResizing,
  onResize,
  onResizingChange,
}: ResizeEdgeProps) {
  const startWidth = useRef(DEFAULT_WIDTH);

  function startResize() {
    startWidth.current = width;
    onResizingChange(true);
  }

  function resize(_: PointerEvent, info: PanInfo) {
    const wanted = startWidth.current + info.offset.x;
    const staysOpen = wanted > FOLD_BELOW;
    onResize(boundedOf(wanted), staysOpen);
  }

  function followKeys(event: React.KeyboardEvent) {
    const next = widthFromKey(event.key, width);
    if (next === undefined) {
      return;
    }
    event.preventDefault();
    onResize(next, true);
  }

  return (
    <motion.div
      role='separator'
      tabIndex={0}
      aria-orientation='vertical'
      aria-label='Resize the sidebar'
      aria-valuemin={MIN_WIDTH}
      aria-valuemax={MAX_WIDTH}
      aria-valuenow={Math.round(width)}
      aria-valuetext={widthTextOf(isOpen, width)}
      data-dragging={draggingMarkOf(isResizing)}
      onPanStart={startResize}
      onPan={resize}
      onPanEnd={() => onResizingChange(false)}
      onDoubleClick={() => onResize(DEFAULT_WIDTH, true)}
      onKeyDown={followKeys}
      className={EDGE}
    >
      <span className={EDGE_LINE} />
    </motion.div>
  );
}

type WideOnlyProps = {
  children: React.ReactNode;
};

function WideOnly({ children }: WideOnlyProps) {
  const { isNarrow } = useSidebar();
  if (isNarrow) {
    return null;
  }
  return children;
}

export default function Sidebar16() {
  const [active, setActive] = useState('files');
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [isOpen, setIsOpen] = useState(true);
  const [isResizing, setIsResizing] = useState(false);

  function resize(nextWidth: number, nextOpen: boolean) {
    setWidth(nextWidth);
    setIsOpen(nextOpen);
  }

  return (
    <DemoFrame>
      <SidebarProvider
        contained
        breakpoint='compact'
        open={isOpen}
        onOpenChange={setIsOpen}
        className='h-full'
      >
        <Sidebar
          collapsible='icon'
          label='Halden navigation'
          width={`${width}px`}
          isResizing={isResizing}
        >
          <SidebarHeader>
            <BrandRow name='Halden' />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu>
                {pagesOf(MAIN).map((page) => (
                  <PageButton
                    key={page.id}
                    page={page}
                    active={active}
                    onOpen={setActive}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <ResizeEdge
            width={width}
            isOpen={isOpen}
            isResizing={isResizing}
            onResize={resize}
            onResizingChange={setIsResizing}
          />
        </Sidebar>
        <SidebarInset>
          <PageView page={pageOf(active)}>
            <WideOnly>
              <span className='text-muted-foreground text-xs tabular-nums'>
                {widthTextOf(isOpen, width)}
              </span>
            </WideOnly>
          </PageView>
          <WideOnly>
            <p className='text-muted-foreground px-4 pb-4 text-xs'>
              Drag the edge of the sidebar. Press it twice to go back to the
              usual width.
            </p>
          </WideOnly>
        </SidebarInset>
      </SidebarProvider>
    </DemoFrame>
  );
}
