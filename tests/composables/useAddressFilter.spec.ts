import type { Address } from '~/types'
import { useAddressFilter } from '~/composables/useAddressFilter'
import { ref } from 'vue'

const address = (overrides: Partial<Address>): Address => ({
  id: overrides.id || overrides.name || 'id',
  code: '',
  name: 'Address',
  country: 'cm',
  city: 'Douala',
  district: 'Akwa',
  street: 'Rue 1',
  landmark: 'Landmark',
  gps: { lat: 0, lng: 0 },
  codePlus: '',
  ownerName: 'Owner',
  ownerEmail: 'owner@example.com',
  status: 'En cours',
  date: '2024-01-01',
  type: 'Personnel',
  ...overrides,
})

describe('useAddressFilter', () => {
  let source: ReturnType<typeof ref<Address[]>>

  beforeEach(() => {
    source = ref([
      address({ id: 'old', name: 'Zebra', codePlus: 'CODE-Z', city: 'Yaoundé', district: 'Bastos', street: undefined, date: '2023-01-01', type: 'Personnel' }),
      address({ id: 'business', name: 'Alpha', codePlus: 'CODE-A', city: 'Douala', district: 'Akwa', landmark: 'Port', street: 'Avenue 2', date: '2024-06-01', type: 'Professionnel' }),
      address({ id: 'middle', name: 'Beta', codePlus: 'CODE-B', city: 'Bafoussam', district: 'Centre', landmark: 'Marché', date: '2024-03-01', type: 'Personnel' }),
    ])
  })

  it('matches all searchable fields case-insensitively and handles missing street', () => {
    const { query, filtered } = useAddressFilter(source)
    for (const value of ['zebra', 'code-z', 'yaoundé', 'bastos', 'port', 'avenue 2']) {
      query.value = value
      expect(filtered.value.length).toBe(1)
    }
    query.value = ''
    expect(filtered.value).toHaveLength(3)
  })

  it('combines type filtering with a query', () => {
    const { query, typeFilter, filtered } = useAddressFilter(source)
    typeFilter.value = 'Tous'
    expect(filtered.value).toHaveLength(3)
    typeFilter.value = 'Personnel'
    expect(filtered.value.map(({ id }) => id)).toEqual(['middle', 'old'])
    query.value = 'douala'
    expect(filtered.value).toEqual([])
    typeFilter.value = 'Professionnel'
    expect(filtered.value.map(({ id }) => id)).toEqual(['business'])
  })

  it.each([
    ['recent', ['business', 'middle', 'old']],
    ['oldest', ['old', 'middle', 'business']],
    ['name-asc', ['business', 'middle', 'old']],
    ['name-desc', ['old', 'middle', 'business']],
  ] as const)('sorts by %s', (sortOrder, expected) => {
    const { sortOrder: selected, filtered } = useAddressFilter(source)
    selected.value = sortOrder
    expect(filtered.value.map(({ id }) => id)).toEqual(expected)
  })

  it('reacts to query, filter, and source changes', () => {
    const { query, typeFilter, filtered } = useAddressFilter(source)
    query.value = 'new'
    expect(filtered.value).toHaveLength(0)
    source.value.push(address({ id: 'new', name: 'New place', type: 'Professionnel' }))
    expect(filtered.value.map(({ id }) => id)).toEqual(['new'])
    typeFilter.value = 'Personnel'
    expect(filtered.value).toEqual([])
  })
})
