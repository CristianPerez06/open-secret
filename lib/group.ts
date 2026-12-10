import { Group } from "@semaphore-protocol/core"

/** The root after each member, in order: `roots[n - 1]` is the root of the first n members, as a decimal string. */
export function prefixRoots(commitments: (string | bigint)[]): string[] {
  const group = new Group()
  const roots: string[] = []
  for (const c of commitments) {
    group.addMember(BigInt(c))
    roots.push(group.root.toString())
  }
  return roots
}
