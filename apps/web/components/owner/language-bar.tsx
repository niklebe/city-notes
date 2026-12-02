'use client';
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// The language switch above every Owner screen but capture, which renders its own so that it can
// withhold it while a photo is unsaved (switching remounts the page and would lose the photo).
import { useSelectedLayoutSegment } from 'next/navigation';
import { Suspense } from 'react';
import { LocaleSwitch } from '@/components/public/locale-switch';
import { LOCALES, type Locale } from '@/lib/i18n/locales';
import s from './language-bar.module.css';

function Bar(props: { locale: Locale }) {
  if (useSelectedLayoutSegment() === 'capture' || LOCALES.length < 2) return null;
  return (
    <div className={`${s.bar} u-container`}>
      <LocaleSwitch {...props} />
    </div>
  );
}

export function LanguageBar(props: { locale: Locale }) {
  return (
    <Suspense fallback={null}>
      <Bar {...props} />
    </Suspense>
  );
}
