"use client"

import { useEffect, useRef, useState } from "react"
import { moodLabel, moodTheme, nearestMood, type PollRow } from "@/lib/polls"
import { average, formatAverage, petitionProgress, tally } from "@/lib/results"
import { MoodFace } from "./MoodFace"

/** "+1" next to the total for a second when it rises; never on the option. */
function usePlusOne(total: number) {
  const prev = useRef(total)
  const mountedAt = useRef(0)
  const [plus, setPlus] = useState(0)
  useEffect(() => { mountedAt.current = Date.now() }, [])
  useEffect(() => {
    // The first load also raises the total from 0: only rises after it count.
    if (total > prev.current && Date.now() - mountedAt.current > 2000) {
      setPlus(total - prev.current)
      const t = setTimeout(() => setPlus(0), 1200)
      prev.current = total
      return () => clearTimeout(t)
    }
    prev.current = total
  }, [total])
  return plus
}

export function Results({ poll, messages, memberCount }: { poll: PollRow; messages: number[]; memberCount: number }) {
  const { counts, total } = tally(messages, poll.options.length)
  const plus = usePlusOne(total)
  const plusTag = plus > 0 && <span className="plus" key={total}>+{plus}</span>

  if (poll.kind === "petition") {
    const width = memberCount > 0 ? Math.min(100, (total / memberCount) * 100) : 0
    return (
      <div className="results">
        <div className="bar-track"><div className="bar-fill" style={{ width: `${width}%` }} /></div>
        <p className="small">{petitionProgress(total, memberCount)} {plusTag}</p>
      </div>
    )
  }

  const mood = poll.kind === "mood"
  const max = Math.max(1, ...counts)
  const avg = mood ? average(counts) : null
  return (
    <div className="results">
      {mood && <h3 className="vibe">The team vibe</h3>}
      {counts.map((count, i) => (
        <div className="result-row" key={i}>
          <span className="result-label">{mood ? moodLabel(i + 1) : poll.options[i]}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(count / max) * 100}%`, ...(mood ? { background: moodTheme(i + 1).colour } : {}) }} />
          </div>
          <span className="result-count">{count}</span>
        </div>
      ))}
      <p className="small total">
        {avg !== null && <MoodFace option={nearestMood(avg)} size={22} />}
        {total} {total === 1 ? "vote" : "votes"}{plusTag}
        {avg !== null && ` · average ${formatAverage(avg)}`}
      </p>
    </div>
  )
}
