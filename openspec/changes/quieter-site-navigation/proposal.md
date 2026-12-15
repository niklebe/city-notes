# Proposal: quieter-site-navigation

## Why

The site's navigation is loud and changes from page to page. It has a two-row road-sign header, a second Owner row, a language switch, a text toolbar, and boxed back buttons that look like actions. The Owner said it "feels like Facebook in the early 2000s" and asked for navigation that is subtle, stays the same on every page, and puts anything that isn't central behind a menu. This change builds the mockup the Owner approved in design-propose (rev 7, 2026-12-15).

## What Changes

**Header**
- One quiet row on every page, public and Owner: the name plate, Wall and Map as icon buttons, and a menu button.
- The green direction signs, the separate language switch and the Owner row are removed. **BREAKING** for the spec's road-sign header.
- The menu holds what isn't central:
  - Suggest a feature.
  - The language, as a globe with ΕΛ / EN.
  - For the Owner: Dashboard, New City Note, Review, Feedback, then Sign out last.
- The name plate looks like a real Greek street sign:
  - deep blue, with a white inset line with curved corners;
  - all caps, in a condensed face that has Greek letters;
  - the proportions of the reference photo, about 1.85:1;
  - tilted 3°;
  - the interjected letter (A in PAROADY, Ο in ΠΑΡΟΔΙΑ) in bright red and slightly larger.

**Icons**
- Icons come from Lucide. Every icon-only control has an accessible name and a tooltip.

**Wall**
- The toolbar becomes the count plus three icon buttons: Search, Filters with an active-count badge, and Order as a dropdown.
- The Wall/Map toggle moves up into the header.
- The "only this map area" filter is removed: the wall never filters by map area. **BREAKING** for `?bbox=` links, which are now ignored.

**City Note details**
- Header line: a back icon button, then a left-aligned title with a Category icon badge.
- Origin, Severity and Ridiculousness become tags:
  - Origin: an Origin-tinted tag with an icon.
  - Severity: a gauge tag with a three-step meter.
  - Ridiculousness: a pale tag in its own tint for each level.
- Places become one line of quiet links instead of plates.
- The address links to Google Maps.
- Attributes become icon chips. Every Category and every Attribute has its own icon.
- The mini-map is shorter and has two icon buttons: Open in Google Maps and Full screen.

**Feedback board**
- The intro is removed. On phones, a "Write a suggestion" button is pinned to the bottom of the screen.

**Review queue**
- A plain heading.
- The filters become one row of icon segments, each with its count.

**Review item**
- The same header line as the details.
- A "Change photo" button that replaces the photo and reruns the Analysis. This is new behaviour, and the rerun makes paid calls.
- The facts and the Attributes are collapsed behind "See more".
- No visible label on the place search.
- A shorter location map with a full-screen button.

**Palette**
- Two named exceptions to the pale palette: the plate blue and the red letter.
- New pale tints for Origin tags and Ridiculousness levels.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `site-navigation`: one header row with icons and a menu replaces the road-sign header, the Owner row and the separate language switch. The current-page mark, Sign out, the unsaved-capture guard and phone fit are restated for the menu.
- `public-visual-design`:
  - New name plate (all caps, red letter, tilt, ratio). The header drops its direction signs.
  - Places become a line of links, and facts become tags.
  - The road-sign style is limited to the name plate. Page headings are plain headings.
  - Palette exceptions for the plate.
  - Icon-only controls get names.
- `city-configuration`: the header shows the site name in capitals on the plate. The accessible name and the page title keep the entry's capitalisation.
- `owner-interface-language`: the Owner's language switch moves into the menu. It keeps the same behaviour.
- `browse-map-and-list`:
  - The "only this area" filter is removed.
  - The phone Wall/Map switch moves into the header.
  - City Note details get a Google Maps link and a full-screen map.
- `owner-dashboard`:
  - The review item gets the shared header line and collapsed facts and Attributes.
  - The back control becomes an icon button.
  - The review queue filters become icon segments.
- `feedback-board`: on phones, the form is reached from a pinned button instead of a control at the top.
- `city-note-analysis`: the Owner can change a City Note's photo, which starts a new Analysis under the existing daily cost cap.

## Impact

- **Code** (`apps/web`):
  - `components/nav/` (site-header rewritten, owner-row removed), `components/ui/sign.module.css`, `components/public/` (browse-view, filter-dialog, note-detail, note-mini-map, city-map, locale-switch).
  - The feedback page, the review queue and review item pages and actions, `components/capture/capture.module.css`, and `app/globals.css` (new tokens).
- **Core**: the `bbox` filter leaves `packages/core/src/browse/filters.ts`. A photo replacement path is added next to `retryAnalysis` and the upload code. The language packs get new strings.
- **Dependencies**: `lucide-react` (new), a condensed font that has Greek letters, self-hosted with `next/font`, and Radix Dropdown Menu, Dialog and Collapsible from the existing `radix-ui`.
- **Cost**: Change photo reruns the Analysis (L1 and L2 calls), counted against the existing daily cost cap.
- **Decisions**:
  - Supersedes [ADR 0027](../../../docs/adr/0027-road-sign-elements-in-muted-sign-colours.md) in part: no direction signs or place plates, and the name plate is a saturated blue with a red letter. A new ADR records this.
  - Reverses "the site name is never uppercased" from the archived `rename-site-and-add-road-signs`. The red letter keeps the pun readable.
  - Supersedes the archived `consistent-site-nav` non-goal "no menu button".
- **Open questions**:
  - Settled: how the Owner reaches the Owner screens (the menu), the language-switch form (a globe with codes, not flags), and the map-area filter (removed).
  - Left open: whether Owner screens get an avatar or initial on the menu button (not asked for), and the exact condensed font, chosen during the build from those with Greek letters.
