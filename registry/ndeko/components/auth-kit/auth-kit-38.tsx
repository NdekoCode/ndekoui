'use client';

import { useId, useState } from 'react';
import { toast } from 'sonner';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import {
  CircleAlertIcon,
  CircleCheckIcon,
  LoaderCircleIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { ErrorPresence, StepSwap } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { RadioGroup, RadioGroupItem } from '@/registry/ndeko/ui/radio-group';
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@/registry/ndeko/ui/stepper';

import { ENTER } from './_parts/account-kit';

const TEST_MS = 1500;

const STEPS = ['Protocol', 'Your provider', 'Connection', 'Test'];

const STEP_KEYS = ['protocol', 'given', 'asked', 'test'];

const ASKED_STEP = 3;

const LAST_STEP = STEPS.length;

const PANEL =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-2xl flex-col gap-6 rounded-xl p-4 text-[13px] shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:p-6';

const CHOICE =
  'hairline-ring ring-border has-data-checked:bg-primary/[0.05] has-data-checked:ring-primary/40 flex flex-1 cursor-pointer items-start gap-3 rounded-lg p-3 transition-colors duration-150';

const TESTED =
  'bg-success/10 text-success-foreground flex items-start gap-2 rounded-lg p-3 text-pretty';

const UNTESTED =
  'bg-foreground/[0.03] text-muted-foreground flex items-start gap-2 rounded-lg p-3 text-pretty';

type ProtocolId = 'saml' | 'oidc';

type Test = 'untested' | 'running' | 'passed' | 'enabled';

type Asked = {
  label: string;
  sample: string;
  isAddress: boolean;
};

type Protocol = {
  id: ProtocolId;
  label: string;
  line: string;
  given: { label: string; value: string }[];
  asked: Asked[];
};

const SAML: Protocol = {
  id: 'saml',
  label: 'SAML',
  line: 'What most company directories offer',
  given: [
    {
      label: 'Reply address',
      value: 'https://halden.example/sso/fernhollow/acs',
    },
    { label: 'Entity ID', value: 'urn:halden:fernhollow' },
  ],
  asked: [
    {
      label: 'Metadata address',
      sample: 'https://login.fernhollow.example/metadata',
      isAddress: true,
    },
    {
      label: 'Sign in address',
      sample: 'https://login.fernhollow.example/saml',
      isAddress: true,
    },
  ],
};

const OIDC: Protocol = {
  id: 'oidc',
  label: 'OpenID Connect',
  line: 'Shorter to set up when it is available',
  given: [
    {
      label: 'Redirect address',
      value: 'https://halden.example/sso/fernhollow/callback',
    },
    { label: 'Scopes', value: 'openid email profile' },
  ],
  asked: [
    {
      label: 'Issuer',
      sample: 'https://login.fernhollow.example',
      isAddress: true,
    },
    { label: 'Client ID', sample: 'halden-web', isAddress: false },
  ],
};

const PROTOCOLS: Record<ProtocolId, Protocol> = { saml: SAML, oidc: OIDC };

const TEST_LINE: Record<Test, string> = {
  untested:
    'The test signs you in through your provider. Nobody else is affected.',
  running: 'Signing you in through login.fernhollow.example',
  passed: 'It works. Your provider sent back ines@fernhollow.example.',
  enabled: 'Single sign-on is on. Members use it from their next sign in.',
};

type Values = Record<string, string>;

type Problems = Record<string, string>;

function problemOf({ label, isAddress }: Asked, value = '') {
  const trimmed = value.trim();
  if (trimmed === '') {
    return `${label} is missing, copy it from your provider`;
  }
  const isSecure = trimmed.startsWith('https://');
  if (isAddress && !isSecure) {
    return 'It has to start with https://';
  }
  return null;
}

function problemsOf(protocol: Protocol, values: Values) {
  const problems: Problems = {};
  for (const asked of protocol.asked) {
    const problem = problemOf(asked, values[asked.label]);
    if (problem) {
      problems[asked.label] = problem;
    }
  }
  return problems;
}

function progressLineOf(step: number, isEnabled: boolean) {
  if (isEnabled) {
    return 'Members now sign in through your provider.';
  }
  return `Step ${step} of ${LAST_STEP}. Members keep signing in as usual until you turn it on.`;
}

function isProven(test: Test) {
  return test === 'passed' || test === 'enabled';
}

function testSurfaceOf(test: Test) {
  if (isProven(test)) {
    return TESTED;
  }
  return UNTESTED;
}

function TestGlyph({ test }: TestStepProps) {
  if (isProven(test)) {
    return <CircleCheckIcon className='mt-px size-4 shrink-0' />;
  }
  if (test === 'running') {
    return <LoaderCircleIcon className='mt-px size-4 shrink-0 animate-spin' />;
  }
  return <CircleAlertIcon className='mt-px size-4 shrink-0' />;
}

function actionOf(step: number, test: Test) {
  if (step < LAST_STEP) {
    return 'Continue';
  }
  if (test === 'passed') {
    return 'Turn on single sign-on';
  }
  return 'Run the test';
}

type ProtocolStepProps = {
  protocolId: ProtocolId;
  onPick: (protocolId: ProtocolId) => void;
};

function ProtocolStep({ protocolId, onPick }: ProtocolStepProps) {
  const groupId = useId();

  return (
    <RadioGroup
      aria-label='Protocol'
      className='flex flex-col gap-3 sm:flex-row'
      value={protocolId}
      onValueChange={onPick}
    >
      {Object.values(PROTOCOLS).map(({ id, label, line }) => (
        <label key={id} htmlFor={`${groupId}-${id}`} className={CHOICE}>
          <RadioGroupItem id={`${groupId}-${id}`} value={id} />
          <span className='flex min-w-0 flex-col gap-0.5'>
            <span className='font-medium'>{label}</span>
            <span className='text-muted-foreground text-xs text-pretty'>
              {line}
            </span>
          </span>
        </label>
      ))}
    </RadioGroup>
  );
}

type GivenStepProps = {
  protocol: Protocol;
};

function GivenStep({ protocol }: GivenStepProps) {
  return (
    <>
      <p className='text-muted-foreground text-pretty'>
        Create an application for Halden at your provider and give it these
        values.
      </p>
      <dl className='bg-foreground/[0.03] flex flex-col rounded-lg py-1.5'>
        {protocol.given.map(({ label, value }) => (
          <div
            key={label}
            className='flex min-h-11 items-center gap-2 ps-3 pe-1.5'
          >
            <div className='flex min-w-0 flex-1 flex-col'>
              <dt className='text-muted-foreground text-xs'>{label}</dt>
              <dd title={value} className='truncate font-mono text-xs'>
                {value}
              </dd>
            </div>
            <CopyButton text={value} label={`Copy ${label}`} />
          </div>
        ))}
      </dl>
    </>
  );
}

type AskedStepProps = {
  protocol: Protocol;
  values: Values;
  problems: Problems;
  onChange: (label: string, value: string) => void;
};

function AskedStep({ protocol, values, problems, onChange }: AskedStepProps) {
  return protocol.asked.map(({ label, sample }) => (
    <Field key={label} invalid={Boolean(problems[label])} className='gap-0'>
      <FieldLabel className='mb-1.5'>{label}</FieldLabel>
      <Input
        autoComplete='off'
        spellCheck={false}
        placeholder={sample}
        value={values[label] ?? ''}
        onValueChange={(value) => onChange(label, value)}
      />
      <ErrorPresence error={problems[label]} />
    </Field>
  ));
}

type TestStepProps = {
  test: Test;
};

function TestStep({ test }: TestStepProps) {
  return (
    <p role='status' className={testSurfaceOf(test)}>
      <TestGlyph test={test} />
      {TEST_LINE[test]}
    </p>
  );
}

type SetupStepperProps = {
  step: number;
  isEnabled: boolean;
};

function SetupStepper({ step, isEnabled }: SetupStepperProps) {
  return (
    <Stepper value={step}>
      {STEPS.map((title, index) => {
        const position = index + 1;
        return (
          <StepperItem
            key={title}
            step={position}
            completed={isEnabled}
            disabled
            className='not-last:flex-1'
          >
            <StepperTrigger className='disabled:opacity-100'>
              <StepperIndicator />
              <StepperTitle className='sr-only sm:not-sr-only'>
                {title}
              </StepperTitle>
            </StepperTrigger>
            {position < LAST_STEP && <StepperSeparator />}
          </StepperItem>
        );
      })}
    </Stepper>
  );
}

export default function AuthKit38() {
  const [step, setStep] = useState(1);
  const [protocolId, setProtocolId] = useState<ProtocolId>('saml');
  const [values, setValues] = useState<Values>({});
  const [problems, setProblems] = useState<Problems>({});
  const [test, setTest] = useState<Test>('untested');
  const { schedule, clearAll } = useTimeouts();
  const protocol = PROTOCOLS[protocolId];
  const isEnabled = test === 'enabled';

  function runTest() {
    if (isProven(test)) {
      setTest('enabled');
      toast.success('Single sign-on is on');
      return;
    }
    setTest('running');
    schedule(() => setTest('passed'), TEST_MS);
  }

  function hasProblems() {
    if (step !== ASKED_STEP) {
      return false;
    }
    const found = problemsOf(protocol, values);
    setProblems(found);
    return Object.keys(found).length > 0;
  }

  function forward(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (hasProblems()) {
      return;
    }
    if (step < LAST_STEP) {
      setStep(step + 1);
      return;
    }
    runTest();
  }

  function back() {
    clearAll();
    setTest('untested');
    setStep(step - 1);
  }

  function turnOff() {
    setTest('untested');
    setStep(1);
  }

  function pickProtocol(picked: ProtocolId) {
    setProtocolId(picked);
    setValues({});
    setProblems({});
  }

  function changeValue(label: string, value: string) {
    setValues({ ...values, [label]: value });
    setProblems({ ...problems, [label]: '' });
  }

  return (
    <section aria-label='Single sign-on set-up' className={PANEL}>
      <div className='flex flex-col gap-0.5'>
        <h2 className='text-sm font-medium'>Set up single sign-on</h2>
        <p className='text-muted-foreground text-xs text-pretty'>
          {progressLineOf(step, isEnabled)}
        </p>
      </div>
      <SetupStepper step={step} isEnabled={isEnabled} />
      <form noValidate onSubmit={forward} className='flex flex-col gap-6'>
        <StepSwap stepKey={STEP_KEYS[step - 1]}>
          <div className={cn('flex flex-col gap-4', ENTER)}>
            {step === 1 && (
              <ProtocolStep protocolId={protocolId} onPick={pickProtocol} />
            )}
            {step === 2 && <GivenStep protocol={protocol} />}
            {step === ASKED_STEP && (
              <AskedStep
                protocol={protocol}
                values={values}
                problems={problems}
                onChange={changeValue}
              />
            )}
            {step === LAST_STEP && <TestStep test={test} />}
          </div>
        </StepSwap>
        <div className='flex items-center justify-between gap-2'>
          {isEnabled && (
            <Button type='button' variant='outline' onClick={turnOff}>
              Turn off and start over
            </Button>
          )}
          {!isEnabled && (
            <>
              <Button
                type='button'
                variant='ghost'
                disabled={step === 1}
                onClick={back}
              >
                Back
              </Button>
              <Button type='submit' disabled={test === 'running'}>
                {actionOf(step, test)}
              </Button>
            </>
          )}
        </div>
      </form>
    </section>
  );
}
