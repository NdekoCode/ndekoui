import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';
import CodePreview from './code-preview';
import CodeRenderer from './code-renderer';
import ComponentPreview from './component-preview';
import { extractCodeFromFilePath } from '@/lib/code';
import { cn } from '@/lib/utils';
import { TRAY, TRAY_CELL, TRAY_CORNERS } from '@/app/_site/tray';
import { DocsFullPageButton } from '@/app/docs/docs-full-page-button';

type ComponentCodePreview = {
  component: React.ReactElement;
  filePath: string;
  hasReTrigger?: boolean;
  classNameComponentContainer?: string;
};

export default function ComponentCodePreview({
  component,
  filePath,
  hasReTrigger,
  classNameComponentContainer,
}: ComponentCodePreview) {
  const fileContent = extractCodeFromFilePath(filePath);

  return (
    <div className='not-prose relative z-0 flex items-center justify-between pb-4'>
      <Tabs
        defaultValue='preview'
        className={cn(TRAY, 'relative w-full min-w-0')}
      >
        <div className='flex items-center justify-between p-0.5 pb-2'>
          <TabsList>
            <TabsTrigger value='preview'>Preview</TabsTrigger>
            <TabsTrigger value='code'>Code</TabsTrigger>
          </TabsList>
          <DocsFullPageButton filePath={filePath} />
        </div>
        <TabsContent value='preview' className={cn(TRAY_CELL, 'mt-0')}>
          <ComponentPreview
            component={component}
            hasReTrigger={hasReTrigger}
            className={classNameComponentContainer}
            filePath={filePath}
          />
        </TabsContent>
        <TabsContent value='code' className={cn(TRAY_CORNERS, 'mt-0')}>
          <CodePreview code={fileContent} className={TRAY_CORNERS}>
            <CodeRenderer code={fileContent} lang='tsx' />
          </CodePreview>
        </TabsContent>
      </Tabs>
    </div>
  );
}
