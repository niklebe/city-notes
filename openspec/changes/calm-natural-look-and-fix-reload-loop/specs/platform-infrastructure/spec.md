# Spec Delta

## ADDED Requirements

### Requirement: Local pages load once
In the local stack, opening a page SHALL load it once. It SHALL NOT keep reloading itself, whatever state an earlier run of the stack left behind.

#### Scenario: After a restart
- **WHEN** the web service is restarted after pages were visited, and a Viewer then opens a page not visited before
- **THEN** the page loads once and stays
