// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// A City Note's shareable page: large photo, caption, Category and Origin, Severity,
// Ridiculousness, Attributes, Remark, Captured at, street address, places (each linking to the
// wall filtered by it) and a small map, plus social preview metadata (the photo and the caption)
// for messaging apps.
import type { Metadata } from 'next';
import { shownCaption } from '@/lib/caption';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { NoteDetail } from '@/components/public/note-detail';
import { categoryLabel } from '@/components/public/tile';
import { serverEnv } from '@/lib/env';
import { imgUrl } from '@/lib/img';
import { intlLocale, isLocale, LOCALES, messages } from '@/lib/i18n';
import { placeName } from '@/lib/places';
import { cachedPublicNote } from '@/lib/public-data';
import s from '@/components/public/note.module.css';

type Props = PageProps<'/[lang]/notes/[id]'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const note = await cachedPublicNote(id);
  if (!note) notFound();
  const caption = shownCaption(lang, note);
  const title = [categoryLabel(lang, note.category), placeName(lang, note)]
    .filter(Boolean)
    .join(' · ');
  const image = {
    url: imgUrl(id, 1600, note.photoVersion),
    width: 1600,
    type: 'image/webp',
    alt: caption,
  };
  return {
    metadataBase: new URL(serverEnv().SITE_URL),
    title,
    description: caption,
    alternates: {
      canonical: `/${lang}/notes/${id}`,
      languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}/notes/${id}`])),
    },
    openGraph: {
      type: 'article',
      siteName: messages(lang).site.name,
      title,
      description: caption,
      url: `/${lang}/notes/${id}`,
      locale: intlLocale(lang).replace('-', '_'),
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description: caption, images: [image.url] },
  };
}

async function Detail({ params }: Props) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const note = await cachedPublicNote(id);
  if (!note) notFound();
  return <NoteDetail locale={lang} note={note} />;
}

export default function NotePage(props: Props) {
  return (
    <main className={s.page}>
      <Suspense fallback={<p className={s.loading}>…</p>}>
        <Detail {...props} />
      </Suspense>
    </main>
  );
}
