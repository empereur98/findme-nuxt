import { useApi } from '~/composables/useApi'

const { store } = vi.hoisted(() => ({
  store: {
    token: null as string | null,
    logout: vi.fn(),
    addNotification: vi.fn(),
  },
}))
vi.mock('~/stores/app', () => ({ useAppStore: () => store }))

describe('useApi', () => {
  let create: ReturnType<typeof vi.fn>
  let hooks: any

  beforeEach(() => {
    create = vi.fn((options) => {
      hooks = options
      return vi.fn()
    })
    vi.stubGlobal('$fetch', { create })
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
    localStorage.clear()
    store.token = null
  })

  it('creates a fetch client with the runtime API base URL', () => {
    useApi()
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ baseURL: 'http://localhost:8080/api' }))
  })

  it.each([
    [new Headers({ 'X-Trace': 'headers' }), 'headers'],
    [[['X-Trace', 'tuples']], 'tuples'],
    [{ 'X-Trace': 'object' }, 'object'],
  ])('merges pre-existing %s headers and adds JSON content type', (existing, value) => {
    useApi()
    const options: any = { headers: existing }
    hooks.onRequest({ request: '/test', options })
    expect(options.headers).toMatchObject({ 'Content-Type': 'application/json', 'X-Trace': value })
  })

  it('prefers the local storage token and falls back to the store token', () => {
    useApi()
    const options: any = {}
    localStorage.setItem('jwtToken', 'local')
    hooks.onRequest({ request: '/test', options })
    expect(options.headers.Authorization).toBe('Bearer local')
    localStorage.removeItem('jwtToken')
    store.token = 'store'
    hooks.onRequest({ request: '/test', options })
    expect(options.headers.Authorization).toBe('Bearer store')
    store.token = null
    const noTokenOptions: any = {}
    hooks.onRequest({ request: '/test', options: noTokenOptions })
    expect(noTokenOptions.headers.Authorization).toBeUndefined()
  })

  it('unwraps marked envelopes while preserving plain objects and arrays', () => {
    useApi()
    const response: any = { _data: { status: 200, message: 'ok', data: { answer: 42 }, path: '/test' } }
    hooks.onResponse({ response })
    expect(response._data).toEqual({ answer: 42 })
    const plain: any = { _data: { data: { answer: 42 } } }
    hooks.onResponse({ response: plain })
    expect(plain._data).toEqual({ data: { answer: 42 } })
    const array: any = { _data: [{ id: 1 }] }
    hooks.onResponse({ response: array })
    expect(array._data).toEqual([{ id: 1 }])
    hooks.onResponse({ response: { _data: null } })
    hooks.onResponse({ response: {} })
  })

  it('logs out and notifies on 401 but not on other errors', () => {
    useApi()
    hooks.onResponseError({ request: '/private', response: { status: 401, body: 'nope' } })
    expect(store.logout).toHaveBeenCalledOnce()
    expect(store.addNotification).toHaveBeenCalledWith('Session expirée', 'Veuillez vous reconnecter.', 'warning')
    store.logout.mockClear()
    store.addNotification.mockClear()
    hooks.onResponseError({ request: '/private', response: { status: 500, body: 'error' } })
    expect(store.logout).not.toHaveBeenCalled()
    expect(store.addNotification).not.toHaveBeenCalled()
  })
})
