import type { VoteError } from "./protocol"

export const VOTE_ERROR_MESSAGES: Record<VoteError | "network_error", string> = {
  invalid_request: "Your vote couldn't be counted. Please try again.",
  poll_not_found: "This poll has been removed. Reload to see the current ones.",
  poll_closed: "Today's vibe check is closed. Reload for today's.",
  scope_mismatch: "Your vote couldn't be counted. Please try again.",
  invalid_option: "That choice isn't available. Pick another one.",
  group_too_small: "Voting opens at five members.",
  root_mismatch: "Someone joined while you were voting. Please try again.",
  invalid_proof: "Your vote couldn't be counted. Please try again.",
  already_voted: "You had already voted on this poll.",
  server_error: "Something went wrong on our side. Please try again.",
  network_error: "We couldn't reach the server. Check your connection and try again.",
}

/** Fixed on-screen messages: plain words only, never raw server text. */
export const APP_TEXT = {
  settingUp: "Getting you set up…",
  setupFailed: "We couldn't get you set up. Please try again.",
  joinedElsewhere: "You can only vote from the browser you first joined with; here you can follow the results.",
  noKey: "You can only vote from the browser you first joined with.",
  pollsFailed: "We couldn't load the polls.",
  voteFailed: "Something went wrong while sending your vote. Please try again.",
  sending: "Sending your vote…",
  firstVote: "This takes a few seconds.",
  accepted: "Your vote is in. Nobody can tell it was yours, not even us.",
  signInFailed: "We couldn't start the sign-in. Please try again.",
  checkFailed: "We couldn't check the count. Please try again.",
}
