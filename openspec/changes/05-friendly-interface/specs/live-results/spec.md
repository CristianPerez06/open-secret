## ADDED Requirements

### Requirement: Results presentation
The results of a mood check SHALL be headed "The team vibe" and SHALL show one bar per option in that option's colour, with its label and count. The mood average SHALL be shown with a small face whose expression and colour are those of the option nearest the average. When the tally changes, bars SHALL grow or shrink to their new length rather than jump, unless the device is set to reduce motion.

#### Scenario: Mood results
- **WHEN** a mood check has votes of 3, 4 and 4
- **THEN** "The team vibe" shows the bars of 3 Okay and 4 Good in their colours and the average 3.7 with Good's face

#### Scenario: A bar grows
- **WHEN** a vote arrives and the tally changes
- **THEN** the bar moves to its new length smoothly

### Requirement: A new vote does not point at an option
When a vote arrives on an open screen, the app MAY mark the arrival on the poll's total, as "+1". It SHALL NOT highlight, flash or label the option that received the vote, so that someone watching a colleague vote cannot read the colleague's choice from the screen.

#### Scenario: A colleague votes
- **WHEN** a vote of 1 Rough arrives on another member's open screen
- **THEN** the total shows "+1" briefly, the bars update, and nothing marks 1 Rough as the option that changed
