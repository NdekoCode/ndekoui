const PASSWORD_MIN_LENGTH = 10;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

const DIGIT_PATTERN = /[0-9]/;

const UPPERCASE_PATTERN = /\p{Uppercase}/u;

const LOWERCASE_PATTERN = /\p{Lowercase}/u;

export type PasswordRule = {
  label: string;
  isMet: boolean;
};

export function emailProblemOf(email: string) {
  const trimmed = email.trim();
  if (trimmed === '') {
    return 'Enter your email';
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Enter an email like name@company.com';
  }
  return null;
}

export function requiredProblemOf(text: string, message: string) {
  if (text.trim() === '') {
    return message;
  }
  return null;
}

export function rulesOf(password: string): PasswordRule[] {
  const characters = Array.from(password);
  const hasUppercase = UPPERCASE_PATTERN.test(password);
  const hasLowercase = LOWERCASE_PATTERN.test(password);
  return [
    {
      label: 'At least 10 characters',
      isMet: characters.length >= PASSWORD_MIN_LENGTH,
    },
    {
      label: 'One number',
      isMet: DIGIT_PATTERN.test(password),
    },
    {
      label: 'Upper and lower case letters',
      isMet: hasUppercase && hasLowercase,
    },
  ];
}

export function passwordProblemOf(password: string) {
  const rules = rulesOf(password);
  const areMet = rules.every((rule) => rule.isMet);
  if (areMet) {
    return null;
  }
  return 'Meet every rule below to continue';
}

export function slugOf(name: string) {
  const lowered = name.toLowerCase();
  const words = lowered.split(/[^a-z0-9]+/);
  const kept = words.filter((word) => word !== '');
  return kept.join('-');
}
