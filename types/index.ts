// ============================================================
// Types & interfaces centralisés de l'application ADREES
// ============================================================

export type Language = 'fr' | 'en'
export type Theme = 'light' | 'dark'
export type UserRole = 'user' | 'admin' | 'support_admin'
export type AddressStatus = 'Vérifié' | 'En cours' | 'Attention'
export type AddressType = 'Personnel' | 'Professionnel'
export type SupportStatus = 'Non traité' | 'En cours' | 'Traité' | 'Ouvert' | 'Résolu'
export type SupportPriority = 'Haute' | 'Moyenne' | 'Basse' | 'high' | 'medium' | 'low'
export type SupportType = 'support' | 'billing' | 'feedback' | 'other'
export type FilterType = 'Tous' | AddressType

export interface GpsCoordinates {
  lat: number
  lng: number
}

export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  avatarUrl?: string
  defaultLocation: string
  verified: boolean
  role: UserRole
  addressesCreatedCount: number
  maxAddresses: number
  plan: 'free' | 'pro' | 'premium'
  phone?: string
  registrationDate?: string
}

export interface Address {
  id: string
  code: string
  name: string
  country: string
  city: string
  district: string
  street?: string
  landmark: string
  gps: GpsCoordinates
  imageFacade?: string
  codePlus: string
  ownerName: string
  ownerEmail: string
  status: AddressStatus
  date: string
  type: AddressType
}

export interface SupportMessage {
  id: string
  ticketNumber?: string
  userName: string
  userEmail: string
  subject: string
  message: string
  type: SupportType
  status: SupportStatus | string
  priority?: SupportPriority
  date: string
  avatarUrl?: string
  phone?: string
  responseNotes?: string
  assignedTo?: string
}

export interface SystemSettings {
  strictFormatting: boolean
  autoCorrect: boolean
  validationThreshold: number
  rateLimit: number
  webhookTimeout: number
}

export interface Country {
  code: string
  nameFr: string
  nameEn: string
  cities: string[]
}

export interface Notification {
  id: string
  title: string
  description: string
  type: 'success' | 'info' | 'warning' | 'error'
  date: string
}

// Type utilitaire pour créer un ticket sans les champs auto-générés
export type NewSupportMessage = Omit<SupportMessage, 'id' | 'status' | 'date'>
