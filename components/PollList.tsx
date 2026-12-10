"use client"

import type { Identity } from "@semaphore-protocol/core"
import { useCallback, useEffect, useState } from "react"
import { APP_TEXT } from "@/lib/messages"
import { orderPolls, pollTabs, type PollRow } from "@/lib/polls"
import { supabase } from "@/lib/supabase"
import { useVotes } from "@/lib/useVotes"
import { loadVote } from "@/lib/vote"
import { PollCard } from "./PollCard"
import { PollTabs } from "./PollTabs"

/** The company's polls, in tabs. `identity` is null in a read-only browser. */
export function PollList({ userId, identity, memberCount }: { userId: string; identity: Identity | null; memberCount: number }) {
  const [polls, setPolls] = useState<PollRow[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [, setVotedTick] = useState(0)

  const load = useCallback(async () => {
    setFailed(false)
    const { data: today, error: rpcError } = await supabase.rpc("ensure_default_polls")
    if (rpcError) { console.error(rpcError); return setFailed(true) }
    const { data, error } = await supabase.from("polls").select("id, kind, question, options, day, created_at")
    if (error) { console.error(error); return setFailed(true) }
    setPolls(orderPolls(data as PollRow[], today as string))
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const { votes, reload: reloadVotes } = useVotes(userId, polls?.map((p) => p.id) ?? [])
  const messagesOf = (pollId: string) => [...votes.values()].filter((v) => v.poll_id === pollId).map((v) => v.message)

  if (failed) {
    return (
      <section className="card">
        <p className="error">{APP_TEXT.pollsFailed}</p>
        <button onClick={() => void load()}>Try again</button>
      </section>
    )
  }
  if (!polls) return <section className="card muted">Loading polls…</section>
  return (
    <PollTabs tabs={pollTabs(polls)} hasVoted={identity ? (id) => loadVote(userId, id) !== null : null}
      render={(tab) => tab.polls.map((poll) => (
        <PollCard key={poll.id} poll={poll} userId={userId} identity={identity} memberCount={memberCount}
          messages={messagesOf(poll.id)} onVoted={() => { setVotedTick((n) => n + 1); void reloadVotes() }} />
      ))} />
  )
}
