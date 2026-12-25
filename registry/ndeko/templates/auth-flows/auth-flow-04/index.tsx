'use client';

import { LogOutIcon, MenuIcon } from '@/registry/ndeko/lib/icons';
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
import {
  AuthCard,
  AuthHead,
  AuthMark,
  StepSwap,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/registry/ndeko/ui/sheet';

import { AuditPage } from './audit-page';
import { useConsole, type Console } from './console';
import { ASK_TEXTS, ORGANISATION_NAME, SECTION_TEXTS } from './data';
import { DomainsPage } from './domains-page';
import { KeysPage } from './keys-page';
import { MembersPage } from './members-page';
import { Navigation } from './navigation';
import { StepTitle } from './parts';
import { ProfilePage } from './profile-page';
import { RolesPage } from './roles-page';
import { SecurityPage } from './security-page';
import { SessionsPage } from './sessions-page';
import { SsoPage } from './sso-page';

type ConsoleProps = {
  console: Console;
};

function SignedOut({ console }: ConsoleProps) {
  return (
    <main
      data-auth-page='true'
      className='bg-sidebar text-foreground flex min-h-dvh w-full items-center justify-center px-4 py-8'
    >
      <AuthCard>
        <AuthHead
          title='You are signed out'
          mark={
            <AuthMark>
              <LogOutIcon />
            </AuthMark>
          }
        >
          Your settings are saved.
        </AuthHead>
        <Button size='lg' className='w-full' onClick={console.signIn}>
          Sign in again
        </Button>
      </AuthCard>
    </main>
  );
}

function ConfirmDialog({ console }: ConsoleProps) {
  const text = ASK_TEXTS[console.ask.kind];

  return (
    <AlertDialog
      open={console.isAsking}
      onOpenChange={(open) => console.setIsAsking(open)}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{text.title}</AlertDialogTitle>
          <AlertDialogDescription>{text.line}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant='destructive' onClick={console.confirm}>
            {text.action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default function AuthFlow04() {
  const console = useConsole();
  const { section } = console;
  const text = SECTION_TEXTS[section];

  if (!console.isSignedIn) {
    return <SignedOut console={console} />;
  }

  return (
    <div
      data-auth-page='true'
      className='bg-background text-foreground flex min-h-dvh w-full max-lg:flex-col'
    >
      <aside className='bg-sidebar sticky top-0 hidden h-dvh w-60 shrink-0 overflow-y-auto p-3 lg:block'>
        <Navigation console={console} />
      </aside>
      <header className='bg-sidebar flex items-center gap-2 px-3 py-2 lg:hidden'>
        <Button
          variant='ghost'
          size='icon'
          aria-label='Open the settings menu'
          onClick={() => console.setIsMenuOpen(true)}
        >
          <MenuIcon />
        </Button>
        <p className='truncate text-sm font-semibold'>{ORGANISATION_NAME}</p>
      </header>
      <Sheet
        open={console.isMenuOpen}
        onOpenChange={(open) => console.setIsMenuOpen(open)}
      >
        <SheetContent
          side='left'
          showCloseButton={false}
          className='bg-sidebar w-72 gap-0 overflow-y-auto p-3'
        >
          <SheetTitle className='sr-only'>Settings menu</SheetTitle>
          <Navigation console={console} />
        </SheetContent>
      </Sheet>
      <main className='min-w-0 flex-1 px-4 py-8 sm:px-8'>
        <div className='relative mx-auto w-full max-w-2xl'>
          <StepSwap stepKey={section}>
            <StepTitle title={text.label} takesFocus={console.hasMoved}>
              {text.line}
            </StepTitle>
            {section === 'profile' && <ProfilePage console={console} />}
            {section === 'security' && <SecurityPage console={console} />}
            {section === 'sessions' && <SessionsPage console={console} />}
            {section === 'members' && <MembersPage console={console} />}
            {section === 'roles' && <RolesPage console={console} />}
            {section === 'domains' && <DomainsPage console={console} />}
            {section === 'single-sign-on' && <SsoPage console={console} />}
            {section === 'keys' && <KeysPage console={console} />}
            {section === 'audit' && <AuditPage console={console} />}
          </StepSwap>
        </div>
      </main>
      <ConfirmDialog console={console} />
    </div>
  );
}
