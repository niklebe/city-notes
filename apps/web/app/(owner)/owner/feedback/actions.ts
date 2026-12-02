'use server';
// @feature Feedback Board (feedback-board)
// Owner moderation of Suggestions. Each action checks the Owner session, then drops the cached
// public board so the change shows on the next request.
import { revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  approveSuggestion,
  mergeSuggestion,
  rejectSuggestion,
  setRoadmap,
  type ModerationResult,
} from '@ra/core/feedback';
import { database } from '@/lib/db';
import { SUGGESTIONS_TAG } from '@/lib/feedback';
import { requireOwner } from '@/lib/owner';

function done(res: ModerationResult, what: string): never {
  if (res.ok) revalidateTag(SUGGESTIONS_TAG, { expire: 0 });
  redirect(`/owner/feedback?${res.ok ? `done=${what}` : `error=${res.error}`}`);
}

const str = (form: FormData, k: string) => {
  const v = form.get(k);
  return typeof v === 'string' ? v : '';
};

export async function approve(id: string) {
  await requireOwner();
  done(await approveSuggestion(database().db, id), 'approved');
}

export async function reject(id: string) {
  await requireOwner();
  done(await rejectSuggestion(database().db, id), 'rejected');
}

export async function merge(id: string, form: FormData) {
  await requireOwner();
  done(await mergeSuggestion(database().db, id, str(form, 'into')), 'merged');
}

export async function saveRoadmap(id: string, form: FormData) {
  await requireOwner();
  done(
    await setRoadmap(database().db, id, {
      roadmapStatus: str(form, 'roadmapStatus'),
      ownerResponse: str(form, 'ownerResponse'),
    }),
    'saved',
  );
}
