// @feature Feedback Board (feedback-board)
// @feature Platform Infrastructure (platform-infrastructure)
// @feature Public Visual Design (public-visual-design)
// The public feedback board: approved Suggestions only, filter by roadmap status, sort by votes
// (default) or newest, Owner responses, plus the submission form. The list is cached and tagged;
// votes and moderation refresh it.
import sign from '@/components/ui/sign.module.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import { cacheLife, cacheTag } from 'next/cache';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import {
  BOARD_SORTS,
  listBoard,
  ROADMAP_STATUSES,
  type BoardSort,
  type RoadmapStatus,
} from '@city-notes/core/feedback';
import { SuggestionCard } from '@/components/feedback/suggestion-card';
import { SuggestionForm } from '@/components/feedback/suggestion-form';
import { VoteButton } from '@/components/feedback/vote-button';
import s from '@/components/feedback/feedback.module.css';
import ui from '@/components/ui/ui.module.css';
import print from '@/components/public/print.module.css';
import { database } from '@/lib/db';
import { serverEnv } from '@/lib/env';
import { SUGGESTIONS_TAG } from '@/lib/feedback';
import { isLocale, messages, type Locale } from '@/lib/i18n';

type Props = PageProps<'/[lang]/feedback'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = messages(lang).feedback;
  return { title: t.heading, description: t.intro };
}

async function cachedBoard(status: RoadmapStatus | undefined, sort: BoardSort) {
  'use cache';
  cacheLife('minutes');
  cacheTag(SUGGESTIONS_TAG);
  return listBoard(database().db, { status, sort });
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function boardHref(locale: Locale, status?: RoadmapStatus, sort?: BoardSort) {
  const p = new URLSearchParams();
  if (status) p.set('status', status);
  if (sort && sort !== 'votes') p.set('sort', sort);
  const q = p.toString();
  return `/${locale}/feedback${q ? `?${q}` : ''}`;
}

async function Board({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const sp = await searchParams;
  const statusParam = one(sp.status);
  const sortParam = one(sp.sort);
  const status = (ROADMAP_STATUSES as readonly string[]).includes(statusParam ?? '')
    ? (statusParam as RoadmapStatus)
    : undefined;
  const sort: BoardSort = (BOARD_SORTS as readonly string[]).includes(sortParam ?? '')
    ? (sortParam as BoardSort)
    : 'votes';
  const items = await cachedBoard(status, sort);
  const t = messages(lang).feedback;

  return (
    <section className={s.board} aria-labelledby="board-heading">
      <h2 id="board-heading">{t.board.heading}</h2>
      <nav className={s.filters} aria-label={t.board.status}>
        <Link
          className={ui.button}
          href={boardHref(lang, undefined, sort)}
          aria-current={!status ? 'page' : undefined}
        >
          {t.board.all}
        </Link>
        {ROADMAP_STATUSES.map((st) => (
          <Link
            key={st}
            className={ui.button}
            href={boardHref(lang, st, sort)}
            aria-current={status === st ? 'page' : undefined}
          >
            {t.roadmap[st]}
          </Link>
        ))}
      </nav>
      <nav className={s.filters} aria-label={t.board.sort}>
        {BOARD_SORTS.map((so) => (
          <Link
            key={so}
            className={ui.button}
            href={boardHref(lang, status, so)}
            aria-current={sort === so ? 'page' : undefined}
          >
            {so === 'votes' ? t.board.votes : t.board.newest}
          </Link>
        ))}
      </nav>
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
      <header className="flow">
        <h1 className={`${sign.plate} ${sign.heading}`}>{t.heading}</h1>
        <p className={s.intro}>{t.intro}</p>
        <a className={`${ui.primary} ${s.jump}`} href="#suggest-heading">
          {t.write}
        </a>
      </header>
      <div className={s.columns}>
        <Suspense fallback={<p>…</p>}>
          <Board {...props} />
        </Suspense>
        <Suspense fallback={null}>
          <Form params={props.params} />
        </Suspense>
      </div>
    </main>
  );
}
