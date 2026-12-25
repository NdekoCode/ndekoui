import type { Dispatch, SetStateAction } from 'react';

export const CARD =
  'bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

export const HOME_NAME = 'Harbor Weavers';

const TAKEN = ['weavers', 'harbor'];

const DOMAIN = /^[^\s@]+\.[^\s@.]{2,}$/;

const NOT_IN_ADDRESS = /[^a-z0-9-]/g;

export const HEIRS = [
  { name: 'Priya Lindholm', hint: 'Admin since March' },
  { name: 'Tomas Achebe', hint: 'Admin since June' },
  { name: 'Wren Castile', hint: 'Admin since last week' },
];

type Identity = {
  name: string;
  address: string;
};

export type Danger = 'transfer' | 'delete';

export type Organization = {
  saved: Identity;
  draft: Identity;
  nameError: string | null;
  addressError: string | null;
  domains: readonly string[];
  domain: string;
  domainError: string | null;
  asking: Danger | null;
  heir: string | null;
  typed: string;
  owner: string;
  isDeleting: boolean;
  spoken: string;
};

export type OrganizationProps = {
  organization: Organization;
  setOrganization: Dispatch<SetStateAction<Organization>>;
};

const FIRST_IDENTITY: Identity = {
  name: HOME_NAME,
  address: 'harbor-weavers',
};

export const FIRST_ORGANIZATION: Organization = {
  saved: FIRST_IDENTITY,
  draft: FIRST_IDENTITY,
  nameError: null,
  addressError: null,
  domains: ['harborweavers.example'],
  domain: '',
  domainError: null,
  asking: null,
  heir: null,
  typed: '',
  owner: 'Sana Whitlock',
  isDeleting: false,
  spoken: '',
};

export function isChanged({ saved, draft }: Organization) {
  const hasNewName = saved.name !== draft.name;
  const hasNewAddress = saved.address !== draft.address;
  return hasNewName || hasNewAddress;
}

export function changeName(
  organization: Organization,
  name: string
): Organization {
  const draft = { ...organization.draft, name };
  return { ...organization, draft, nameError: null };
}

function addressOf(text: string) {
  const lower = text.toLowerCase();
  const spaced = lower.replaceAll(' ', '-');
  return spaced.replace(NOT_IN_ADDRESS, '');
}

export function changeAddress(
  organization: Organization,
  text: string
): Organization {
  const draft = { ...organization.draft, address: addressOf(text) };
  return { ...organization, draft, addressError: null };
}

function nameProblemOf(name: string) {
  if (name.trim() === '') {
    return 'Write a name for the organization';
  }
  return null;
}

function addressProblemOf(address: string) {
  if (address.length < 3) {
    return 'Use at least 3 characters';
  }
  if (TAKEN.includes(address)) {
    return 'This address is taken, try another one';
  }
  return null;
}

export function save(organization: Organization): Organization {
  const { draft } = organization;
  const nameError = nameProblemOf(draft.name);
  const addressError = addressProblemOf(draft.address);
  if (nameError || addressError) {
    return { ...organization, nameError, addressError };
  }
  return { ...organization, saved: draft, nameError, addressError };
}

export function discard(organization: Organization): Organization {
  const { saved } = organization;
  return { ...organization, draft: saved, nameError: null, addressError: null };
}

export function changeDomain(
  organization: Organization,
  text: string
): Organization {
  const domain = text.trim().toLowerCase();
  return { ...organization, domain, domainError: null };
}

export function addDomain(organization: Organization): Organization {
  const { domain, domains } = organization;
  if (domains.includes(domain)) {
    return {
      ...organization,
      domainError: 'This domain is already in the list',
    };
  }
  if (!DOMAIN.test(domain)) {
    return {
      ...organization,
      domainError: 'Write a domain such as studio.example',
    };
  }
  return {
    ...organization,
    domains: [...domains, domain],
    domain: '',
    spoken: `${domain} added`,
  };
}

export function removeDomain(
  organization: Organization,
  domain: string
): Organization {
  const domains = organization.domains.filter((known) => known !== domain);
  return { ...organization, domains, spoken: `${domain} removed` };
}

export function ask(organization: Organization, asking: Danger): Organization {
  return { ...organization, asking, typed: '', heir: null };
}

export function stopAsking(organization: Organization): Organization {
  return { ...organization, asking: null };
}

export function transfer(organization: Organization): Organization {
  const { heir } = organization;
  if (heir === null) {
    return organization;
  }
  return {
    ...organization,
    owner: heir,
    asking: null,
    spoken: `${heir} is now the owner`,
  };
}

export function canDelete({ typed, saved }: Organization) {
  return typed.trim() === saved.name;
}

export function deleteLater(organization: Organization): Organization {
  if (!canDelete(organization)) {
    return organization;
  }
  return {
    ...organization,
    asking: null,
    isDeleting: true,
    spoken: 'The organization will be deleted in 14 days',
  };
}

export function keep(organization: Organization): Organization {
  return {
    ...organization,
    isDeleting: false,
    spoken: 'The organization is kept',
  };
}
