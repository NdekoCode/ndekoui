'use client';

import { useState } from 'react';

import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/registry/ndeko/ui/sidebar';

import { DemoFrame } from './_parts/demo';

type Status = 'Packing' | 'Shipped' | 'Late';

const STATUS_BADGE = {
  Packing: 'info',
  Shipped: 'success',
  Late: 'warning',
} as const;

type Step = {
  label: string;
  time: string;
};

type Order = {
  id: string;
  customer: string;
  owner: string;
  total: string;
  address: string;
  status: Status;
  steps: Step[];
};

const ORDERS: Order[] = [
  {
    id: '2207',
    customer: 'Harbor Freight Co',
    owner: 'Naomi Adler',
    total: '$1,240',
    address: '12 Quay Street, Port Alder',
    status: 'Packing',
    steps: [
      { label: 'Payment received', time: '9:02' },
      { label: 'Sent to the warehouse', time: '9:40' },
    ],
  },
  {
    id: '2206',
    customer: 'Pine and Oak',
    owner: 'Ilan Brook',
    total: '$380',
    address: '4 Mill Lane, Westbrook',
    status: 'Shipped',
    steps: [
      { label: 'Payment received', time: 'Mon' },
      { label: 'Packed by Rosa Lind', time: 'Mon' },
      { label: 'Handed to the carrier', time: 'Tue' },
    ],
  },
  {
    id: '2204',
    customer: 'Kestrel Studio',
    owner: 'Rosa Lind',
    total: '$2,075',
    address: 'Unit 8, Foundry Yard',
    status: 'Late',
    steps: [
      { label: 'Payment received', time: 'Fri' },
      { label: 'One product out of stock', time: 'Mon' },
    ],
  },
  {
    id: '2203',
    customer: 'Lumen Books',
    owner: 'Ilan Brook',
    total: '$96',
    address: '31 Station Road, Elmhurst',
    status: 'Shipped',
    steps: [
      { label: 'Payment received', time: 'Thu' },
      { label: 'Handed to the carrier', time: 'Fri' },
    ],
  },
  {
    id: '2201',
    customer: 'Northlight Dental',
    owner: 'Naomi Adler',
    total: '$512',
    address: '2 Park Row, Port Alder',
    status: 'Packing',
    steps: [{ label: 'Payment received', time: 'Thu' }],
  },
];

const ORDER_ROW =
  'hover:bg-foreground/[0.03] focus-visible:ring-ring/25 aria-pressed:bg-foreground/[0.06] flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const FACT = 'flex items-start justify-between gap-3 text-[13px]';

const DETAILS =
  'flex flex-col gap-5 px-3 pb-4 transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none';

const STEP_DOT = 'bg-foreground/25 mt-1.5 size-1.5 shrink-0 rounded-full';

type OrderRowProps = {
  order: Order;
  isChosen: boolean;
  onChoose: () => void;
};

function OrderRow({ order, isChosen, onChoose }: OrderRowProps) {
  const { isShown, toggle } = useSidebar();

  function open() {
    onChoose();
    if (!isShown) {
      toggle();
    }
  }

  return (
    <li>
      <button
        type='button'
        aria-pressed={isChosen}
        className={ORDER_ROW}
        onClick={open}
      >
        <CompanyMark seed={order.customer} size='sm' />
        <span className='flex min-w-0 flex-1 flex-col'>
          <span className='truncate text-[13px] font-medium'>
            {order.customer}
          </span>
          <span className='text-muted-foreground truncate text-xs tabular-nums'>
            Order {order.id}
          </span>
        </span>
        <Badge variant={STATUS_BADGE[order.status]}>{order.status}</Badge>
      </button>
    </li>
  );
}

type OrderDetailsProps = {
  order: Order;
};

function OrderDetails({ order }: OrderDetailsProps) {
  return (
    <div className={DETAILS}>
      <div className='flex items-center gap-2.5'>
        <CompanyMark seed={order.customer} />
        <div className='min-w-0'>
          <p className='truncate text-sm font-medium'>{order.customer}</p>
          <p className='text-muted-foreground text-xs tabular-nums'>
            Order {order.id}
          </p>
        </div>
      </div>
      <dl className='flex flex-col gap-2.5'>
        <div className={FACT}>
          <dt className='text-muted-foreground'>Total</dt>
          <dd className='tabular-nums'>{order.total}</dd>
        </div>
        <div className={FACT}>
          <dt className='text-muted-foreground'>Owner</dt>
          <dd className='flex min-w-0 items-center gap-1.5'>
            <Avatar seed={order.owner} className='size-4' />
            <span className='truncate'>{order.owner}</span>
          </dd>
        </div>
        <div className={FACT}>
          <dt className='text-muted-foreground'>Address</dt>
          <dd className='text-right text-balance'>{order.address}</dd>
        </div>
      </dl>
      <div className='flex flex-col gap-2'>
        <p className='text-muted-foreground text-xs font-medium'>History</p>
        <ol className='flex flex-col gap-2'>
          {order.steps.map((step) => (
            <li key={step.label} className='flex gap-2 text-[13px]'>
              <span className={STEP_DOT} />
              <span className='min-w-0 flex-1'>{step.label}</span>
              <span className='text-muted-foreground text-xs tabular-nums'>
                {step.time}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default function Sidebar14() {
  const [chosen, setChosen] = useState(ORDERS[0]);

  return (
    <DemoFrame>
      <SidebarProvider contained breakpoint='compact' className='h-full'>
        <SidebarInset>
          <div className='flex h-12 shrink-0 items-center gap-2 pr-2.5 pl-5'>
            <h2 className='min-w-0 flex-1 truncate text-sm font-medium'>
              Orders
            </h2>
            <span className='text-muted-foreground text-xs'>Illustrative</span>
            <SidebarTrigger side='right' label='Toggle the order details' />
          </div>
          <ul className='flex min-h-0 flex-1 flex-col gap-px overflow-y-auto px-2 pb-3'>
            {ORDERS.map((order) => (
              <OrderRow
                key={order.id}
                order={order}
                isChosen={order === chosen}
                onChoose={() => setChosen(order)}
              />
            ))}
          </ul>
        </SidebarInset>
        <Sidebar
          side='right'
          label='Order details'
          closeLabel='Close the order details'
        >
          <SidebarHeader className='h-12 justify-center px-3'>
            <p className='text-[13px] font-medium'>Details</p>
          </SidebarHeader>
          <SidebarContent>
            <OrderDetails key={chosen.id} order={chosen} />
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </DemoFrame>
  );
}
