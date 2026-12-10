// @feature Map And List Browsing (browse-map-and-list)
// @feature Owner Dashboard (owner-dashboard)
// @feature City Note Capture (city-note-capture)
// The page background where CSS variables cannot reach: the manifest and the browser's theme
// colour. Keep in step with --color-bg in app/globals.css.
export const BACKGROUND = { light: '#e9e0d2', dark: '#241f1a' } as const;

export const THEME_COLOR = [
  { media: '(prefers-color-scheme: light)', color: BACKGROUND.light },
  { media: '(prefers-color-scheme: dark)', color: BACKGROUND.dark },
];
