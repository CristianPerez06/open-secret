## Context

Changes 01 to 04 built every screen as one column inside `components/`: `SignedIn` (top bar and member count), `MembershipPanel` (joining, joined elsewhere), `PollList` and `PollCard` (vote controls, `Results`, `VerifyPanel`). User-facing text lives in three kinds of place: literals in components, `VOTE_ERROR_MESSAGES` in `lib/vote.ts`, `AUDIT_REASON_TEXT` in `lib/audit.ts`, and error strings in `useCompanyLive` and `useMembership` that append the raw `error.message`. Tests cover only `lib/` (vitest, node environment); there are no component tests. See proposal.md for why.

## Goals / Non-Goals

**Goals:**
- Every rule in the specs is met with the screens' existing data: nothing new is fetched or stored on the server.
- The app looks playful enough that people want to open it: mock-up B is the reference for every screen.
- The parts that can be tested without a browser (grouping polls into tabs, the dot, mood labels and themes, the audit summary line, the plain error tables) live in `lib/` as pure functions with tests.

**Non-Goals:**
- A component test setup. The screens are checked by hand, as the earlier changes did.
- Hiding results until a member has voted, the projector view, or any change to what is stored or how votes are checked.
- Translating the app; it stays in English.

## Decisions

**Tabs are local state, not routes.** A `PollTabs` component holds the selected tab in React state and renders the existing `PollCard`s of that tab. The page stays a single client page, as the project's conventions require, and nothing needs to survive a reload except the default (first visible tab). *Alternative:* a `?tab=` query parameter, rejected because sharing a tab is not a need and it adds routing for no visible gain.

**Grouping and the dot are pure.** `lib/polls.ts` gains `pollTabs(polls)`, which returns the visible tabs in order with their polls (mood first, then petitions and polls newest first, reusing `orderPolls`), and `tabHasUnvoted(polls, hasVoted)`, where `hasVoted` reads the per-browser vote record `PollCard` already keeps (`loadVoteRecord`). `PollCard` already updates that record when a vote is accepted; the list re-reads it through a callback so the dot clears at once. In a read-only browser the dot is off.

**Mood labels are a display mapping.** The stored options stay `"1"`…`"5"`: the schema checks five options and option numbers are positions, so changing the data would touch the database and the protocol for a wording change. A `moodLabel(option)` helper in `lib/polls.ts` returns "1 · Rough" … "5 · Great", used by the buttons, the "You voted" line, the results bars and the recount table.

