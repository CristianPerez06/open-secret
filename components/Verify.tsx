"use client"

import { useState } from "react"
import { AUDIT_REASONS, auditPoll, auditSummary, type AuditResult, type StoredVote } from "@/lib/audit"
import { APP_TEXT } from "@/lib/messages"
import { moodLabel, type PollRow } from "@/lib/polls"
import { supabase } from "@/lib/supabase"

type State =
  | { phase: "idle" }
  | { phase: "running"; checked: number; total: number | null }
  | { phase: "done"; result: AuditResult }
  | { phase: "error" }

const EXPLANATION =
  "Every vote is stored with a zero-knowledge proof that it came from one of your company's members, without saying which one. " +
  "Checking the count re-checks every stored proof here in your browser against the member list and recounts, " +
  "so you don't have to trust whoever runs the database."

/** "Check the count": re-checks every stored vote of the poll in this browser (change 04, restyled in 05). */
export function Verify({ poll, shownTotal }: { poll: PollRow; shownTotal: number }) {
  const [state, setState] = useState<State>({ phase: "idle" })
  const [explain, setExplain] = useState(false)

  const run = async () => {
    setState({ phase: "running", checked: 0, total: null })
    try {
      const [members, votes, core, group] = await Promise.all([
        supabase.from("members").select("commitment").order("id"),
        supabase.from("votes").select("id, message, nullifier, group_size, merkle_root, proof").eq("poll_id", poll.id).order("id"),
        import("@semaphore-protocol/core"),
        import("@/lib/group"),
      ])
      if (members.error || votes.error) throw members.error ?? votes.error
      const roots = group.prefixRoots(members.data.map((m) => m.commitment as string))
      const result = await auditPoll({
        poll, roots, votes: votes.data as StoredVote[],
        verify: (proof) => core.verifyProof(proof as Parameters<typeof core.verifyProof>[0]),
        onProgress: (checked, total) => setState({ phase: "running", checked, total }),
      })
      setState({ phase: "done", result })
    } catch (e) {
      console.error(e)
      setState({ phase: "error" })
    }
  }

  const label = (i: number) => (poll.kind === "mood" ? moodLabel(i + 1) : poll.kind === "petition" ? "Signed" : poll.options[i])

  return (
    <div className="verify">
      <div className="verify-links">
        {state.phase === "running"
          ? <span className="small">{state.total === null ? "Getting the votes…" : `Checking ${state.checked} of ${state.total}…`}</span>
          : <button className="link" onClick={() => void run()}>Check the count</button>}
        <button className="link muted-link" aria-expanded={explain} onClick={() => setExplain((v) => !v)}>What&apos;s this?</button>
      </div>
      {explain && <p className="small explain">{EXPLANATION}</p>}
      {state.phase === "error" && <p className="error">{APP_TEXT.checkFailed}</p>}
      {state.phase === "done" && (() => {
        const { result } = state
        const summary = auditSummary(result, shownTotal)
        const bad = result.invalid.length > 0 || summary.includes("not genuine")
        return (
          <div className="verify-result">
            <p className={bad ? "error" : "ok"}><strong>{summary}</strong></p>
            <details>
              <summary>Show details</summary>
              <table className="recount">
                <thead><tr><th>Option</th><th>Recount</th><th>On screen</th></tr></thead>
                <tbody>
                  {result.recount.counts.map((c, i) => (
                    <tr key={i}><td>{label(i)}</td><td>{c}</td><td>{result.stored.counts[i]}</td></tr>
                  ))}
                </tbody>
              </table>
              {result.invalid.length > 0 && (
                <ul className="small">
                  {result.invalid.map((v) => <li key={v.id}>Vote {v.id}: {AUDIT_REASONS[v.reason]}</li>)}
                </ul>
              )}
            </details>
          </div>
        )
      })()}
    </div>
  )
}
