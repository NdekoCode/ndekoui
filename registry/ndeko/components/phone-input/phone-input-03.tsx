'use client';

import { useState } from 'react';

import { BellIcon, PhoneIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import {
  countryOf,
  internationalOf,
  isPhoneComplete,
  PhoneInput,
  type PhoneNumber,
} from '@/registry/ndeko/ui/phone-input';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { Switch } from '@/registry/ndeko/ui/switch';

type Language = 'en' | 'fr' | 'es';

const CARD =
  'bg-card hairline-ring ring-border grid w-full min-w-0 max-w-2xl gap-5 rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:grid-cols-[1fr_14rem]';

const SCREEN =
  'bg-foreground/[0.04] flex flex-col justify-end gap-2 rounded-xl p-3';

const BUBBLE =
  'bg-card hairline-ring ring-border rounded-lg rounded-es-sm p-2.5 text-xs leading-relaxed text-pretty transition-[translate,opacity] duration-200 ease-(--ease-out-strong) starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none';

const FIRST_PHONE: PhoneNumber = { iso: 'ES', digits: '555013960' };

const LANGUAGES: Segment<Language>[] = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'French' },
  { value: 'es', label: 'Spanish' },
];

const REMINDER: Record<Language, string> = {
  en: 'Reminder: your appointment is tomorrow at 10:30. Reply 1 to confirm.',
  fr: 'Rappel : votre rendez-vous est demain à 10 h 30. Répondez 1 pour confirmer.',
  es: 'Recordatorio: su cita es mañana a las 10:30. Responda 1 para confirmar.',
};

const LATE_NOTE: Record<Language, string> = {
  en: 'The practice is running 15 minutes late this morning.',
  fr: 'Le cabinet a 15 minutes de retard ce matin.',
  es: 'La consulta lleva 15 minutos de retraso esta mañana.',
};

const FRENCH_SPEAKING = ['FR', 'BE', 'CI', 'CM', 'CD', 'SN'];

const SPANISH_SPEAKING = ['ES', 'AR', 'CL', 'CO', 'MX'];

function languageOf(iso: string): Language {
  if (FRENCH_SPEAKING.includes(iso)) {
    return 'fr';
  }
  if (SPANISH_SPEAKING.includes(iso)) {
    return 'es';
  }
  return 'en';
}

function receiverTextOf(phone: PhoneNumber) {
  if (!isPhoneComplete(phone)) {
    return 'Type the whole number to see where it goes.';
  }
  const country = countryOf(phone.iso);
  return `${internationalOf(phone)}, ${country.name}`;
}

function statusOf(isSaved: boolean) {
  if (isSaved) {
    return 'Saved';
  }
  return 'Not saved yet';
}

export default function PhoneInput03() {
  const [phone, setPhone] = useState(FIRST_PHONE);
  const [language, setLanguage] = useState<Language>('es');
  const [hasLateNote, setHasLateNote] = useState(true);
  const [isSaved, setIsSaved] = useState(true);
  const isBlocked = isSaved || !isPhoneComplete(phone);

  const changePhone = (next: PhoneNumber) => {
    if (next.iso !== phone.iso) {
      setLanguage(languageOf(next.iso));
    }
    setPhone(next);
    setIsSaved(false);
  };

  const changeLanguage = (next: Language) => {
    setLanguage(next);
    setIsSaved(false);
  };

  const changeLateNote = (next: boolean) => {
    setHasLateNote(next);
    setIsSaved(false);
  };

  return (
    <section aria-label='Text reminders' className={CARD}>
      <div className='flex min-w-0 flex-col gap-4'>
        <div>
          <h3 className='text-sm font-medium'>Text reminders</h3>
          <p className='text-muted-foreground text-xs'>
            The country picks the language, you can still change it.
          </p>
        </div>
        <PhoneInput
          label="Patient's phone"
          value={phone}
          onValueChange={changePhone}
        />
        <Segments
          label='Language of the texts'
          value={language}
          segments={LANGUAGES}
          onValueChange={changeLanguage}
        />
        <label className='flex items-center justify-between gap-3 text-[13px]'>
          Tell the patient about delays
          <Switch checked={hasLateNote} onCheckedChange={changeLateNote} />
        </label>
        <div className='flex items-center justify-between gap-3'>
          <p aria-live='polite' className='text-muted-foreground text-xs'>
            {statusOf(isSaved)}
          </p>
          <Button disabled={isBlocked} onClick={() => setIsSaved(true)}>
            Save the reminders
          </Button>
        </div>
      </div>
      <div className={SCREEN}>
        <p className='text-muted-foreground mb-auto flex items-center gap-1.5 text-xs text-pretty tabular-nums'>
          <PhoneIcon className='size-3.5 shrink-0' />
          {receiverTextOf(phone)}
        </p>
        <p key={`${language}-reminder`} className={BUBBLE} lang={language}>
          <BellIcon className='text-muted-foreground me-1 inline size-3' />
          {REMINDER[language]}
        </p>
        {hasLateNote && (
          <p key={`${language}-late`} className={BUBBLE} lang={language}>
            {LATE_NOTE[language]}
          </p>
        )}
      </div>
    </section>
  );
}
