import {
  COUNTRIES,
  INITIAL_ADDRESSES,
  INITIAL_MESSAGES,
  INITIAL_SETTINGS,
  INITIAL_USER,
  INITIAL_USERS_LIST,
} from '~/utils/data'

describe('reference data invariants', () => {
  it('has unique country codes and complete city/name data', () => {
    expect(new Set(COUNTRIES.map(({ code }) => code)).size).toBe(COUNTRIES.length)
    for (const country of COUNTRIES) {
      expect(country.nameFr).toBeTruthy()
      expect(country.nameEn).toBeTruthy()
      expect(country.cities.length).toBeGreaterThan(0)
    }
  })

  it('contains valid typed initial fixtures', () => {
    expect(INITIAL_USER.role).toBe('user')
    expect(['free', 'pro', 'premium']).toContain(INITIAL_USER.plan)
    expect(new Set(INITIAL_ADDRESSES.map(({ id }) => id)).size).toBe(INITIAL_ADDRESSES.length)
    expect(new Set(INITIAL_MESSAGES.map(({ id }) => id)).size).toBe(INITIAL_MESSAGES.length)
    for (const item of INITIAL_ADDRESSES) {
      expect(['Vérifié', 'En cours', 'Attention']).toContain(item.status)
      expect(['Personnel', 'Professionnel']).toContain(item.type)
      expect(item.gps.lat).toBeGreaterThanOrEqual(-90)
      expect(item.gps.lat).toBeLessThanOrEqual(90)
      expect(item.gps.lng).toBeGreaterThanOrEqual(-180)
      expect(item.gps.lng).toBeLessThanOrEqual(180)
      expect(Number.isNaN(Date.parse(item.date))).toBe(false)
    }
    for (const item of INITIAL_USERS_LIST) {
      expect(item.id).toBeTruthy()
      expect(['free', 'pro', 'premium']).toContain(item.plan)
    }
  })

  it('includes all required settings', () => {
    expect(INITIAL_SETTINGS).toEqual(expect.objectContaining({
      strictFormatting: expect.any(Boolean),
      autoCorrect: expect.any(Boolean),
      validationThreshold: expect.any(Number),
      rateLimit: expect.any(Number),
      webhookTimeout: expect.any(Number),
    }))
  })
})
