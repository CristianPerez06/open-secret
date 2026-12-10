## Why

The app talks about how its privacy works instead of what the person is doing: a vote in progress says "Building your proof… downloads about 4 MB of proving files", errors say "The proof did not verify", and some show the database's own error text. Every poll sits in one long column with a Verify button whose purpose nobody is told. Before the demo, the app should read like a voting app that someone who doesn't write code can use without help. It also looks like a form: grey, plain and formal, when the point is to get colleagues to say how they feel every day. It should look fun enough that people want to open it.

## What Changes

- **Plain language everywhere.** Loading states, confirmations and errors talk about votes, joining and the count, never about proofs, identities, commitments, proving files or other technical terms. Errors say what happened and what to do next; raw server or database text is never shown.
- **A playful look.** Bright mood colours, thick outlines and stickers, a bold rounded font. The mood check centres on a big drawn face that takes the expression and colour of the mood the member picks, and tints the page. Voting is pick, then "Send it anonymously". A good day is celebrated with a burst of shapes; a rough one gets a kind line instead. Results are "The team vibe": bars in the mood colours that grow smoothly, and the average as a small face. A new vote marks only the total, never the option. All movement stops when the device is set to reduce motion. The reference is mock-up B in `docs/mockups/05-playful.dc.html`.
- **Tabs.** The polls are split into tabs by kind: "Vibe check", "Petitions" and "Polls". A tab with no polls is hidden. A tab holding a poll the member can still vote on shows a dot.
- **"Check the count" replaces the Verify button.** It becomes a small link under each poll's results. A "What's this?" link next to it opens a short plain explanation in place. The result leads with a one-line summary ("All 12 votes are genuine"); the per-option recount and the list of invalid votes move behind "Show details". The audit itself does not change.
- **A waiting screen below five members.** Instead of disabled vote buttons, the member sees how many colleagues still need to join and a "Copy invite link" button.
- **Smaller touches.** Mood options carry a word next to the number, from 1 Rough to 5 Great, on the buttons and in the results; an accepted vote is confirmed with a line saying nobody can tell it was theirs; the message for a browser that cannot vote is one sentence.

## Capabilities

### New Capabilities
- `plain-language`: the rule that everything on screen avoids technical terms outside the opt-in explanation and details, and that errors are human and actionable.

### Modified Capabilities
- `polls`: the poll list is shown in tabs by kind instead of one column; mood options carry word labels and colours; the mood check has a face that follows the pick; motion respects the device setting.
- `anonymous-voting`: voting is pick, then send; voter feedback while sending and after a vote is accepted, with a reaction that fits the mood.
- `live-results`: mood results in the mood colours with a face for the average, smooth bars, and a new vote marked on the total only.
- `anonymous-membership`: below five members, a waiting screen with an invite link replaces the disabled vote controls.
- `vote-audit`: the check is a "Check the count" link with an explanation, and its result leads with a plain summary, details on request.

These capabilities are introduced by changes 01 to 04, which are not archived yet; this change assumes they are applied.

## Impact

- UI only: `components/` (every screen), `app/globals.css`, `app/layout.tsx` (the font), and the user-facing message tables in `lib/vote.ts` and `lib/audit.ts`, plus small pure helpers in `lib/` with tests.
- No change to the database, the Edge Function, the protocol rules, the error codes or what is stored. No new dependency: the font comes through `next/font/google`, which Next.js already includes, and every animation is CSS.
- Supersedes the wording of the Verify button described in change 04's proposal and the "card per poll" layout in `docs/technical-plan.md`.
