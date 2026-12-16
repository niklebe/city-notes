# city-notes

A public, comedic photo gallery of a city's everyday infrastructure problems. One person records them as City Notes; Viewers browse them as a photo wall and a map, and suggest what the site should do next. One deployment serves one city.

## Language

### City

**City Entry**:
The description of one city in `cities.config.ts`: site name and copy, Site Languages, local language, time zone, area, map views, place boundaries and the wording given to the Analysis. A deployment serves exactly one, selected by `CITY`; a database belongs to the first one it was prepared for. The shipped `athens` entry is ParoAdy (Greek: ΠαρΟδία).
_Avoid_: Tenant, instance, region, profile

**Site Language**:
A language a City Entry lists: the interface, URLs, Captions, names and search exist in it. One is the default, which missing text falls back to. A language is supported when it has a definition, interface catalogues and Category, Origin and Attribute names.
_Avoid_: Locale (the language of one address), translation

### People

**Owner**:
The single person who captures City Notes, reviews and corrects them, and moderates the feedback board. The only privileged identity.
_Avoid_: Admin, user, uploader, contributor, moderator

**Viewer**:
Anyone browsing the public site. Anonymous. Can read City Notes, report one, and suggest and vote on the feedback board, nothing else.
_Avoid_: Visitor, user, citizen, guest

### The record

**City Note**:
One photo of one problem at one place and time, together with everything known and generated about it. The unit shown on the photo wall, on its detail page and on the map.
_Avoid_: Sighting (retired), Note (retired), observation, complaint, post, entry, issue

**Remark**:
The Owner's optional own words about a City Note, up to 500 characters, normally in a Site Language. Shown publicly as its caption, as written, in every language, and given to the Analysis as context.
_Avoid_: Note (retired), description, comment

**Caption**:
The short line that describes or complements the photo, at most about 15 words, never a joke. Generated in every Site Language, each written natively rather than translated. The caption a Viewer reads is the Owner's Override of it, else the Remark, else the generated Caption.
_Avoid_: Description, title, summary, headline

**Override**:
An Owner's correction of a generated field (Category, Severity, Ridiculousness, Caption or an Attribute). The generated value is always kept alongside it; public views show the Override where one exists.
_Avoid_: Edit, fix, correction

**Hidden**:
A City Note the Owner has withdrawn from every public view without deleting it. Independent of Status, and reversible.
_Avoid_: Deleted, unpublished, archived, removed

**Report**:
A Viewer's anonymous reason for taking a public City Note off the site: one reason (`personal-data`, `wrong-information`, `offensive` or `other`) and an optional text in their own words, required for `other`. The first accepted Report hides the City Note until the Owner restores it, unless the Owner restored it before or the day's limit is reached. `open` until the Owner restores the City Note (`dismissed`) or keeps it hidden (`upheld`). Never shown publicly.
_Avoid_: Flag, complaint, takedown, abuse report

**Blur**:
The Owner's permanent pixelation of chosen areas of a City Note's photo, such as a face or a number plate. It is burned into the stored original, every public size and the photo the Analysis sees, and no unblurred copy is kept; a wrong Blur is undone only by replacing the photo.
_Avoid_: Redact, mask, censor

### Analysis

**Analysis**:
The automated, layered pass that turns a City Note's photo into its metadata: L0 deterministic checks, L1 Triage, L2 Judgement, L3 agreement check. Each layer's result is stored separately and never overwritten.
_Avoid_: Classification, processing, AI result, pipeline run

**Triage**:
The L1 layer and its stored result: typed answers from a cheap model about whether a problem is visible, which problem family it belongs to, each Attribute, and whether faces or number plates are visible, each with a confidence. A second opinion; it never decides the Category.
_Avoid_: Pre-check, screening, filter

**Judgement**:
The L2 layer and its stored result: one detailed vision-model call returning a private observation, the Category, Severity, Ridiculousness, Captions, a confidence, whether the Remark contradicts the photo, and whether faces or number plates are visible.
_Avoid_: Classification, verdict, analysis result

**Evaluation Set**:
A folder on the Owner's machine of City Notes' photos with the Category and Attributes each is expected to get, used to measure the Analysis. Never committed, served or part of the test suite.
_Avoid_: Benchmark, test set, golden set, dataset

**Evaluation Case**:
One photo of an Evaluation Set with its Remark and its expected Category and Attributes. Checked when the Owner has confirmed the expected values (an Override, or a photo added by hand); otherwise the expected values are the stored Analysis and only show drift.
_Avoid_: Test case, sample, example, golden

**Evaluation Run**:
One paid pass of an Evaluation Set through L1 and L2 within a spending limit, with a report of Category and Attribute accuracy that can be compared with an earlier run.
_Avoid_: Eval run, benchmark run, test run

**Attribute**:
A yes/no/unsure property of a City Note from a closed, versioned list, such as "on the sidewalk", "blocks a wheelchair or pram" or "vehicle involved". Filled by Triage, overridable by the Owner, public as a filter.
_Avoid_: Tag, label, flag, feature

### Classification

**Category**:
The single primary kind of problem a City Note shows, drawn from the Taxonomy. Owned by the Judgement.
_Avoid_: Type, tag, label, class

**Taxonomy**:
The closed, versioned list of Categories, each mapped to one Origin and one or more problem families. Always includes `other` (a real problem that fits nothing) and `unclassifiable` (no problem recognisable, or the photo could not be analysed).
_Avoid_: Tag set, labels, category list

