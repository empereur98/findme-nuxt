import { vi } from 'vitest'

vi.stubGlobal('navigateTo', vi.fn())

afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllGlobals()
  vi.stubGlobal('navigateTo', vi.fn())
})
