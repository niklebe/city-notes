# legal-notices Specification

## Purpose

Tells every visitor who runs the site, what it collects and why, who processes it, which public text is written by AI, and how to reach the operator to object, correct or remove something.

## Requirements

### Requirement: Privacy-and-contact page
Every Site Language SHALL have a public privacy-and-contact page, reachable without signing in and edge-cacheable like other public pages. It SHALL be written natively in each Site Language and SHALL use the operator details from the selected City Entry.

#### Scenario: Viewer opens the page
- **WHEN** a Viewer opens the privacy-and-contact page in Greek
- **THEN** it is shown in Greek, with the controller's name, contact e-mail and supervisory authority from the City Entry

#### Scenario: Other language
- **WHEN** a Viewer switches the page to English
- **THEN** the same page opens in English

### Requirement: The page explains what is collected
The page SHALL state who controls the data and how to reach them; what is collected (photos with their Location and time, the vote cookie, a salted hash of the IP address, the humanity check, server logs) and why; who processes it (hosting and storage, the CDN and humanity check, the Analysis providers, the basemap provider); and how long each is kept.

#### Scenario: Viewer checks who sees the photos
- **WHEN** a Viewer reads who processes the photos
- **THEN** the page names the hosting and storage provider, the CDN and the Analysis providers by role and company

### Requirement: The page explains safeguards and rights
The page SHALL state that faces and number plates are held for the Owner and blurred; that Captions may be written by AI; how to ask for removal or correction; that a removal cannot reach copies outside the site; the Viewer's data protection rights; and the supervisory authority with a link.

#### Scenario: Asking for removal
- **WHEN** a Viewer reads how to have a City Note removed
- **THEN** the page names the contact e-mail and, where the site offers it, the Report control on City Note details

### Requirement: Operator details come from the City Entry
The controller's name, the contact e-mail, and the supervisory authority's name and link in every Site Language SHALL come from the selected City Entry. Product code SHALL NOT name a person, address or authority. A City Entry without them SHALL be refused like any other invalid configuration.

#### Scenario: Missing contact
- **WHEN** the selected City Entry has no contact e-mail
- **THEN** configuration validation fails and names the missing field

### Requirement: Footer links to the page
Every public page SHALL link to the privacy-and-contact page from its footer, in the current Site Language.

#### Scenario: Link from the wall
- **WHEN** a Viewer selects the privacy link in the footer of the English wall
- **THEN** the English privacy-and-contact page opens

### Requirement: AI captions are labelled
City Note details SHALL show a short label next to a Caption that the Analysis wrote, saying that it was written by AI. A Caption taken from the Owner's Remark or set by the Owner's Override SHALL carry no label. The label SHALL be written in the current Site Language.

#### Scenario: Generated Caption
- **WHEN** a Viewer opens a City Note whose Caption came from L2
- **THEN** the Caption shows the AI label

#### Scenario: Owner's words
- **WHEN** a Viewer opens a City Note whose Caption is the Owner's Remark or an Override
- **THEN** no AI label is shown

### Requirement: The feedback board shows how to object
The feedback board SHALL show a short line saying how to object to a Suggestion or ask for it to be removed, linking to the contact section of the privacy-and-contact page.

#### Scenario: Viewer objects to a Suggestion
- **WHEN** a Viewer on the feedback board wants a Suggestion removed
- **THEN** the board's line links to the contact section, which gives the contact e-mail
