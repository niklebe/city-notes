# Spec Delta

## MODIFIED Requirements

### Requirement: Photo wall
The home page SHALL show published City Notes as a wall of instant prints, each showing the photo only, with no caption, Category or place. By default the wall is ordered by Ridiculousness, then by most recent Captured at. It SHALL load more prints as the Viewer scrolls.

#### Scenario: Legendary first
- **WHEN** a Viewer opens the home page
- **THEN** `legendary` City Notes appear before `notable` and `mild` ones

#### Scenario: Endless scroll
- **WHEN** a Viewer scrolls to the end of the loaded prints
- **THEN** the next page of City Notes loads without a full page reload

#### Scenario: No Neighbourhood
- **WHEN** a City Note has a Municipality but no Quarter or Neighbourhood
- **THEN** the header line of its details shows the Municipality

#### Scenario: Photo stays clear
- **WHEN** a print is shown
- **THEN** no text or shading lies over its photo

#### Scenario: Photo only
- **WHEN** a print is shown
- **THEN** it holds the photo and no text, and its link is still named by the City Note's caption for assistive technology

### Requirement: City Note detail page
Each published City Note SHALL have a shareable page at a stable URL. It shows the large photo, its caption, Category and Origin, Severity, Ridiculousness, Attributes, Captured at, its street address, its Neighbourhood, Quarter, District and Municipality (those that are known), and a small map. Each place SHALL link to the wall filtered by it. It SHALL carry social preview metadata including the photo.

#### Scenario: Shared link preview
- **WHEN** a City Note's URL is pasted into a messaging app
- **THEN** the preview shows the photo and the City Note's caption

#### Scenario: Browse from a place
- **WHEN** a Viewer selects the Quarter on a City Note's page
- **THEN** the wall shows the published City Notes of that Quarter

### Requirement: Text search
Viewers SHALL be able to search City Notes by free text across Captions, Remarks, Category names, the names of every place level, and street addresses (street, house number, postcode) in local and Latin script, in every Site Language. Search SHALL tolerate missing accents and small typos, and it combines with the active filters.

#### Scenario: Accent-insensitive Greek search
- **WHEN** a Viewer of the `athens` deployment searches "λακουβα" (without the accent)
- **THEN** City Notes whose text contains "λακούβα" are returned

#### Scenario: English search with filters
- **WHEN** a Viewer of a city offering English searches "scooter" with the Severity filter set to `hazard`
- **THEN** only hazard-level City Notes mentioning scooters are returned

#### Scenario: Street in Latin letters
- **WHEN** a Viewer of the `athens` deployment searches "trikoupi"
- **THEN** City Notes on Σπύρου Τρικούπη are returned

#### Scenario: Street in Greek without accents
- **WHEN** a Viewer of the `athens` deployment searches "τρικουπη"
- **THEN** City Notes on Σπύρου Τρικούπη are returned

### Requirement: Site language interface
The interface SHALL be available in each Site Language of the City Entry, defaulting from the browser language, with a visible switch when there is more than one. The Caption SHALL be shown in the active language. Dates SHALL be formatted for the active language in the city's time zone.

#### Scenario: Switch to Greek
- **WHEN** a Viewer of the `athens` deployment switches the language to Greek
- **THEN** interface labels and generated Captions appear in Greek

## ADDED Requirements

### Requirement: Which caption is shown
A City Note's public caption SHALL be, in the active language: the Owner's Override of the Caption if there is one, else the Remark as the Owner wrote it, else the generated Caption. Only one of them SHALL be shown.

#### Scenario: Owner wrote a Remark
- **WHEN** a City Note has a Remark and no Override
- **THEN** every Site Language shows the Remark as its caption and the generated Caption is not shown

#### Scenario: No Remark
- **WHEN** a City Note has no Remark and no Override
- **THEN** the generated Caption in the active language is shown

#### Scenario: Override in one language
- **WHEN** a City Note with a Remark has an Override of the English Caption only
- **THEN** English shows the Override and Greek shows the Remark
