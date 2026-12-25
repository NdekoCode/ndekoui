'use client';

import { motion } from 'motion/react';
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from 'react';

import { useIsNarrow } from '@/registry/ndeko/hooks/use-is-narrow';
import { usePrefersReducedMotion } from '@/registry/ndeko/hooks/use-prefers-reduced-motion';
import { PanelLeftIcon, PanelRightIcon } from '@/registry/ndeko/lib/icons';
import { springOf } from '@/registry/ndeko/lib/motion-presets';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import {
  InlineSheet,
  type InlineSheetSide,
} from '@/registry/ndeko/ui/inline-sheet';
import { Sheet, SheetContent, SheetTitle } from '@/registry/ndeko/ui/sheet';
import { Skeleton } from '@/registry/ndeko/ui/skeleton';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/registry/ndeko/ui/tooltip';

type SidebarSide = 'left' | 'right';

type SidebarVariant = 'plain' | 'floating' | 'inset';

type SidebarCollapsible = 'icon' | 'offcanvas' | 'none';

type SidebarBreakpoint = 'compact' | 'default';

type SidebarMenuButtonSize = 'sm' | 'default' | 'lg';

type Fold = 'open' | 'icon' | 'offcanvas';

const SHORTCUT_KEY = 'b';

const SHORTCUT_HINT = 'Meta+B Control+B';

const SHEET_NAME = 'sidebar';

const SHEET_CLOSER = '[data-sheet-close="sidebar"]';

const TRIGGER = '[data-sidebar-trigger]';

const PROVIDER =
  'group/provider @container/sidebar text-foreground relative flex min-h-0 w-full outline-none [--sidebar-width:15rem] [--sidebar-width-icon:3rem] has-[[data-sidebar-variant=inset]]:bg-sidebar';

const ASIDE =
  'group/sidebar relative hidden shrink-0 overflow-hidden transition-[width] duration-250 ease-(--ease-out-strong) motion-reduce:transition-none';

const PANEL =
  'relative flex min-h-0 shrink-0 flex-col overflow-hidden transition-[width] duration-250 ease-(--ease-out-strong) motion-reduce:transition-none';

const STILL = 'transition-none';

const INNER = 'flex min-h-0 w-(--sidebar-width) flex-1 flex-col';

const INSET =
  'bg-background relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden group-has-[[data-sidebar-variant=inset]]/provider:hairline-ring group-has-[[data-sidebar-variant=inset]]/provider:ring-border group-has-[[data-sidebar-variant=inset]]/provider:m-2 group-has-[[data-sidebar-variant=inset]]/provider:rounded-lg group-has-[[data-sidebar-variant=inset]]/provider:shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const RAIL =
  'group/rail absolute inset-y-0 z-20 hidden w-3 cursor-pointer justify-center in-data-[slot=sidebar]:flex';

const RAIL_LINE =
  'group-hover/rail:bg-foreground/20 h-full w-0.5 bg-transparent transition-colors duration-150';

const HEADER = 'flex shrink-0 flex-col gap-2 p-2';

const CONTENT =
  'flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-contain';

const FOOTER = 'mt-auto flex shrink-0 flex-col gap-2 p-2';

const GROUP = 'relative flex w-full min-w-0 flex-col p-2';

const GROUP_LABEL =
  'text-muted-foreground flex h-7 shrink-0 items-center gap-2 px-2 text-xs font-medium whitespace-nowrap transition-opacity duration-150 group-data-[collapsed=icon]/sidebar:opacity-0';

const MENU = 'flex w-full min-w-0 flex-col gap-px';

const MENU_ITEM = 'group/menu-item relative';

const MENU_BUTTON =
  "relative isolate flex w-full min-w-0 items-center gap-2 overflow-hidden rounded-md text-left text-[13px] font-medium whitespace-nowrap text-foreground outline-none transition-colors duration-150 hover:bg-foreground/5 data-popup-open:bg-foreground/5 focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/25 group-has-[[data-slot=sidebar-menu-action]]/menu-item:pr-9 group-has-[[data-slot=sidebar-menu-badge]]/menu-item:pr-9 group-data-[collapsed=icon]/sidebar:w-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground";

const ACTIVE_MARK = 'bg-foreground/[0.07] absolute inset-0 -z-10';

