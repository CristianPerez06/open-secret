"use client"

import { useEffect } from "react"
import { APP_TEXT } from "@/lib/messages"
import { MIN_GROUP_SIZE } from "@/lib/protocol"
import type { MembershipView } from "@/lib/useMembership"
import { PollList } from "./PollList"
import { WaitingPanel } from "./WaitingPanel"

export function MembershipPanel({ view, retry, userId, memberCount }: {
  view: MembershipView; retry: () => void; userId: string; memberCount: number
}) {
  useEffect(() => {
    if (view.phase === "error") console.error(view.message)
  }, [view])
  const waiting = memberCount < MIN_GROUP_SIZE
  switch (view.phase) {
    case "checking":
    case "joining":
      return <section className="card muted">{APP_TEXT.settingUp}</section>
    case "error":
      return (
        <section className="card">
          <p className="error">{APP_TEXT.setupFailed}</p>
          <button onClick={retry}>Try again</button>
        </section>
      )
    case "joined_elsewhere":
      return (
        <>
          <p className="notice">{APP_TEXT.joinedElsewhere}</p>
          {waiting ? <WaitingPanel memberCount={memberCount} /> : <PollList userId={userId} identity={null} memberCount={memberCount} />}
        </>
      )
    case "joined":
      return waiting ? <WaitingPanel memberCount={memberCount} />
        : <PollList userId={userId} identity={view.identity} memberCount={memberCount} />
  }
}
