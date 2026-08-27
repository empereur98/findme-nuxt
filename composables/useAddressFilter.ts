import type { Address, FilterType } from '~/types'

export type SortOrder = 'recent' | 'oldest' | 'name-asc' | 'name-desc'

export function useAddressFilter(addresses: Ref<Address[]>) {
  const query = ref('')
  const typeFilter = ref<FilterType>('Tous')
  const sortOrder = ref<SortOrder>('recent')

  const filtered = computed(() => {
    let result = addresses.value.filter((addr) => {
      const matchSearch = matchesQuery(query.value, [
        addr.name,
        addr.codePlus,
        addr.city,
        addr.district,
        addr.landmark,
        addr.street,
      ])

      if (typeFilter.value === 'Tous') return matchSearch
      return matchSearch && addr.type === typeFilter.value
    })

    result.sort((a, b) => {
      if (sortOrder.value === 'recent') {
        return new Date(b.date).getTime() - new Date(a.date).getTime()
      }
      if (sortOrder.value === 'oldest') {
        return new Date(a.date).getTime() - new Date(b.date).getTime()
      }
      if (sortOrder.value === 'name-asc') {
        return a.name.localeCompare(b.name)
      }
      if (sortOrder.value === 'name-desc') {
        return b.name.localeCompare(a.name)
      }
      return 0
    })

    return result
  })

  return { query, typeFilter, sortOrder, filtered }
}