const ACTIVE_MARK_STYLE = { borderRadius: 6 };

const MENU_BADGE =
  'text-muted-foreground pointer-events-none absolute top-0 right-2 flex h-8 items-center text-xs tabular-nums transition-opacity duration-150 group-data-[collapsed=icon]/sidebar:opacity-0';

/** The look of a small control at the end of a row, for a caller that draws its own, such as a menu trigger. */
const SIDEBAR_ACTION =
  'text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground focus-visible:ring-ring/25 data-popup-open:bg-foreground/[0.06] data-popup-open:text-foreground data-popup-open:opacity-100 absolute top-1 right-1 flex size-6 items-center justify-center rounded-md outline-none transition-[background-color,color,opacity] duration-150 group-data-[collapsed=icon]/sidebar:invisible focus-visible:ring-[3px] [&_svg]:pointer-events-none [&_svg]:size-4';

const SIDEBAR_ACTION_ON_HOVER =
  'opacity-0 group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 pointer-coarse:opacity-100';

const GROUP_ACTION = 'top-2.5 right-3';

const MENU_SUB =
  'hairline-l border-border ml-4 flex min-w-0 flex-col gap-px py-0.5 pl-2 group-data-[collapsed=icon]/sidebar:hidden';

const SUB_BUTTON = 'font-normal';

const SUB_ITEM = 'relative';

const MENU_SKELETON = 'flex h-8 items-center gap-2 px-2';

const SIDE_EDGE: Record<SidebarSide, string> = {
  left: 'hairline-r border-border',
  right: 'hairline-l border-border',
};

const SIDE_RAIL: Record<SidebarSide, string> = {
  left: 'right-0',
  right: 'left-0',
};

const INLINE_SIDE: Record<SidebarSide, InlineSheetSide> = {
  left: 'start',
  right: 'bottom',
};

const INLINE_PANEL: Record<SidebarSide, string> = {
  left: 'bg-sidebar p-1',
  right: 'bg-sidebar h-[85%] p-1',
};

const VARIANT_PANEL: Record<SidebarVariant, string> = {
  plain: 'bg-sidebar',
  floating:
    'bg-card hairline-ring ring-border m-2 rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]',
  inset: 'bg-sidebar',
};

const BREAKPOINT_REM: Record<SidebarBreakpoint, number> = {
  compact: 32,
  default: 48,
};

const BREAKPOINT_SHOWN: Record<SidebarBreakpoint, string> = {
  compact: '@lg/sidebar:flex',
  default: '@3xl/sidebar:flex',
};

const MENU_BUTTON_SIZE: Record<SidebarMenuButtonSize, string> = {
  sm: 'h-7 px-2',
  default: 'h-8 px-2',
  lg: 'h-11 px-1',
};

const ASIDE_WIDTH: Record<Fold, string> = {
  open: 'w-(--sidebar-width)',
  icon: 'w-(--sidebar-width-icon)',
  offcanvas: 'w-0',
};

const FLOATING_ASIDE_WIDTH: Record<Fold, string> = {
  open: 'w-[calc(var(--sidebar-width)+1rem)]',
  icon: 'w-[calc(var(--sidebar-width-icon)+1rem)]',
  offcanvas: 'w-0',
};

const PANEL_WIDTH: Record<Fold, string> = {
  open: 'w-(--sidebar-width)',
  icon: 'w-(--sidebar-width-icon)',
  offcanvas: 'w-(--sidebar-width)',
};

function foldOf(collapsible: SidebarCollapsible, isOpen: boolean): Fold {
  const neverFolds = collapsible === 'none';
  if (isOpen || neverFolds) {
    return 'open';
  }
  return collapsible;
}

function collapsedOf(fold: Fold) {
  if (fold === 'open') {
    return undefined;
  }
  return fold;
}

function asideWidthOf(fold: Fold, variant: SidebarVariant) {
  if (variant === 'floating') {
    return FLOATING_ASIDE_WIDTH[fold];
  }
  return ASIDE_WIDTH[fold];
}

function anchorOf(collapsible: SidebarCollapsible, side: SidebarSide) {
  const leavesThePage = collapsible === 'offcanvas';
  const isLeft = side === 'left';
  const slidesLeft = leavesThePage && isLeft;
  return slidesLeft && 'justify-end';
}

