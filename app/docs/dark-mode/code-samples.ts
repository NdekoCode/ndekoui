/** The long samples of the page: MDX takes two spaces off each line of a sample written in it. */
export const THEME_PROVIDER = `'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute='class' disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  );
}`;

export const NEXT_LAYOUT = `<html lang='en' suppressHydrationWarning>
  <body>
    <ThemeProvider>{children}</ThemeProvider>
  </body>
</html>`;

export const VITE_ENTRY = `createRoot(document.getElementById('root')!).render(
  <ThemeProvider>
    <App />
  </ThemeProvider>
);`;

export const THEME_TOGGLE = `'use client';

import { useTheme } from 'next-themes';

import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  function toggle() {
    if (resolvedTheme === 'dark') {
      setTheme('light');
      return;
    }
    setTheme('dark');
  }

  return (
    <Button variant='outline' onClick={toggle}>
      Change theme
    </Button>
  );
}`;
