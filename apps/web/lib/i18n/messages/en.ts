// @feature Owner Dashboard (owner-dashboard)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// English message catalogue. The other catalogues must have exactly the same shape. Anything
// about the city comes from `copy`.
import type { SiteCopy } from '../copy';
export const en = (copy: SiteCopy) => ({
  site: {
    name: copy.name,
    tagline: copy.tagline,
    nav: { wall: 'Wall', feedback: 'Suggest a feature' },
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
    view: { label: 'Show', wall: 'Wall', map: 'Map' },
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
    onlyThisArea: 'Only this area',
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
    address: 'Address',
    location: 'Location',
    places: 'Places',
    close: 'Close',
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
    keyPhoto: 'A photo is a City Note pinned to the map. Tap it to open it.',
    otherOrigin: 'Other',
    /** Accessible name of a Pinned Photo; `category` is empty while the City Note has none. */
    pinnedPhoto: (category: string) =>
      category ? `Photo of a City Note: ${category}. Open it` : 'Photo of a City Note. Open it',
  },
  feedback: {
    heading: 'Suggest a feature',
    intro: `What should ${copy.name} do next? Suggest it, or upvote what others suggested. Every suggestion is read before it appears here.`,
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
      all: 'All',
      sort: 'Order',
      votes: 'Most votes',
      newest: 'Newest',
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
