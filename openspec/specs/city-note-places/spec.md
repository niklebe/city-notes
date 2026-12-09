# city-note-places Specification

## Purpose
Places every City Note in its Municipality, District, Quarter and Neighbourhood in the places of its city, and gives it a stored, searchable street address, without ever holding back publishing.

## Requirements

### Requirement: Four place levels
Every City Note SHALL be placed, from its public Location, in up to four levels: Municipality (Δήμος), District (Δημοτική Κοινότητα), Quarter (Συνοικία) and Neighbourhood (Γειτονιά). A City Entry SHALL say which levels it has boundaries for; Municipality and District come only from those boundaries. The `athens` entry SHALL cover the whole Attica region.

#### Scenario: Point in central Athens
- **WHEN** a City Note of the `athens` deployment is located on Exarcheia Square
- **THEN** its Municipality is Athens, its District the 1st Municipal Community, its Quarter Μουσείο-Εξάρχεια-Νεάπολη and its Neighbourhood Εξάρχεια

#### Scenario: Point elsewhere in Attica
- **WHEN** a City Note is located in the centre of Kifisia
- **THEN** its Municipality is Kifisia and its District is the Kifisia Municipal Community

#### Scenario: Municipality without communities
- **WHEN** a City Note is located in a Municipality that is not divided into Municipal Communities
- **THEN** it has that Municipality and no District

#### Scenario: Outside Attica
- **WHEN** a City Note is located in Thessaloniki
- **THEN** all four levels are empty

#### Scenario: A city with fewer levels
- **WHEN** an entry provides Municipality and Neighbourhood boundaries only
- **THEN** City Notes are placed in those two and the other levels stay empty and are not offered as filters

### Requirement: Places are not guessed
A level with no known value SHALL stay empty and SHALL NOT be guessed from a nearby area, except that a Location within 100 m of the city's Municipality boundaries (such as a quay) SHALL take the nearest Municipality and District. A Location farther outside SHALL have no place at any level.

#### Scenario: On a quay
- **WHEN** a City Note is located on a quay 30 m outside the boundary of Piraeus
- **THEN** its Municipality is Piraeus

### Requirement: Quarters and Neighbourhoods from boundaries
In a Municipality for which the City Entry provides Quarter or Neighbourhood boundaries, those two levels SHALL come only from the boundaries (in the City of Athens, including unofficial areas such as parks and Syntagma), so that the levels nest: a Neighbourhood belongs to one Quarter and a Quarter to one District. Different Neighbourhoods that share a name SHALL stay distinct.

#### Scenario: Park gets a name
- **WHEN** a City Note is located on Lykavittos hill
- **THEN** it has a Quarter and a Neighbourhood named after Lykavittos

#### Scenario: Two neighbourhoods named Πλατεία Αττικής
- **WHEN** two City Notes are located one in each of the two Neighbourhoods named Πλατεία Αττικής
- **THEN** they belong to different Neighbourhoods, one in the 4th and one in the 6th District

### Requirement: Quarter and Neighbourhood names from the address lookup
In a Municipality for which the City Entry provides no Quarter or Neighbourhood boundaries, the Quarter and Neighbourhood SHALL take the names the address lookup returns for the Location, when it returns them, and stay empty otherwise. City Notes with the same name in the same Municipality SHALL share one Quarter or Neighbourhood.

#### Scenario: Name returned
- **WHEN** the lookup for a City Note in Piraeus returns a neighbourhood name
- **THEN** the City Note has that Neighbourhood, and a second City Note there with the same answer shares it

#### Scenario: No name returned
- **WHEN** the lookup returns a street but no neighbourhood name
- **THEN** the City Note has an empty Neighbourhood

### Requirement: Every City Note gets a street address lookup
Every City Note SHALL have its public Location reverse-geocoded after upload, whatever its Status, and the street, house number and postcode stored in the city's local language and in Latin script. Where the map data has no Latin name, the Latin form SHALL be a transliteration of the local one if the local language provides transliteration, and stay empty otherwise. A house number SHALL be stored only when the matched address is within 40 m of the Location. A device Location SHALL NOT be sent; only the public Location is.

#### Scenario: Address stored
- **WHEN** a City Note of the `athens` deployment on Σπύρου Τρικούπη is uploaded and the lookup answers
- **THEN** the City Note stores the street in Greek, its Latin form and the postcode

#### Scenario: Nothing there
- **WHEN** the lookup answers that there is no street at the Location
- **THEN** the City Note is recorded as looked up with an empty street, and is not looked up again

#### Scenario: Distant house number
- **WHEN** the nearest matched address with a house number is 90 m away
- **THEN** the street is stored without a house number

#### Scenario: Local script is already Latin
- **WHEN** the lookup answers in Latin script in the local language
- **THEN** that name serves as both forms and no second request is made

### Requirement: Lookup failures never block a City Note
A failing or unavailable lookup service SHALL NOT delay publishing or change a City Note's Status. A City Note without a completed lookup SHALL be retried automatically until one completes.

#### Scenario: Service down at upload
- **WHEN** the lookup service is unreachable while a City Note is analysed
- **THEN** the City Note is published without an address, and gains it within 6 hours and one sweep interval of the service returning

#### Scenario: Address arrives after publishing
- **WHEN** the lookup completes for an already published City Note
- **THEN** public pages show and find the address without a manual step

### Requirement: Address follows the Location
When a City Note's public Location changes, its previous address SHALL stop being shown and searchable at once, and the new Location SHALL be looked up. A late answer for an old Location SHALL be discarded.

#### Scenario: Pin moved
- **WHEN** the Owner moves a City Note's pin to another street
- **THEN** the old street is gone immediately and the new street appears once looked up

### Requirement: Respect the lookup provider's terms
Lookups SHALL be made one at a time at no more than 1 request per second, SHALL identify the application, SHALL NOT repeat a completed lookup for an unchanged Location, and SHALL never be triggered by Viewer actions. The provider's address SHALL be changeable by configuration without a code change.

#### Scenario: Many City Notes waiting
- **WHEN** 20 City Notes await a lookup
- **THEN** requests go out one at a time, at least 1 second apart

#### Scenario: Viewer searches
- **WHEN** a Viewer searches for a street
- **THEN** only stored data is searched and no request goes to the provider

### Requirement: Data sources are credited
Public pages that show a place or address SHALL credit OpenStreetMap contributors for addresses, and every boundary source the City Entry names, with the wording it gives. The `athens` entry SHALL credit the City of Athens and ELSTAT and state that the ELSTAT boundaries are adapted.

#### Scenario: Credit on the detail page
- **WHEN** a Viewer opens a City Note with an address
- **THEN** the credits are visible on the page