function edgeOf(variant: SidebarVariant, side: SidebarSide) {
  return variant === 'plain' && SIDE_EDGE[side];
}

function widthStyleOf(width: string | undefined) {
  if (!width) {
    return undefined;
  }
  return { '--sidebar-width': width } as React.CSSProperties;
}

function isShownOf(isNarrow: boolean, isSheetOpen: boolean, isOpen: boolean) {
  if (isNarrow) {
    return isSheetOpen;
  }
  return isOpen;
}

/** A contained sidebar only hears the keys pressed inside its box, so a press on the box has to focus it. */
function tabIndexOf(isContained: boolean) {
  if (isContained) {
    return -1;
  }
  return undefined;
}

function shortcutHintOf(hasShortcut: boolean) {
  if (hasShortcut) {
    return SHORTCUT_HINT;
  }
  return undefined;
}

function currentOf(isActive: boolean) {
  if (isActive) {
    return 'page';
  }
  return undefined;
}

function isShortcut(event: KeyboardEvent | React.KeyboardEvent) {
  const isKey = event.key.toLowerCase() === SHORTCUT_KEY;
  const hasCommand = event.metaKey || event.ctrlKey;
  return isKey && hasCommand;
}

/** The row of a menu, for a caller that draws its own, such as a menu trigger. */
function sidebarMenuButtonVariants(size: SidebarMenuButtonSize = 'default') {
  return `${MENU_BUTTON} ${MENU_BUTTON_SIZE[size]}`;
}

type SidebarContext = {
  isOpen: boolean;
  /** The provider is narrower than its breakpoint, so the sidebar is a sheet. */
  isNarrow: boolean;
  isSheetOpen: boolean;
  /** On screen now, as a sheet or as a column. */
  isShown: boolean;
  setOpen: (next: boolean) => void;
  openSheet: () => void;
  closeSheet: () => void;
  toggle: () => void;
};

type ProviderContext = {
  sidebar: SidebarContext;
  setSheetOpen: (next: boolean) => void;
  isContained: boolean;
  hasShortcut: boolean;
  breakpoint: SidebarBreakpoint;
};

type PanelContext = {
  isRail: boolean;
  markId: string;
};

const SidebarProviderContext = createContext<ProviderContext | null>(null);

const SidebarPanelContext = createContext<PanelContext | null>(null);

function useProvider() {
  const provider = useContext(SidebarProviderContext);
  if (!provider) {
    throw new Error('The sidebar parts must be used inside SidebarProvider');
  }
  return provider;
}

function usePanel() {
  const panel = useContext(SidebarPanelContext);
  if (!panel) {
    throw new Error('SidebarMenuButton must be used inside Sidebar');
  }
  return panel;
}

function useSidebar() {
  return useProvider().sidebar;
}

type SidebarProviderProps = Omit<React.ComponentProps<'div'>, 'ref'> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Keeps the sheet and the shortcut inside this box instead of the page. */
  contained?: boolean;
  /** Ctrl+B or Cmd+B opens and closes the sidebar. */
  shortcut?: boolean;
  breakpoint?: SidebarBreakpoint;
};

