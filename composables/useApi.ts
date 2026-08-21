import { useRuntimeConfig } from '#app'

export function useApi() {
  const config = useRuntimeConfig()
  
  // Custom fetch instance with default options
  const apiFetch = $fetch.create({
    baseURL: config.public.apiUrl as string,
    
    onRequest({ request, options }) {
      const store = useAppStore()
      if (store.token) {
        const headers = new Headers(options.headers)
        headers.set('Authorization', `Bearer ${store.token}`)
        options.headers = headers
      }
    },
    
    onResponseError({ request, response, options }) {
      // Global error handling, if needed
      console.error(`[API Error] ${request}`, response.status, response.body)
      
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
