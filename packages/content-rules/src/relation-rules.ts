/** Relationship rules (MOD-05). PURE. */

/** Ids that appear more than once, in first-seen order. A typed join table has a composite primary key, so a target may be linked once per owner. */
export function duplicateIds(ids: readonly (string | number)[]): (string | number)[] {
  const seen = new Set<string | number>()
  const dup = new Set<string | number>()
  for (const id of ids) (seen.has(id) ? dup : seen).add(id)
  return [...dup]
}
