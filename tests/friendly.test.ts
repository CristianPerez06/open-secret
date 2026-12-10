import { describe, expect, test } from "vitest"
import { auditSummary, type AuditResult } from "@/lib/audit"
import { moodLabel, moodTheme, nearestMood, pollTabs, tabHasUnvoted, type PollRow } from "@/lib/polls"
import { APP_TEXT, VOTE_ERROR_MESSAGES } from "@/lib/messages"

const BANNED = /proof|identity|commitment|nullifier|merkle|\broot\b|scope|zero-knowledge|proving files/i
const leaks = (table: Record<string, string>) => Object.values(table).filter((t) => BANNED.test(t))

describe("moods", () => {
  test("labels", () => {
    expect([1, 2, 3, 4, 5].map(moodLabel)).toEqual(["1 · Rough", "2 · Meh", "3 · Okay", "4 · Good", "5 · Great"])
  })
  test("themes: celebrate only 4 and 5", () => {
    expect([1, 2, 3, 4, 5].map((o) => moodTheme(o).celebrate)).toEqual([false, false, false, true, true])
    expect(moodTheme(1)).toMatchObject({ word: "Rough", colour: "#8A8AFF", tint: "#CFD0FF" })
    expect(moodTheme(5).line).toBe("Love that. Great days all round!")
  })
  test("nearestMood", () => {
    expect(nearestMood(3.67)).toBe(4)
    expect(nearestMood(null)).toBeNull()
  })
})

const poll = (id: string, kind: PollRow["kind"], created_at: string): PollRow =>
  ({ id, kind, question: id, options: ["1"], day: null, created_at })

describe("tabs", () => {
  const mood = poll("m", "mood", "2026-12-10"), p1 = poll("p1", "petition", "2026-12-01"),
    p2 = poll("p2", "petition", "2026-12-05"), g = poll("g", "poll", "2026-12-03")
  test("order and labels", () => {
    expect(pollTabs([g, p1, mood]).map((t) => t.label)).toEqual(["Vibe check", "Petitions", "Polls"])
  })
  test("no general polls, no Polls tab", () => {
    expect(pollTabs([mood, p1]).map((t) => t.label)).toEqual(["Vibe check", "Petitions"])
  })
  test("petitions newest first", () => {
    expect(pollTabs([p1, p2])[0].polls.map((p) => p.id)).toEqual(["p2", "p1"])
  })
  test("dot", () => {
    expect(tabHasUnvoted([p1, p2], () => true)).toBe(false)
    expect(tabHasUnvoted([p1, p2], (id) => id === "p1")).toBe(true)
  })
})

describe("plain language guard", () => {
  test("catches the old wording", () => {
    expect(leaks({ a: "The proof did not verify.", b: "Setting up your anonymous identity…" })).toHaveLength(2)
  })
  test("on-screen tables are plain", () => {
    expect(leaks(VOTE_ERROR_MESSAGES)).toEqual([])
    expect(leaks(APP_TEXT)).toEqual([])
  })
})

const result = (total: number, invalid: number, recountTotal = total - invalid, storedTotal = total): AuditResult => ({
  total, valid: total - invalid,
  invalid: Array.from({ length: invalid }, (_, i) => ({ id: i, reason: "altered" as const })),
  recount: { counts: [recountTotal], total: recountTotal }, stored: { counts: [storedTotal], total: storedTotal },
})

describe("auditSummary", () => {
  test("all genuine", () => expect(auditSummary(result(12, 0), 12)).toBe("All 12 votes are genuine"))
  test("two invalid", () => expect(auditSummary(result(12, 2), 12))
    .toBe("10 of 12 votes are genuine, 2 are not. The results on screen include votes that are not genuine."))
  test("no votes", () => expect(auditSummary(result(0, 0), 0)).toBe("No votes to check yet."))
  test("mismatch sentence", () => expect(auditSummary(result(5, 0), 6)).toMatch(/include votes that are not genuine/))
})