function SidebarProvider({
  open,
  defaultOpen = true,
  onOpenChange,
  contained = false,
  shortcut = true,
  breakpoint = 'default',
  className,
  onKeyDown,
  children,
  ...props
}: SidebarProviderProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const focusFrame = useRef(0);
  const [heldOpen, setHeldOpen] = useState(defaultOpen);
  const [isSheetOpen, setSheetOpen] = useState(false);
  const isNarrow = useIsNarrow(boxRef, BREAKPOINT_REM[breakpoint]);
  const isOpen = open ?? heldOpen;
  const isShown = isShownOf(isNarrow, isSheetOpen, isOpen);
  const listensOnPage = shortcut && !contained;
  const listensInside = shortcut && contained;

  useEffect(() => () => cancelAnimationFrame(focusFrame.current), []);

  function focusLater(selector: string) {
    if (!contained) {
      return;
    }
    cancelAnimationFrame(focusFrame.current);
    focusFrame.current = requestAnimationFrame(() => {
      const target = boxRef.current?.querySelector<HTMLElement>(selector);
      target?.focus();
    });
  }

  function setOpen(next: boolean) {
    setHeldOpen(next);
    onOpenChange?.(next);
  }

  function openSheet() {
    setSheetOpen(true);
    focusLater(SHEET_CLOSER);
  }

  function closeSheet() {
    if (!isSheetOpen) {
      return;
    }
    setSheetOpen(false);
    focusLater(TRIGGER);
  }

  function toggle() {
    if (!isNarrow) {
      setOpen(!isOpen);
      return;
    }
    if (isSheetOpen) {
      closeSheet();
      return;
    }
    openSheet();
  }

  // NOTE: a contained sidebar inside this one prevents the event once it has answered it.
  const followOnPage = useEffectEvent((event: KeyboardEvent) => {
    const isAnswered = event.defaultPrevented;
    if (isAnswered || !isShortcut(event)) {
      return;
    }
    event.preventDefault();
    toggle();
  });

  useEffect(() => {
    if (!listensOnPage) {
      return;
    }
    const follow = (event: KeyboardEvent) => followOnPage(event);
    document.addEventListener('keydown', follow);
    return () => document.removeEventListener('keydown', follow);
  }, [listensOnPage]);

  function followInside(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    const isWanted = listensInside && isShortcut(event);
    if (!isWanted) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    toggle();
  }

  const provider: ProviderContext = {
    sidebar: {
      isOpen,
      isNarrow,
      isSheetOpen,
      isShown,
      setOpen,
      openSheet,
      closeSheet,
      toggle,
    },
    setSheetOpen,
    isContained: contained,
    hasShortcut: shortcut,
    breakpoint,
  };

  return (
    <SidebarProviderContext.Provider value={provider}>
      <div
        ref={boxRef}
        data-slot='sidebar-provider'
        tabIndex={tabIndexOf(contained)}
        onKeyDown={followInside}
        className={cn(PROVIDER, className)}
        {...props}
      >
        {children}
      </div>
    </SidebarProviderContext.Provider>
  );
}

type SidebarProps = {
  side?: SidebarSide;
  variant?: SidebarVariant;
  collapsible?: SidebarCollapsible;
  label?: string;
  closeLabel?: string;
  /** Any CSS width, in place of the 15rem of the provider. */
  width?: string;
  /** True while a person drags the edge, so the width follows the pointer without easing. */
  isResizing?: boolean;
  className?: string;
  children?: React.ReactNode;
};

/** A column on a wide box, a sheet on a narrow one. */
function SidebarPanel({
  side = 'left',
  variant = 'plain',
  collapsible = 'offcanvas',
  label = 'Sidebar',
  closeLabel = 'Close the sidebar',
  width,
  isResizing = false,
  className,
  children,
}: SidebarProps) {
  const { sidebar, setSheetOpen, isContained, breakpoint } = useProvider();
  const { isOpen, isNarrow, isSheetOpen, closeSheet } = sidebar;
  const isInBox = isNarrow && isContained;

  if (isInBox) {
    return (
      <InlineSheet
        side={INLINE_SIDE[side]}
        isOpen={isSheetOpen}
        onClose={closeSheet}
        label={label}
        closeLabel={closeLabel}
        name={SHEET_NAME}
        panelClassName={INLINE_PANEL[side]}
      >
        {children}
      </InlineSheet>
    );
  }

  if (isNarrow) {
    return (
      <Sheet open={isSheetOpen} onOpenChange={(next) => setSheetOpen(next)}>
        <SheetContent
          side={side}
          closeLabel={closeLabel}
          className='bg-sidebar w-72 gap-0 p-1 pt-10'
        >
          <SheetTitle className='sr-only'>{label}</SheetTitle>
          {children}
        </SheetContent>
      </Sheet>
    );
  }

  const fold = foldOf(collapsible, isOpen);

  return (
    <aside
      data-slot='sidebar'
      data-sidebar-variant={variant}
      data-side={side}
      data-collapsed={collapsedOf(fold)}
      inert={fold === 'offcanvas'}
      aria-label={label}
      style={widthStyleOf(width)}
      className={cn(
        ASIDE,
        BREAKPOINT_SHOWN[breakpoint],
        anchorOf(collapsible, side),
        asideWidthOf(fold, variant),
        isResizing && STILL
      )}
    >
      <div
        className={cn(
          PANEL,
          VARIANT_PANEL[variant],
          edgeOf(variant, side),
          PANEL_WIDTH[fold],
          isResizing && STILL,
          className
        )}
      >
        <div className={INNER}>{children}</div>
      </div>
    </aside>
  );
}

