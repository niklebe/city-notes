'use server';
// @feature City Note Reports (city-note-reports)
// @feature Owner Interface Language (owner-interface-language)
// The Owner's decisions on a reported City Note (ADR 0032). Each checks the Owner session, changes
// Postgres in one transaction, drops the cached public data for the list and the City Note, and
// ends back on the Reports page in the page's locale.
import { revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { restoreReported, upholdReports, type ReportDecision } from '@city-notes/core/reports';
import { database } from '@/lib/db';
import { toLocale } from '@/lib/i18n/locales';
import { requireOwner } from '@/lib/owner';
import { LIST_TAG, noteTag } from '@/lib/public-data';

function done(lang: string, id: string, res: ReportDecision, what: string): never {
  if (res.ok) for (const tag of [LIST_TAG, noteTag(id)]) revalidateTag(tag, { expire: 0 });
  redirect(`/${toLocale(lang)}/owner/reports?${res.ok ? `done=${what}` : `error=${res.error}`}`);
}

export async function restore(lang: string, id: string) {
  await requireOwner();
  done(lang, id, await restoreReported(database().db, id), 'restored');
}

export async function keepHidden(lang: string, id: string) {
  await requireOwner();
  done(lang, id, await upholdReports(database().db, id), 'upheld');
}
