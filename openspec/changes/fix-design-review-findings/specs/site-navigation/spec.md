## ADDED Requirements

### Requirement: The offline page speaks to everyone
The offline page SHALL open with a sentence for any visitor (the page cannot be loaded; check the connection) and offer a "Try again" action. The sentence about saved captures waiting in the outbox SHALL come after it, as a separate note.

#### Scenario: A Viewer goes offline
- **WHEN** a Viewer who has never captured anything sees the offline page
- **THEN** the first sentence applies to them, and "Try again" reloads the page
