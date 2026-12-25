export const PRODUCT_NAME = 'Greywater';

export const CHECK_MS = 900;

export const HANDOFF_MS = 2400;

export const IDENTITY_NAME = 'Keystone ID';

export type Step =
  'domain' | 'hand-off' | 'signed-in' | 'not-set-up' | 'refused';

export type Company = {
  domain: string;
  name: string;
  line: string;
  outcome: 'works' | 'not-set-up' | 'refused';
};

export const COMPANIES: Company[] = [
  {
    domain: 'harbourline.example',
    name: 'Harbourline',
    line: 'Signs you in',
    outcome: 'works',
  },
  {
    domain: 'openfield.example',
    name: 'Openfield',
    line: 'Not set up yet',
    outcome: 'not-set-up',
  },
  {
    domain: 'northgate.example',
    name: 'Northgate',
    line: 'Refuses the account',
    outcome: 'refused',
  },
];

function domainOf(text: string) {
  const lowered = text.trim().toLowerCase();
  const start = lowered.lastIndexOf('@') + 1;
  return lowered.slice(start);
}

export function companyOf(text: string) {
  const domain = domainOf(text);
  return COMPANIES.find((company) => company.domain === domain);
}

export function domainProblemOf(text: string) {
  const domain = domainOf(text);
  if (domain === '') {
    return 'Enter your work email or company domain';
  }
  if (!domain.includes('.')) {
    return 'Enter a full domain, like company.com';
  }
  if (!companyOf(text)) {
    return 'We do not know this domain. Check the spelling';
  }
  return null;
}
