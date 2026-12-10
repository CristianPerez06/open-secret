"use client"

import type { Identity } from "@semaphore-protocol/core"
import { useEffect, useState } from "react"
import { APP_TEXT, VOTE_ERROR_MESSAGES } from "@/lib/messages"
import { moodLabel, moodTheme, type PollRow } from "@/lib/polls"
import { tally } from "@/lib/results"
import { castVote, loadVote, type VoteRecord } from "@/lib/vote"
import { MoodFace } from "./MoodFace"
import { Results } from "./Results"
import { Verify } from "./Verify"

const FIRST_VOTE_KEY = "opensecret:proved-once"
const BURST = Array.from({ length: 14 }, (_, i) => i)

export function PollCard({ poll, userId, identity, memberCount, messages, onVoted }: {
  poll: PollRow; userId: string; identity: Identity | null; memberCount: number
  messages: number[]; onVoted: () => void
}) {
  const [record, setRecord] = useState<VoteRecord | null>(null)
  const [picked, setPicked] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [firstVote, setFirstVote] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [justVoted, setJustVoted] = useState<number | null>(null)
  const mood = poll.kind === "mood"

  useEffect(() => setRecord(loadVote(userId, poll.id)), [userId, poll.id])

  // The mood check tints the page with the picked (or cast) mood.
  const shownMood = mood ? (picked ?? record?.option ?? null) : null
  useEffect(() => {
    if (!mood) return
    document.body.style.background = shownMood ? moodTheme(shownMood).tint : ""
    return () => { document.body.style.background = "" }
  }, [mood, shownMood])

  const send = async (option: number) => {
    if (!identity) return setError(APP_TEXT.noKey)
    setError(null)
    setFirstVote(!localStorage.getItem(FIRST_VOTE_KEY))
    setBusy(true)
    try {
      const outcome = await castVote(identity, userId, poll, option)
      if (outcome.ok) {
        localStorage.setItem(FIRST_VOTE_KEY, "1")
        setRecord(outcome.record)
        setJustVoted(outcome.record.option)
        onVoted()
      } else setError(VOTE_ERROR_MESSAGES[outcome.error])
    } catch (e) {
      console.error(e)
      setError(APP_TEXT.voteFailed)
    } finally {
      setBusy(false)
    }
  }

  const label = (i: number) => (mood ? moodLabel(i + 1) : poll.kind === "petition" ? "Sign" : poll.options[i])
  const canVote = identity && !record && !busy

  return (
    <section className={busy ? "card sending" : "card"}>
      <span className="sticker small-sticker">{mood ? "Today's vibe" : poll.kind === "petition" ? "Petition" : "Poll"}</span>
      <h2 className="question">{poll.question}</h2>

      {mood && (
        <div className="big-face">
          <MoodFace option={shownMood} size={120} />
          {justVoted && moodTheme(justVoted)?.celebrate && (
            <div className="burst" aria-hidden="true">{BURST.map((i) => <i key={i} style={{ "--a": `${i * 360 / 14}deg` } as React.CSSProperties} />)}</div>
          )}
          {shownMood && <div className="face-word">{moodTheme(shownMood).word}</div>}
        </div>
      )}

      {busy && <p className="status">{APP_TEXT.sending}{firstVote && ` ${APP_TEXT.firstVote}`}</p>}
      {!busy && record && (
        <div className="confirm">
          {record.option != null
            ? <p><strong>You voted: {label(record.option - 1)}</strong></p>
            : <p><strong>You had already voted on this poll.</strong></p>}
          {justVoted !== null && <p>{APP_TEXT.accepted}{mood && justVoted ? ` ${moodTheme(justVoted).line}` : ""}</p>}
        </div>
      )}

      {canVote && poll.kind === "petition" && (
        <div className="options">
          <button className="primary" onClick={() => void send(1)}>Sign it anonymously</button>
        </div>
      )}
      {canVote && poll.kind !== "petition" && (
        <>
          <div className={mood ? "options moods" : "options"}>
            {poll.options.map((_, i) => (
              <button key={i} aria-pressed={picked === i + 1}
                className={picked === i + 1 ? "option picked" : "option"}
                style={mood ? { background: moodTheme(i + 1).colour } : undefined}
                onClick={() => setPicked(i + 1)}>{label(i)}</button>
            ))}
          </div>
          <button className="primary send" disabled={picked === null} onClick={() => picked && void send(picked)}>
            {picked === null ? (mood ? "Pick a face first" : "Pick an option first") : "Send it anonymously"}
          </button>
        </>
      )}
      {!identity && !record && <p className="small">{APP_TEXT.noKey}</p>}
      {error && <p className="error">{error}</p>}
      <Results poll={poll} messages={messages} memberCount={memberCount} />
      <Verify poll={poll} shownTotal={tally(messages, poll.options.length).total} />
    </section>
  )
}
