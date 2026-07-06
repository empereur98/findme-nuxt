// ============================================================
// Types & interfaces centralisés de l'application ADREES
// ============================================================

export type Language = 'fr' | 'en'
export type Theme = 'light' | 'dark'
export type UserRole = 'user' | 'admin'
export type AddressStatus = 'Vérifié' | 'En cours' | 'Attention'
export type AddressType = 'Personnel' | 'Professionnel'
export type SupportStatus = 'Non traité' | 'Traité'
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
  plan: 'free' | 'pro'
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
  street: string
  number: string
  zip?: string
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
  userName: string
  userEmail: string
  subject: string
  message: string
  type: SupportType
  status: SupportStatus
  date: string
  avatarUrl?: string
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
  type: 'success' | 'info' | 'warning'
  date: string
}

// Type utilitaire pour créer un ticket sans les champs auto-générés
export type NewSupportMessage = Omit<SupportMessage, 'id' | 'status' | 'date'>
