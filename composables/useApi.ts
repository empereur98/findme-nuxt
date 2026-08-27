import { useRuntimeConfig } from '#app'

export function useApi() {
  const config = useRuntimeConfig()
  
  // Custom fetch instance with default options
  const apiFetch = $fetch.create({
    baseURL: config.public.apiUrl as string,
    
    onRequest({ request, options }) {
      // Use plain object for headers to avoid ofetch serialization issues
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      }
      
      // Preserve existing headers if any (usually undefined but good practice)
      if (options.headers) {
        if (options.headers instanceof Headers) {
          options.headers.forEach((value, key) => headers[key] = value)
        } else if (Array.isArray(options.headers)) {
          (options.headers as [string, string][]).forEach(([key, value]) => headers[key] = value)
        } else {
          Object.assign(headers, options.headers)
        }
      }
      
      let token: string | null = null
      try {
        token = useAppStore().token
      } catch (e) {}

      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
      options.headers = headers as any
    },

    onResponse({ response }) {
      // ─── Unwrap the standard backend envelope ──────────────────────────────
      // Backend response format:
      // { "status": 200, "message": "...", "data": <actual payload>, "path": "..." }
      //
      // We automatically extract the `data` field so all store functions
      // receive the real payload directly, without any extra handling.
      const body = response._data
      if (
        body &&
        typeof body === 'object' &&
        !Array.isArray(body) &&
        'data' in body &&
        ('status' in body || 'message' in body || 'timestamp' in body || 'path' in body)
      ) {
        response._data = body.data
      }
    },
    
    onResponseError({ request, response }) {
      // Global error handling, if needed
      console.error(`[API Error] ${request}`, response.status)

      const store = useAppStore()
      if (response.status === 401) {
        // Handle unauthorized (token expired, etc.)
        store.logout()
        store.addNotification('Session expirée', 'Veuillez vous reconnecter.', 'warning')
      }
    }
  })

  return apiFetch
}
