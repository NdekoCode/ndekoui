'use client';

import { useRef } from 'react';

import { Logo } from '@/registry/ndeko/components/navbar/_parts/logo';
import { MegaHeader } from '@/registry/ndeko/components/navbar/_parts/mega-header';
import type {
  HeaderActions,
  MegaMenuEntry,
  NavLink,
} from '@/registry/ndeko/components/navbar/_parts/mega-model';
import {
  AssistantPicture,
  BubblePicture,
  CodePicture,
  PlanPicture,
  RequestPicture,
  StatusChip,
  TeamChip,
  ToolsPicture,
  TopicChip,
  WidgetPicture,
} from '@/registry/ndeko/components/navbar/_parts/mega-pictures';
import {
  BookOpenIcon,
  InfoIcon,
  PlugIcon,
  QuoteIcon,
  RocketIcon,
  ShieldCheckIcon,
  UserCheckIcon,
  UserMultipleIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

const PRODUCT: MegaMenuEntry = {
  label: 'Product',
  columns: [
    {
      card: {
        label: 'Requests',
        href: '#',
        line: 'Clients ask. Your team decides.',
        ink: 'indigo',
        picture: <RequestPicture />,
      },
      links: [
        { label: 'Forms', href: '#' },
        { label: 'Shared inbox', href: '#' },
        { label: 'Automations', href: '#' },
      ],
    },
    {
      card: {
        label: 'Timeline',
        href: '#',
        line: 'See what comes next.',
        ink: 'amber',
        picture: <PlanPicture />,
      },
      links: [
        { label: 'Calendar', href: '#' },
        { label: 'Files and notes', href: '#' },
      ],
    },
    {
      card: {
        label: 'Reports',
        href: '#',
        line: 'Know where the time goes.',
        ink: 'rose',
        picture: <BubblePicture />,
      },
    },
    {
      card: {
        label: 'Connections',
        href: '#',
        line: 'Works with the tools you have.',
        ink: 'night',
        picture: <ToolsPicture />,
      },
      links: [{ label: 'Webhooks', href: '#' }],
      more: { label: 'All of the product', href: '#' },
    },
  ],
};

const LEARN: MegaMenuEntry = {
  label: 'Learn',
  columns: [
    {
      card: {
        label: 'Stories',
        href: '#',
        line: 'Learn from other teams.',
        photo: { src: '/images/scenes/scene-02.svg' },
        picture: <TeamChip />,
      },
    },
    {
      card: {
        label: 'Forum',
        href: '#',
        line: 'What people ask today.',
        photo: { src: '/images/scenes/scene-03.svg' },
        picture: <TopicChip />,
      },
    },
    {
      card: {
        label: 'First steps',
        href: '#',
        line: 'Publish your first page.',
        photo: { src: '/images/scenes/scene-07.svg' },
        picture: <StatusChip />,
      },
    },
    {
      links: [
        {
          label: 'Office hours',
          href: '#',
          line: 'Ask a question to the team.',
          icon: UserCheckIcon,
        },
        {
          label: 'Security',
          href: '#',
          line: 'Where your files are kept, and who can open them.',
          icon: ShieldCheckIcon,
        },
        {
          label: 'Forum rules',
          href: '#',
          line: 'What to post, and what to leave out.',
          icon: UserMultipleIcon,
        },
        {
          label: 'About us',
          href: '#',
          line: 'Who we are and how we work.',
          icon: InfoIcon,
        },
      ],
    },
  ],
};

const BUILD: MegaMenuEntry = {
  label: 'Build',
  columns: [
    {
      card: {
        label: 'Help button',
        href: '#',
        line: 'A chat on your own site, in one line.',
        picture: <WidgetPicture />,
      },
    },
    {
      card: {
        label: 'API',
        href: '#',
        line: 'Your projects, from your own code.',
        picture: <CodePicture />,
      },
    },
    {
      card: {
        label: 'Assistant',
        href: '#',
        line: 'Ask about your week in plain words.',
        picture: <AssistantPicture />,
      },
    },
    {
      links: [
        {
          label: 'Documentation',
          href: '#',
          line: 'Every endpoint and every option.',
          icon: BookOpenIcon,
        },
        {
          label: 'Quickstart',
          href: '#',
          line: 'A first project in ten minutes.',
          icon: RocketIcon,
        },
        {
          label: 'Examples',
          href: '#',
          line: 'Small projects to copy and change.',
          icon: QuoteIcon,
        },
        {
          label: 'Plugins',
          href: '#',
          line: 'Add what is missing, or write your own.',
          icon: PlugIcon,
        },
      ],
    },
  ],
};

const MENUS = [PRODUCT, LEARN, BUILD];

const LINKS: NavLink[] = [
  { label: 'Teams', href: '#' },
  { label: 'Pricing', href: '#' },
];

const ACTIONS: HeaderActions = {
  secondary: { label: 'Sign in', href: '#' },
  primary: { label: 'Sign up', href: '#' },
  scrolled: { label: 'Get started', href: '#' },
};

function HomeLink() {
  return (
    <a
      href='#'
      aria-label='Home'
      className='focus-visible:outline-ring flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2'
    >
      <Logo />
      <span className='text-foreground text-lg font-semibold'>Acme</span>
    </a>
  );
}

function Scene({ src, className }: { src: string; className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- registry items land in any React app, where next/image may not exist
    <img
      src={src}
      alt=''
      className={cn('h-112 w-full object-cover', className)}
    />
  );
}

/* On a site the header stands alone, without `scrollerRef`, and follows the
   window. The frame here gives it a page of its own to scroll. */
export default function Navbar21() {
  const pageRef = useRef<HTMLDivElement>(null);

  return (
    <div className='hairline-ring ring-border w-full overflow-x-auto rounded-2xl'>
      <div className='bg-background relative h-136 overflow-hidden rounded-2xl contain-layout [--navbar-window:34rem] lg:min-w-200'>
        <MegaHeader
          glass
          logo={<HomeLink />}
          menus={MENUS}
          links={LINKS}
          actions={ACTIONS}
          scrollerRef={pageRef}
        />
        <div
          ref={pageRef}
          role='region'
          aria-label='Page'
          tabIndex={0}
          className='h-full overflow-y-auto outline-none'
        >
          <Scene src='/images/scenes/scene-01.svg' className='dark:hidden' />
          <Scene
            src='/images/scenes/scene-07.svg'
            className='hidden dark:block'
          />
          <div className='mx-auto max-w-xl space-y-3 px-6 py-20 text-center'>
            <p className='text-xl font-medium text-balance'>
              Plan the week with your whole team
            </p>
            <p className='text-muted-foreground text-sm text-pretty'>
              Scroll this page: the bar draws in, turns to glass and keeps a
              single button.
            </p>
          </div>
          <div className='mx-auto grid max-w-3xl gap-3 px-6 pb-20 sm:grid-cols-3'>
            <div className='bg-foreground/5 h-40 rounded-xl' />
            <div className='bg-foreground/5 h-40 rounded-xl' />
            <div className='bg-foreground/5 h-40 rounded-xl' />
          </div>
        </div>
      </div>
    </div>
  );
}
