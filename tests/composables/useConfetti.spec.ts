import { useConfetti } from '~/composables/useConfetti'

const confetti = vi.fn()

vi.mock('canvas-confetti', () => ({ default: confetti }))

describe('useConfetti', () => {
  it('fires confetti with defaults and overridable options', async () => {
    const { fire } = useConfetti()
    await fire({ spread: 90 })
    expect(confetti).toHaveBeenCalledWith({ particleCount: 50, spread: 90 })
  })
})
