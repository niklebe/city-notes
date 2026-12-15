## MODIFIED Requirements

### Requirement: Roadmap status
The Owner SHALL be able to set an approved Suggestion's roadmap status to `open`, `planned`, `in-progress`, `done` or `declined`. The board SHALL list every approved Suggestion, whatever its roadmap status, sorted by votes, most first, and by newest first among equal votes. The board SHALL offer no filter by roadmap status and no choice of order. A `status` or `sort` parameter in the board's address SHALL be ignored.

#### Scenario: Planned items
- **WHEN** a Viewer opens the board while some approved Suggestions are `planned` and others `open`
- **THEN** both are listed together, sorted by votes, and no control narrows the list to `planned`

#### Scenario: Most votes first
- **WHEN** a Viewer opens the board and one approved Suggestion has 3 votes and another 1 vote
- **THEN** the one with 3 votes is listed above the other

#### Scenario: Equal votes
- **WHEN** two approved Suggestions have the same number of votes
- **THEN** the newer one is listed first

#### Scenario: No board controls
- **WHEN** a Viewer opens the board
- **THEN** no status filter and no Votes or Newest control is shown

#### Scenario: Old filtered link
- **WHEN** a Viewer opens `/en/feedback?status=planned&sort=newest`
- **THEN** the board lists every approved Suggestion, sorted by votes

### Requirement: A Suggestion's status has one place
In the board, a Suggestion's roadmap status SHALL appear in the same place on every card, whatever the length of its title, except that the status `open` SHALL NOT be shown. A shown status SHALL carry a tooltip naming it as the roadmap status.

#### Scenario: Short and long titles
- **WHEN** one card has a short title and another a long one, both `planned`
- **THEN** both show the status under the title

#### Scenario: Open Suggestion
- **WHEN** a card's Suggestion has roadmap status `open`
- **THEN** the card shows no status label

#### Scenario: Status tooltip
- **WHEN** a Viewer hovers the status of a `done` Suggestion in English
- **THEN** a tooltip reads "Roadmap status: Done"
