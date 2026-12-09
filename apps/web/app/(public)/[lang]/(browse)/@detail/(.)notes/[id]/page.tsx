// @feature Map And List Browsing (browse-map-and-list)
// A City Note opened from the home page: the same details as its own page, in a panel or modal.
// A full load of the same address is not intercepted and gets the full page.
import { categoryLabel } from '@/components/public/tile';
import { placeName } from '@/lib/places';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { DetailFrame } from '@/components/public/detail-frame';
import { NoteDetail } from '@/components/public/note-detail';
import { isLocale } from '@/lib/i18n';
import { cachedPublicNote } from '@/lib/public-data';

type Props = PageProps<'/[lang]/notes/[id]'>;

async function Detail({ params }: Props) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const note = await cachedPublicNote(id);
  if (!note) notFound();
  return (
    <DetailFrame
      locale={lang}
      id={id}
      title={[categoryLabel(lang, note.category), placeName(lang, note)]
        .filter(Boolean)
        .join(' · ')}
    >
      <NoteDetail locale={lang} note={note} />
    </DetailFrame>
  );
}

export default function InterceptedNote(props: Props) {
  return (
    <Suspense fallback={<p>…</p>}>
      <Detail {...props} />
    </Suspense>
  );
}
