import { AuthHead } from '@/registry/ndeko/ui/auth-card';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import { StepAction } from './step-action';

type DoneStepProps = {
  title: string;
  action: string;
  onAction: () => void;
  children: React.ReactNode;
};

export function DoneStep({ title, action, onAction, children }: DoneStepProps) {
  return (
    <>
      <div role='status'>
        <AuthHead mark={<StatusOrb tone='success' />} title={title}>
          {children}
        </AuthHead>
      </div>
      <StepAction onAction={onAction}>{action}</StepAction>
    </>
  );
}
