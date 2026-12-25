'use client';

import { CheckIcon, LeafIcon, SearchIcon } from '@/registry/ndeko/lib/icons';
import { Input } from '@/registry/ndeko/ui/input';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/registry/ndeko/ui/sidebar';

import { SECTIONS, type Article } from './data';
import {
  articleOf,
  isRead,
  matchesOf,
  openArticle,
  progressTextOf,
  progressTransformOf,
  type ReaderProps,
} from './model';

const METER =
  'bg-primary block h-full origin-left rounded-full transition-transform duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

type ArticleItemProps = ReaderProps & {
  article: Article;
};

function ArticleItem({ article, reader, setReader }: ArticleItemProps) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        size='sm'
        isActive={articleOf(reader).id === article.id}
        onClick={() => setReader((now) => openArticle(now, article.id))}
        className='font-normal'
      >
        <span className='min-w-0 flex-1 truncate'>{article.title}</span>
        {isRead(reader, article.id) && (
          <>
            <CheckIcon className='text-success-foreground size-3.5' />
            <span className='sr-only'>Read</span>
          </>
        )}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

type ContentsSectionProps = ReaderProps & {
  section: string;
  articles: readonly Article[];
};

function ContentsSection({
  section,
  articles,
  reader,
  setReader,
}: ContentsSectionProps) {
  const shown = articles.filter((article) => article.section === section);
  if (shown.length === 0) {
    return null;
  }

  return (
    <SidebarGroup className='py-1'>
      <SidebarGroupLabel>{section}</SidebarGroupLabel>
      <SidebarMenu>
        {shown.map((article) => (
          <ArticleItem
            key={article.id}
            article={article}
            reader={reader}
            setReader={setReader}
          />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}

export function Contents({ reader, setReader }: ReaderProps) {
  const articles = matchesOf(reader);
  const hasNoMatch = articles.length === 0;
  const transform = progressTransformOf(reader);

  return (
    <Sidebar label='Guide' width='17rem'>
      <SidebarHeader className='gap-3 p-3'>
        <div className='flex h-8 items-center gap-2 px-1 text-sm font-semibold'>
          <LeafIcon className='text-primary-ink size-4' />
          Planter guide
        </div>
        <div className='relative'>
          <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
          <Input
            type='search'
            aria-label='Filter the pages'
            placeholder='Filter the pages'
            value={reader.query}
            onValueChange={(query) => setReader((now) => ({ ...now, query }))}
            className='pl-8'
          />
        </div>
      </SidebarHeader>
      <SidebarContent>
        {hasNoMatch && (
          <p className='text-muted-foreground px-5 py-3 text-xs'>
            No page says that. Try a shorter word.
          </p>
        )}
        {SECTIONS.map((section) => (
          <ContentsSection
            key={section}
            section={section}
            articles={articles}
            reader={reader}
            setReader={setReader}
          />
        ))}
      </SidebarContent>
      <SidebarFooter className='gap-1.5 p-4'>
        <p className='text-muted-foreground text-xs tabular-nums'>
          {progressTextOf(reader)}
        </p>
        <div
          aria-hidden='true'
          className='bg-foreground/10 h-1.5 overflow-hidden rounded-full'
        >
          <span style={{ transform }} className={METER} />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
