import type { Metadata } from 'next';
import Link from 'next/link';

import { JsonLd } from '@/app/_site/json-ld';
import { PauseOffscreen } from '@/app/_site/pause-offscreen';
import { fetchStarCount } from '@/app/_site/repository';
import { pageMetadataOf } from '@/app/_site/seo';
import { SiteFooter } from '@/app/_site/site-footer';
import { SiteHeader } from '@/app/_site/site-header';
import { CATALOG_STATS, componentCountPhraseOf } from '@/lib/catalog-stats';
import { countLabel, SYSTEM_FONT_CLASS } from '@/lib/site';
import { ArrowRightIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { Toaster } from '@/registry/ndeko/ui/sonner';
import { TooltipProvider } from '@/registry/ndeko/ui/tooltip';

import { AiKitSection } from './_home/ai-kit/ai-kit-section';
import { AnnouncementBar } from './_home/announcement-bar';
import { ClosingBand } from './_home/closing-band';
import { EditorGrid } from './_home/editor-grid';
import { EditorMarquee } from './_home/editor-marquee';
import { HomeFaq } from './_home/home-faq';
import { homeStructuredDataOf } from './_home/home-structured-data';
import { HeroShowcase } from './_home/hero-showcase';
import { HeroBackdrop, HomeHero } from './_home/home-hero';
import { LibraryTray } from './_home/library-tray';
import { PrimitivesShowcase } from './_home/primitives-showcase';
import { ReplaySection } from './_home/replay/replay-section';
import { Reveal } from './_home/reveal';
import { SectionHeading } from './_home/section-heading';
import { StatesSection } from './_home/states/states-section';
import { Statement } from './_home/statement';
import { ToolsStrip } from './_home/tools-strip';

/* Request-time APIs added later read as empty here instead of turning the page dynamic. */
export const dynamic = 'force-static';

const COMPONENT_PHRASE = componentCountPhraseOf(CATALOG_STATS);

/* The title names the kind of thing ndekoui is, for people who do not know the name yet. */
const HOME_TITLE = 'ndekoui - Animated React UI component library';

const HOME_DESCRIPTION = `Free, open-source React components: ${COMPONENT_PHRASE}, plus blocks and templates, built on Base UI, motion and Tailwind CSS 4. Install them with the shadcn CLI or through MCP.`;

export const metadata: Metadata = pageMetadataOf({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: '/',
});

/* One rhythm for the whole page: the same space between sections, the same space under a heading. */
const PAGE_RHYTHM = 'flex flex-col gap-24 lg:gap-32';
const SECTION = 'mx-auto w-full max-w-7xl px-4 md:px-8';
const SECTION_STACK = 'flex flex-col gap-8';

/** Without scripts nothing would ever mark a block as entered, so they all show from the start. */
const NO_SCRIPT_STYLE =
  '.reveal,.reveal-plain{opacity:1;translate:none;filter:none}';

function LinkButton({ href, children }: { href: string; children: string }) {
  return (
    <Button
      variant='outline'
      className='rounded-full'
      nativeButton={false}
      render={<Link href={href} />}
    >
      {children}
      <ArrowRightIcon />
    </Button>
  );
}

export default async function HomePage() {
  const starCount = await fetchStarCount();
  const primitiveTotal = CATALOG_STATS.primitives;

  return (
    <TooltipProvider>
      <div
        className={`${SYSTEM_FONT_CLASS} bg-background text-foreground relative isolate min-h-screen antialiased`}
      >
        <noscript>
          <style>{NO_SCRIPT_STYLE}</style>
        </noscript>
        <HeroBackdrop />
        <AnnouncementBar />
        <SiteHeader isWide starCount={starCount} />
        <main className={PAGE_RHYTHM}>
          <HomeHero>
            <PauseOffscreen>
              <HeroShowcase />
            </PauseOffscreen>
          </HomeHero>
          <PauseOffscreen className={SECTION}>
            <ToolsStrip />
          </PauseOffscreen>
          <div className={`${SECTION} flex flex-col gap-12 lg:gap-16`}>
            <Statement />
            <Reveal isLarge>
              <LibraryTray />
            </Reveal>
          </div>
          <PauseOffscreen>
            <AiKitSection className={`${SECTION} ${SECTION_STACK}`} />
          </PauseOffscreen>
          <PauseOffscreen>
            <StatesSection className={`${SECTION} ${SECTION_STACK}`} />
          </PauseOffscreen>
          <section
            aria-labelledby='primitives-title'
            className={`${SECTION} ${SECTION_STACK}`}
          >
            <SectionHeading
              className='px-5'
              id='primitives-title'
              title='Try the pieces before you install them'
              lead={`${countLabel(primitiveTotal, 'primitive', 'primitives')} on Base UI.`}
              description='The motion you feel here is the motion you install.'
              action={<LinkButton href='/kit'>See every primitive</LinkButton>}
            />
            <Reveal isLarge>
              <PauseOffscreen>
                <PrimitivesShowcase />
              </PauseOffscreen>
            </Reveal>
          </section>
          <section
            aria-labelledby='replay-title'
            className={`${SECTION} ${SECTION_STACK}`}
          >
            <SectionHeading
              className='px-5'
              id='replay-title'
              title='Ask in your editor, and it lands in your project'
              lead='The whole path in Claude Code, replayed.'
              description='The results, the command and the files are the real ones.'
            />
            <Reveal isLarge>
              <PauseOffscreen>
                <ReplaySection />
              </PauseOffscreen>
            </Reveal>
          </section>
          <section
            aria-labelledby='editor-title'
            className='flex flex-col gap-10 overflow-hidden lg:gap-14'
          >
            <PauseOffscreen>
              <EditorMarquee />
            </PauseOffscreen>
            <div className={`${SECTION} ${SECTION_STACK}`}>
              <SectionHeading
                className='px-5'
                id='editor-title'
                title='Connect Claude, Codex and Cursor'
                lead='One MCP server, the same address everywhere.'
                description='Your editor searches, reads and installs what a screen needs.'
                action={
                  <LinkButton href='/mcp/connect'>See the setup</LinkButton>
                }
              />
              <Reveal isLarge>
                <EditorGrid />
              </Reveal>
            </div>
          </section>
          <div className={SECTION}>
            <HomeFaq />
          </div>
          <PauseOffscreen>
            <ClosingBand starCount={starCount} />
          </PauseOffscreen>
        </main>
        <SiteFooter />
        <JsonLd data={homeStructuredDataOf(HOME_DESCRIPTION)} />
        <Toaster />
      </div>
    </TooltipProvider>
  );
}
