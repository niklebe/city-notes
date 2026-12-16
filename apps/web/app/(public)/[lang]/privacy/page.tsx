// @feature Legal Notices (legal-notices)
// @feature Public Visual Design (public-visual-design)
// The privacy-and-contact page (ADR 0033): who runs the site, what it collects, who processes it,
// how to object or have something removed, and the supervisory authority. The text lives in the
// message catalogues and the operator details in the City Entry; nothing here names a person.
// Static per Site Language, so it is edge-cacheable like every other public page.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Fragment, type ReactNode } from 'react';
import print from '@/components/public/print.module.css';
import { isLocale, messages, type Messages } from '@/lib/i18n';
import s from './privacy.module.css';

/**
 * Whether City Note details offer the Report control (change add-city-note-reports). Whichever of
 * the two changes lands second sets this to true.
 */
const REPORT_CONTROL = false;

type Props = PageProps<'/[lang]/privacy'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = messages(lang).privacy;
  return { title: t.title, description: t.intro };
}

/** A paragraph with `{email}` and `{authority}` turned into links. */
function Paragraph({ text, t }: { text: string; t: Messages['privacy'] }) {
  const parts = text.split(/(\{email\}|\{authority\})/);
  const out: ReactNode[] = parts.map((part, i) => {
    if (part === '{email}')
      return (
        <a key={i} href={`mailto:${t.contactEmail}`}>
          {t.contactEmail}
        </a>
      );
    if (part === '{authority}')
      return (
        <a key={i} href={t.authorityUrl} rel="noopener noreferrer">
          {t.authorityName}
        </a>
      );
    return <Fragment key={i}>{part}</Fragment>;
  });
  return <p>{out}</p>;
}

export default async function PrivacyPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = messages(lang).privacy;
  return (
    <main className={`u-container ${s.page}`}>
      <article className={`${print.print} ${print.text} flow ${s.article}`}>
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
        {t.sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-heading`}
            className="flow"
          >
            <h2 id={`${section.id}-heading`}>{section.heading}</h2>
            {section.body.map((text, i) =>
              text === '{report}' ? (
                REPORT_CONTROL ? (
                  <p key={i}>{t.report}</p>
                ) : null
              ) : (
                <Paragraph key={i} text={text} t={t} />
              ),
            )}
          </section>
        ))}
      </article>
    </main>
  );
}
