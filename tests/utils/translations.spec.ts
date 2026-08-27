import { TRANSLATIONS } from '~/utils/translations'

describe('translations', () => {
  it('keeps French and English bundles in sync', () => {
    const bundles = TRANSLATIONS as unknown as Record<string, Record<string, unknown>>
    const french = bundles.fr
    const english = bundles.en
    expect(english, 'English translation bundle is missing').toBeDefined()
    const frenchKeys = Object.keys(french).sort()
    const englishKeys = Object.keys(english || {}).sort()
    expect(
      frenchKeys.filter((key) => !englishKeys.includes(key)),
      `Missing in en: ${frenchKeys.filter((key) => !englishKeys.includes(key)).join(', ')}`,
    ).toEqual([])
    expect(
      englishKeys.filter((key) => !frenchKeys.includes(key)),
      `Missing in fr: ${englishKeys.filter((key) => !frenchKeys.includes(key)).join(', ')}`,
    ).toEqual([])
  })

  it('contains only non-empty strings in each bundle', () => {
    const visit = (value: unknown, path: string) => {
      if (typeof value === 'object' && value !== null) {
        for (const [key, child] of Object.entries(value)) visit(child, `${path}.${key}`)
      } else {
        expect(typeof value, path).toBe('string')
        expect(value, path).not.toBe('')
      }
    }
    visit(TRANSLATIONS, 'translations')
  })
})
