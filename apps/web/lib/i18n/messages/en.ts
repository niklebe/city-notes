// @feature Owner Dashboard (owner-dashboard)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature City Note Reports (city-note-reports)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// @feature Public Visual Design (public-visual-design)
// English message catalogue. The other catalogues must have exactly the same shape. Anything
// about the city comes from `copy`.
import type { SiteCopy } from '../copy';
export const en = (copy: SiteCopy) => ({
  site: {
    name: copy.name,
    nameAccent: copy.nameAccent,
    tagline: copy.tagline,
    nav: { wall: 'Wall', map: 'Map', feedback: 'Suggest a feature' },
    menu: { open: 'Menu', close: 'Close menu' },
    language: 'Language',
  },
  wall: {
    heading: 'The wall',
    empty: 'Nothing on the wall yet. City Notes appear here once they are published.',
    noMatch: 'No City Notes match these filters.',
    clearFilters: 'Clear filters',
    loading: 'Loading more…',
    end: 'That is all of them. For now.',
    loadMore: 'Load more',
    resultCount: (n: number) => (n === 1 ? '1 City Note' : `${n} City Notes`),
    sort: {
      label: 'Order',
      ridiculousness: 'Most ridiculous',
      newest: 'Newest',
      severity: 'Most severe',
      relevance: 'Best match',
    },
    searchClose: 'Close search',
  },
  filters: {
    open: 'Filters',
    title: 'Filter City Notes',
    apply: 'Show results',
    clear: 'Clear all',
    close: 'Close',
    search: 'Search',
    searchHint: 'Searches captions, streets and places',
    searchPlaceholder: 'Search',
    category: 'Category',
    origin: 'Origin',
    severity: 'Severity',
    ridiculousness: 'Ridiculousness',
    attributes: 'Attributes',
    place: 'Place',
    dateFrom: 'Captured from',
    dateTo: 'Captured until',
    active: (n: number) => (n === 1 ? '1 filter' : `${n} filters`),
    otherCategories: 'Catch-all',
  },
  severity: { nuisance: 'Nuisance', hazard: 'Hazard', dangerous: 'Dangerous' },
  ridiculousness: { mild: 'Mild', notable: 'Notable', legendary: 'Legendary' },
  note: {
    back: 'Back to the wall',
    captured: 'Captured',
    category: 'Category',
    origin: 'Origin',
    severity: 'Severity',
    ridiculousness: 'Ridiculousness',
    attributes: 'Attributes',
    attribute: 'Attribute',
    address: 'Address',
    location: 'Location',
    places: 'Places',
    close: 'Close',
    openInMaps: 'Open in Google Maps',
    fullScreenMap: 'Full screen map',
    stepOf: (n: number) => `${n} of 3`,
  },
  report: {
    open: 'Report',
    title: 'Report this City Note',
    intro: 'Tell the Owner what is wrong with it. Your report stays private.',
    reason: 'What is wrong?',
    reasons: {
      'personal-data': 'A face, number plate or other personal detail is visible',
      'wrong-information': 'The place, caption or details are wrong',
      offensive: 'It is offensive or unfair to someone',
      other: 'Something else',
    },
    text: 'In your own words (optional)',
    textRequired: 'In your own words (required)',
    textHint: (left: number) => `${left} characters left`,
    submit: 'Send report',
    sending: 'Sending…',
    hidden: 'Thank you. The City Note is hidden until the Owner has looked at it.',
    passed: 'Thank you. Your report has been passed to the Owner.',
    close: 'Close',
    errors: {
      invalid: 'Please pick a reason, and describe it when you choose “Something else”.',
      turnstile: 'The anti-bot check failed. Please try again.',
      'rate-limited': 'You have sent several reports already. Please try again later.',
      'not-found': 'This City Note is no longer on the site.',
      unknown: 'Something went wrong. Please try again.',
    },
  },
  places: {
    municipality: 'Municipality',
    district: 'District',
    quarter: 'Quarter',
    neighbourhood: 'Neighbourhood',
  },
  map: {
    label: `Map of City Notes: ${copy.cityName}`,
    loading: 'Loading the map…',
    error: 'The map could not load.',
    legend: 'Origin',
    keyOpen: 'Key',
    key: 'Colour shows the Origin',
    keyCount:
      'A number is how many City Notes are grouped there; the colour is the most common Origin in the group.',
    keyPhoto:
      'A photo is a City Note pinned to the map. Tap it to open it. The photo button beside the key hides or shows them.',
    photosToggle: 'Photos on map',
    otherOrigin: 'Other',
    /** Accessible name of a Pinned Photo; `category` is empty while the City Note has none. */
    pinnedPhoto: (category: string) =>
      category ? `Photo of a City Note: ${category}. Open it` : 'Photo of a City Note. Open it',
  },
  feedback: {
    heading: 'Suggest a feature',
    write: 'Write a suggestion',
    form: {
      title: 'Your suggestion',
      titleHint: '5 to 100 characters',
      body: 'Details (optional)',
      bodyHint: 'Up to 1,000 characters',
      displayName: 'Your name (optional)',
      displayNameHint: 'Shown next to the suggestion. Up to 40 characters.',
      submit: 'Send suggestion',
      sending: 'Sending…',
      thanks: 'Thank you. Your suggestion will appear once it has been approved.',
      errors: {
        invalid: 'Please check the fields and try again.',
        turnstile: 'The anti-bot check failed. Please try again.',
        'rate-limited': 'You have sent several suggestions already. Please try again later.',
        unknown: 'Something went wrong. Please try again.',
      },
    },
    board: {
      heading: 'Suggestions',
      empty: 'No suggestions here yet.',
      status: 'Roadmap status',
      by: (name: string) => `by ${name}`,
      response: 'Response',
      upvote: 'Upvote',
      removeUpvote: 'Remove upvote',
      votes_n: (n: number) => (n === 1 ? '1 vote' : `${n} votes`),
      rateLimited: 'Too many votes. Please try again later.',
    },
    roadmap: {
      open: 'Open',
      planned: 'Planned',
      'in-progress': 'In progress',
      done: 'Done',
      declined: 'Declined',
    },
  },
  notFound: {
    heading: 'Nothing here',
    body: 'This page does not exist, or its City Note is no longer published.',
    back: 'Back to the wall',
  },
  footer: {
    mapData: 'Map data © Maptoolkit, © OpenStreetMap contributors',
    addresses: 'Addresses: © OpenStreetMap contributors.',
    boundaries: copy.placesCredit,
    ownerSignIn: 'Owner sign-in',
  },
});

export type Messages = ReturnType<typeof en>;
