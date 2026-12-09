// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// A City Note's shareable page: large photo, Caption, Joke, Category and Origin, Severity,
// Ridiculousness, Attributes, Remark, Captured at, street address, places (each linking to the
// wall filtered by it) and a small map, plus social preview metadata (the photo and the Caption)
// for messaging apps.
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { NoteDetail } from '@/components/public/note-detail';
import { categoryLabel } from '@/components/public/tile';
import { serverEnv } from '@/lib/env';
import { intlLocale, isLocale, LOCALES, messages, pick } from '@/lib/i18n';
import { placeName } from '@/lib/places';
import { cachedPublicNote } from '@/lib/public-data';
import s from '@/components/public/note.module.css';

type Props = PageProps<'/[lang]/notes/[id]'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const note = await cachedPublicNote(id);
  if (!note) notFound();
  const caption = pick(lang, note.caption);
  const title = [categoryLabel(lang, note.category), placeName(lang, note)]
    .filter(Boolean)
    .join(' · ');
  const image = {
    url: `/img/${id}/1600.webp`,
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
  return (
    <>
      <Link className={s.back} href={`/${lang}`}>
        ← {messages(lang).note.back}
      </Link>
      <NoteDetail locale={lang} note={note} />
    </>
  );
}

export default function NotePage(props: Props) {
  return (
    <main className={s.page}>
      <Suspense fallback={<p>…</p>}>
        <Detail {...props} />
      </Suspense>
    </main>
  );
}
