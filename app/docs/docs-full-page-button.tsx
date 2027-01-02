'use client';

import { usePathname } from 'next/navigation';

import { FullPageButton } from '@/app/_site/full-page-button';
import { sentenceOfSlug } from '@/lib/sentence-of-slug';

function exampleOf(filePath: string) {
  const fileName = filePath.split('/').pop();
  if (!fileName) {
    return null;
  }
  return fileName.replace(/\.tsx$/, '');
}

type DocsFullPageButtonProps = {
  filePath: string;
};

/** Opens an example of a motion component alone in a new tab. Its full page sits at the address of the component, under `/view`. */
export function DocsFullPageButton({ filePath }: DocsFullPageButtonProps) {
  const pathname = usePathname();
  const example = exampleOf(filePath);
  if (!pathname || !example) {
    return null;
  }
  const href = `/view${pathname}/${example}`;
  const title = sentenceOfSlug(example);

  return (
    <FullPageButton
      href={href}
      title={title}
      className='text-muted-foreground'
    />
  );
}