function Sidebar(props: SidebarProps) {
  const { collapsible = 'offcanvas' } = props;
  const { isOpen, isNarrow } = useSidebar();
  const markId = useId();
  const isIcons = foldOf(collapsible, isOpen) === 'icon';
  const isRail = isIcons && !isNarrow;

  return (
    <SidebarPanelContext.Provider value={{ isRail, markId }}>
      <SidebarPanel {...props} />
    </SidebarPanelContext.Provider>
  );
}

type SidebarTriggerProps = {
  side?: SidebarSide;
  label?: string;
  className?: string;
};

function SidebarTrigger({
  side = 'left',
  label = 'Toggle the sidebar',
  className,
}: SidebarTriggerProps) {
  const { sidebar, hasShortcut } = useProvider();
  const isLeft = side === 'left';

  return (
    <Button
      type='button'
      variant='ghost'
      size='icon-sm'
      data-sidebar-trigger=''
      aria-label={label}
      aria-expanded={sidebar.isShown}
      aria-keyshortcuts={shortcutHintOf(hasShortcut)}
      onClick={sidebar.toggle}
      className={cn('text-muted-foreground', className)}
    >
      {isLeft && <PanelLeftIcon />}
      {!isLeft && <PanelRightIcon />}
    </Button>
  );
}

type SidebarRailProps = {
  side?: SidebarSide;
};

/** A strip along the edge of the sidebar that folds it. */
function SidebarRail({ side = 'left' }: SidebarRailProps) {
  const { toggle } = useSidebar();

  return (
    <button
      type='button'
      tabIndex={-1}
      data-slot='sidebar-rail'
      aria-label='Toggle the sidebar'
      onClick={toggle}
      className={cn(RAIL, SIDE_RAIL[side])}
    >
      <span className={RAIL_LINE} />
    </button>
  );
}

function SidebarInset({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='sidebar-inset'
      className={cn(INSET, className)}
      {...props}
    />
  );
}

function SidebarHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='sidebar-header'
      className={cn(HEADER, className)}
      {...props}
    />
  );
}

function SidebarContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='sidebar-content'
      className={cn(CONTENT, className)}
      {...props}
    />
  );
}

function SidebarFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='sidebar-footer'
      className={cn(FOOTER, className)}
      {...props}
    />
  );
}

function SidebarGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='sidebar-group'
      className={cn(GROUP, className)}
      {...props}
    />
  );
}

function SidebarGroupLabel({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='sidebar-group-label'
      className={cn(GROUP_LABEL, className)}
      {...props}
    />
  );
}

type SidebarGroupActionProps = React.ComponentProps<'button'> & {
  /** Names the control, which only draws an icon. */
  label: string;
};

function SidebarGroupAction({
  label,
  className,
  ...props
}: SidebarGroupActionProps) {
  return (
    <button
      type='button'
      data-slot='sidebar-group-action'
      aria-label={label}
      className={cn(SIDEBAR_ACTION, GROUP_ACTION, className)}
      {...props}
    />
  );
}

function SidebarMenu({ className, ...props }: React.ComponentProps<'ul'>) {
  return (
    <ul data-slot='sidebar-menu' className={cn(MENU, className)} {...props} />
  );
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<'li'>) {
  return (
    <li
      data-slot='sidebar-menu-item'
      className={cn(MENU_ITEM, className)}
      {...props}
    />
  );
}

/** Its dependency differs from row to row and never changes within one: the mark travels to another row, and does not move when the sidebar folds or is resized. */
function ActiveMark() {
  const { markId } = usePanel();
  const rowId = useId();
  const shouldReduceMotion = usePrefersReducedMotion();

  return (
    <motion.span
      aria-hidden='true'
      layoutId={markId}
      layoutDependency={rowId}
      transition={springOf(shouldReduceMotion)}
      style={ACTIVE_MARK_STYLE}
      className={ACTIVE_MARK}
    />
  );
}

function menuElementOf(href: string | undefined) {
  if (href === undefined) {
    return <button type='button' />;
  }
  return <a href={href} />;
}

type SidebarMenuButtonProps = Omit<
  React.ComponentProps<'button'>,
  'type' | 'disabled'
