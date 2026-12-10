import { Group } from "@semaphore-protocol/core"
import { describe, expect, test } from "vitest"
import { auditPoll, type StoredVote } from "@/lib/audit"
import { prefixRoots } from "@/lib/group"
import { scopeOf, type Poll, type Proof } from "@/lib/protocol"

const commitments = ["11", "22", "33", "44", "55", "66"]
const roots = prefixRoots(commitments)
const poll: Poll = { id: "3f2b8c1e-6d4a-4f0b-9a57-2c1d0e9b7a66", kind: "poll", options: ["a", "b", "c"], day: null }
const other = "0a2b8c1e-6d4a-4f0b-9a57-2c1d0e9b7a66"
const points = ["1", "2", "3", "4", "5", "6", "7", "8"]

function vote(id: number, option: number, nullifier: string, groupSize = 6, pollId = poll.id): StoredVote {
  const proof: Proof = {
    merkleTreeDepth: 10, merkleTreeRoot: roots[groupSize - 1] ?? "999", nullifier,
    message: String(option), scope: scopeOf(pollId), points,
  }
  return { id, message: option, nullifier, group_size: groupSize, merkle_root: proof.merkleTreeRoot, proof }
}
const genuine = () => [vote(1, 1, "101"), vote(2, 2, "102"), vote(3, 2, "103")]
const run = (votes: StoredVote[], verify = () => true) => auditPoll({ poll, roots, votes, verify })

describe("prefixRoots", () => {
  test("five commitments give five roots, the last one the group's", () => {
    const five = prefixRoots(commitments.slice(0, 5))
    expect(five).toHaveLength(5)
    expect(five[4]).toBe(new Group(commitments.slice(0, 5).map(BigInt)).root.toString())
  })
})

describe("auditPoll", () => {
  test("all genuine: N of N, recount equals stored", async () => {
    const r = await run(genuine())
    expect(r).toMatchObject({ total: 3, valid: 3, invalid: [] })
    expect(r.recount).toEqual(r.stored)
  })

  test("edited message column: altered, recount one short", async () => {
    const votes = genuine()
    votes[0].message = 3
    const r = await run(votes)
    expect(r.invalid).toEqual([{ id: 1, reason: "altered" }])
    expect(r.recount.total).toBe(r.stored.total - 1)
  })

  test("another poll's scope: scope_mismatch", async () => {
    expect((await run([vote(1, 1, "101", 6, other)])).invalid).toEqual([{ id: 1, reason: "scope_mismatch" }])
  })

  test("root not among the prefix roots: root_mismatch", async () => {
    const v = vote(1, 1, "101")
    v.merkle_root = "999"
    ;(v.proof as Proof).merkleTreeRoot = "999"
    expect((await run([v])).invalid).toEqual([{ id: 1, reason: "root_mismatch" }])
  })

  test("group_size of 3: group_too_small", async () => {
    expect((await run([vote(1, 1, "101", 3)])).invalid).toEqual([{ id: 1, reason: "group_too_small" }])
  })

  test("verify false: invalid_proof", async () => {
    expect((await run([vote(1, 1, "101")], () => false)).invalid).toEqual([{ id: 1, reason: "invalid_proof" }])
  })

  test("copy with a leading zero in its nullifier: malformed", async () => {
    const copy = vote(4, 1, "0101")
    const r = await run([...genuine(), copy])
    expect(r.invalid).toEqual([{ id: 4, reason: "malformed" }])
  })

  test("repeated nullifier: duplicate for the later row", async () => {
    const r = await run([vote(5, 1, "101"), ...genuine()])
    expect(r.invalid).toEqual([{ id: 5, reason: "duplicate" }])
  })

  test("no votes: 0 of 0", async () => {
    expect(await run([])).toMatchObject({ total: 0, valid: 0, invalid: [], recount: { total: 0 } })
  })

  test("progress counts up", async () => {
    const seen: number[] = []
    await auditPoll({ poll, roots, votes: genuine(), verify: () => true, onProgress: (n) => seen.push(n) })
    expect(seen).toEqual([1, 2, 3])
  })
})
