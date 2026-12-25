export const PRODUCT_NAME = 'Fernhollow';

export const ADDRESS_HOST = 'fernhollow.example';

export const CREATE_MS = 1400;

export const TEAM_TYPES = ['Design', 'Engineering', 'Events', 'Research'];

export const FALLBACK_WORKSPACE = 'Your workspace';

export const FALLBACK_PERSON = 'You';

export function projectsOf(team: string) {
  switch (team) {
    case 'Engineering':
      return ['Release checklist', 'Bug triage', 'On-call notes'];
    case 'Events':
      return ['Venue shortlist', 'Guest list', 'Run of the day'];
    case 'Research':
      return ['Interview notes', 'Open questions', 'Reading list'];
    default:
      return ['Brand refresh', 'Icon requests', 'Design reviews'];
  }
}

export function shownOr(text: string, fallback: string) {
  const trimmed = text.trim();
  if (trimmed === '') {
    return fallback;
  }
  return trimmed;
}

export function initialOf(name: string) {
  const [first = ''] = name;
  return first.toUpperCase();
}
