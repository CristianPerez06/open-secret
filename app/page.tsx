"use client"

import { SignedIn } from "@/components/SignedIn"
import { SignedOut } from "@/components/SignedOut"
import { MoodFace } from "@/components/MoodFace"
import { useSession } from "@/lib/useSession"

export default function Home() {
  const session = useSession()
  return (
    <main className="page">
      <div className="brand">
        <MoodFace option={5} size={44} />
        <h1>OpenSecret</h1>
        <span className="sticker">100% anonymous</span>
      </div>
      <p className="tagline">Open to verify, secret to trace</p>
      {session === undefined ? null : session ? <SignedIn key={session.user.id} session={session} /> : <SignedOut />}
    </main>
  )
}
