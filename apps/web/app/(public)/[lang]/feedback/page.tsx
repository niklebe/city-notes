// @feature Feedback Board (feedback-board)
// @feature Platform Infrastructure (platform-infrastructure)
// @feature Public Visual Design (public-visual-design)
// @feature Legal Notices (legal-notices)
// The public feedback board: every approved Suggestion, most votes first (newest among ties), with
// no filter and no order to choose (ADR 0030; old `?status=`/`?sort=` links are ignored), Owner
// responses, plus the submission form. The list is cached and tagged; votes and moderation refresh it.
import type { Metadata } from 'next';
import Link from 'next/link';
import { cacheLife, cacheTag } from 'next/cache';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { listBoard } from '@city-notes/core/feedback';
import { SUGGEST_ANCHOR, SuggestBar } from '@/components/feedback/suggest-bar';
import { SuggestionCard } from '@/components/feedback/suggestion-card';
import { SuggestionForm } from '@/components/feedback/suggestion-form';
import { VoteButton } from '@/components/feedback/vote-button';
import s from '@/components/feedback/feedback.module.css';
import print from '@/components/public/print.module.css';
import { database } from '@/lib/db';
import { serverEnv } from '@/lib/env';
import { SUGGESTIONS_TAG } from '@/lib/feedback';
import { isLocale, messages } from '@/lib/i18n';

type Props = PageProps<'/[lang]/feedback'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = messages(lang).feedback;
  return { title: t.heading, description: messages(lang).site.tagline };
}

async function cachedBoard() {
  'use cache';
  cacheLife('minutes');
  cacheTag(SUGGESTIONS_TAG);
  return listBoard(database().db);
}

async function Board({ params }: Pick<Props, 'params'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  // Rendered per request, as when it read the address's filters: the image builds with no database.
  await connection();
  const items = await cachedBoard();
  const t = messages(lang).feedback;

  return (
    <section className={s.board} aria-labelledby="board-heading">
      <h2 id="board-heading">{t.board.heading}</h2>
      {items.length === 0 ? (
        <p className={`${print.print} ${print.text} ${s.empty}`}>{t.board.empty}</p>
      ) : (
        <ul className={s.list}>
          {items.map((item) => (
            <SuggestionCard
              key={item.id}
              item={item}
              locale={lang}
              vote={<VoteButton id={item.id} votes={item.votes} locale={lang} />}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

async function Form({ params }: Pick<Props, 'params'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  // Rendered per request: the site key is a runtime variable, absent while the image builds.
  await connection();
  return <SuggestionForm locale={lang} siteKey={serverEnv().NEXT_PUBLIC_TURNSTILE_SITE_KEY} />;
}

export default async function FeedbackPage(props: Props) {
  const { lang } = await props.params;
  if (!isLocale(lang)) notFound();
  const t = messages(lang).feedback;
  return (
    <main className={s.page}>
      <h1 className="visually-hidden">{t.heading}</h1>
      <div className={s.columns}>
        <Suspense fallback={<p>…</p>}>
          <Board params={props.params} />
        </Suspense>
        <div id={SUGGEST_ANCHOR}>
          <Suspense fallback={null}>
            <Form params={props.params} />
          </Suspense>
          {/* The notice route for Suggestions (Digital Services Act): who to write to. */}
          <p className={s.object}>
            {t.object}{' '}
            <Link href={`/${lang}/privacy#contact`}>{messages(lang).footer.privacy}</Link>
          </p>
        </div>
      </div>
      <SuggestBar label={t.write} />
    </main>
  );
}
