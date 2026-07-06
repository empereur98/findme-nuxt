// ============================================================
// Données de référence et mocks de l'application ADREES
// ============================================================
import type { Address, Country, SupportMessage, SystemSettings, User } from '~/types'

// ─── Référentiels géographiques ───────────────────────────────────────────────

export const COUNTRIES: Country[] = [
  {
    code: 'cm',
    nameFr: 'Cameroun',
    nameEn: 'Cameroon',
    cities: ['Douala', 'Yaoundé', 'Bafoussam', 'Garoua'],
  },
  {
    code: 'ci',
    nameFr: "Côte d'Ivoire",
    nameEn: 'Ivory Coast',
    cities: ['Abidjan', 'Bouaké', 'Yamoussoukro'],
  },
  {
    code: 'sn',
    nameFr: 'Sénégal',
    nameEn: 'Senegal',
    cities: ['Dakar', 'Thiès', 'Saint-Louis'],
  },
]

// ─── Mock utilisateur initial ──────────────────────────────────────────────────

export const INITIAL_USER: User = {
  id: 'USR-2940-AD',
  firstName: 'Amina',
  lastName: 'Diallo',
  email: 'amina.diallo@example.com',
  phone: '+221 77 843 11 02',
  avatarUrl:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCSWHt0P9sPlw8OGfF-kw4Q-Z19Q9TYWMZ26UjeVuLr4Cxbc0e3lgzXWCTD5Kn9Gf6Dqh-cdldzWAG-fR-AQneL6xxZdQ5hAeRv1KG8Q5fnO-syYY7wOHdQTv9T9R4tWnkad3nZhEMru3MtusbTWsju-r71zPrg4NUJk2iGaL4lBe5GWAZ5o7AaR4wB8Tpvm3KiiLQYrk5taq4DEcW5oGrvykKPA9UU5Z4JOIdn1yxRpLfUSean0FYAgsGjDz_-1qP8aqJE9Vxpql4Z',
  defaultLocation: 'Dakar, Sénégal',
  verified: true,
  role: 'user',
  addressesCreatedCount: 2,
  maxAddresses: 4,
  plan: 'free',
  registrationDate: '2024-01-15'
}

// ─── Mock adresses ─────────────────────────────────────────────────────────────

export const INITIAL_ADDRESSES: Address[] = [
  {
    id: 'ADR-8492-XX',
    code: 'ADR-8492-XX',
    name: 'Maison Familiale Cocody',
    country: 'ci',
    city: 'Abidjan',
    district: 'Cocody',
    street: 'Rue des Jardins',
    landmark: 'En face de la pharmacie Sainte-Marie',
    gps: { lat: 5.3484, lng: -4.0151 },
    codePlus: '7CQQ+23',
    ownerName: 'Kouassi Marc',
    ownerEmail: 'k.marc@example.com',
    status: 'Vérifié',
    date: '2024-10-24',
    type: 'Personnel',
    imageFacade:
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'ADR-1123-YY',
    code: 'ADR-1123-YY',
    name: 'Siège Social Plateau',
    country: 'ci',
    city: 'Abidjan',
    district: 'Plateau',
    street: 'Avenue de la Paix',
    landmark: 'Immeuble blanc au carrefour',
    gps: { lat: 5.3185, lng: -4.0205 },
    codePlus: '5FQQ+89',
    ownerName: 'Digital Corp SA',
    ownerEmail: 'contact@digitalcorp.ci',
    status: 'En cours',
    date: '2024-10-23',
    type: 'Professionnel',
    imageFacade:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'ADR-9044-ZZ',
    code: 'ADR-9044-ZZ',
    name: 'Boutique Marie Sandaga',
    country: 'sn',
    city: 'Dakar',
    district: 'Sandaga',
    street: 'Rue des Chantiers',
    landmark: 'Près du grand baobab',
    gps: { lat: 14.6928, lng: -17.4467 },
    codePlus: '6HPP+42',
    ownerName: 'Marie Curie',
    ownerEmail: 'm.curie@science.org',
    status: 'Attention',
    date: '2024-10-20',
    type: 'Personnel',
    imageFacade:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'ADR-5561-AA',
    code: 'ADR-5561-AA',
    name: 'Villa Amina Ouakam',
    country: 'sn',
    city: 'Dakar',
    district: 'Ouakam',
    street: 'Avenue de la Renaissance',
    landmark: 'Portail bleu, deuxième maison à droite',
    gps: { lat: 14.7231, lng: -17.4872 },
    codePlus: '8GQQ+11',
    ownerName: 'Amina Diallo',
    ownerEmail: 'amina.diallo@example.com',
    status: 'Vérifié',
    date: '2024-05-15',
    type: 'Personnel',
    imageFacade:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80',
  },
]

