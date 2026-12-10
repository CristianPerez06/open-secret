## MODIFIED Requirements

### Requirement: Poll list
The app SHALL show the company's polls in tabs by kind, in this order: "Vibe check", "Petitions" and "Polls". A tab with no polls SHALL be hidden, and the first visible tab SHALL be selected when the app opens. "Vibe check" SHALL hold only today's mood check; mood checks of other days SHALL NOT be listed. "Petitions" and "Polls" SHALL list their polls newest first. A tab holding a poll the member can still vote on in this browser SHALL show a dot. A person SHALL see only the polls of their own company.

#### Scenario: Order
- **WHEN** a member opens the app and the company has a mood check, a petition and a general poll
- **THEN** the tabs read "Vibe check", "Petitions", "Polls", and "Vibe check" is selected

#### Scenario: Empty tab
- **WHEN** a company has no general polls
- **THEN** there is no "Polls" tab

#### Scenario: Yesterday's mood check
- **WHEN** a company has a mood poll for yesterday and one for today
- **THEN** only today's is listed

#### Scenario: Something left to vote on
- **WHEN** a member has voted on today's mood check but not on the petition
- **THEN** the "Petitions" tab shows a dot and "Vibe check" does not

#### Scenario: Browser that cannot vote
- **WHEN** a member views the polls in a browser where they cannot vote
- **THEN** no tab shows a dot

#### Scenario: Another company's polls
- **WHEN** a person from acme.com opens the app
- **THEN** only acme.com polls are listed

## ADDED Requirements

### Requirement: Mood option labels
The app SHALL show each mood option with its number, a word and a colour of its own: 1 Rough, 2 Meh, 3 Okay, 4 Good, 5 Great. The vote buttons SHALL show the number and the word; the results SHALL read "1 · Rough" to "5 · Great". Each option SHALL keep the same colour on its button, its results bar and its face. Colour SHALL never be the only cue: every button, bar and face of an option SHALL also show its number or word, so the options can be told apart without seeing colour. The stored options and option numbers SHALL NOT change.

#### Scenario: Mood buttons
- **WHEN** a member sees today's mood check
- **THEN** five buttons show 1 Rough to 5 Great, each in its own colour

#### Scenario: Mood results
- **WHEN** a mood check has votes
- **THEN** each results bar reads the same label as its button, as "4 · Good", in the same colour

### Requirement: Mood face
Today's mood check SHALL ask "So… how's today going?" and SHALL show a large drawn face above the options. Before the member picks, the face SHALL be neutral and read "Pick one". When the member picks an option, the face SHALL take that option's expression, colour and word, and the page background SHALL take a light tint of that colour on the member's own screen only.

#### Scenario: Before picking
- **WHEN** a member opens the "Vibe check" tab and has not picked an option
- **THEN** the face is neutral and reads "Pick one"

#### Scenario: Picking an option
- **WHEN** a member picks 1 Rough and then 5 Great
- **THEN** the face turns sad in Rough's colour, then smiling in Great's colour, and the background follows

### Requirement: Motion respects the device setting
The app MAY animate faces, buttons, bars and confirmations. When the member's device is set to reduce motion, the app SHALL show every state without animation, and every state SHALL still be readable without it.

#### Scenario: Reduced motion
- **WHEN** a member whose device is set to reduce motion votes on the mood check
- **THEN** the face, the confirmation and the results change at once, with no movement, and show the same content as with motion
