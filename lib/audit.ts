import { checkVote, parseProof, type Poll, type Proof, type VoteError } from "./protocol"
import { tally } from "./results"

export type AuditReason =
  | "malformed"
  | "altered"
  | "duplicate"
  | Extract<VoteError, "scope_mismatch" | "invalid_option" | "group_too_small" | "root_mismatch" | "invalid_proof">

export const AUDIT_REASONS: Record<AuditReason, string> = {
  malformed: "The stored proof is not in the expected format",
  altered: "The stored values differ from the proof",
  scope_mismatch: "The proof was made for another poll",
  invalid_option: "The option does not exist in this poll",
  group_too_small: "The group had fewer than five members",
  root_mismatch: "The proof was not made against this company's member list",
  invalid_proof: "The proof does not verify",
  duplicate: "Another vote already used this nullifier",
}

export type StoredVote = {
  id: number
  message: number
  nullifier: string
  group_size: number
  merkle_root: string
  proof: unknown
}

export type AuditResult = {
  total: number
  valid: number
  invalid: { id: number; reason: AuditReason }[]
  recount: { counts: number[]; total: number }
  stored: { counts: number[]; total: number }
}

/** Re-checks every stored vote of a poll, in id order, and recounts from the valid ones. See change 04 design. */
export async function auditPoll({ poll, roots, votes, verify, onProgress }: {
  poll: Poll
  roots: string[]
  votes: StoredVote[]
  verify: (proof: Proof) => Promise<boolean> | boolean
  onProgress?: (checked: number, total: number) => void
}): Promise<AuditResult> {
  const sorted = [...votes].sort((a, b) => a.id - b.id)
  const invalid: AuditResult["invalid"] = []
  const validMessages: number[] = []
  const seen = new Set<string>()
  let checked = 0

  for (const vote of sorted) {
    const reason = await checkStored(vote)
    if (reason) invalid.push({ id: vote.id, reason })
    else {
      seen.add(vote.nullifier)
      validMessages.push(vote.message)
    }
    onProgress?.(++checked, sorted.length)
  }

  async function checkStored(vote: StoredVote): Promise<AuditReason | null> {
    const proof = parseProof(vote.proof)
    if (!proof) return "malformed"
    if (String(vote.message) !== proof.message || vote.nullifier !== proof.nullifier || vote.merkle_root !== proof.merkleTreeRoot)
      return "altered"
    const failure = await checkVote({
      poll, groupSize: vote.group_size, proof,
      rootOfFirst: (n) => roots[n - 1] ?? null,
      verify,
    })
    if (failure) return failure as AuditReason
    if (seen.has(proof.nullifier)) return "duplicate"
    return null
  }

  const optionCount = poll.options.length
  return {
    total: sorted.length,
    valid: validMessages.length,
    invalid,
    recount: tally(validMessages, optionCount),
    stored: tally(sorted.map((v) => v.message), optionCount),
  }
}

/** The plain one-line result of a count check. `shown` is the total on the card. */
export function auditSummary(result: AuditResult, shown: number): string {
  const { total, valid, invalid, recount, stored } = result
  if (total === 0) return "No votes to check yet."
  const head = invalid.length === 0
    ? `All ${total} ${total === 1 ? "vote is" : "votes are"} genuine`
    : `${valid} of ${total} votes are genuine, ${invalid.length} ${invalid.length === 1 ? "is" : "are"} not`
  const differs = recount.total !== shown || recount.counts.some((c, i) => c !== stored.counts[i])
  return differs ? `${head}. The results on screen include votes that are not genuine.` : head
}
