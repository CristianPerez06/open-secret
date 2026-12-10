"use client"

import { useState } from "react"
import { tabHasUnvoted, type PollTab } from "@/lib/polls"

/** Tabs by kind; `render` draws the polls of the selected tab. */
export function PollTabs({ tabs, hasVoted, render }: {
  tabs: PollTab[]; hasVoted: ((pollId: string) => boolean) | null; render: (tab: PollTab) => React.ReactNode
}) {
  const [selected, setSelected] = useState<string | null>(null)
  const current = tabs.find((t) => t.kind === selected) ?? tabs[0]
  if (!current) return <section className="card muted">No polls yet.</section>
  return (
    <>
      <div className="tabs" role="tablist">
        {tabs.map((t) => (
          <button key={t.kind} role="tab" aria-selected={t === current}
            className={t === current ? "tab active" : "tab"} onClick={() => setSelected(t.kind)}>
            {t.label}
            {hasVoted && tabHasUnvoted(t.polls, hasVoted) && <span className="dot" aria-label="new" />}
          </button>
        ))}
      </div>
      {render(current)}
    </>
  )
}