**Origin**:
The group a Category belongs to, saying who is responsible: **Neglect** (nobody maintained it), **Misuse** (someone else broke or blocked it), **Municipal-made** (the city itself built, left or placed it that way). Derived from the Category, never set separately.
_Avoid_: Cause, culprit, blame, group

**Severity**:
How bad the problem is for people on foot: `nuisance`, `hazard` or `dangerous`. Honest, not comedic. Empty for `unclassifiable`.
_Avoid_: Priority, risk, score, danger level

**Ridiculousness**:
How absurd the problem is: `mild`, `notable` or `legendary`. The comedic headline axis, independent of Severity. Empty for `unclassifiable`.
_Avoid_: Funniness, absurdity score, rating

### Place and time

**Location**:
The point where the problem is, with an accuracy in metres and a source (`device` or `manual-pin`). The Owner may move it; the original device Location is kept.
_Avoid_: Position, coordinates, address, GPS

**Place Search**:
Finding a point by name (a street, square or landmark) on the Owner's pin maps. The chosen point only moves the pin; the search text is never stored.
_Avoid_: Geocoding, autocomplete, address lookup

**Municipality**:
The largest place level containing a City Note's Location, from the city's boundary data (in `athens`, a Δήμος of Attica). Empty outside the boundaries, and in a city that provides none.
_Avoid_: City, town, borough, region

**District**:
The subdivision of a Municipality containing a City Note's Location, from the city's boundary data (in `athens`, a Δημοτική Κοινότητα). Empty where a Municipality is not divided.
_Avoid_: Region, ward

**Quarter**:
The place below the District. In a Municipality for which the city has Quarter or Neighbourhood boundaries, from those (in the City of Athens, 38 official Συνοικίες plus 15 parks and other areas); elsewhere the name the address lookup gives, when it gives one.
_Avoid_: Synoikia, suburb, area, zone

**Neighbourhood**:
The most local place. In a Municipality for which the city has Quarter or Neighbourhood boundaries, from those (in the City of Athens, the 129 official Γειτονιές plus unofficial areas such as parks and Syntagma); elsewhere the name the address lookup gives, when it gives one.
_Avoid_: Area, zone, suburb

**Address**:
The street, house number and postcode of a City Note's public Location, in the city's local script and in Latin script, from reverse geocoding (© OpenStreetMap contributors). Looked up again when the Location moves; empty until looked up, or where there is no street.
_Avoid_: Location (the point itself), street name, geocode

**Captured at**:
When the photo was taken: the device time for a camera photo; for a photo chosen from the gallery or files, the capture time recorded in the photo, or else the file's date, which the Owner can correct before saving (in the city's time zone). The City Note's public date.
_Avoid_: Created at, date, taken at

**Uploaded at**:
The time the City Note reached the server. Bookkeeping only.
_Avoid_: Posted at, created at

### Lifecycle

**Status**:
Where a City Note is in its life: `uploaded`, `analysing`, `published`, `needs-review` or `failed`. The value stored in Postgres is the only authority. L3 publishes automatically when the layers agree with enough confidence; disagreement, low confidence, a Remark that contradicts the photo, `unclassifiable`, unusable model output or a face or number plate seen by either layer (reason `faces_or_plates`) send the City Note to `needs-review`; exhausted transient retries make it `failed`.
_Avoid_: State, stage, phase

### Browsing

**Wall**:
The public photo mosaic of published City Notes on the home page. Each tile is the photo alone. By default it is ordered by Ridiculousness, then most recent Captured at, and it loads more tiles as the Viewer scrolls.
_Avoid_: Feed, gallery, grid, list, timeline

**Filters**:
The shared set of narrowing choices (Category, Origin, Severity, Ridiculousness, Attributes, Captured-at range, place (any Municipality, District, Quarter or Neighbourhood), search text, and the map area when "only this area" is on). They are encoded in the URL and apply to the Wall and the map alike.
_Avoid_: Facets, query, search (search is one of the Filters)

**Pinned Photo**:
A City Note's photo on the map in a tilted white instant-print frame, held by a pushpin in the City Note's Origin colour. Pinned Photos are a layer above the markers: every dot and cluster stays drawn beneath them, a photo's own dot included. A few City Notes get one, first in the Wall's default order, and when the view holds only clusters, the best City Note of up to three clusters gets one above its circle. It may cover dots but never another photo, a cluster's count or the map controls. Tapping it opens the City Note's details, as a marker does. Viewers can turn them off with the toggle beside the map's Key.
_Avoid_: Photo marker, thumbnail pin, polaroid (the look, not the term)

### Feedback board

**Suggestion**:
A Viewer's anonymous proposal for the site roadmap: a title, an optional body and an optional display name. `pending` until the Owner approves, rejects or merges it; only approved Suggestions are public.
_Avoid_: Feature request, idea, ticket, post, feedback item

**Vote**:
One browser's upvote on an approved Suggestion, tied to an anonymous voter id cookie. At most one per browser per Suggestion, and removable.
_Avoid_: Like, upvote count, rating

**Roadmap status**:
The Owner's public answer to where an approved Suggestion stands: `open`, `planned`, `in-progress`, `done` or `declined`. Separate from the moderation status.
_Avoid_: Progress, state, Status (that is a City Note's)

## Retired terms

- **Sighting**: the old name for a City Note. Do not use.
- **Note**: the old name for a Remark. Do not use; it clashes with "City Note".
- **Tone**: the old per-language comedic register with shortlists. Dropped.
- **Joke**: the old generated funny line per City Note. Dropped; a City Note carries one caption.
