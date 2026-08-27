import {
  mapBackendAddressToFrontend,
  mapBackendSupportMessageToFrontend,
  mapBackendUserToFrontend,
} from '~/utils/mappers'

describe('backend mappers', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  describe('mapBackendUserToFrontend', () => {
    it.each([null, undefined])('returns an empty object for %s', (value) => {
      expect(mapBackendUserToFrontend(value)).toEqual({})
    })

    it.each([
      ['ROLE_SUPPORT_ADMIN', 'support_admin'],
      ['admin_support', 'support_admin'],
      ['regional support operator', 'support_admin'],
      ['ROLE_ADMIN', 'admin'],
      ['ADMINISTRATOR', 'admin'],
    ])('resolves %s to %s', (rawRole, role) => {
      expect(mapBackendUserToFrontend({ role: rawRole }).role).toBe(role)
    })

    it('uses the roles array only when role is not matched', () => {
      expect(mapBackendUserToFrontend({ role: '', roles: ['ROLE_ADMIN'] }).role).toBe('admin')
      expect(mapBackendUserToFrontend({ roles: ['ROLE_SUPPORT'] }).role).toBe('support_admin')
      expect(mapBackendUserToFrontend({ role: 'ROLE_UNKNOWN', roles: ['ROLE_ADMIN'] }).role).toBe('admin')
      expect(mapBackendUserToFrontend({ role: 'unknown', roles: ['ROLE_OTHER'] }).role).toBe('user')
    })

    it('maps French fields, defaults, plan normalization, and API ids', () => {
      const user = mapBackendUserToFrontend({
        '@id': '/users/42',
        prenom: 'Awa',
        nom: 'Diop',
        courriel: 'awa@example.com',
        localisation: 'Dakar',
        telephone: '+221000',
        verifie: true,
        adresses_count: '3',
        max_adresses: '8',
        forfait: 'PRO',
      })

      expect(user).toMatchObject({
        id: '/users/42',
        firstName: 'Awa',
        lastName: 'Diop',
        email: 'awa@example.com',
        defaultLocation: 'Dakar',
        phone: '+221000',
        verified: true,
        addressesCreatedCount: 3,
        maxAddresses: 8,
        plan: 'pro',
      })
      expect(mapBackendUserToFrontend({}).defaultLocation).toBe('Non renseigné')
      expect(mapBackendUserToFrontend({}).maxAddresses).toBe(5)
      expect(mapBackendUserToFrontend({}).plan).toBe('free')
    })

    it('generates an id when the backend provides none', () => {
      const firstId = mapBackendUserToFrontend({}).id
      const secondId = mapBackendUserToFrontend({}).id
      expect(firstId).toMatch(/^[a-z0-9]+$/)
      expect(firstId).not.toBe('')
      expect(secondId).toMatch(/^[a-z0-9]+$/)
      expect(secondId).not.toBe('')
      expect(secondId).not.toBe(firstId)
    })
  })

  describe('mapBackendAddressToFrontend', () => {
    it.each([
      [{ gps: { lat: '1.2', lng: '-3.4' }, lat: 9, longitude: 8 }, { lat: 1.2, lng: -3.4 }],
      [{ latitude: '2.3', lon: '-4.5' }, { lat: 2.3, lng: -4.5 }],
      [{ lat: 0, lng: 0 }, { lat: 0, lng: 0 }],
    ])('maps GPS coordinates with the expected precedence', (raw, gps) => {
      expect(mapBackendAddressToFrontend(raw).gps).toEqual(gps)
    })

    it('maps French fields and applies address defaults', () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date('2025-04-03T12:00:00Z'))
      expect(mapBackendAddressToFrontend({
        id: 'a1',
        numero: 'ADR',
        titre: 'Maison',
        pays: 'Sénégal',
        ville: 'Dakar',
        commune: 'Yoff',
        avenue: 'Avenue X',
        description: 'Près du marché',
        plusCode: 'ABC+12',
        proprietaire: 'Oumar',
      })).toMatchObject({
        id: 'a1',
        code: 'ADR',
        name: 'Maison',
        country: 'Sénégal',
        city: 'Dakar',
        district: 'Yoff',
        street: 'Avenue X',
        landmark: 'Près du marché',
        codePlus: 'ABC+12',
        ownerName: 'Oumar',
        ownerEmail: '',
        status: 'En cours',
        type: 'Personnel',
        date: '2025-04-03',
      })
      expect(mapBackendAddressToFrontend({}).name).toBe('Sans nom')
      expect(mapBackendAddressToFrontend({}).country).toBe('Inconnu')
      expect(mapBackendAddressToFrontend({}).city).toBe('Inconnu')
      expect(mapBackendAddressToFrontend({}).ownerName).toBe('Inconnu')
    })
  })

  describe('mapBackendSupportMessageToFrontend', () => {
    it('generates ticket numbers and preserves explicit numbers', () => {
      expect(mapBackendSupportMessageToFrontend({ id: '12' }).ticketNumber).toBe('#TK-12')
      expect(mapBackendSupportMessageToFrontend({ id: 'abcdefghi' }).ticketNumber).toBe('#TK-ABCD')
      expect(mapBackendSupportMessageToFrontend({ id: '12', ticketNumber: 'CASE-12' }).ticketNumber).toBe('CASE-12')
    })

    it.each([
      ['urgent', 'Haute'],
      ['high', 'Haute'],
      ['haute', 'Haute'],
      ['low', 'Basse'],
      ['bas', 'Basse'],
      ['normal', 'Moyenne'],
      ['junk', 'Moyenne'],
    ])('normalizes priority %s', (value, expected) => {
      expect(mapBackendSupportMessageToFrontend({ id: '1', priority: value }).priority).toBe(expected)
    })

    it('remaps known statuses and preserves unknown statuses', () => {
      expect(mapBackendSupportMessageToFrontend({ id: '1', status: 'Non traité' }).status).toBe('Ouvert')
      expect(mapBackendSupportMessageToFrontend({ id: '2', statut: 'Traité' }).status).toBe('Résolu')
      expect(mapBackendSupportMessageToFrontend({ id: '3', status: 'En cours' }).status).toBe('En cours')
    })

    it('normalizes date, createdAt, and clock fallback', () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date('2025-06-07T12:00:00Z'))
      expect(mapBackendSupportMessageToFrontend({ id: '1', date: '2024-01-02T03:04:05Z' }).date).toBe('2024-01-02')
      expect(mapBackendSupportMessageToFrontend({ id: '2', createdAt: '2024-02-03T03:04:05Z' }).date).toBe('2024-02-03')
      expect(mapBackendSupportMessageToFrontend({ id: '3' }).date).toBe('2025-06-07')
    })
  })
})
