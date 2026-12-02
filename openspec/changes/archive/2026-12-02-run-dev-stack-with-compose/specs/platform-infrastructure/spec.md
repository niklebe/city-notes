# Spec Delta

## ADDED Requirements

### Requirement: One-command local stack
A developer with Docker and a local environment file SHALL be able to start every service of the system, including the local stand-ins for the database, Redis and object storage, with a single command.

#### Scenario: First start from a fresh clone
- **WHEN** a developer copies the example environment file unchanged and runs the start command
- **THEN** the web app and worker report healthy, the queue dashboard answers, and no other terminal or manual step is needed

#### Scenario: Data survives a restart
- **WHEN** the developer stops the stack and starts it again
- **THEN** City Notes, photos and queued jobs are still there

### Requirement: Local database is ready before the apps start
The local stack SHALL apply pending migrations, seed the District and Neighbourhood polygons and create the storage buckets before the web app or worker starts.

#### Scenario: Empty database
- **WHEN** the stack starts with no existing data
- **THEN** the schema, places and buckets exist before the web app and worker start

#### Scenario: Migration fails
- **WHEN** a migration fails during local start
- **THEN** the web app and worker do not start and the failure is shown in the stack output

### Requirement: Source changes reach the running stack
While the stack runs in watch mode, changes to application source SHALL take effect without the developer restarting it.

#### Scenario: Editing shared code
- **WHEN** a developer saves a change in the shared package
- **THEN** both the web app and the worker run the new code

#### Scenario: Changing dependencies
- **WHEN** the dependency lockfile changes
- **THEN** the affected services are rebuilt with the new dependencies

#### Scenario: Starting after editing while stopped
- **WHEN** source changed while the stack was down and the developer starts it
- **THEN** the services run the current code

### Requirement: Single local environment file
All configuration of the local stack SHALL come from one environment file at the repository root, and an example of it SHALL document every variable with a comment. No service SHALL need a second env file or variables exported into a shell.

#### Scenario: Changing the Owner secret
- **WHEN** the developer changes the Owner secret in the root file and runs the start command again
- **THEN** the web app accepts the new secret

#### Scenario: Invalid setting
- **WHEN** a required variable is missing or malformed
- **THEN** the service that needs it exits naming the variable

#### Scenario: Environment file missing
- **WHEN** the stack is started without the environment file
- **THEN** it refuses to start and says to create the file from the example

### Requirement: Local services receive only their own settings
Each service of the local stack SHALL receive only the variables it uses.

#### Scenario: Worker has no Owner credentials
- **WHEN** the worker's environment is inspected
- **THEN** it contains no Owner secret, session key or dashboard password

#### Scenario: Web app has no model keys
- **WHEN** the web app's environment is inspected
- **THEN** it contains no model API key

### Requirement: Local environment files stay out of images
Built images SHALL NOT receive environment files from the developer's machine, at any depth of the repository.

#### Scenario: Stray env file in an app directory
- **WHEN** an image is built while an env file exists inside an app directory
- **THEN** that file is in no stage of the build