// ─── Mock messages support ─────────────────────────────────────────────────────

export const INITIAL_MESSAGES: SupportMessage[] = [
  {
    id: 'MSG-001',
    userName: 'Jean Dupont',
    userEmail: 'jean.dupont@example.com',
    subject: "Problème d'enregistrement d'adresse",
    message:
      "Bonjour, je n'arrive pas à valider mon adresse dans le quartier résidentiel. Le système m'indique une erreur de géolocalisation. Pouvez-vous m'aider ?",
    type: 'support',
    status: 'Non traité',
    date: "Today, 08:42",
  },
  {
    id: 'MSG-002',
    userName: 'Marie Curie',
    userEmail: 'm.curie@science.org',
    subject: 'Demande de modification du nom de rue',
    message:
      'Suite aux récents changements municipaux, le nom de notre rue a été modifié. Merci de mettre à jour la base de données.',
    type: 'feedback',
    status: 'Traité',
    date: '10 Oct 2023, 09:15',
  },
  {
    id: 'MSG-003',
    userName: 'Logistics Corp',
    userEmail: 'api-support@logisticscorp.com',
    subject: 'Latence API de géocodage',
    message:
      "Nous observons des temps de réponse supérieurs à 2 secondes sur le point de terminaison de recherche inverse depuis ce matin. Est-ce un incident connu ?",
    type: 'billing',
    status: 'Non traité',
    date: 'Yesterday, 14:30',
  },
]

// ─── Paramètres système par défaut ────────────────────────────────────────────

export const INITIAL_SETTINGS: SystemSettings = {
  strictFormatting: true,
  autoCorrect: true,
  validationThreshold: 85,
  rateLimit: 1000,
  webhookTimeout: 5000,
}

// ─── Historique exports PDF (mock) ────────────────────────────────────────────

export const EXPORT_HISTORY_MOCK = [
  { id: 'EXP-101', name: 'Adresse_Maison_Ouakam.pdf', date: '30 Mins ago', size: '1.2 MB' },
  { id: 'EXP-102', name: 'ADREES_Verification_A Diallo.pdf', date: 'Yesterday', size: '2.4 MB' },
  { id: 'EXP-103', name: 'Boutique_Sandaga_Loc.pdf', date: '05 Mai 2024', size: '850 KB' },
]

// ─── Mock liste utilisateurs admin ────────────────────────────────────────────

export const INITIAL_USERS_LIST = [
  {
    id: 'USR-1001',
    name: 'Aisha Mbow',
    email: 'aisha.mb@example.com',
    country: 'Sénégal',
    city: 'Dakar',
    addressesCount: 3,
    registrationDate: '12 Oct 2023',
    plan: 'pro',
  },
  {
    id: 'USR-1002',
    name: 'Koffi Kouamé',
    email: 'koffi.k@example.ci',
    country: "Côte d'Ivoire",
    city: 'Abidjan',
    addressesCount: 1,
    registrationDate: '05 Nov 2023',
    plan: 'free',
  },
  {
    id: 'USR-1003',
    name: 'Fatou Ndiaye',
    email: 'fatou.pro@example.sn',
    country: 'Sénégal',
    city: 'Thiès',
    addressesCount: 12,
    registrationDate: '28 Aoû 2023',
    plan: 'pro',
  },
  {
    id: 'USR-1004',
    name: 'Amina Diallo',
    email: 'amina.diallo@example.com',
    country: 'Sénégal',
    city: 'Dakar',
    addressesCount: 2,
    registrationDate: '15 Jan 2024',
    plan: 'free',
  },
  {
    id: 'USR-1005',
    name: 'Jean Dupont',
    email: 'jean.dupont@example.com',
    country: 'Cameroun',
    city: 'Douala',
    addressesCount: 0,
    registrationDate: '12 Oct 2023',
    plan: 'free',
  },
  {
    id: 'USR-1006',
    name: 'Administrateur Test',
    email: 'admin@test.com',
    country: 'Sénégal',
    city: 'Dakar',
    addressesCount: 0,
    registrationDate: 'Now',
    plan: 'free',
  },
]
