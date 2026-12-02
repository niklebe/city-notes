// @feature City Note Analysis (city-note-analysis)
// @feature Owner Interface Language (owner-interface-language)
// Names for the ids the review screens show, in one locale. Category and Attribute names come from
// the Taxonomy; everything else from the Owner catalogue. An id without a name is shown as it is.
import { CATEGORY_LABELS, type Category } from '@city-notes/core/taxonomy';
import { messages, type Locale } from '@/lib/i18n';
import { ownerMessages } from '@/lib/i18n/owner';

export function reviewLabels(locale: Locale) {
  const t = ownerMessages(locale).review;
  const pub = messages(locale);
  const from = (names: Record<string, string>) => (id: string | null | undefined) =>
    id ? (names[id] ?? id) : '—';
  return {
    category: (id: string | null | undefined) =>
      id ? (CATEGORY_LABELS[id as Category]?.[locale] ?? id) : '—',
    severity: from(pub.severity),
    ridiculousness: from(pub.ridiculousness),
    family: from(t.families),
    status: from(t.statuses),
    agreement: from(t.agreements),
    confidence: from(t.confidenceLevels),
    quality: from(t.qualityFlags),
    attributeValue: from(t.attributeValues),
    reason(reason: string | null): string {
      if (!reason) return '';
      if (reason.startsWith('retries_exhausted'))
        return t.retriesExhausted(reason.split(':')[1] ?? '');
      return t.reasons[reason] ?? reason;
    },
  };
}
