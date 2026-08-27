/**
 * Extracts a human readable message from an $fetch/ofetch error.
 */
export function getApiErrorMessage(error: any, fallback: string): string {
  return error?.data?.message || error?.response?._data?.message || fallback
}

/**
 * Normalises the different collection shapes returned by the backend
 * (Spring `Page`, plain array, JSON string, Hydra collection…) into an array.
 */
export function extractList(payload: any): any[] {
  let data = payload
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch {
      return []
    }
  }
  if (Array.isArray(data)) return data
  if (!data || typeof data !== 'object') return []
  const list = data.content || data.items || data.addresses || data.results || data.data || data['hydra:member']
  return Array.isArray(list) ? list : []
}
