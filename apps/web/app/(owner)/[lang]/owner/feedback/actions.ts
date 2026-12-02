'use server';
// @feature Feedback Board (feedback-board)
// @feature Owner Interface Language (owner-interface-language)
// Owner moderation of Suggestions. Each action checks the Owner session, then drops the cached
// public board so the change shows on the next request. Each is bound to the page's locale.
import { revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  approveSuggestion,
  mergeSuggestion,
  rejectSuggestion,
  setRoadmap,
  type ModerationResult,
} from '@city-notes/core/feedback';
import { database } from '@/lib/db';
import { SUGGESTIONS_TAG } from '@/lib/feedback';
import { toLocale } from '@/lib/i18n/locales';
import { requireOwner } from '@/lib/owner';

function done(lang: string, res: ModerationResult, what: string): never {
  if (res.ok) revalidateTag(SUGGESTIONS_TAG, { expire: 0 });
  redirect(`/${toLocale(lang)}/owner/feedback?${res.ok ? `done=${what}` : `error=${res.error}`}`);
}

const str = (form: FormData, k: string) => {
  const v = form.get(k);
  return typeof v === 'string' ? v : '';
};

export async function approve(lang: string, id: string) {
  await requireOwner();
  done(lang, await approveSuggestion(database().db, id), 'approved');
}

export async function reject(lang: string, id: string) {
  await requireOwner();
  done(lang, await rejectSuggestion(database().db, id), 'rejected');
}

export async function merge(lang: string, id: string, form: FormData) {
  await requireOwner();
  done(lang, await mergeSuggestion(database().db, id, str(form, 'into')), 'merged');
}

export async function saveRoadmap(lang: string, id: string, form: FormData) {
  await requireOwner();
  done(
    lang,
    await setRoadmap(database().db, id, {
      roadmapStatus: str(form, 'roadmapStatus'),
      ownerResponse: str(form, 'ownerResponse'),
    }),
    'saved',
  );
}
