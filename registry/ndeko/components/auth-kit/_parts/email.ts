function hasInnerDot(domain: string) {
  const dot = domain.lastIndexOf('.');
  const hasName = dot > 0;
  const hasEnding = dot < domain.length - 1;
  return hasName && hasEnding;
}

function isEmailLike(text: string) {
  if (/\s/.test(text)) {
    return false;
  }
  const parts = text.split('@');
  if (parts.length !== 2) {
    return false;
  }
  const [local, domain] = parts;
  if (local === '') {
    return false;
  }
  return hasInnerDot(domain);
}

export function emailProblemOf(email: string) {
  const trimmed = email.trim();
  if (trimmed === '') {
    return 'Enter your email';
  }
  if (!isEmailLike(trimmed)) {
    return 'Enter an email like name@company.com';
  }
  return null;
}