> & {
  isActive?: boolean;
  size?: SidebarMenuButtonSize;
  /** Draws the row as a link. */
  href?: string;
  /** Shown beside the row while the sidebar is folded to its icons. */
  tooltip?: string;
  /** Leaves the sheet open after a press, for a row that opens a group. */
  keepsSheet?: boolean;
};

function SidebarMenuButton({
  isActive = false,
  size = 'default',
  href,
  tooltip,
  keepsSheet = false,
  onClick,
  className,
  children,
  ...props
}: SidebarMenuButtonProps) {
  const { closeSheet } = useSidebar();
  const { isRail } = usePanel();
  const showsHint = Boolean(tooltip) && isRail;

  function press(event: React.MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (!keepsSheet) {
      closeSheet();
    }
  }

  return (
    <Tooltip disabled={!showsHint}>
      <TooltipTrigger
        render={menuElementOf(href)}
        data-active={isActive || undefined}
        aria-current={currentOf(isActive)}
        onClick={press}
        className={cn(sidebarMenuButtonVariants(size), className)}
        {...props}
      >
        {isActive && <ActiveMark />}
        {children}
      </TooltipTrigger>
      <TooltipContent side='right'>{tooltip}</TooltipContent>
    </Tooltip>
  );
}

function SidebarMenuBadge({
  className,
  ...props
}: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot='sidebar-menu-badge'
      className={cn(MENU_BADGE, className)}
      {...props}
    />
  );
}

type SidebarMenuActionProps = React.ComponentProps<'button'> & {
  /** Names the control, which only draws an icon. */
  label: string;
  showsOnHover?: boolean;
  /** Makes it a toggle, on or off. */
  pressed?: boolean;
};

function SidebarMenuAction({
  label,
  showsOnHover = false,
  pressed,
  className,
  ...props
}: SidebarMenuActionProps) {
  return (
    <button
      type='button'
      data-slot='sidebar-menu-action'
      aria-label={label}
      aria-pressed={pressed}
      className={cn(
        SIDEBAR_ACTION,
        showsOnHover && SIDEBAR_ACTION_ON_HOVER,
        className
      )}
      {...props}
    />
  );
}

function SidebarMenuSub({ className, ...props }: React.ComponentProps<'ul'>) {
  return (
    <ul
      data-slot='sidebar-menu-sub'
      className={cn(MENU_SUB, className)}
      {...props}
    />
  );
}

function SidebarMenuSubItem({
  className,
  ...props
}: React.ComponentProps<'li'>) {
  return (
    <li
      data-slot='sidebar-menu-sub-item'
      className={cn(SUB_ITEM, className)}
      {...props}
    />
  );
}

type SidebarMenuSubButtonProps = Omit<SidebarMenuButtonProps, 'size'>;

function SidebarMenuSubButton({
  className,
  ...props
}: SidebarMenuSubButtonProps) {
  return (
    <SidebarMenuButton
      size='sm'
      className={cn(SUB_BUTTON, className)}
      {...props}
    />
  );
}

type SidebarMenuSkeletonProps = {
  showsIcon?: boolean;
  /** Any CSS width, so rows that load do not all look the same. */
  width?: string;
};

function SidebarMenuSkeleton({
  showsIcon = true,
  width = '70%',
}: SidebarMenuSkeletonProps) {
  return (
    <div data-slot='sidebar-menu-skeleton' className={MENU_SKELETON}>
      {showsIcon && <Skeleton className='size-4 shrink-0' />}
      <Skeleton className='h-3' style={{ width }} />
    </div>
  );
}

export {
  SIDEBAR_ACTION,
  SIDEBAR_ACTION_ON_HOVER,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  sidebarMenuButtonVariants,
  useSidebar,
  type SidebarBreakpoint,
  type SidebarCollapsible,
  type SidebarContext,
  type SidebarGroupActionProps,
  type SidebarMenuActionProps,
  type SidebarMenuButtonProps,
  type SidebarMenuButtonSize,
  type SidebarMenuSkeletonProps,
  type SidebarMenuSubButtonProps,
  type SidebarProps,
  type SidebarProviderProps,
  type SidebarRailProps,
  type SidebarSide,
  type SidebarTriggerProps,
  type SidebarVariant,
};
