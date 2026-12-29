import type { Metadata } from 'next';

import { PageHeading } from '@/app/_site/page-heading';
import { pageMetadataOf } from '@/app/_site/seo';
import { TRAY_CORNERS } from '@/app/_site/tray';
import CodePreview from '@/components/website/code-preview';
import CodeRenderer from '@/components/website/code-renderer';
import { CATALOG_STATS } from '@/lib/catalog-stats';
import { countLabel } from '@/lib/site';
import { cssTextOf } from '@/lib/theme-css';
import { THEMES, type ThemeDefinition } from '@/lib/themes';

import { scopeCssOf } from './theme-scope';
import { ThemesWorkbench, type ThemeCodeBlock } from './themes-workbench';

const THEME_COUNT = countLabel(CATALOG_STATS.themes, 'theme', 'themes');

export const metadata: Metadata = pageMetadataOf({
  title: 'Themes for React and Tailwind CSS - ndekoui',
  description: `${THEME_COUNT} that recolour every ndekoui piece with one command, each measured for contrast in light and dark, and a generator that writes a theme from a hue.`,
  keywords: [
    'React themes',
    'shadcn themes',
    'Tailwind CSS theme generator',
    'dark mode theme',
    'WCAG AA colour contrast',
  ],
  path: '/themes',
});

function scopeRulesOf(theme: ThemeDefinition) {
  return scopeCssOf(theme.name, theme.light, theme.dark);
}

function codeBlockOf(theme: ThemeDefinition): ThemeCodeBlock {
  const css = cssTextOf(theme.light, theme.dark);
  const block = (
    <CodePreview code={css} className={TRAY_CORNERS}>
      <CodeRenderer code={css} lang='css' />
    </CodePreview>
  );
  return { name: theme.name, block };
}

export default function ThemesPage() {
  const codeBlocks = THEMES.map(codeBlockOf);
  const scopeRules = THEMES.map(scopeRulesOf).join('\n');

  return (
    <div className='flex flex-col gap-14'>
      <style>{scopeRules}</style>
      <PageHeading
        title='Themes'
        lead={`${THEME_COUNT} that recolour every piece at once.`}
        description='Each sets the primary colour, brand text, the focus ring and the chart colours, measured against WCAG AA in light and dark.'
      />
      <ThemesWorkbench codeBlocks={codeBlocks} />
    </div>
  );
}
