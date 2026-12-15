// @feature Site Navigation (site-navigation)
// @feature Public Visual Design (public-visual-design)
// The condensed face of the name plate (ADR 0029), self-hosted by next/font at build time. Roboto
// Condensed's Greek capitals are the closer match to the Greek street sign.
import { Roboto_Condensed } from 'next/font/google';

export const plateFont = Roboto_Condensed({
  subsets: ['latin', 'greek'],
  weight: '700',
  display: 'swap',
  variable: '--font-plate',
});
