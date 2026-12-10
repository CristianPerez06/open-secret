## 1. Pure helpers and wording

- [x] 1.1 Add `moodLabel(option)`, `moodTheme(option)` and `nearestMood(average)` to `lib/polls.ts`. Verify with vitest that options 1 to 5 give "1 · Rough", "2 · Meh", "3 · Okay", "4 · Good", "5 · Great"; that `moodTheme` gives each option its word, colour, tint and confirmation line, with `celebrate` true only for 4 and 5; and that `nearestMood(3.67)` is 4 and `nearestMood(null)` is null.
- [x] 1.2 Add `pollTabs(polls)` and `tabHasUnvoted(polls, hasVoted)` to `lib/polls.ts`. Verify with vitest: a mood check, a petition and a general poll give the tabs "Vibe check", "Petitions", "Polls" in that order; no general polls gives no "Polls" tab; petitions are newest first; a tab whose polls are all voted on has no dot and one with an unvoted poll has one.
- [x] 1.3 Rewrite `VOTE_ERROR_MESSAGES` in `lib/vote.ts` in plain words as the `plain-language` spec says, and add a vitest guard that no on-screen message table except `AUDIT_REASON_TEXT` contains proof, identity, commitment, nullifier, Merkle, root, scope, zero-knowledge or proving files (case-insensitive). Verify the guard fails on the old table and passes on the new one.
- [x] 1.4 Add `auditSummary(result, shown)` to `lib/audit.ts`. Verify with vitest: all genuine gives "All 12 votes are genuine"; 2 invalid of 12 gives "10 of 12 votes are genuine, 2 are not"; no votes gives "No votes to check yet."; a recount that differs from the tally on screen adds the sentence that the results on screen include votes that are not genuine.

## 2. Plain text on every screen

- [ ] 2.1 Replace the technical and raw-error text in `useMembership`, `useCompanyLive`, `PollList` and `MembershipPanel` with fixed plain messages ("Getting you set up…", "We couldn't load the polls." with "Try again", the one-sentence other-browser message), logging the raw error with `console.error`. Verify by searching `components/` and `lib/` for `.message}` in user-facing strings and finding none, and by hand: block the network in DevTools, reload, and see the plain message with a working "Try again".
- [ ] 2.2 Update `PollCard`: pick, then "Send it anonymously" ("Pick a face first" while nothing is picked on a mood check; a petition keeps one "Sign it anonymously" button), "Sending your vote…" (plus "This takes a few seconds." on the first vote in the browser), the "You voted" line with mood labels, the "Your vote is in. Nobody can tell it was yours, not even us." confirmation with the line from `moodTheme`, the plain message for a browser without the member's key, and mood labels on the buttons. Update `Results` to use mood labels on the bars. Verify by hand: in a fresh browser pick 4 Good, change to 2 Meh, and see nothing sent; send and read each state; on a rejected vote the pick is kept.

## 3. Tabs

- [ ] 3.1 Add `PollTabs` and use it in `PollList`: tabs from `pollTabs`, first visible tab selected, a dot from `tabHasUnvoted` (off in a read-only browser), and the dot clearing when a vote is accepted. Add the tab styles to `app/globals.css`. Verify by hand with the test users: three tabs show for a company with a general poll, two without one; voting on the petition clears the "Petitions" dot without a reload; a second browser for the same account shows no dots.

## 4. Waiting screen

- [ ] 4.1 Add `WaitingPanel` and show it from `MembershipPanel` in place of `PollList` while the member count is below five, for joined and joined-elsewhere members; remove the "more members are needed" notice from `SignedIn`. "Copy invite link" copies `window.location.origin`, shows "Link copied" for two seconds, and falls back to showing the address as selectable text when the clipboard fails. Verify by hand: with three test users signed in, the screen says 2 more colleagues are needed and shows no vote buttons; copying puts the app's address on the clipboard; signing in two more test users replaces the waiting screen with the polls on the open screens without a reload.

## 5. Check the count

- [x] 5.1 Restyle `VerifyPanel`: a link-style "Check the count" button under the results, "Checking N of M…" while running, the `auditSummary` line first, the recount table and invalid list inside a closed `<details>` labelled "Show details", and the plain error messages. Verify by hand on a poll with seeded votes: the summary reads "All N votes are genuine" and the details open on demand.
- [ ] 5.2 Add the "What's this?" toggle next to "Check the count", with the explanation from the `vote-audit` spec, `aria-expanded` set, opening and closing in place. Verify by hand on a phone-sized viewport in DevTools that it opens under the link and closes on a second press.
- [ ] 5.3 Verify the altered vote end to end: change the `message` of one vote in the Supabase table editor, press "Check the count", and see "N-1 of N votes are genuine, 1 is not" with the mismatch sentence; "Show details" lists the vote with its reason. Restore the value afterwards and see "All N votes are genuine" again.

## 6. Look and motion

- [ ] 6.1 Add the look from design.md to `app/globals.css` (colours, outlines, offset shadows, cards, buttons, tabs, stickers) and load Bricolage Grotesque with `next/font/google` in `app/layout.tsx`. Restyle every screen with it: signed out, joining, waiting, tabs, cards, count check. Verify by hand against `docs/mockups/05-playful.dc.html` (or its canvas) on a phone-sized viewport: nothing overflows at 360 px wide and every button is at least 44 px tall.
- [ ] 6.2 Add `MoodFace` (inline SVG, expression and colour from `moodTheme`, neutral when no option) and use it for the big face on the mood check, the average in the results, and the logo. Tint the page background with the picked option's tint. Add the face's change animation, the wiggle while sending, and the burst for 4 and 5. Verify by hand: picking 1 then 5 changes face, word and background; sending 5 shows the burst and sending 2 does not.
- [ ] 6.3 Update `Results` for the mood check: "The team vibe", bars in the mood colours with a smooth width change, the average with `MoodFace` of `nearestMood`, and "+1" on the total when the total rises. Verify by hand with two windows: a vote in one grows the bar in the other smoothly and shows "+1" on the total, and nothing marks the option that got the vote.
- [ ] 6.4 Add the reduced-motion rule. Verify by hand with "Emulate CSS prefers-reduced-motion: reduce" in DevTools: vote, and see every state appear without movement and with the same content.

## 7. Final check

- [ ] 7.1 Run `pnpm test` and `pnpm build` and verify both pass, then read every screen once (signed out, joining, waiting, each tab, voting, read-only browser, count check) and confirm none shows a banned term outside "What's this?" and "Show details", and each matches the mock-up's look.
