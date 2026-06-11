// ============================================================
// Store Pinia principal — état global de l'application ADREES
// ============================================================
import { defineStore } from 'pinia'
import type {
  Address,
  Language,
  NewSupportMessage,
  Notification,
  SupportMessage,
  SupportStatus,
  SystemSettings,
  Theme,
  User,
} from '~/types'
import {
  INITIAL_ADDRESSES,
  INITIAL_MESSAGES,
  INITIAL_SETTINGS,
  INITIAL_USER,
  INITIAL_USERS_LIST,
} from '~/utils/data'
import { TRANSLATIONS } from '~/utils/translations'

export const useAppStore = defineStore('app', () => {
  // ─── Langue & Thème ───────────────────────────────────────
  const language = ref<Language>('fr')
  const theme = ref<Theme>('light')

  // ─── Authentification ─────────────────────────────────────
  const isAuthenticated = ref(false)
  const authPage = ref<'signin' | 'signup' | null>(null)

  // ─── Données métier ───────────────────────────────────────
  const currentUser = ref<User>({ ...INITIAL_USER })
  const registeredUsers = ref<string[]>(INITIAL_USERS_LIST.map(u => u.email))
  const addresses = ref<Address[]>([...INITIAL_ADDRESSES])
  const supportMessages = ref<SupportMessage[]>([...INITIAL_MESSAGES])
  const systemSettings = ref<SystemSettings>({ ...INITIAL_SETTINGS })

  // ─── Navigation ───────────────────────────────────────────
  const activeTab = ref<string>('home_pin')
  const publicPage = ref<'home' | 'about'>('home')
  const viewAsCitizen = ref<boolean>(false)

  // ─── UI state ─────────────────────────────────────────────
  const copiedCodePlus = ref<string | null>(null)
  const notifications = ref<Notification[]>([])
  const addressToEdit = ref<Address | null>(null)
  const selectedAddress = ref<Address | null>(null)

  // ─── Computed ─────────────────────────────────────────────
  const t = computed(() => TRANSLATIONS[language.value])

  const userAddresses = computed(() =>
    currentUser.value.role === 'admin' && !viewAsCitizen.value
      ? addresses.value
      : addresses.value.filter(a => a.ownerEmail === currentUser.value.email),
  )

  // ─── Watchers ─────────────────────────────────────────────
  watch(
    theme,
    (newTheme) => {
      if (import.meta.client) {
        document.documentElement.classList.toggle('dark', newTheme === 'dark')
      }
    },
    { immediate: true },
  )

  // ─── Actions ──────────────────────────────────────────────

  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    addNotification('Thème modifié', `Le thème est maintenant ${theme.value}`, 'info')
  }

  function changeLanguage(lang: Language) {
    language.value = lang
    addNotification('Langue modifiée', `La langue a été changée avec succès`, 'info')
  }

  function checkEmailExists(email: string) {
    return registeredUsers.value.includes(email)
  }

  function login(name: string, email: string) {
    if (!registeredUsers.value.includes(email)) {
      registeredUsers.value.push(email)
    }
    const [first, ...rest] = name.split(' ')
    currentUser.value = {
      ...currentUser.value,
      firstName: first || 'Jean',
      lastName: rest.join(' ') || 'Dupont',
      email,
      role: email.includes('admin') ? 'admin' : 'user',
    }
    isAuthenticated.value = true
    authPage.value = null
    viewAsCitizen.value = false
    activeTab.value = email.includes('admin') ? 'overview' : 'home_pin'
    addNotification('Connexion réussie', `Bienvenue ${currentUser.value.firstName} !`, 'success')
  }

  function logout() {
    isAuthenticated.value = false
    viewAsCitizen.value = false
    activeTab.value = 'home_pin'
    addNotification('Déconnexion', 'Vous avez été déconnecté avec succès', 'info')
  }

  function saveAddress(newAddr: Address) {
    if (addressToEdit.value) {
      const idx = addresses.value.findIndex(a => a.id === newAddr.id)
      if (idx !== -1) {
        addresses.value[idx] = newAddr
        addNotification(t.value.success, language.value === 'fr' ? 'Adresse mise à jour avec succès' : 'Address updated successfully', 'success')
      }
      addressToEdit.value = null
    } else {
      addresses.value = [newAddr, ...addresses.value]
      currentUser.value = {
        ...currentUser.value,
        addressesCreatedCount: currentUser.value.addressesCreatedCount + 1,
      }
      addNotification(t.value.success, language.value === 'fr' ? 'Adresse générée avec succès' : 'Address generated successfully', 'success')
    }
    activeTab.value = currentUser.value.role === 'admin' ? 'addresses' : 'home_pin'
  }

  function deleteAddress(id: string) {
    addresses.value = addresses.value.filter(a => a.id !== id)
    addNotification('Adresse supprimée', 'L\'adresse a été supprimée définitivement', 'warning')
  }

  function verifyAddress(id: string) {
    addresses.value = addresses.value.map(a =>
      a.id === id ? { ...a, status: 'Vérifié' as const } : a,
    )
    addNotification('Adresse vérifiée', 'Le statut de l\'adresse a été mis à jour', 'success')
  }

  function triageMessage(id: string, status: SupportStatus) {
    supportMessages.value = supportMessages.value.map(m =>
      m.id === id ? { ...m, status } : m,
    )
  }

  function addSupportTicket(msgData: NewSupportMessage) {
    const newMsg: SupportMessage = {
      ...msgData,
      id: `MSG-${Math.floor(100 + Math.random() * 900)}`,
      status: 'Non traité',
      date: 'Today',
    }
    supportMessages.value = [...supportMessages.value, newMsg]
    addNotification('Message envoyé', 'Votre demande de support a été envoyée', 'success')
  }

  function saveSettings(settings: SystemSettings) {
    systemSettings.value = settings
    addNotification('Paramètres sauvegardés', 'Vos préférences ont été mises à jour', 'success')
  }

  function copyCode(code: string) {
    if (import.meta.client) {
      navigator.clipboard.writeText(code)
    }
    copiedCodePlus.value = code
    setTimeout(() => {
      copiedCodePlus.value = null
    }, 2500)
  }

  function selectTab(tab: string) {
    if (tab === 'logout') {
      logout()
    }
    else {
      activeTab.value = tab
    }
    if (tab !== 'ajouter') {
      addressToEdit.value = null
    }
  }

  function addNotification(title: string, description: string, type: 'success' | 'info' | 'warning') {
    const id = `NOTIF-${Math.random().toString(36).substr(2, 9)}`
    notifications.value.push({
      id,
      title,
      description,
      type,
      date: new Date().toISOString()
    })
    setTimeout(() => {
      removeNotification(id)
    }, 4000)
  }

  function removeNotification(id: string) {
    notifications.value = notifications.value.filter(n => n.id !== id)
  }

  return {
    // State
    language,
    theme,
    isAuthenticated,
    authPage,
    currentUser,
    addresses,
    supportMessages,
    systemSettings,
    activeTab,
    publicPage,
    copiedCodePlus,
    notifications,
    addressToEdit,
    selectedAddress,
    // Computed
    t,
    userAddresses,
    // Actions
    toggleTheme,
    changeLanguage,
    checkEmailExists,
    login,
    logout,
    saveAddress,
    deleteAddress,
    verifyAddress,
    triageMessage,
    addSupportTicket,
    saveSettings,
    copyCode,
    selectTab,
    addNotification,
    removeNotification,
    viewAsCitizen,
  }
}, {
  persist: [
    {
      pick: ['isAuthenticated', 'currentUser', 'language', 'theme', 'activeTab', 'registeredUsers', 'viewAsCitizen'],
    },
    {
      pick: ['addresses'],
      storage: {
        getItem: (key) => import.meta.client ? window.localStorage.getItem(key) : null,
        setItem: (key, value) => { if (import.meta.client) window.localStorage.setItem(key, value) }
      }
    }
  ]
})
