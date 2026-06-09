// ============================================================
// Composable — filtrage et recherche d'adresses
// ============================================================
import type { Address, FilterType } from '~/types'

export function useAddressFilter(addresses: Ref<Address[]>) {
  const query = ref('')
  const typeFilter = ref<FilterType>('Tous')

  const filtered = computed(() => {
    return addresses.value.filter((addr) => {
      const q = query.value.toLowerCase()
      const matchesQuery
        = addr.name.toLowerCase().includes(q)
        || addr.codePlus.toLowerCase().includes(q)
        || addr.city.toLowerCase().includes(q)
        || addr.district.toLowerCase().includes(q)
        || addr.number.toLowerCase().includes(q)
        || addr.street.toLowerCase().includes(q)

      if (typeFilter.value === 'Tous') return matchesQuery
      return matchesQuery && addr.type === typeFilter.value
    })
  })

  return { query, typeFilter, filtered }
}
