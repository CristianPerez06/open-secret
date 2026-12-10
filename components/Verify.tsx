"use client"

import { useState } from "react"
import { AUDIT_REASONS, auditPoll, type AuditResult, type StoredVote } from "@/lib/audit"
import type { PollRow } from "@/lib/polls"
import { supabase } from "@/lib/supabase"

type State =
  | { phase: "idle" }
  | { phase: "running"; checked: number; total: number | null }
  | { phase: "done"; result: AuditResult }
  | { phase: "error"; message: string }

/** Re-checks every stored vote of the poll in this browser (change 04). */
export function Verify({ poll, shownTotal }: { poll: PollRow; shownTotal: number }) {
  const [state, setState] = useState<State>({ phase: "idle" })

  const run = async () => {
    setState({ phase: "running", checked: 0, total: null })
    try {
      const [members, votes, core, group] = await Promise.all([
        supabase.from("members").select("commitment").order("id"),
        supabase.from("votes").select("id, message, nullifier, group_size, merkle_root, proof").eq("poll_id", poll.id).order("id"),
        import("@semaphore-protocol/core"),
        import("@/lib/group"),
      ])
      if (members.error || votes.error) throw new Error("read failed")
      const roots = group.prefixRoots(members.data.map((m) => m.commitment as string))
      const result = await auditPoll({
        poll, roots, votes: votes.data as StoredVote[],
        verify: (proof) => core.verifyProof(proof as Parameters<typeof core.verifyProof>[0]),
        onProgress: (checked, total) => setState({ phase: "running", checked, total }),
      })
      setState({ phase: "done", result })
    } catch (e) {
      console.error(e)
      setState({ phase: "error", message: "Couldn't read the votes. Try again." })
    }
  }

  const label = (i: number) => (poll.kind === "petition" ? "Signed" : String(poll.options[i]))

  return (
    <div className="verify">
      {state.phase !== "running" && (
        <button className="secondary" onClick={() => void run()}>Verify</button>
      )}
      {state.phase === "running" && (
        <p className="small">{state.total === null ? "Reading the votes…" : `Checking ${state.checked} of ${state.total}…`}</p>
      )}
      {state.phase === "error" && <p className="error">{state.message}</p>}
      {state.phase === "done" && <Report result={state.result} shownTotal={shownTotal} label={label} />}
    </div>
  )
}

function Report({ result, shownTotal, label }: { result: AuditResult; shownTotal: number; label: (i: number) => string }) {
  const { total, valid, invalid, recount, stored } = result
  const differs = recount.counts.some((c, i) => c !== stored.counts[i]) || stored.total !== shownTotal
  const extra = shownTotal - recount.total
  return (
    <div className="verify-result">
      <p><strong>
        {valid} of {total} votes verified{invalid.length > 0 && `, ${invalid.length} invalid`}
      </strong></p>
      {invalid.length > 0 && (
        <ul className="small">
          {invalid.map((v) => <li key={v.id}>Vote {v.id}: {AUDIT_REASONS[v.reason]}</li>)}
        </ul>
      )}
      {differs && (
        <p className="error"><strong>
          {extra > 0
            ? `The tally on screen includes ${extra} ${extra === 1 ? "vote" : "votes"} that ${extra === 1 ? "does" : "do"} not verify`
            : "The recount differs from the tally on screen"}
        </strong></p>
      )}
      <p className="small">
        Recount: {recount.counts.map((c, i) => `${label(i)} ${c}`).join(" · ")} (stored: {stored.counts.join(" · ")})
      </p>
    </div>
  )
}
