// @feature City Note Analysis (city-note-analysis)
// Owner-facing labels for review reasons and statuses (the Owner UI is English-only).
export const REASON_LABELS: Record<string, string> = {
  layer_disagreement: 'Layers disagree',
  low_confidence: 'Low confidence',
  not_checked: 'Triage unavailable',
  remark_conflict: 'Remark contradicts photo',
  unclassifiable: 'Unclassifiable',
  no_problem_visible: 'No problem visible',
  invalid_output: 'Invalid model output',
  content_refused: 'Model refused',
  unreadable_photo: 'Photo unreadable',
  original_missing: 'Original missing',
};

export function reasonLabel(reason: string | null): string {
  if (!reason) return '';
  if (reason.startsWith('retries_exhausted')) return `Retries exhausted (${reason.split(':')[1]})`;
  return REASON_LABELS[reason] ?? reason;
}

export const FILTER_LABELS = {
  'needs-review': 'Needs review',
  failed: 'Failed',
  'low-confidence': 'Low confidence',
} as const;

export const humanise = (id: string | null | undefined) =>
  id ? id.charAt(0).toUpperCase() + id.slice(1).replaceAll('-', ' ') : '—';
