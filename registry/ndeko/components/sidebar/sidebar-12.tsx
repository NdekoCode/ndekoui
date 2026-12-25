'use client';

import { useState } from 'react';

import {
  ArrowLeftIcon,
  BellIcon,
  ChevronRightIcon,
  CreditCardIcon,
  KeyIcon,
  PaletteIcon,
  SearchIcon,
  SettingsIcon,
  UserIcon,
  UsersIcon,
  WebhookIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { Input } from '@/registry/ndeko/ui/input';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  sidebarMenuButtonVariants,
} from '@/registry/ndeko/ui/sidebar';

import {
  BrandRow,
  DemoFrame,
  PageBar,
  PageButton,
  PageView,
} from './_parts/demo';
import { pageOf, pagesOf } from './_parts/pages';

const MAIN = ['inbox', 'tasks', 'orders', 'customers', 'reports'];

type Setting = {
  id: string;
  label: string;
  icon: Icon;
  hint: string;
};

type SettingGroup = {
  label: string;
  settings: Setting[];
};

const SETTING_GROUPS: SettingGroup[] = [
  {
    label: 'Your account',
    settings: [
      {
        id: 'profile',
        label: 'Profile',
        icon: UserIcon,
        hint: 'Your name, photo and time zone.',
      },
      {
        id: 'notifications',
        label: 'Notifications',
        icon: BellIcon,
        hint: 'What reaches you, and where.',
      },
      {
        id: 'appearance',
        label: 'Appearance',
        icon: PaletteIcon,
        hint: 'Theme, density and text size.',
      },
    ],
  },
  {
    label: 'Workspace',
    settings: [
      {
        id: 'members',
        label: 'Members',
        icon: UsersIcon,
        hint: 'Who can open this workspace.',
      },
      {
        id: 'billing',
        label: 'Billing',
        icon: CreditCardIcon,
        hint: 'Plan, card and invoices.',
      },
    ],
  },
  {
    label: 'Developers',
    settings: [
      {
        id: 'keys',
        label: 'API keys',
        icon: KeyIcon,
        hint: 'Keys that let your code sign in.',
      },
      {
        id: 'webhooks',
        label: 'Webhooks',
        icon: WebhookIcon,
        hint: 'Addresses we call when something changes.',
      },
    ],
  },
];

const ALL_SETTINGS = SETTING_GROUPS.flatMap((group) => group.settings);

function settingOf(id: string) {
  const found = ALL_SETTINGS.find((setting) => setting.id === id);
  return found ?? ALL_SETTINGS[0];
}

function groupsMatching(query: string) {
  const wanted = query.trim().toLowerCase();
  const groups = SETTING_GROUPS.map((group) => ({
    label: group.label,
    settings: group.settings.filter((setting) =>
      setting.label.toLowerCase().includes(wanted)
    ),
  }));
  return groups.filter((group) => group.settings.length > 0);
}

const FROM_RIGHT =
  'flex min-h-0 flex-1 flex-col transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-x-4 starting:opacity-0 motion-reduce:transition-none';

const FROM_LEFT =
  'flex min-h-0 flex-1 flex-col transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:-translate-x-4 starting:opacity-0 motion-reduce:transition-none';

const FILTER =
  'text-muted-foreground pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2';

const NO_SETTING = 'text-muted-foreground px-4 py-6 text-center text-[13px]';

const PANE =
  'flex flex-1 flex-col items-center justify-center gap-2 px-6 pb-12 text-center';

type AppNavProps = {
  active: string;
  isBack: boolean;
  onOpen: (id: string) => void;
  onSettings: () => void;
};

function AppNav({ active, isBack, onOpen, onSettings }: AppNavProps) {
  return (
    <div className={FROM_LEFT}>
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
                onOpen={onOpen}
              />
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <button
          type='button'
          autoFocus={isBack}
          className={sidebarMenuButtonVariants()}
          onClick={onSettings}
        >
          <SettingsIcon />
          <span className='min-w-0 flex-1 truncate'>Settings</span>
          <ChevronRightIcon className='size-3.5' />
        </button>
      </SidebarFooter>
    </div>
  );
}

type SettingsNavProps = {
  chosen: string;
  onChoose: (id: string) => void;
  onBack: () => void;
};

function SettingsNav({ chosen, onChoose, onBack }: SettingsNavProps) {
  const [query, setQuery] = useState('');
  const groups = groupsMatching(query);

  return (
    <div className={FROM_RIGHT}>
      <SidebarHeader>
        <button
          type='button'
          autoFocus
          className={sidebarMenuButtonVariants()}
          onClick={onBack}
        >
          <ArrowLeftIcon />
          Back to Halden
        </button>
        <div className='relative'>
          <SearchIcon className={FILTER} />
          <Input
            className='pl-7'
            aria-label='Find a setting'
            placeholder='Find a setting'
            value={query}
            onValueChange={setQuery}
          />
        </div>
      </SidebarHeader>
      <SidebarContent>
        {groups.length === 0 && (
          <p className={NO_SETTING}>No setting has that name</p>
        )}
        {groups.map((group) => (
          <SidebarGroup key={group.label} className='py-1'>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarMenu>
              {group.settings.map((setting) => (
                <SidebarMenuItem key={setting.id}>
                  <SidebarMenuButton
                    isActive={chosen === setting.id}
                    onClick={() => onChoose(setting.id)}
                  >
                    <setting.icon />
                    <span className='min-w-0 flex-1 truncate'>
                      {setting.label}
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </div>
  );
}

type SettingPaneProps = {
  setting: Setting;
};

function SettingPane({ setting }: SettingPaneProps) {
  return (
    <>
      <PageBar title={setting.label} />
      <div className={PANE}>
        <span className='text-muted-foreground'>
          <setting.icon />
        </span>
        <p className='text-[13px] font-medium'>{setting.hint}</p>
      </div>
    </>
  );
}

export default function Sidebar12() {
  const [active, setActive] = useState('tasks');
  const [chosen, setChosen] = useState('profile');
  const [isInSettings, setIsInSettings] = useState(false);
  const [hasBeen, setHasBeen] = useState(false);

  function openSettings() {
    setIsInSettings(true);
    setHasBeen(true);
  }

  return (
    <DemoFrame>
      <SidebarProvider contained breakpoint='compact' className='h-full'>
        <Sidebar label='Halden navigation'>
          {isInSettings && (
            <SettingsNav
              chosen={chosen}
              onChoose={setChosen}
              onBack={() => setIsInSettings(false)}
            />
          )}
          {!isInSettings && (
            <AppNav
              active={active}
              isBack={hasBeen}
              onOpen={setActive}
              onSettings={openSettings}
            />
          )}
        </Sidebar>
        <SidebarInset>
          {isInSettings && <SettingPane setting={settingOf(chosen)} />}
          {!isInSettings && <PageView page={pageOf(active)} />}
        </SidebarInset>
      </SidebarProvider>
    </DemoFrame>
  );
}
