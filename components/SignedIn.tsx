"use client"

import type { Session } from "@supabase/supabase-js"
import { domainOf } from "@/lib/company"
import { useMembers } from "@/lib/useMembers"
import { useMembership } from "@/lib/useMembership"
import { signOut } from "@/lib/useSession"
import { MembershipPanel } from "./MembershipPanel"

export function SignedIn({ session }: { session: Session }) {
  const userId = session.user.id
  const company = domainOf(session.user.email)
  const { members, reload } = useMembers(userId)
  const { view, retry } = useMembership(userId, reload)
  const count = members?.length ?? null

  return (
    <>
      <header className="bar">
        <div>
          <div className="company">{company ?? "No company"}</div>
          <div className="small">
            {count === null ? "Loading members…" : `${count} ${count === 1 ? "member" : "members"}`}
          </div>
        </div>
        <button className="ghost" onClick={() => void signOut()}>Sign out</button>
      </header>
      <MembershipPanel view={view} retry={() => void retry()} userId={userId} memberCount={count ?? 0} />
    </>
  )
}
