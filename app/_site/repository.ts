export const REPOSITORY_URL = 'https://github.com/NdekoCode/ndekoui';

export const SPONSOR_URL = 'https://github.com/sponsors/NdekoCode';

const REPOSITORY_API_URL = 'https://api.github.com/repos/NdekoCode/ndekoui';

type RepositorySummary = { stargazers_count?: unknown };

function starCountOf(summary: RepositorySummary) {
  const count = summary.stargazers_count;
  const isCount = typeof count === 'number';
  if (!isCount) {
    return null;
  }
  return count;
}

/** The shared machines that build the site are refused without a token, and the count then stays empty until the next release. */
function requestHeaders() {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

/** The star count GitHub reports when the site is built, or null when GitHub does not answer (a private repository, a rate limit, no network). */
export async function fetchStarCount(): Promise<number | null> {
  try {
    const response = await fetch(REPOSITORY_API_URL, {
      headers: requestHeaders(),
      cache: 'force-cache',
    });
    if (!response.ok) {
      return null;
    }
    const summary = (await response.json()) as RepositorySummary;
    return starCountOf(summary);
  } catch {
    return null;
  }
}
