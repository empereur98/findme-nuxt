// Garde d'accès globale : protège les espaces authentifiés et les consoles d'administration.
// La comparaison se fait en minuscules car les chemins mixtes contournent sinon la garde.
const ADMIN_ROLES: Record<string, ReadonlyArray<string>> = {
  '/admin/support': ['admin', 'support_admin'],
  '/admin': ['admin'],
}

export default defineNuxtRouteMiddleware((to) => {
  const path = to.path.toLowerCase().replace(/\/+$/, '') || '/'
  const isProtected = path === '/dashboard' || path.startsWith('/dashboard/')
    || path === '/admin' || path.startsWith('/admin/')

  if (!isProtected) return

  const store = useAppStore()

  if (!store.isAuthenticated || !store.token) {
    return navigateTo('/auth')
  }

  const matched = Object.keys(ADMIN_ROLES).find(prefix => path === prefix || path.startsWith(`${prefix}/`))
  if (matched && !ADMIN_ROLES[matched]!.includes(store.currentUser.role)) {
    return navigateTo('/dashboard')
  }
})
