// @feature Feedback Board (feedback-board)
// @feature Public Visual Design (public-visual-design)
// One approved Suggestion, on the page's ground (not a print; ADR 0030). All Viewer text is rendered
// as React text nodes: never HTML, never Markdown, and URLs stay plain (not links). The roadmap
// status shows only once it is past `open`, and names itself in a tooltip.
import type { BoardItem } from '@city-notes/core/feedback';
import { formatDate, messages, type Locale } from '@/lib/i18n';
import { TagTip } from '@/components/ui/icon-button';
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
    <li className={s.card} data-suggestion-id={item.id} data-roadmap={item.roadmapStatus}>
      <div className={s.vote}>{vote}</div>
      <div className={s.cardBody}>
        <div className={s.cardHead}>
          <h3 className={s.title}>{item.title}</h3>
          {item.roadmapStatus !== 'open' && (
            <TagTip kind={t.board.status} value={t.roadmap[item.roadmapStatus]}>
              <span className={s.status} data-status={item.roadmapStatus}>
                <span className="visually-hidden">{t.board.status}: </span>
                {t.roadmap[item.roadmapStatus]}
              </span>
            </TagTip>
          )}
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
