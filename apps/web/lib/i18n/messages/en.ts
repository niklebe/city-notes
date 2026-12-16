// @feature Owner Dashboard (owner-dashboard)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature City Note Reports (city-note-reports)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// @feature Public Visual Design (public-visual-design)
// @feature Legal Notices (legal-notices)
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
    aiCaption: 'AI caption',
    aiCaptionTip:
      'Written by an AI model from the photo. The Owner checks the City Notes the system flags.',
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
    object: 'To object to a suggestion or have one removed:',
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
  privacy: {
    title: 'Privacy and contact',
    intro: `${copy.name} is a non-commercial, comedic gallery of everyday infrastructure problems in ${copy.cityName}. This page says who runs it, what it collects and why, and how to reach us.`,
    /** `{email}` and `{authority}` become links; `{report}` is the Report sentence or nothing. */
    sections: [
      {
        id: 'who',
        heading: 'Who runs this site',
        body: [
          `${copy.controller} runs this site and is the controller of the data described here. Write to {email}.`,
          'The site publishes photos of public space as satire and commentary on public infrastructure. Its legal basis is legitimate interest and the freedom of expression (GDPR Articles 6(1)(f) and 85).',
        ],
      },
      {
        id: 'contact',
        heading: 'Contact, corrections and removal',
        body: [
          'Write to {email} to object to a City Note or a suggestion, to ask for a correction or for removal, or to use any of the rights below. You will get an answer within one month.',
          '{report}',
          'A removal reaches every copy on this site and in its content delivery network. It cannot reach copies that others have already saved.',
        ],
      },
      {
        id: 'photos',
        heading: 'What the photos show',
        body: [
          'Every photo is of public space and was taken by the site’s Owner. Faces and number plates are not meant to appear: when the automated analysis sees one, the City Note waits for the Owner, who blurs it before it is published. Blurring is permanent, and no unblurred copy is kept.',
          'Each City Note shows where it was taken, as a point on the map and a street address, and when.',
        ],
      },
      {
        id: 'ai',
        heading: 'Captions written by AI',
        body: [
          'Most captions are written by an AI model from the photo and are marked “AI caption”. The Owner checks the City Notes that the system flags; a caption in the Owner’s own words carries no mark. A caption describes what the photo shows and is not a statement of fact about anyone.',
        ],
      },
      {
        id: 'collected',
        heading: 'What is collected from visitors',
        body: [
          'There are no accounts for visitors, no advertising, no analytics and no tracking.',
          'Voting on a suggestion sets one cookie with a random number, kept for a year, so that each browser counts once. It is needed for the vote you ask for.',
          'A suggestion stores what you write and the name you choose, if any, together with a salted hash of your IP address to stop abuse. Sending one runs Cloudflare Turnstile, a check that you are human.',
          'Limits on how often you can vote or send keep a hashed IP address for at most an hour. The servers log requests, including IP addresses, for a short time for security.',
        ],
      },
      {
        id: 'processors',
        heading: 'Who processes the data',
        body: [
          'Hetzner Online GmbH (Germany) hosts the servers and stores the photos.',
          'Cloudflare, Inc. delivers the site, protects it from attacks and runs the Turnstile check.',
          'Anthropic PBC (USA) and the Jev model through the thejevai.com gateway analyse each photo to choose its category and write its captions. They receive the photo only, never visitor data.',
          'Maptoolkit provides the map, which your browser loads directly, so it sees your IP address. OpenStreetMap’s Nominatim turns each City Note’s point into a street address; it receives no visitor data.',
          'Transfers outside the European Union rely on the providers’ standard contractual clauses.',
        ],
      },
      {
        id: 'retention',
        heading: 'How long data is kept',
        body: [
          'A City Note, its photo and its analysis are kept while the City Note exists. A hidden City Note is kept but is not public. Suggestions and votes are kept while they are on the board or until they are removed.',
        ],
      },
      {
        id: 'rights',
        heading: 'Your rights',
        body: [
          'You may ask for access to data about you, for its correction or erasure, for its processing to be restricted, and you may object to it. Write to {email}.',
          'You may also complain to {authority}.',
        ],
      },
    ],
    report:
      'On every City Note, the Report control takes it off the site at once until the Owner has looked.',
    contactEmail: copy.contactEmail,
    authorityName: copy.authorityName,
    authorityUrl: copy.authorityUrl,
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
    privacy: 'Privacy and contact',
  },
});

export type Messages = ReturnType<typeof en>;
