import { containsAny } from '~/utils/search'

export type TicketPriorityLabel = 'Haute' | 'Moyenne' | 'Basse'
export type TicketStatusLabel = 'Ouvert' | 'En cours' | 'Résolu'

export function normalizeTicketPriority(priority?: unknown): TicketPriorityLabel {
  const value = typeof priority === 'string' ? priority : ''
  if (containsAny(value, ['haut', 'high', 'urg'])) return 'Haute'
  if (containsAny(value, ['bas', 'low'])) return 'Basse'
  return 'Moyenne'
}

export function normalizeTicketStatus(status?: unknown): TicketStatusLabel {
  const value = typeof status === 'string' ? status : ''
  if (containsAny(value, ['résolu', 'resolu', 'traité', 'traite', 'resolved', 'closed'])) {
    // "Non traité" is an open ticket, not a resolved one.
    if (containsAny(value, ['non traité', 'non traite'])) return 'Ouvert'
    return 'Résolu'
  }
  if (containsAny(value, ['cours', 'progress'])) return 'En cours'
  return 'Ouvert'
}

export function isTicketResolved(status?: unknown): boolean {
  return normalizeTicketStatus(status) === 'Résolu'
}
