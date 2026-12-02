# Spec Delta

## MODIFIED Requirements

### Requirement: Local database is ready before the apps start
The local stack SHALL apply pending migrations, seed the District and Neighbourhood polygons and the Site Languages of the configured city, and create the storage buckets before the web app or worker starts.

#### Scenario: Empty database
- **WHEN** the stack starts with no existing data
- **THEN** the schema, places, languages and buckets exist before the web app and worker start

#### Scenario: Migration fails
- **WHEN** a migration fails during local start
- **THEN** the web app and worker do not start and the failure is shown in the stack output
