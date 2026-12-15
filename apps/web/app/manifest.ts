// @feature Owner Dashboard (owner-dashboard)
// @feature City Note Capture (city-note-capture)
// @feature City Configuration (city-configuration)
// @feature Map And List Browsing (browse-map-and-list)
import type { MetadataRoute } from 'next';
import { city } from '@/lib/city';
import { BACKGROUND } from '@/lib/theme-colors';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: city.siteName[city.defaultLanguage]!,
    short_name: city.shortName,
    description: city.text.tagline[city.defaultLanguage],
    // Sends the Owner to the dashboard and everyone else to the wall.
    start_url: '/start',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: BACKGROUND.light,
    theme_color: BACKGROUND.light,
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
