import fs from 'node:fs/promises';
import path from 'node:path';

import { Renderer, marked, type Tokens } from 'marked';

import { motionEntries } from '@/app/components/_catalog/full-catalog';

const SECTION_TITLE = '## Component API\n';

const NEXT_SECTION = '\n## ';

/** The headings sit one level lower than on the page, and a table scrolls in a box of its own. */
class SectionRenderer extends Renderer {
  heading(token: Tokens.Heading) {
    return super.heading({ ...token, depth: token.depth + 1 });
  }

  table(token: Tokens.Table) {
    const table = super.table(token);
    return `<div>${table}</div>`;
  }
}

function sectionOf(content: string) {
  const [, afterTitle] = content.split(SECTION_TITLE);
  if (!afterTitle) {
    return null;
  }
  const [section] = afterTitle.split(NEXT_SECTION);
  return section;
}

/** The props of a motion component, read from its page. Null for an item without a page or without props. */
export async function componentApiHtmlOf(itemName: string) {
  const entry = motionEntries.find((candidate) => candidate.name === itemName);
  if (!entry) {
    return null;
  }
  const contentPath = path.join(
    /*turbopackIgnore: true*/ process.cwd(),
    'app/docs',
    entry.slug,
    'content.mdx'
  );
  const content = await fs.readFile(contentPath, 'utf8');
  const section = sectionOf(content);
  if (!section) {
    return null;
  }
  return marked.parse(section, {
    async: false,
    gfm: true,
    renderer: new SectionRenderer(),
  });
}
