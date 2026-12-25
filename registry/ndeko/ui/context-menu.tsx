'use client';

import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu';

import { cn } from '@/registry/ndeko/lib/utils';
import { DropdownMenuContent } from '@/registry/ndeko/ui/dropdown-menu';

type WithClassName<Props> = Omit<Props, 'className'> & { className?: string };

const AREA = 'outline-none [-webkit-touch-callout:none]';

function ContextMenu(props: ContextMenuPrimitive.Root.Props) {
  return <ContextMenuPrimitive.Root {...props} />;
}

function openAtFocus(target: Element) {
  const box = target.getBoundingClientRect();
  const press = new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    clientX: box.left,
    clientY: box.bottom,
  });
  target.dispatchEvent(press);
}

type ContextMenuTriggerProps =
  WithClassName<ContextMenuPrimitive.Trigger.Props> & {
    /** Leaves the browser's own menu in place. */
    disabled?: boolean;
  };

function ContextMenuTrigger({
  className,
  disabled = false,
  onContextMenu,
  onTouchStart,
  onKeyDown,
  ...props
}: ContextMenuTriggerProps) {
  const pressRight: typeof onContextMenu = (event) => {
    onContextMenu?.(event);
    if (disabled) {
      event.preventBaseUIHandler();
      // NOTE: Base UI also blocks the browser's menu from a listener on the document.
      event.stopPropagation();
    }
  };

  const pressLong: typeof onTouchStart = (event) => {
    onTouchStart?.(event);
    if (disabled) {
      event.preventBaseUIHandler();
    }
  };

  const pressKey: typeof onKeyDown = (event) => {
    onKeyDown?.(event);
    const isMenuKey = event.shiftKey && event.key === 'F10';
    if (!isMenuKey || disabled) {
      return;
    }
    event.preventDefault();
    openAtFocus(event.target as Element);
  };

  return (
    <ContextMenuPrimitive.Trigger
      data-slot='context-menu-trigger'
      className={cn(AREA, className)}
      onContextMenu={pressRight}
      onTouchStart={pressLong}
      onKeyDown={pressKey}
      {...props}
    />
  );
}

type ContextMenuContentProps = {
  label?: string;
  className?: string;
  children: React.ReactNode;
};

function ContextMenuContent({
  label = 'Context menu',
  className,
  children,
}: ContextMenuContentProps) {
  return (
    <DropdownMenuContent
      aria-label={label}
      side='bottom'
      sideOffset={2}
      align='start'
      className={className}
    >
      {children}
    </DropdownMenuContent>
  );
}

export {
  DropdownMenuCheckboxItem as ContextMenuCheckboxItem,
  DropdownMenuGroup as ContextMenuGroup,
  DropdownMenuGroupLabel as ContextMenuGroupLabel,
  DropdownMenuItem as ContextMenuItem,
  DropdownMenuLabel as ContextMenuLabel,
  DropdownMenuRadioGroup as ContextMenuRadioGroup,
  DropdownMenuRadioItem as ContextMenuRadioItem,
  DropdownMenuSeparator as ContextMenuSeparator,
  DropdownMenuShortcut as ContextMenuShortcut,
  DropdownMenuSub as ContextMenuSub,
  DropdownMenuSubContent as ContextMenuSubContent,
  DropdownMenuSubTrigger as ContextMenuSubTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';

export {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
  type ContextMenuContentProps,
  type ContextMenuTriggerProps,
};
