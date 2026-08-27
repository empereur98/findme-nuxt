/**
 * Case-insensitive "does any of these fields contain the query" check.
 * An empty query matches everything.
 */
export function matchesQuery(query: string | undefined, fields: (string | undefined)[]): boolean {
  const q = (query || '').trim().toLowerCase()
  if (!q) return true
  return fields.some(field => (field || '').toLowerCase().includes(q))
}

/** Case-insensitive "contains any of these keywords" check. */
export function containsAny(value: string | undefined, keywords: string[]): boolean {
  const v = (value || '').toLowerCase()
  return keywords.some(keyword => v.includes(keyword))
}
