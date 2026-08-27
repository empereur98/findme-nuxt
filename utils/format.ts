/**
 * First truthy value among `keys` of `raw`, or `fallback`.
 */
export function pick<T>(raw: any, keys: string[], fallback: T): NonNullable<any> | T {
  for (const key of keys) {
    const value = raw?.[key]
    if (value) return value
  }
  return fallback
}

export function randomId(): string {
  return Math.random().toString(36).substring(2, 11)
}

/** Current date as `YYYY-MM-DD`. */
export function todayIso(): string {
  return new Date().toISOString().split('T')[0]!
}

/** `YYYY-MM-DD` part of any ISO-like date value, today's date when absent. */
export function toDateOnly(value: unknown): string {
  if (!value) return todayIso()
  return String(value).split('T')[0]!
}

/** Uppercase initials built from the given name parts. */
export function getInitials(...parts: (string | undefined)[]): string {
  const words = parts
    .filter((p): p is string => Boolean(p && p.trim()))
    .flatMap(p => p.trim().split(/\s+/))
  if (!words.length) return 'U'
  if (words.length === 1) return words[0]!.substring(0, 2).toUpperCase()
  return `${words[0]![0]}${words[1]![0]}`.toUpperCase()
}
