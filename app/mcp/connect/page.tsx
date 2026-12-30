import type { Metadata } from 'next';

import { PageHeading } from '@/app/_site/page-heading';
import { pageMetadataOf } from '@/app/_site/seo';
import { SectionHeading } from '@/app/_home/section-heading';
import { SiteShell } from '@/app/_site/site-shell';
import {
  ASIDE_HEADING,
  ASIDE_SECTION,
} from '@/app/mcp/_components/aside-section';
import { ClientChoiceProvider } from '@/app/mcp/_components/client-choice';
import { ClientGuide } from '@/app/mcp/_components/client-guide';
import { CLIENTS, SETUP_SECTION_ID } from '@/app/mcp/_components/clients';
import { EditorChip } from '@/app/mcp/_components/editor-chip';
import { ExamplePrompts } from '@/app/mcp/_components/example-prompts';
import { HeroActions } from '@/app/mcp/_components/hero-actions';
import { McpFaq } from '@/app/mcp/_components/mcp-faq';
import { SetupTabs } from '@/app/mcp/_components/setup-tabs';
import { ShadcnRoute } from '@/app/mcp/_components/shadcn-route';
import { ToolList } from '@/app/mcp/_components/tool-list';
import { ValuePoints } from '@/app/mcp/_components/value-points';
import { PROMPTS, TOOLS } from '@/app/mcp/_shared/tool-catalogue';
import { countLabel } from '@/lib/site';
import { TabsPanel } from '@/registry/ndeko/ui/tabs';

export const metadata: Metadata = pageMetadataOf({
  title: 'MCP server for React components - ndekoui',
  description:
    'Connect Claude, Cursor, Codex and any MCP client to ndekoui. Your agent searches the catalogue, reads the source, installs pieces with the shadcn CLI and follows the design rules.',
  keywords: [
    'Model Context Protocol',
    'Claude Code MCP',
    'Cursor MCP',
    'Codex MCP',
    'VS Code MCP',
    'shadcn MCP',
    'AI coding assistant',
  ],
  path: '/mcp/connect',
});

function McpHero() {
  return (
    <section className='flex flex-col gap-10'>
      <PageHeading
        title={
          <>
            Connect ndekoui through MCP to <EditorChip />
          </>
        }
        lead='Give your coding agent the whole catalogue.'
        description='It searches the pieces, reads their source, installs them with the shadcn CLI and writes the code around them by the rules of the design system.'
      />
      <HeroActions />
    </section>
  );
}

function SetupSection() {
  return (
    <section
      id={SETUP_SECTION_ID}
      aria-labelledby='setup-title'
      className='flex scroll-mt-24 flex-col gap-10'
    >
      <SectionHeading
        id='setup-title'
        className='px-5'
        title='Add the server to your client'
        lead='Every client takes the same address.'
        description='Only the place you paste it changes, and each tab links the official steps it follows.'
      />
      <SetupTabs>
        {CLIENTS.map((client) => (
          <TabsPanel key={client.id} value={client.id}>
            <ClientGuide client={client} />
          </TabsPanel>
        ))}
      </SetupTabs>
    </section>
  );
}

function ToolsSection() {
  const toolCount = countLabel(TOOLS.length, 'tool', 'tools');
  const promptCount = countLabel(PROMPTS.length, 'prompt', 'prompts');
  return (
    <section aria-labelledby='tools-title' className='flex flex-col gap-10'>
      <SectionHeading
        id='tools-title'
        className='px-5'
        title='What your agent can ask for'
        lead={`${toolCount} and ${promptCount}.`}
        description='Every tool reads and none writes. Your agent gets data and commands back, and you decide what runs.'
      />
      <ToolList />
    </section>
  );
}

function PromptsSection() {
  return (
    <section aria-labelledby='prompts-title' className={ASIDE_SECTION}>
      <SectionHeading
        id='prompts-title'
        title='Things to ask once it is connected'
        lead='Name the library in the request,'
        description='and the agent reaches for the server on its own.'
        className={ASIDE_HEADING}
      />
      <ExamplePrompts />
    </section>
  );
}

export default function McpPage() {
  return (
    <SiteShell>
      <ClientChoiceProvider>
        <div className='flex flex-col gap-24 pb-16'>
          <McpHero />
          <SetupSection />
          <ToolsSection />
          <ValuePoints />
          <ShadcnRoute />
          <PromptsSection />
          <McpFaq />
        </div>
      </ClientChoiceProvider>
    </SiteShell>
  );
}
