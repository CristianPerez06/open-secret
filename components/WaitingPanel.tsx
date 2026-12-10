"use client"

import { useState } from "react"
import { MIN_GROUP_SIZE } from "@/lib/protocol"
import { MoodFace } from "./MoodFace"

/** Shown instead of the polls while the company has fewer than five members. */
export function WaitingPanel({ memberCount }: { memberCount: number }) {
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle")
  const needed = Math.max(0, MIN_GROUP_SIZE - memberCount)
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin)
      setCopy("copied")
      setTimeout(() => setCopy("idle"), 2000)
    } catch {
      setCopy("failed")
    }
  }
  return (
    <section className="card waiting">
      <MoodFace option={null} size={72} />
      <h2 className="question">Almost there!</h2>
      <p>
        Voting opens at {MIN_GROUP_SIZE} members. {needed} more {needed === 1 ? "colleague needs" : "colleagues need"} to
        join, so nobody can tell who voted what.
      </p>
      {copy === "failed"
        ? <p className="small">Share this address: <span className="select">{typeof window !== "undefined" ? window.location.origin : ""}</span></p>
        : <button className="primary" onClick={() => void share()}>{copy === "copied" ? "Link copied" : "Copy invite link"}</button>}
    </section>
  )
}
