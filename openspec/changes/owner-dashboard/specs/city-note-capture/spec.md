# Spec Delta

## MODIFIED Requirements

### Requirement: Installable PWA
The site SHALL be installable to a phone's home screen as a standalone app titled with the City Entry's site name, with an app icon, a manifest and a service worker. The installed app SHALL start at an address that sends a signed-in Owner to the Owner home and anyone else to the public wall, in their language. That address SHALL be private and never cached. The capture screen SHALL be one tap from the Owner home.

#### Scenario: Install on a phone
- **WHEN** the Owner adds the site to the home screen on iOS Safari or Android Chrome and opens it signed in
- **THEN** it launches in standalone mode without browser chrome and shows the Owner home

#### Scenario: A Viewer installs the app
- **WHEN** a Viewer without an Owner session opens the installed app
- **THEN** the public wall appears, not a sign-in page

#### Scenario: Athens app title
- **WHEN** the Owner installs the `athens` deployment
- **THEN** the app is titled "Ridiculous Athens"
