// @feature Design Review (public-visual-design)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature Owner Dashboard (owner-dashboard)
// @feature City Note Capture (city-note-capture)
// @feature Site Navigation (site-navigation)
// Every public and Owner screen over the seeded content, including the opened details and the
// filter sheet. Captures only: no assertions (see playwright.review.config.ts). Each screen is
// its own entry, so REVIEW_SCREENS or --grep can pick one.
import { type Page, test } from '@playwright/test';
import { city, env, wanted } from './context';
import { reviewSeeder } from './seed';
import { type Screen, shoot } from './shoot';

const seeder = reviewSeeder(env, city);
const ids = { longId: '', reviewId: '', boardMarker: '' };

test.beforeAll(async ({ baseURL, request }) => {
  test.setTimeout(5 * 60_000);
  Object.assign(ids, await seeder.seed());
  await seeder.revalidate(baseURL!);
  // The internal route drops only City Note data. The feedback board is cached for minutes
  // (cacheLife) and refreshes on a request after about one: ask until it shows the seed.
  if (wanted('feedback'))
    for (let i = 0; i < 30; i++) {
      const html = await (await request.get(`/${city.defaultLanguage}/feedback`)).text();
      if (html.includes(ids.boardMarker)) break;
      await new Promise((r) => setTimeout(r, 5_000));
    }
});
test.afterAll(async () => {
  await seeder.reset();
  await seeder.close();
});

/** The map is drawn with the real basemap, so it needs the network; give it time. */
async function mapReady(page: Page) {
  await page
    .getByTestId('city-map')
    .and(page.locator('[data-ready="true"]'))
    .waitFor({ timeout: 15_000 });
}

const screens: Screen[] = [
  // Public
  { id: 'wall', path: (l) => `/${l}` },
  {
    id: 'map',
    path: (l) => `/${l}?view=map`,
    fullPage: false,
    prepare: mapReady,
  },
  {
    id: 'filter-sheet',
    path: (l) => `/${l}`,
    fullPage: false,
    // Radix marks the Filters trigger; no visible text, so it works in every Site Language.
    prepare: async (page) => {
      await page.locator('button[aria-haspopup="dialog"]').first().click();
      await page.getByRole('dialog').waitFor();
    },
  },
  {
    id: 'details',
    path: (l) => `/${l}`,
    fullPage: false,
    // The print with the longest Caption, opened from the wall (modal on a phone, panel wide).
    prepare: async (page) => {
      const tile = page.locator(`[data-note-id="${ids.longId}"] a`);
      await tile.scrollIntoViewIfNeeded();
      await tile.click();
      await page.getByTestId('detail-modal').or(page.getByTestId('detail-panel')).waitFor();
    },
  },
  { id: 'note-page', path: (l) => `/${l}/notes/${ids.longId}` },
  { id: 'feedback', path: (l) => `/${l}/feedback` },
  { id: 'not-found', path: (l) => `/${l}/notes/00000000-0000-4000-8000-000000000000` },
  { id: 'offline', path: () => '/~offline', oneLanguage: true },
  // Owner
  { id: 'sign-in', path: (l) => `/${l}/owner/sign-in` },
  { id: 'dashboard', path: (l) => `/${l}/owner`, owner: true },
  { id: 'capture', path: (l) => `/${l}/owner/capture`, owner: true },
  { id: 'review-queue', path: (l) => `/${l}/owner/review`, owner: true },
  { id: 'review-item', path: (l) => `/${l}/owner/review/${ids.reviewId}`, owner: true },
  { id: 'owner-feedback', path: (l) => `/${l}/owner/feedback`, owner: true },
];

for (const screen of screens)
  test(screen.id, async ({ browser }) => {
    test.skip(!wanted(screen.id), 'not in REVIEW_SCREENS');
    await shoot(browser, screen);
  });
