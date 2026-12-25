import {
  CalendarIcon,
  ChartBarIcon,
  FolderIcon,
  InboxIcon,
  ListChecksIcon,
  PackageIcon,
  ReceiptIcon,
  UsersIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';

export type PageRecord = {
  title: string;
  hint: string;
  meta: string;
};

export type Page = {
  id: string;
  label: string;
  icon: Icon;
  summary: string;
  records: PageRecord[];
};

export const PAGES: Page[] = [
  {
    id: 'inbox',
    label: 'Inbox',
    icon: InboxIcon,
    summary: 'Messages that wait for a reply.',
    records: [
      {
        title: 'Contract ready to sign',
        hint: 'Harbor Freight Co',
        meta: '9:12',
      },
      {
        title: 'Question about the July order',
        hint: 'Pine and Oak',
        meta: '8:40',
      },
      { title: 'New delivery address', hint: 'Kestrel Studio', meta: 'Tue' },
    ],
  },
  {
    id: 'tasks',
    label: 'Tasks',
    icon: ListChecksIcon,
    summary: 'What the team planned for this week.',
    records: [
      { title: 'Send the revised quote', hint: 'Naomi Adler', meta: 'Today' },
      { title: 'Check the stock count', hint: 'Ilan Brook', meta: 'Wed' },
      { title: 'Book the photo studio', hint: 'Rosa Lind', meta: 'Fri' },
    ],
  },
  {
    id: 'calendar',
    label: 'Calendar',
    icon: CalendarIcon,
    summary: 'Your next three meetings.',
    records: [
      { title: 'Weekly review', hint: 'Room Alder', meta: '10:00' },
      { title: 'Supplier call', hint: 'Kestrel Studio', meta: '13:30' },
      { title: 'Interview, warehouse lead', hint: 'Room Birch', meta: '16:00' },
    ],
  },
  {
    id: 'customers',
    label: 'Customers',
    icon: UsersIcon,
    summary: 'People and companies you sell to.',
    records: [
      { title: 'Harbor Freight Co', hint: '12 orders', meta: 'Active' },
      { title: 'Pine and Oak', hint: '4 orders', meta: 'Active' },
      { title: 'Kestrel Studio', hint: 'No order since March', meta: 'Quiet' },
    ],
  },
  {
    id: 'invoices',
    label: 'Invoices',
    icon: ReceiptIcon,
    summary: 'Illustrative amounts for this month.',
    records: [
      { title: 'INV-0142', hint: 'Harbor Freight Co', meta: '$1,240' },
      { title: 'INV-0141', hint: 'Pine and Oak', meta: '$380' },
      { title: 'INV-0140', hint: 'Kestrel Studio', meta: '$2,075' },
    ],
  },
  {
    id: 'orders',
    label: 'Orders',
    icon: PackageIcon,
    summary: 'Orders that left the warehouse today.',
    records: [
      { title: 'Order 2207', hint: 'Harbor Freight Co', meta: 'Packed' },
      { title: 'Order 2206', hint: 'Pine and Oak', meta: 'Shipped' },
      { title: 'Order 2204', hint: 'Kestrel Studio', meta: 'Shipped' },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: ChartBarIcon,
    summary: 'Reports that refresh every morning.',
    records: [
      { title: 'Sales by region', hint: 'Shared with 6 people', meta: 'Daily' },
      { title: 'Late deliveries', hint: 'Only you', meta: 'Daily' },
      { title: 'Stock turnover', hint: 'Shared with 2 people', meta: 'Weekly' },
    ],
  },
  {
    id: 'files',
    label: 'Files',
    icon: FolderIcon,
    summary: 'Documents the team opened lately.',
    records: [
      { title: 'Price list 2027', hint: 'Spreadsheet', meta: '2 MB' },
      { title: 'Brand guide', hint: 'Document', meta: '8 MB' },
      { title: 'Warehouse plan', hint: 'Drawing', meta: '14 MB' },
    ],
  },
];

export function pageOf(id: string) {
  const found = PAGES.find((page) => page.id === id);
  return found ?? PAGES[0];
}

export function pagesOf(ids: readonly string[]) {
  return ids.map(pageOf);
}
