// ============================================================
// Composable — effet confetti (canvas-confetti)
// ============================================================
export function useConfetti() {
  async function fire(options?: { particleCount?: number; spread?: number }) {
    if (!import.meta.client) return
    const confetti = (await import('canvas-confetti')).default
    confetti({ particleCount: 50, spread: 45, ...options })
  }

  return { fire }
}
