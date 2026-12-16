// @feature Owner Dashboard (owner-dashboard)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature City Note Reports (city-note-reports)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// @feature Public Visual Design (public-visual-design)
// Greek message catalogue. Written in Greek, not translated word for word.
import type { SiteCopy } from '../copy';
import type { Messages } from './en';

export const el = (copy: SiteCopy): Messages => ({
  site: {
    name: copy.name,
    nameAccent: copy.nameAccent,
    tagline: copy.tagline,
    nav: { wall: 'Τοίχος', map: 'Χάρτης', feedback: 'Πρότεινε κάτι' },
    menu: { open: 'Μενού', close: 'Κλείσιμο μενού' },
    language: 'Γλώσσα',
  },
  wall: {
    heading: 'Ο τοίχος',
    empty:
      'Δεν υπάρχει τίποτα στον τοίχο ακόμα. Οι καταγραφές εμφανίζονται εδώ μόλις δημοσιευτούν.',
    noMatch: 'Καμία καταγραφή δεν ταιριάζει με αυτά τα φίλτρα.',
    clearFilters: 'Καθαρισμός φίλτρων',
    loading: 'Φορτώνουν κι άλλες…',
    end: 'Αυτές ήταν όλες. Προς το παρόν.',
    loadMore: 'Περισσότερες',
    resultCount: (n: number) => (n === 1 ? '1 καταγραφή' : `${n} καταγραφές`),
    sort: {
      label: 'Σειρά',
      ridiculousness: 'Πιο παράλογες',
      newest: 'Πιο πρόσφατες',
      severity: 'Πιο σοβαρές',
      relevance: 'Πιο σχετικές',
    },
    searchClose: 'Κλείσιμο αναζήτησης',
  },
  filters: {
    open: 'Φίλτρα',
    title: 'Φιλτράρισμα',
    apply: 'Εμφάνιση',
    clear: 'Καθαρισμός',
    close: 'Κλείσιμο',
    searchHint: 'Αναζητά σε λεζάντες, οδούς και περιοχές',
    search: 'Αναζήτηση',
    searchPlaceholder: 'Αναζήτηση',
    category: 'Κατηγορία',
    origin: 'Προέλευση',
    severity: 'Σοβαρότητα',
    ridiculousness: 'Παραλογισμός',
    attributes: 'Χαρακτηριστικά',
    place: 'Περιοχή',
    dateFrom: 'Από',
    dateTo: 'Έως',
    active: (n: number) => (n === 1 ? '1 φίλτρο' : `${n} φίλτρα`),
    otherCategories: 'Γενικές',
  },
  severity: { nuisance: 'Ενόχληση', hazard: 'Κίνδυνος', dangerous: 'Επικίνδυνο' },
  ridiculousness: { mild: 'Ήπιο', notable: 'Αξιοσημείωτο', legendary: 'Θρυλικό' },
  note: {
    back: 'Πίσω στον τοίχο',
    captured: 'Φωτογραφήθηκε',
    category: 'Κατηγορία',
    origin: 'Προέλευση',
    severity: 'Σοβαρότητα',
    ridiculousness: 'Παραλογισμός',
    attributes: 'Χαρακτηριστικά',
    attribute: 'Χαρακτηριστικό',
    address: 'Διεύθυνση',
    location: 'Τοποθεσία',
    places: 'Περιοχές',
    close: 'Κλείσιμο',
    openInMaps: 'Άνοιγμα στο Google Maps',
    fullScreenMap: 'Χάρτης πλήρους οθόνης',
    stepOf: (n: number) => `${n} από 3`,
  },
  report: {
    open: 'Αναφορά',
    title: 'Αναφορά καταγραφής',
    intro: 'Πες μας τι δεν πάει καλά. Η αναφορά σου δεν δημοσιεύεται.',
    reason: 'Τι δεν πάει καλά;',
    reasons: {
      'personal-data': 'Φαίνεται πρόσωπο, πινακίδα ή άλλο προσωπικό στοιχείο',
      'wrong-information': 'Το σημείο, η λεζάντα ή τα στοιχεία είναι λάθος',
      offensive: 'Είναι προσβλητική ή άδικη για κάποιον',
      other: 'Κάτι άλλο',
    },
    text: 'Με δικά σου λόγια (προαιρετικά)',
    textRequired: 'Με δικά σου λόγια (υποχρεωτικό)',
    textHint: (left: number) =>
      left === 1 ? 'Απομένει 1 χαρακτήρας' : `Απομένουν ${left} χαρακτήρες`,
    submit: 'Αποστολή αναφοράς',
    sending: 'Αποστέλλεται…',
    hidden: 'Ευχαριστούμε. Η καταγραφή κρύφτηκε μέχρι να την ελέγξουμε.',
    passed: 'Ευχαριστούμε. Η αναφορά σου θα ελεγχθεί.',
    close: 'Κλείσιμο',
    errors: {
      invalid: 'Διάλεξε έναν λόγο και, αν επιλέξεις «Κάτι άλλο», γράψε ποιος είναι.',
      turnstile: 'Ο έλεγχος κατά των bots απέτυχε. Δοκίμασε ξανά.',
      'rate-limited': 'Έχεις στείλει ήδη αρκετές αναφορές. Δοκίμασε αργότερα.',
      'not-found': 'Αυτή η καταγραφή δεν υπάρχει πια στον ιστότοπο.',
      unknown: 'Κάτι πήγε στραβά. Δοκίμασε ξανά.',
    },
  },
  places: {
    municipality: 'Δήμος',
    district: 'Δημοτική Κοινότητα',
    quarter: 'Συνοικία',
    neighbourhood: 'Γειτονιά',
  },
  map: {
    label: `Χάρτης καταγραφών: ${copy.cityName}`,
    loading: 'Ο χάρτης φορτώνει…',
    error: 'Ο χάρτης δεν φόρτωσε.',
    legend: 'Προέλευση',
    keyOpen: 'Υπόμνημα',
    key: 'Το χρώμα δείχνει την Προέλευση',
    keyCount:
      'Ένας αριθμός δείχνει πόσες καταγραφές είναι ομαδοποιημένες εκεί· το χρώμα είναι η πιο συχνή Προέλευση της ομάδας.',
    keyPhoto:
      'Μια φωτογραφία είναι μια καταγραφή καρφιτσωμένη στον χάρτη. Πάτησέ την για να την ανοίξεις. Το κουμπί φωτογραφιών δίπλα στο υπόμνημα τις κρύβει ή τις δείχνει.',
    photosToggle: 'Φωτογραφίες στον χάρτη',
    otherOrigin: 'Άλλο',
    pinnedPhoto: (category: string) =>
      category ? `Φωτογραφία καταγραφής: ${category}. Άνοιγμα` : 'Φωτογραφία καταγραφής. Άνοιγμα',
  },
  feedback: {
    heading: 'Πρότεινε κάτι',
    write: 'Γράψε μια πρόταση',
    form: {
      title: 'Η πρότασή σου',
      titleHint: 'Από 5 έως 100 χαρακτήρες',
      body: 'Λεπτομέρειες (προαιρετικά)',
      bodyHint: 'Έως 1.000 χαρακτήρες',
      displayName: 'Το όνομά σου (προαιρετικά)',
      displayNameHint: 'Εμφανίζεται δίπλα στην πρόταση. Έως 40 χαρακτήρες.',
      submit: 'Αποστολή',
      sending: 'Αποστέλλεται…',
      thanks: 'Ευχαριστούμε. Η πρότασή σου θα εμφανιστεί μόλις εγκριθεί.',
      errors: {
        invalid: 'Έλεγξε τα πεδία και δοκίμασε ξανά.',
        turnstile: 'Ο έλεγχος κατά των bots απέτυχε. Δοκίμασε ξανά.',
        'rate-limited': 'Έχεις στείλει ήδη αρκετές προτάσεις. Δοκίμασε αργότερα.',
        unknown: 'Κάτι πήγε στραβά. Δοκίμασε ξανά.',
      },
    },
    board: {
      heading: 'Προτάσεις',
      empty: 'Δεν υπάρχουν ακόμη προτάσεις εδώ.',
      status: 'Κατάσταση',
      by: (name: string) => `από ${name}`,
      response: 'Απάντηση',
      upvote: 'Υπερψήφιση',
      removeUpvote: 'Αφαίρεση ψήφου',
      votes_n: (n: number) => (n === 1 ? '1 ψήφος' : `${n} ψήφοι`),
      rateLimited: 'Πάρα πολλές ψήφοι. Δοκίμασε αργότερα.',
    },
    roadmap: {
      open: 'Ανοιχτή',
      planned: 'Προγραμματισμένη',
      'in-progress': 'Σε εξέλιξη',
      done: 'Ολοκληρώθηκε',
      declined: 'Απορρίφθηκε',
    },
  },
  notFound: {
    heading: 'Δεν υπάρχει τίποτα εδώ',
    body: 'Η σελίδα δεν υπάρχει ή η καταγραφή της δεν είναι πια δημοσιευμένη.',
    back: 'Πίσω στον τοίχο',
  },
  footer: {
    mapData: 'Δεδομένα χάρτη © Maptoolkit, © συντελεστές OpenStreetMap',
    addresses: 'Διευθύνσεις: © συντελεστές OpenStreetMap.',
    boundaries: copy.placesCredit,
    ownerSignIn: 'Σύνδεση διαχειριστή',
  },
});
