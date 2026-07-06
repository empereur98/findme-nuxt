import type { Address, FilterType } from '~/types'

export type SortOrder = 'recent' | 'oldest' | 'name-asc' | 'name-desc'

export function useAddressFilter(addresses: Ref<Address[]>) {
  const query = ref('')
  const typeFilter = ref<FilterType>('Tous')
  const sortOrder = ref<SortOrder>('recent')

  const filtered = computed(() => {
    let result = addresses.value.filter((addr) => {
      const q = query.value.toLowerCase()
      const matchesQuery
        = (addr.name?.toLowerCase().includes(q) ?? false)
        || (addr.codePlus?.toLowerCase().includes(q) ?? false)
        || (addr.city?.toLowerCase().includes(q) ?? false)
        || (addr.district?.toLowerCase().includes(q) ?? false)
        || (addr.landmark?.toLowerCase().includes(q) ?? false)
        || (addr.street?.toLowerCase().includes(q) ?? false)

      if (typeFilter.value === 'Tous') return matchesQuery
      return matchesQuery && addr.type === typeFilter.value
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