**The look is mock-up B.** The reference is `docs/mockups/05-playful.dc.html` (live and clickable on the design canvas https://claude.ai/artifact/4p8Hj2oGb4GGRSQVZRZGeN, private to the owner). It is a source to read for values, not a file the app loads. The look in short: page ground `#FFF1D0`, ink `#111111`, white cards with a 3 px ink outline, 24 px corners and a hard `6px 6px 0` ink shadow; buttons and chips with a 2.5 px outline and a `3px 3px 0` shadow that collapses when pressed; small rotated "stickers" ("100% anonymous", "Petition"); the font Bricolage Grotesque, 800 for headings and 500 to 700 for text, loaded with `next/font/google` so it is served with the app and adds no package. Mood colours and tints, kept in one table in `lib/polls.ts`:

| Option | Word | Colour | Tint |
| --- | --- | --- | --- |
| 1 | Rough | `#8A8AFF` | `#CFD0FF` |
| 2 | Meh | `#4CC3F0` | `#C4EEFB` |
| 3 | Okay | `#FFD84D` | `#FFF0A8` |
| 4 | Good | `#FFA552` | `#FFD9B0` |
| 5 | Great | `#FF6FB0` | `#FFC9E1` |

Text on a mood colour is always ink, never white, so every pair passes contrast. Some colours are close in lightness (Meh and Good, Rough and Great), so colour is never the only cue: each button, bar and face also carries the number or word. *Alternative:* mock-up A, a calm look in the same layout, rejected because it read as a form and the aim is that people want to open it daily.

**Faces are one SVG component.** `MoodFace({ option, size })` draws a circle in the option's colour with ink eyes and mouth; with no option it draws the neutral face. The eye and mouth paths are the ones in the mock-up. They are drawn, not emoji, so they look the same on every phone and can change smoothly (`transition: d` on the paths; where a browser does not animate `d`, the face simply switches). The same component is the big face, the average face in the results and the logo.

**One theme helper drives words, colours and reactions.** `moodTheme(option)` returns `{ word, colour, tint, line, celebrate }`, where `line` is the confirmation line ("Rough days happen. Thanks for being honest." … "Love that. Great days all round!") and `celebrate` is true for 4 and 5 only. `nearestMood(average)` rounds the average to an option for the results face. Both are pure and tested, so the rule "no celebration for a rough day" is a test, not a styling detail.

**Pick, then send.** `PollCard` holds the selected option in local state; pressing an option only sets it, and "Send it anonymously" starts the existing vote flow with it. The extra tap lets the face react before anything is sent and stops a mis-tap from casting a vote that cannot be changed. A petition has one option, so its button sends directly. On a rejection the selection stays, so the member can press send again.

**Motion is CSS, and optional.** Every movement is a CSS transition or keyframe in `app/globals.css`: the face's change (a short overshoot), a wiggle while sending, the bars' width change with a slight overshoot, the confirmation popping in, a bouncing tab dot, and the burst (14 small shapes flying out from the face, rendered only when `celebrate` is true and only once per accepted vote). A single `@media (prefers-reduced-motion: reduce)` block turns all animation and transition off; nothing carries meaning only through movement. No animation library.

**"+1" belongs to the total.** `Results` remembers the previous total; when the total rises it shows "+1" next to the total for about a second. The bars update in place and nothing marks which bar changed, because in a small team the option that flashed right after a colleague tapped would give their answer away.

**Plain error tables, with a guard test.** `VOTE_ERROR_MESSAGES` is rewritten in plain words (for example `invalid_proof` and `scope_mismatch` become "Your vote couldn't be counted. Please try again."). The hooks and `PollList` stop appending `error.message` and use fixed plain messages, keeping the raw text in `console.error` for debugging. A test asserts that no string in `VOTE_ERROR_MESSAGES` and the other on-screen message tables contains a banned term from the `plain-language` spec. `AUDIT_REASON_TEXT` is exempt: it is shown only under "Show details", where the spec allows technical terms.

**The count check keeps its engine.** `VerifyPanel` is restyled, not rewritten: `auditPoll`, the fresh reads and the 1,000-row guard stay as they are. The button becomes a link-styled button "Check the count". The summary line comes from a new pure `auditSummary(result, shown)` in `lib/audit.ts`, so the wording of "All N votes are genuine", "N of M votes are genuine, K are not", "No votes to check yet." and the mismatch sentence is tested. The recount table and the invalid list move into a native `<details>` with the summary "Show details". "What's this?" is a button with `aria-expanded` that shows the explanation paragraph in place: tooltips do not open on phones, and the demo audience is on phones.

**The waiting screen sits where the polls go.** When membership is `joined` or `joined-elsewhere` and the member count is below `MIN_GROUP_SIZE`, `MembershipPanel` renders a `WaitingPanel` instead of `PollList`; the existing notice in `SignedIn`'s count card is removed, since the waiting screen says the same thing. Because the member count is already live, the polls appear when the fifth member joins. `PollList` is not mounted until then, so `ensure_default_polls` runs at that moment rather than earlier, which changes nothing a member can see. "Copy invite link" calls `navigator.clipboard.writeText(window.location.origin)` and shows "Link copied" for two seconds.

## Risks / Trade-offs

- [The clipboard is unavailable on plain http or in some in-app browsers] → On failure the button is replaced by the address as selectable text, so it can be copied by hand.
- [Hiding the polls below five members hides that polls exist] → The waiting screen says voting opens at five members; the polls had no usable controls before anyway.
- [Plain messages lose information when debugging] → The raw error goes to `console.error`.
- [Tab dots depend on the per-browser vote record] → A vote cast before this change in the same browser is already recorded; a cleared browser shows a dot until the member tries to vote and gets "You had already voted", which is the same limit "You voted" has today.
- [Live movement can link a vote to a person in a small team] → Only the total shows "+1"; the bars move but nothing points at the option. Watching the bars closely can still give it away, as the plain bars of change 03 already do; the minimum of five members limits it.
- [Celebrating a mood can feel wrong on a bad day] → The burst is only for 4 and 5, tested through `moodTheme`; 1 to 3 get a kind line.
- [Extra tap per vote] → Accepted: it prevents an unchangeable vote by mis-tap, and the face reacting is the point of the screen.
- [Bright colours and heavy type may not suit every company] → They live in one table and a few CSS variables, so a calmer theme is a small change later.
- [The mock-up is a canvas file, not app code] → It is read for values; its React-like template is not copied into `components/`.
- [Change 04's proposal and `docs/technical-plan.md` describe a "Verify button" and a card per poll] → This change supersedes that wording; the protocol and the audit are untouched.

## Migration Plan

UI only: deploy as usual on Vercel. Rollback is a redeploy of the previous build; no data is affected.
