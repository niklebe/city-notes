// @feature Design Review (public-visual-design)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// The public pages with nothing seeded. Runs before b-screens (files run in name order, one
// worker), so the review database holds no City Notes or Suggestions yet. Captures only: no
// assertions (see playwright.review.config.ts).
import { test } from '@playwright/test';
import { wanted } from './context';
import { type Screen, shoot } from './shoot';

const screens: Screen[] = [
  { id: 'wall-empty', path: (l) => `/${l}` },
  { id: 'feedback-empty', path: (l) => `/${l}/feedback` },
];

for (const screen of screens)
  test(screen.id, async ({ browser }) => {
    test.skip(!wanted(screen.id), 'not in REVIEW_SCREENS');
    await shoot(browser, screen);
  });
