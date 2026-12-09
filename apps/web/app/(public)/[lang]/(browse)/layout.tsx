// @feature Map And List Browsing (browse-map-and-list)
// The home page and the slot that shows City Note details over it (ADR 0023). The route group
// keeps the slot off the other public pages.
import { DetailSlot } from '@/components/public/detail-context';

export default function BrowseLayout({ children, detail }: LayoutProps<'/[lang]'>) {
  return <DetailSlot detail={detail}>{children}</DetailSlot>;
}
