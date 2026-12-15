# feedback-board Specification

## Purpose

Gives Viewers a public, anonymous place to suggest features for the site roadmap and upvote each other's Suggestions, with the Owner moderating everything that becomes visible.

## Requirements

### Requirement: Submit a Suggestion
A Viewer SHALL be able to submit a Suggestion without an account. A Suggestion has a title of 5–100 characters, an optional body of up to 1,000 characters, and an optional display name of up to 40 characters. Every submission SHALL pass a Cloudflare Turnstile check.

#### Scenario: Valid submission
- **WHEN** a Viewer submits a Suggestion with a valid title and passes Turnstile
- **THEN** the Suggestion is stored with status `pending` and the Viewer is told it awaits approval

#### Scenario: Bot submission
- **WHEN** a submission fails the Turnstile check
- **THEN** it is rejected and nothing is stored

### Requirement: Moderation before publication
Only Suggestions the Owner has approved SHALL be visible publicly. The Owner SHALL see pending Suggestions in a moderation list and approve, reject or merge each one. A merged Suggestion points to another Suggestion and adds its votes to it.

#### Scenario: Pending is invisible
- **WHEN** a Viewer loads the feedback board
- **THEN** no `pending` or `rejected` Suggestion appears

#### Scenario: Merge duplicates
- **WHEN** the Owner merges Suggestion B into Suggestion A
- **THEN** B is no longer listed and A's vote count includes B's votes, counting each voter once

### Requirement: Upvoting
A Viewer SHALL be able to upvote an approved Suggestion once, and to remove their own upvote. Vote counts are shown on each Suggestion.

#### Scenario: Upvote once
- **WHEN** a Viewer upvotes a Suggestion twice from the same browser
- **THEN** the vote count increases by one only

#### Scenario: Remove upvote
- **WHEN** a Viewer removes their upvote
- **THEN** the vote count decreases by one

### Requirement: One vote per browser
Votes SHALL be tied to an anonymous voter id stored in a long-lived first-party cookie. No personal data SHALL be collected.

#### Scenario: Cookie cleared
- **WHEN** a Viewer clears cookies and votes again
- **THEN** the vote is accepted as a new voter, subject to rate limits

### Requirement: Rate limits
Submissions SHALL be limited to 3 per client IP per hour. Votes SHALL be limited to 60 per client IP per hour.

#### Scenario: Submission flood
- **WHEN** one client submits a fourth Suggestion within an hour
- **THEN** it is refused with a rate-limit message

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

### Requirement: Owner responses
The Owner SHALL be able to attach a short public response to an approved Suggestion.

#### Scenario: Owner explains a decline
- **WHEN** the Owner declines a Suggestion with a response
- **THEN** the response is shown under that Suggestion on the board

### Requirement: Safe rendering
Suggestion text SHALL be rendered as plain text, never as HTML or Markdown, and links in it SHALL not be clickable.

#### Scenario: Script injection
- **WHEN** a Suggestion body contains `<script>` tags
- **THEN** they are displayed as literal text and never executed

### Requirement: The form is reachable on phones
On phones, the board SHALL start with the Suggestions, without an introduction. A "Write a suggestion" button SHALL stay pinned to the bottom of the screen until the form is in view, and selecting it SHALL bring the form into view and focus its first field. On wide screens, where the form sits beside the list, no pinned button is shown. The page SHALL keep a heading for assistive technology.

#### Scenario: Long board on a phone
- **WHEN** a Viewer opens the board at 390 px and 20 Suggestions are approved
- **THEN** the "Write a suggestion" button is visible at the bottom without scrolling, and it brings the form into view

#### Scenario: Form in view
- **WHEN** the Viewer scrolls until the form is visible
- **THEN** the pinned button is hidden and covers nothing of the form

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

### Requirement: Moderation survives long words
The moderation list SHALL NOT widen the page: a display name, title or text with a long unbroken word is broken to fit the column, and the Approve, Reject and Merge controls stay on screen.

#### Scenario: A 40-character name without spaces
- **WHEN** a pending Suggestion has a 40-character display name without spaces and the Owner opens the moderation list at 320 px
- **THEN** the page does not scroll sideways and every control is fully visible
