# Spec Delta

## MODIFIED Requirements

### Requirement: Secrets via environment
API keys, database credentials, the authentication signing secret, the internal worker-to-web secret and storage credentials SHALL be supplied as environment variables managed in Coolify. They SHALL never be committed to the repository and never reach the browser. The Owner's password SHALL NOT be part of the deployed web app's environment.

#### Scenario: No secret in the client bundle
- **WHEN** the built client JavaScript is searched for configured secret values
- **THEN** none are found

#### Scenario: Deployed web app does not hold the password
- **WHEN** the deployed web app's environment is inspected
- **THEN** it contains no Owner password

### Requirement: Owner authentication
The site SHALL have exactly one privileged identity, the Owner. The Owner signs in with an email address and password once per device and receives a signed, HTTP-only, secure cookie valid for about one year. Every Owner-only page and every mutation of a City Note SHALL require a valid Owner session. Nobody SHALL be able to create an account or reset the password through the web.

#### Scenario: Owner signs in
- **WHEN** the Owner enters the correct email address and password on the sign-in page
- **THEN** a signed HTTP-only cookie is set and Owner pages become available

#### Scenario: Wrong credentials
- **WHEN** a client submits an unknown email address or a wrong password
- **THEN** sign-in is refused with the same message in both cases and no session is created

#### Scenario: Viewer cannot mutate
- **WHEN** a request without a valid Owner session tries to upload, override, hide or retry a City Note
- **THEN** the request is rejected with an authorization error and nothing changes

#### Scenario: Nobody can register
- **WHEN** any client asks the web app to create an account or to start a password reset
- **THEN** the request is refused and no account or reset is created

#### Scenario: Forged cookie
- **WHEN** a request carries a session cookie the site did not issue, or an altered one
- **THEN** it is treated as a Viewer's request

### Requirement: Sign-in is rate-limited
Sign-in attempts SHALL be rate-limited per client IP, counting every attempt whether or not it succeeds. The limit SHALL survive a restart of the web app.

#### Scenario: Brute force is throttled
- **WHEN** a client makes more than 5 sign-in attempts within 15 minutes
- **THEN** further attempts from that client are refused until the window passes, even with the correct password

#### Scenario: Other clients are unaffected
- **WHEN** one client is being refused and the Owner signs in from another address
- **THEN** the Owner's sign-in succeeds

### Requirement: Owner sessions can be revoked
Changing the Owner's password SHALL end every existing Owner session at once.

#### Scenario: Rotation logs out old devices
- **WHEN** the Owner's password is changed
- **THEN** the next request from a device signed in earlier has no Owner access

### Requirement: Queue dashboard authentication
Every dashboard request SHALL require HTTP basic authentication with a dedicated user name and password, separate from the Owner's sign-in. Dashboard responses SHALL NOT be stored at Cloudflare's edge.

#### Scenario: Request without credentials
- **WHEN** a request without valid dashboard credentials asks for any dashboard page or queue data
- **THEN** it is answered with 401 and no queue data

#### Scenario: Owner cookie is not enough
- **WHEN** a request carries a valid Owner session cookie but no dashboard credentials
- **THEN** it is answered with 401

### Requirement: Single local environment file
All configuration of the local stack SHALL come from one environment file at the repository root, and an example of it SHALL document every variable with a comment. No service SHALL need a second env file or variables exported into a shell.

#### Scenario: Changing the Owner secret
- **WHEN** the developer changes the Owner password in the root file and runs the start command again
- **THEN** the web app accepts the new password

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
- **THEN** it contains no Owner password, authentication signing secret or dashboard password

#### Scenario: Web app has no model keys
- **WHEN** the web app's environment is inspected
- **THEN** it contains no model API key and no Owner password

## ADDED Requirements

### Requirement: Authentication relies on maintained components
Password storage and checking, session issue and verification, session cookies, sign-in throttling and the checking of access secrets SHALL be done by maintained third-party components. The project's own code SHALL only configure them and act on their result.

#### Scenario: No home-grown credential handling
- **WHEN** the application source is searched for its own secret comparison, token signing or password hashing
- **THEN** none is found

### Requirement: Owner account is provisioned by an operator
An operator with access to the server SHALL be able to create the Owner account and to change its email address or password with one command. At most one account SHALL exist, and passwords shorter than 16 characters SHALL be refused.

#### Scenario: First setup
- **WHEN** the operator runs the command on a database without an account
- **THEN** the Owner can sign in with the given email address and password

#### Scenario: Run again
- **WHEN** the operator runs the command with a new email address or password
- **THEN** one account exists, only the new credentials work and earlier sessions have ended

#### Scenario: Weak password
- **WHEN** the operator gives a password shorter than 16 characters
- **THEN** the command fails and the existing account is unchanged

### Requirement: Local stack has an Owner account
The local stack SHALL create the Owner account from its environment file before the web app starts, and SHALL keep existing sessions when the configured credentials have not changed.

#### Scenario: First start
- **WHEN** a developer starts the stack from an unchanged copy of the example environment file
- **THEN** they can sign in with the email address and password written in it

#### Scenario: Restart
- **WHEN** the stack is restarted with unchanged credentials
- **THEN** a browser signed in before the restart is still signed in

### Requirement: Internal cache refresh is authenticated
The internal route through which the worker refreshes cached public data SHALL require a bearer secret shared only by the web app and the worker.

#### Scenario: Request without the secret
- **WHEN** a request without the correct secret calls the route
- **THEN** it is refused and no cached data is dropped

#### Scenario: Worker refreshes the cache
- **WHEN** the worker calls the route with the secret after a City Note settles
- **THEN** the cached public data for that City Note is refreshed
