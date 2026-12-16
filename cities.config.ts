// @feature Place Search (place-search)
// @feature City Configuration (city-configuration)
// @feature Legal Notices (legal-notices)
// Every city this codebase can serve, and the languages they use. A deployment picks one City
// Entry with the `CITY` setting; nothing else in the code names a city. Plain data, validated by
// `resolveCity` (packages/core/src/city.ts). Adding one: docs/development.md.
import type { CityConfig } from './packages/core/src/city';

export default {
  languages: {
    en: {
      nativeName: 'English',
      shortLabel: 'EN',
      englishName: 'English',
      intlLocale: 'en-GB',
      searchConfig: 'english',
      placeSearchLanguage: 'en',
    },
    el: {
      nativeName: 'Ελληνικά',
      shortLabel: 'ΕΛ',
      englishName: 'Greek',
      intlLocale: 'el-GR',
      searchConfig: 'greek',
      writingRules:
        'Greek must be modern standard Greek in the Greek alphabet with correct accents, never Greeklish, and with no Latin-script words (write "πρόσοψη", not "façade"; brand-free).',
    },
  },
  cities: {
    athens: {
      siteName: { el: 'ΠαρΟδία', en: 'ParoAdy' },
      // The interjected letter of the pun, which the header plate sets in red: Ο and A.
      siteNameAccent: { el: 3, en: 4 },
      shortName: 'ParoAdy',
      languages: ['el', 'en'],
      defaultLanguage: 'en',
      localLanguage: 'el',
      timeZone: 'Europe/Athens',
      // Attica, roughly; the Municipality boundaries give the exact answer.
      area: { bbox: { minLon: 22.85, minLat: 35.8, maxLon: 24.15, maxLat: 38.35 } },
      // The map opens on central Athens; a pin without a point starts on Syntagma Square.
      map: { center: [23.7317, 37.9792], zoom: 13.2, pinStart: [23.7348, 37.9755] },
      text: {
        tagline: {
          el: 'Οι καθημερινοί παραλογισμοί της υποδομής στην Αθήνα και την Αττική, σε τοίχο και χάρτη.',
          en: 'Everyday infrastructure absurdities of Athens and Attica, on a photo wall and a map.',
        },
        cityName: { el: 'Αθήνα', en: 'Athens' },
        outOfArea: { el: 'Εκτός Αττικής', en: 'Outside Attica' },
        outOfAreaWarning: {
          el: 'Το σημείο είναι εκτός Αττικής. Μήπως το πλάτος και το μήκος μπήκαν ανάποδα; Μπορείτε ακόμα να αποθηκεύσετε.',
          en: 'This point is outside Attica. Are latitude and longitude swapped? You can still save.',
        },
        timeZoneNote: { el: '(ώρα Αθήνας)', en: '(Athens time)' },
        placesCredit: {
          el: 'Όρια: Δήμος Αθηναίων (CC BY 3.0 GR) και ΕΛΣΤΑΤ (με προσαρμογές· η ΕΛΣΤΑΤ δεν ευθύνεται για το αποτέλεσμα).',
          en: 'Boundaries: Δήμος Αθηναίων (CC BY 3.0 GR) and ELSTAT (adapted; ELSTAT is not responsible for the result).',
        },
      },
      analysis: { areaName: 'Athens and Attica' },
      // The privacy-and-contact page. Placeholders until the Owner fills them in before launch
      // (docs/operations.md, pre-launch legal checklist): the controller's name and a dedicated
      // contact address. The authority is Greece's data protection authority.
      legal: {
        controller: 'TO FILL: data controller name',
        contactEmail: 'contact@example.invalid',
        authority: {
          name: {
            el: 'Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα',
            en: 'Hellenic Data Protection Authority',
          },
          url: 'https://www.dpa.gr',
        },
      },
      places: { dir: 'cities/athens/places' },
    },
  },
} satisfies CityConfig;
