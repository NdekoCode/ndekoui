'use client';

import { useState } from 'react';

import {
  ChartBarIcon,
  ChevronRightIcon,
  ListCollapseIcon,
  ListTreeIcon,
  PackageIcon,
  ReceiptIcon,
  TagIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/registry/ndeko/ui/collapsible';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  sidebarMenuButtonVariants,
} from '@/registry/ndeko/ui/sidebar';

import { BrandRow, DemoFrame, PageBar } from './_parts/demo';

type Leaf = {
  id: string;
  label: string;
};

type Section = {
  id: string;
  label: string;
  icon: Icon;
  leaves: Leaf[];
};

const SECTIONS: Section[] = [
  {
    id: 'catalogue',
    label: 'Catalogue',
    icon: TagIcon,
    leaves: [
      { id: 'products', label: 'Products' },
      { id: 'collections', label: 'Collections' },
      { id: 'price-lists', label: 'Price lists' },
    ],
  },
  {
    id: 'warehouse',
    label: 'Warehouse',
    icon: PackageIcon,
    leaves: [
      { id: 'stock', label: 'Stock' },
      { id: 'transfers', label: 'Transfers' },
      { id: 'suppliers', label: 'Suppliers' },
      { id: 'returns', label: 'Returns' },
    ],
  },
  {
    id: 'sales',
    label: 'Sales',
    icon: ReceiptIcon,
    leaves: [
      { id: 'orders', label: 'Orders' },
      { id: 'quotes', label: 'Quotes' },
    ],
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: ChartBarIcon,
    leaves: [
      { id: 'overview', label: 'Overview' },
      { id: 'forecasts', label: 'Forecasts' },
    ],
  },
];

const ALL_SECTION_IDS = SECTIONS.map((section) => section.id);

const CHEVRON =
  'size-3.5 transition-transform duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const PANE = 'flex flex-1 flex-col gap-3 overflow-y-auto px-4 pb-4';

const LEAF_TILE =
  'bg-foreground/[0.03] hover:bg-foreground/[0.06] focus-visible:ring-ring/25 flex h-10 items-center justify-between rounded-lg px-3 text-left text-[13px] font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px]';

function turnOf(isOpen: boolean) {
  if (isOpen) {
    return 'rotate-90';
  }
  return 'rotate-0';
}

function sectionOf(leafId: string) {
  const found = SECTIONS.find((section) =>
    section.leaves.some((leaf) => leaf.id === leafId)
  );
  return found ?? SECTIONS[0];
}

function labelOf(leafId: string) {
  const section = sectionOf(leafId);
  const found = section.leaves.find((leaf) => leaf.id === leafId);
  return found?.label ?? section.label;
}

function toggled(openIds: string[], id: string) {
  if (openIds.includes(id)) {
    return openIds.filter((openId) => openId !== id);
  }
  return [...openIds, id];
}

function allLabelOf(isAllOpen: boolean) {
  if (isAllOpen) {
    return 'Close every section';
  }
  return 'Open every section';
}

type SectionItemProps = {
  section: Section;
  active: string;
  isOpen: boolean;
  onOpenLeaf: (id: string) => void;
  onToggle: () => void;
};

function SectionItem({
  section,
  active,
  isOpen,
  onOpenLeaf,
  onToggle,
}: SectionItemProps) {
  const holdsActive = sectionOf(active) === section;
  const isQuiet = holdsActive && !isOpen;

  return (
    <SidebarMenuItem>
      <Collapsible open={isOpen} onOpenChange={onToggle}>
        <CollapsibleTrigger className={sidebarMenuButtonVariants()}>
          <section.icon />
          <span className='min-w-0 flex-1 truncate'>{section.label}</span>
          {isQuiet && (
            <span className='bg-primary size-1.5 rounded-full'>
              <span className='sr-only'>Holds the open page</span>
            </span>
          )}
          <ChevronRightIcon className={cn(CHEVRON, turnOf(isOpen))} />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub>
            {section.leaves.map((leaf) => (
              <SidebarMenuSubItem key={leaf.id}>
                <SidebarMenuSubButton
                  isActive={active === leaf.id}
                  onClick={() => onOpenLeaf(leaf.id)}
                >
                  <span className='min-w-0 flex-1 truncate'>{leaf.label}</span>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </Collapsible>
    </SidebarMenuItem>
  );
}

export default function Sidebar03() {
  const [active, setActive] = useState('stock');
  const [openIds, setOpenIds] = useState(['warehouse']);
  const isAllOpen = openIds.length === SECTIONS.length;
  const openSection = sectionOf(active);
  const neighbours = openSection.leaves.filter((leaf) => leaf.id !== active);

  function toggleAll() {
    if (isAllOpen) {
      setOpenIds([]);
      return;
    }
    setOpenIds(ALL_SECTION_IDS);
  }

  return (
    <DemoFrame>
      <SidebarProvider contained breakpoint='compact' className='h-full'>
        <Sidebar label='Store navigation'>
          <SidebarHeader>
            <BrandRow name='Harbor store' />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Manage</SidebarGroupLabel>
              <SidebarGroupAction
                label={allLabelOf(isAllOpen)}
                onClick={toggleAll}
              >
                {isAllOpen && <ListCollapseIcon />}
                {!isAllOpen && <ListTreeIcon />}
              </SidebarGroupAction>
              <SidebarMenu>
                {SECTIONS.map((section) => (
                  <SectionItem
                    key={section.id}
                    section={section}
                    active={active}
                    isOpen={openIds.includes(section.id)}
                    onOpenLeaf={setActive}
                    onToggle={() => setOpenIds(toggled(openIds, section.id))}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <PageBar title={labelOf(active)} />
          <div className={PANE}>
            <p className='text-muted-foreground text-[13px]'>
              Also in {openSection.label}
            </p>
            <div className='grid gap-1.5'>
              {neighbours.map((leaf) => (
                <button
                  key={leaf.id}
                  type='button'
                  className={LEAF_TILE}
                  onClick={() => setActive(leaf.id)}
                >
                  {leaf.label}
                  <ChevronRightIcon className='text-muted-foreground size-3.5' />
                </button>
              ))}
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </DemoFrame>
  );
}
