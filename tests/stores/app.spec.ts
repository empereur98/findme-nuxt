import { createPinia, setActivePinia } from 'pinia'
import type { Address, NewSupportMessage } from '~/types'
import { useAppStore } from '~/stores/app'
import { TRANSLATIONS } from '~/utils/translations'

const { api } = vi.hoisted(() => ({ api: vi.fn() }))
vi.mock('~/composables/useApi', () => ({ useApi: () => api }))

const makeAddress = (id: string, overrides: Partial<Address> = {}): Address => ({
  id,
  code: id,
  name: `Address ${id}`,
  country: 'cm',
  city: 'Douala',
  district: 'Akwa',
  street: 'Rue 1',
  landmark: 'Market',
  gps: { lat: 4, lng: 9 },
  codePlus: 'ABC+12',
  ownerName: 'Owner',
  ownerEmail: 'owner@example.com',
  status: 'En cours',
  date: '2024-01-01',
  type: 'Personnel',
  ...overrides,
})

const makeTicket = (id: string, status = 'Ouvert') => ({
  id,
  userName: 'Amina',
  userEmail: 'amina@example.com',
  subject: 'Help',
  message: 'Please help',
  type: 'support' as const,
  status,
  date: '2024-01-01',
})

describe('useAppStore', () => {
  let store: ReturnType<typeof useAppStore>
  let navigate: ReturnType<typeof vi.fn>

  beforeEach(() => {
    vi.useFakeTimers()
    setActivePinia(createPinia())
    api.mockReset()
    navigate = vi.fn()
    vi.stubGlobal('navigateTo', navigate)
    localStorage.clear()
    store = useAppStore()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('toggles theme, changes language, and exposes the selected translation bundle', () => {
    store.toggleTheme()
    expect(store.theme).toBe('dark')
    expect(store.notifications[0]).toMatchObject({ title: 'Thème modifié', type: 'info' })
    store.changeLanguage('en')
    expect(store.language).toBe('en')
    expect(store.t).toEqual(TRANSLATIONS.en)
  })

  it('adds/removes notifications and auto-removes them after four seconds', () => {
    store.addNotification('Title', 'Description', 'success')
    const id = store.notifications[0].id
    expect(store.notifications).toHaveLength(1)
    store.removeNotification(id)
    expect(store.notifications).toHaveLength(0)
    store.addNotification('Another', 'Description', 'info')
    expect(store.notifications).toHaveLength(1)
    vi.advanceTimersByTime(3999)
    expect(store.notifications).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(store.notifications).toHaveLength(0)
  })

  it('fetches the current user and saves system settings', async () => {
    api.mockResolvedValueOnce({ data: { user: { id: 'me', prenom: 'Awa', role: 'user' } } })
    await store.fetchMe()
    expect(store.currentUser).toMatchObject({ id: 'me', firstName: 'Awa' })
    expect(store.isAuthenticated).toBe(true)
    expect(await store.checkEmailExists('awa@example.com')).toBe(false)
    const settings = {
      strictFormatting: false,
      autoCorrect: false,
      validationThreshold: 90,
      rateLimit: 10,
      webhookTimeout: 100,
    }
    store.saveSettings(settings)
    expect(store.systemSettings).toEqual(settings)
  })

  it.each([
    [{ token: 'top', user: { id: 'u1', role: 'admin', firstName: 'Admin' } }, 'admin', '/admin'],
    [{ access_token: 'access', user: { id: 'u2', role: 'admin_support' } }, 'support_admin', '/admin/support'],
    [{ data: { token: 'nested', user: { id: 'u3', firstName: 'User' } } }, 'user', '/dashboard'],
  ])('logs in with token precedence and role navigation', async (response, role, path) => {
    api.mockResolvedValue(response)
    await store.login('login@example.com', 'secret')
    expect(store.token).toBe(Object.values(response)[0] === response.data ? 'nested' : (response as any).token || (response as any).access_token)
    expect(store.isAuthenticated).toBe(true)
    expect(store.currentUser.role).toBe(role)
    expect(localStorage.getItem('jwtToken')).toBe(store.token)
    expect(navigate).toHaveBeenCalledWith(path)
  })

  it('extracts accessToken aliases and backfills a missing response email', async () => {
    api.mockResolvedValue({ accessToken: 'alias', user: { id: 'u', firstName: 'A' } })
    await store.login('fallback@example.com')
    expect(store.token).toBe('alias')
    expect(store.currentUser.email).toBe('fallback@example.com')
  })

  it('notifies and rethrows login failures', async () => {
    const error = Object.assign(new Error('bad'), { data: { message: 'Invalid credentials' } })
    api.mockRejectedValue(error)
    await expect(store.login('x@example.com')).rejects.toBe(error)
    expect(store.notifications).toContainEqual(expect.objectContaining({
      title: 'Erreur de connexion',
      description: 'Invalid credentials',
      type: 'error',
    }))
  })

  it('logs out, clears state, and navigates even when the API rejects', async () => {
    store.token = 'token'
    store.isAuthenticated = true
    store.currentUser.firstName = 'Amina'
    store.addresses = [makeAddress('a')]
    localStorage.setItem('jwtToken', 'token')
    api.mockRejectedValue(new Error('offline'))
    await store.logout()
    expect(store.token).toBeNull()
    expect(store.isAuthenticated).toBe(false)
    expect(store.currentUser.firstName).toBe('')
    expect(store.addresses).toEqual([])
    expect(localStorage.getItem('jwtToken')).toBeNull()
    expect(navigate).toHaveBeenCalledWith('/')
  })

  it('fetches addresses from page, array, and common collection shapes', async () => {
    const cases = [
      { content: [{ id: 'page' }] },
      [{ id: 'array' }],
      { items: [{ id: 'items' }] },
      { addresses: [{ id: 'addresses' }] },
      { results: [{ id: 'results' }] },
      { 'hydra:member': [{ id: 'hydra' }] },
    ]
    for (const response of cases) {
      api.mockResolvedValueOnce(response)
      await store.fetchAddresses()
      expect(store.addresses[0].id).toBe(Object.values(response as any)[0]?.[0]?.id || response[0]?.id)
    }
    store.addresses = [makeAddress('existing')]
    api.mockRejectedValueOnce(new Error('offline'))
    await store.fetchAddresses()
    expect(store.addresses).toEqual([makeAddress('existing')])
  })

  it('fetches and maps users and support messages from response shapes', async () => {
    api.mockResolvedValueOnce(JSON.stringify([{ id: 'u1', prenom: 'A' }]))
    await store.fetchAllUsers()
    expect(store.allUsers[0]).toMatchObject({ id: 'u1', firstName: 'A' })
    api.mockResolvedValueOnce({ content: [makeTicket('m1')] })
    await store.fetchAllSupportMessages()
    expect(store.supportMessages[0]).toMatchObject({ id: 'm1', subject: 'Help' })
    api.mockResolvedValueOnce({ items: [{ id: 'm2' }] })
    await store.fetchAllSupportMessages()
    expect(store.supportMessages[0].id).toBe('m2')
    api.mockResolvedValueOnce({ data: [{ id: 'm3' }] })
    await store.fetchAllSupportMessages()
    expect(store.supportMessages[0].id).toBe('m3')
  })

  it('creates and edits addresses, updating local state and counters', async () => {
    const created = makeAddress('created')
    api.mockResolvedValueOnce(created)
    await store.saveAddress(created)
    expect(store.addresses[0]).toEqual(created)
    expect(store.currentUser.addressesCreatedCount).toBe(1)
    const edited = makeAddress('created', { name: 'Edited' })
    store.addressToEdit = edited
    api.mockResolvedValueOnce(edited)
    await store.saveAddress(edited)
    expect(store.addresses[0]).toEqual(edited)
    expect(store.addressToEdit).toBeNull()
  })

  it('notifies save failures without throwing', async () => {
    api.mockRejectedValueOnce(Object.assign(new Error(), { data: { message: 'No save' } }))
    await expect(store.saveAddress(makeAddress('a'))).resolves.toBeUndefined()
    expect(store.notifications).toContainEqual(expect.objectContaining({ description: 'No save', type: 'error' }))
  })

  it('deletes and verifies addresses, including failure notifications', async () => {
    store.addresses = [makeAddress('a'), makeAddress('b')]
    api.mockResolvedValueOnce({ message: 'deleted' })
    await store.deleteAddress('a')
    expect(store.addresses.map(({ id }) => id)).toEqual(['b'])
    api.mockResolvedValueOnce({ message: 'verified' })
    await store.verifyAddress('b')
    expect(store.addresses[0].status).toBe('Vérifié')
    api.mockRejectedValueOnce(Object.assign(new Error(), { data: { message: 'failed' } }))
    await store.deleteAddress('b')
    api.mockRejectedValueOnce(Object.assign(new Error(), { data: { message: 'failed' } }))
    await store.verifyAddress('b')
    expect(store.notifications.filter(({ type }) => type === 'error')).toHaveLength(2)
  })

  it('triages with the primary endpoint, fallback endpoint, and optimistic final fallback', async () => {
    store.supportMessages = [makeTicket('m1'), makeTicket('m2')]
    api.mockResolvedValueOnce({ message: 'ok' })
    await expect(store.triageMessage('m1', 'Résolu', 'done')).resolves.toBe(true)
    expect(store.supportMessages[0]).toMatchObject({ status: 'Résolu', responseNotes: 'done' })
    api.mockRejectedValueOnce(new Error('primary')).mockResolvedValueOnce({ message: 'fallback' })
    await expect(store.triageMessage('m2', 'En cours')).resolves.toBe(true)
    expect(api).toHaveBeenLastCalledWith('/support/tickets/m2/triage?status=En%20cours', { method: 'PUT' })
    api.mockRejectedValueOnce(new Error('primary')).mockRejectedValueOnce(new Error('fallback'))
    await expect(store.triageMessage('m2', 'Ouvert')).resolves.toBe(true)
    expect(store.supportMessages[1].status).toBe('Ouvert')
  })

  it('adds support tickets and handles failures', async () => {
    const msg: NewSupportMessage = {
      userName: 'A',
      userEmail: 'a@example.com',
      subject: 'Question',
      message: 'Hello',
      type: 'support',
      priority: 'Moyenne',
    }
    api.mockResolvedValueOnce({ id: 'new', ...msg })
    await expect(store.addSupportTicket(msg)).resolves.toBe(true)
    expect(store.supportMessages[0]).toMatchObject({ id: 'new', subject: 'Question' })
    api.mockRejectedValueOnce(Object.assign(new Error(), { data: { message: 'failed' } }))
    await expect(store.addSupportTicket(msg)).resolves.toBe(false)
    expect(store.notifications).toContainEqual(expect.objectContaining({ description: 'failed', type: 'error' }))
  })

  it('selects tabs and clears edit state except for the add tab', async () => {
    store.addressToEdit = makeAddress('a')
    store.selectTab('ajouter')
    expect(store.addressToEdit).not.toBeNull()
    store.selectTab('addresses')
    expect(store.activeTab).toBe('addresses')
    expect(store.addressToEdit).toBeNull()
    store.token = 'token'
    api.mockResolvedValueOnce({})
    store.selectTab('logout')
    await vi.runAllTimersAsync()
    expect(navigate).toHaveBeenCalledWith('/')
  })

  it('copies a code and clears the copied marker after 2.5 seconds', () => {
    const writeText = vi.fn()
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
    store.copyCode('ABC+12')
    expect(writeText).toHaveBeenCalledWith('ABC+12')
    expect(store.copiedCodePlus).toBe('ABC+12')
    vi.advanceTimersByTime(2499)
    expect(store.copiedCodePlus).toBe('ABC+12')
    vi.advanceTimersByTime(1)
    expect(store.copiedCodePlus).toBeNull()
  })
})
