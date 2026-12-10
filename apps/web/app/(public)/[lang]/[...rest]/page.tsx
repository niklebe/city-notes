// @feature Map And List Browsing (browse-map-and-list)
// @feature Site Navigation (site-navigation)
// Any other address under a Site Language gets this site's not-found page, not Next's bare one.
import { notFound } from 'next/navigation';

export default function Unknown(): never {
  notFound();
}
