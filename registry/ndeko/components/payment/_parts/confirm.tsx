'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/registry/ndeko/ui/alert-dialog';

type ConfirmProps = {
  isOpen: boolean;
  title: string;
  text: string;
  action: string;
  cancel?: string;
  onClose: () => void;
  onConfirm: () => void;
};

export function Confirm({
  isOpen,
  title,
  text,
  action,
  cancel = 'Cancel',
  onClose,
  onConfirm,
}: ConfirmProps) {
  function changeOpen(next: boolean) {
    if (!next) {
      onClose();
    }
  }

  function confirm() {
    onClose();
    onConfirm();
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={changeOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{text}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{cancel}</AlertDialogCancel>
          <AlertDialogAction variant='destructive' onClick={confirm}>
            {action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
