'use client';
// @feature Place Search (place-search)
// @feature City Note Capture (city-note-capture)
// @feature City Note Places (city-note-places)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// Review: move a City Note's public Location with the pin map and place search. Nothing changes
// until Save Location, which uses the Owner location route; the page then refreshes.
import { isInArea } from '@city-notes/core/geo';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import capture from '@/components/capture/capture.module.css';
import ui from '@/components/ui/ui.module.css';
import { city } from '@/lib/city';
import type { Locale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';

const PinMap = dynamic(() => import('@/components/capture/pin-map'), {
  ssr: false,
  loading: () => <div className={capture.map} />,
});

type Point = { lat: number; lon: number };

export function LocationEditor({
  locale,
  noteId,
  initial,
  styleUrl,
  placeSearchUrl,
}: {
  locale: Locale;
  noteId: string;
  initial: Point;
  styleUrl: string;
  placeSearchUrl: string;
}) {
  const t = ownerMessages(locale).location;
  const router = useRouter();
  const [pin, setPin] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  const moved = pin.lat !== saved.lat || pin.lon !== saved.lon;

  const save = async () => {
    setStatus('saving');
    try {
      const res = await fetch(`/api/owner/notes/${noteId}/location`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ lat: pin.lat, lon: pin.lon }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setSaved(pin);
      setStatus('saved');
      router.refresh();
    } catch {
      setStatus('failed');
    }
  };

  return (
    <section className={`${capture.editor} flow`} aria-label={t.heading}>
      <h2 className={capture.sectionTitle}>{t.heading}</h2>
      <p className={capture.muted}>{t.help}</p>
      <PinMap
        value={pin}
        compact={{ fullScreen: t.fullScreen, exitFullScreen: t.exitFullScreen }}
        styleUrl={styleUrl}
        onChange={(p) => {
          setPin(p);
          setStatus('idle');
        }}
        search={
          placeSearchUrl
            ? {
                url: placeSearchUrl,
                lang: city.languageDefs[locale]?.placeSearchLanguage,
                locale,
              }
            : undefined
        }
      />
      {!isInArea(city.area, pin.lon, pin.lat) && (
        <p role="status" className={capture.warning}>
          {t.outOfArea}
        </p>
      )}
      <button
        type="button"
        className={ui.button}
        disabled={!moved || status === 'saving'}
        onClick={save}
      >
        {t.save}
      </button>
      {status === 'saved' && <p role="status">{t.saved}</p>}
      {status === 'failed' && (
        <p role="alert" className={capture.error}>
          {t.saveFailed}
        </p>
      )}
    </section>
  );
}
