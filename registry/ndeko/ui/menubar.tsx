'use client';

import { Menubar as MenubarPrimitive } from '@base-ui/react/menubar';

import { cn } from '@/registry/ndeko/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';

const BAR =
  'bg-card hairline-ring ring-border flex w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-lg p-0.5 [scrollbar-width:none]';

const TRIGGER =
  'text-foreground hover:bg-foreground/5 data-popup-open:bg-foreground/[0.08] focus-visible:ring-ring/25 flex h-7 shrink-0 cursor-default items-center rounded-md px-2.5 text-[13px] whitespace-nowrap transition-colors duration-150 outline-none select-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50';

type MenubarProps = {
  label: string;
  className?: string;
  children: React.ReactNode;
};

function Menubar({ label, className, children }: MenubarProps) {
  return (
    <MenubarPrimitive
      data-slot='menubar'
      aria-label={label}
      modal={false}
      className={cn(BAR, className)}
    >
      {children}
    </MenubarPrimitive>
  );
}

type MenubarMenuProps = {
  value: string;
  label: string;
  disabled?: boolean;
  /** Classes of the menu that opens. */
  className?: string;
  children: React.ReactNode;
};

function MenubarMenu({
  value,
  label,
  disabled = false,
  className,
  children,
}: MenubarMenuProps) {
  return (
    <DropdownMenu disabled={disabled}>
      <DropdownMenuTrigger
        data-menubar-item={value}
        disabled={disabled}
        className={TRIGGER}
      >
        {label}
      </DropdownMenuTrigger>
      <DropdownMenuContent className={className}>
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export {
  DropdownMenuCheckboxItem as MenubarCheckboxItem,
  DropdownMenuGroup as MenubarGroup,
  DropdownMenuGroupLabel as MenubarGroupLabel,
  DropdownMenuItem as MenubarItem,
  DropdownMenuLabel as MenubarLabel,
  DropdownMenuRadioGroup as MenubarRadioGroup,
  DropdownMenuRadioItem as MenubarRadioItem,
  DropdownMenuSeparator as MenubarSeparator,
  DropdownMenuShortcut as MenubarShortcut,
  DropdownMenuSub as MenubarSub,
  DropdownMenuSubContent as MenubarSubContent,
  DropdownMenuSubTrigger as MenubarSubTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';

export { Menubar, MenubarMenu, type MenubarMenuProps, type MenubarProps };
