import { Button } from '@/registry/ndeko/ui/button';

function variantOf(isQuiet: boolean) {
  if (isQuiet) {
    return 'ghost';
  }
  return 'outline';
}

type StepActionProps = {
  isQuiet?: boolean;
  disabled?: boolean;
  onAction: () => void;
  children: React.ReactNode;
};

export function StepAction({
  isQuiet = false,
  disabled = false,
  onAction,
  children,
}: StepActionProps) {
  return (
    <Button
      type='button'
      variant={variantOf(isQuiet)}
      size='lg'
      disabled={disabled}
      className='w-full'
      onClick={() => onAction()}
    >
      {children}
    </Button>
  );
}
