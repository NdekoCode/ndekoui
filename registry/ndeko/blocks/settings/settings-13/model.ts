import type { Dispatch, SetStateAction } from 'react';

import type { BrandSlug } from '@/registry/ndeko/lib/brand-logos';
import type { Segment } from '@/registry/ndeko/ui/segments';

export type Kind = 'files' | 'messages' | 'planning';

export type KindFilter = Kind | 'all';

export const KIND_FILTERS: readonly Segment<KindFilter>[] = [
  { value: 'all', label: 'All' },
  { value: 'files', label: 'Files' },
  { value: 'messages', label: 'Messages' },
  { value: 'planning', label: 'Planning' },
];

export type Service = {
  brand: BrandSlug;
  name: string;
  kind: Kind;
  hint: string;
  rights: readonly string[];
};

export const SERVICES: readonly Service[] = [
  {
    brand: 'googledrive',
    name: 'Google Drive',
    kind: 'files',
    hint: 'Attach a file without uploading it twice',
    rights: ['Read the files you pick', 'Save a copy of your exports'],
  },
  {
    brand: 'figma',
    name: 'Figma',
    kind: 'files',
    hint: 'Show a drawing inside a task',
    rights: ['Read the drawings you link'],
  },
  {
    brand: 'dropbox',
    name: 'Dropbox',
    kind: 'files',
    hint: 'Browse a shared folder from a project',
    rights: ['Read the folders you pick'],
  },
  {
    brand: 'discord',
    name: 'Discord',
    kind: 'messages',
    hint: 'Post the daily summary in a channel',
    rights: ['See the channels', 'Post in the channel you pick'],
  },
  {
    brand: 'zoom',
    name: 'Zoom',
    kind: 'messages',
    hint: 'Start a call from a task',
    rights: ['Create a meeting in your name'],
  },
  {
    brand: 'linear',
    name: 'Linear',
    kind: 'planning',
    hint: 'Keep a task and an issue in step',
    rights: ['Read the issues', 'Change the status of linked issues'],
  },
  {
    brand: 'github',
    name: 'GitHub',
    kind: 'planning',
    hint: 'Move a task when its branch is merged',
    rights: ['Read the branches', 'Read the pull requests'],
  },
  {
    brand: 'googlecalendar',
    name: 'Google Calendar',
    kind: 'planning',
    hint: 'See due dates next to your meetings',
    rights: ['Read the calendars you pick', 'Add the due dates'],
  },
];

export type Account = {
  name: string;
  owner: string;
  synced: string;
  isBroken: boolean;
};

export type Hub = {
  accounts: readonly Account[];
  query: string;
  kind: KindFilter;
  asked: string;
  consent: string | null;
  working: string | null;
  leaving: string | null;
  opened: string | null;
  spoken: string;
};

export type HubProps = {
  hub: Hub;
  setHub: Dispatch<SetStateAction<Hub>>;
};

const OWNER = 'sana@loom.example';

export const FIRST_HUB: Hub = {
  accounts: [
    {
      name: 'Figma',
      owner: OWNER,
      synced: 'Checked 4 minutes ago',
      isBroken: false,
    },
    {
      name: 'GitHub',
      owner: 'loom-house',
      synced: 'Stopped yesterday, the access ran out',
      isBroken: true,
    },
  ],
  query: '',
  kind: 'all',
  asked: SERVICES[0].name,
  consent: null,
  working: null,
  leaving: null,
  opened: null,
  spoken: '',
};

export function serviceNamed(name: string) {
  const found = SERVICES.find((service) => service.name === name);
  return found ?? SERVICES[0];
}

function isOfKind(service: Service, kind: KindFilter) {
  if (kind === 'all') {
    return true;
  }
  return service.kind === kind;
}

export function offeredOf(hub: Hub) {
  const wanted = hub.query.trim().toLowerCase();
  const connected = hub.accounts.map((account) => account.name);
  return SERVICES.filter((service) => {
    const isFree = !connected.includes(service.name);
    const isOpen = isFree && isOfKind(service, hub.kind);
    return isOpen && service.name.toLowerCase().includes(wanted);
  });
}

export function clearSearch(hub: Hub): Hub {
  return { ...hub, query: '', kind: 'all' };
}

export function ask(hub: Hub, name: string): Hub {
  return { ...hub, asked: name, consent: name };
}

export function askToLeave(hub: Hub, name: string): Hub {
  return { ...hub, asked: name, leaving: name };
}

export function stopAsking(hub: Hub): Hub {
  if (hub.working !== null) {
    return hub;
  }
  return { ...hub, consent: null };
}

export function allow(hub: Hub): Hub {
  return { ...hub, working: hub.consent };
}

export function finish(hub: Hub): Hub {
  const name = hub.working;
  if (name === null) {
    return hub;
  }
  const others = hub.accounts.filter((account) => account.name !== name);
  const connected: Account = {
    name,
    owner: OWNER,
    synced: 'Checked just now',
    isBroken: false,
  };
  return {
    ...hub,
    accounts: [...others, connected],
    consent: null,
    working: null,
    opened: name,
    spoken: `${name} is connected`,
  };
}

export function toggleOpen(hub: Hub, name: string): Hub {
  if (hub.opened === name) {
    return { ...hub, opened: null };
  }
  return { ...hub, opened: name };
}

export function stayConnected(hub: Hub): Hub {
  return { ...hub, leaving: null };
}

export function disconnect(hub: Hub): Hub {
  const name = hub.leaving;
  if (name === null) {
    return hub;
  }
  const accounts = hub.accounts.filter((account) => account.name !== name);
  return {
    ...hub,
    accounts,
    leaving: null,
    spoken: `${name} is disconnected`,
  };
}
