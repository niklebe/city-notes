// @feature Feedback Board (feedback-board)
// One approved Suggestion. All Viewer text is rendered as React text nodes: never HTML, never
// Markdown, and URLs stay plain (not links).
import type { BoardItem } from '@city-notes/core/feedback';
import { formatDate, messages, type Locale } from '@/lib/i18n';
import print from '@/components/public/print.module.css';
import s from './feedback.module.css';

export function SuggestionCard({
  item,
  locale,
  vote,
}: {
  item: BoardItem;
  locale: Locale;
  vote?: React.ReactNode;
}) {
  const t = messages(locale).feedback;
  return (
    <li
      className={`${print.print} ${s.card}`}
      data-suggestion-id={item.id}
      data-roadmap={item.roadmapStatus}
    >
      <div className={s.vote}>{vote}</div>
      <div className={s.cardBody}>
        <div className={s.cardHead}>
          <h3 className={s.title}>{item.title}</h3>
          <span className={s.status} data-status={item.roadmapStatus}>
            {t.roadmap[item.roadmapStatus]}
          </span>
        </div>
        {item.body && <p className={s.text}>{item.body}</p>}
        <p className={s.byline}>
          {item.displayName && <span>{t.board.by(item.displayName)} · </span>}
          <time dateTime={item.createdAt}>{formatDate(locale, item.createdAt)}</time>
        </p>
        {item.ownerResponse && (
          <div className={s.response}>
            <span className={s.responseLabel}>{t.board.response}</span>
            <p className={s.text}>{item.ownerResponse}</p>
          </div>
        )}
      </div>
    </li>
  );
}
