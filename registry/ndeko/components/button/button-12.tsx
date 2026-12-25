import { Button } from '@/registry/ndeko/ui/button';

export default function Button12() {
  return (
    <div className='inline-flex flex-wrap items-center gap-2'>
      <Button variant='ghost'>Cancel</Button>
      <Button>Save</Button>
    </div>
  );
}
