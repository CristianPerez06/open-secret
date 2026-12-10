## MODIFIED Requirements

### Requirement: Voter feedback
On a mood check or a general poll, pressing an option SHALL select it without sending, and the member SHALL send the selected option with a "Send it anonymously" button; until an option is selected the button SHALL be disabled and read "Pick a face first" on a mood check. The member MAY change the selection before sending. A petition SHALL be sent with its single "Sign it anonymously" button. The app SHALL tell the member while their vote is being sent, SHALL confirm an accepted vote with the option they chose, a line that fits the option, and a line saying nobody can tell the vote was theirs, and SHALL remember the choice in that browser only.

#### Scenario: Picking does not send
- **WHEN** a member presses 4 Good on the mood check
- **THEN** 4 Good is selected, nothing is sent, and "Send it anonymously" becomes available

#### Scenario: Changing the pick
- **WHEN** a member has selected 4 Good and presses 2 Meh before sending
- **THEN** 2 Meh is selected instead and nothing is sent

#### Scenario: Sending
- **WHEN** a member presses "Send it anonymously"
- **THEN** the card says "Sending your vote…" until the answer arrives, and the options cannot be changed

#### Scenario: Vote accepted
- **WHEN** a vote is accepted
- **THEN** the poll card shows "You voted" with the option, and "Your vote is in. Nobody can tell it was yours, not even us."

#### Scenario: A good day
- **WHEN** a vote of 4 Good or 5 Great is accepted on the mood check
- **THEN** the confirmation celebrates it with a short burst of shapes and an upbeat line

#### Scenario: A rough day
- **WHEN** a vote of 1 Rough, 2 Meh or 3 Okay is accepted on the mood check
- **THEN** the confirmation shows a kind line, such as "Rough days happen. Thanks for being honest.", and no celebration

#### Scenario: After a reload
- **WHEN** a member who voted reloads the page in the same browser
- **THEN** the card still shows "You voted" with the option

#### Scenario: Already voted
- **WHEN** the answer is `already_voted`
- **THEN** the card shows that they had already voted

#### Scenario: Member list changed
- **WHEN** the answer is `root_mismatch`
- **THEN** the app fetches the member list again and retries once

#### Scenario: Any other rejection
- **WHEN** the answer is any other error
- **THEN** the card shows a short plain message, the selection is kept and "Send it anonymously" stays enabled
