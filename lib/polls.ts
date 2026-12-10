export type PollRow = {
  id: string
  kind: "mood" | "petition" | "poll"
  question: string
  options: string[]
  day: string | null
  created_at: string
}

/** Today's mood check first, other days' mood checks dropped, the rest newest first. */
export function orderPolls(polls: PollRow[], today: string): PollRow[] {
  const mood = polls.filter((p) => p.kind === "mood" && p.day === today)
  const rest = polls
    .filter((p) => p.kind !== "mood")
    .sort((a, b) => (a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0))
  return [...mood, ...rest]
}

export type MoodTheme = { word: string; colour: string; tint: string; line: string; celebrate: boolean }

/** Mood options 1 to 5: word, colour, page tint and the line shown after a vote. Text on a colour is always ink. */
export const MOODS: MoodTheme[] = [
  { word: "Rough", colour: "#8A8AFF", tint: "#CFD0FF", line: "Rough days happen. Thanks for being honest.", celebrate: false },
  { word: "Meh", colour: "#4CC3F0", tint: "#C4EEFB", line: "Noted. Here's to a better tomorrow.", celebrate: false },
  { word: "Okay", colour: "#FFD84D", tint: "#FFF0A8", line: "Steady is good. Thanks for checking in.", celebrate: false },
  { word: "Good", colour: "#FFA552", tint: "#FFD9B0", line: "Nice! Glad it's a good one.", celebrate: true },
  { word: "Great", colour: "#FF6FB0", tint: "#FFC9E1", line: "Love that. Great days all round!", celebrate: true },
]

export const moodTheme = (option: number): MoodTheme => MOODS[option - 1]
export const moodLabel = (option: number) => `${option} · ${MOODS[option - 1]?.word ?? ""}`
/** The option closest to an average, for the results face. */
export const nearestMood = (average: number | null) =>
  average === null ? null : Math.min(5, Math.max(1, Math.round(average)))

export type TabKind = PollRow["kind"]
export type PollTab = { kind: TabKind; label: string; polls: PollRow[] }
const TABS: { kind: TabKind; label: string }[] = [
  { kind: "mood", label: "Vibe check" },
  { kind: "petition", label: "Petitions" },
  { kind: "poll", label: "Polls" },
]

/** The tabs that hold at least one poll, in order; within a tab, newest first. */
export function pollTabs(polls: PollRow[]): PollTab[] {
  return TABS.map(({ kind, label }) => ({
    kind, label,
    polls: polls.filter((p) => p.kind === kind)
      .sort((a, b) => (a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0)),
  })).filter((t) => t.polls.length > 0)
}

/** Whether a tab holds a poll the member has not voted on yet: its dot. */
export const tabHasUnvoted = (polls: PollRow[], hasVoted: (pollId: string) => boolean) =>
  polls.some((p) => !hasVoted(p.id))
