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
  const token = ref<string | null>(null)

  // ─── Données métier ───────────────────────────────────────
  const currentUser = ref<User>({ ...INITIAL_USER })
  const registeredUsers = ref<string[]>([])
  const addresses = ref<Address[]>([])
  const supportMessages = ref<SupportMessage[]>([])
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

  async function checkEmailExists(email: string) {
    // API logic if supported, otherwise return false
    return false
  }

  async function fetchMe() {
    try {
      const api = useApi()
      const data: any = await api('/users/me')
      currentUser.value = data
      isAuthenticated.value = true
    } catch (e) {
      console.error(e)
      logout()
    }
  }

  async function login(email: string, password?: string) {
    try {
      const api = useApi()
      const res: any = await api('/auth/login', {
        method: 'POST',
        body: { email, password }
      })
      token.value = res.token || res.access_token
      await fetchMe()
      
      authPage.value = null
      viewAsCitizen.value = false
      activeTab.value = currentUser.value.role === 'admin' ? 'overview' : 'home_pin'
      addNotification('Connexion réussie', `Bienvenue ${currentUser.value.firstName} !`, 'success')
      navigateTo(currentUser.value.role === 'admin' ? '/admin' : '/dashboard')
    } catch (e) {
      console.error(e)
      addNotification('Erreur de connexion', 'Identifiants invalides', 'error')
      throw e
    }
  }

  async function register(firstName: string, lastName: string, email: string, password?: string) {
    try {
      const api = useApi()
      const res: any = await api('/auth/register', {
        method: 'POST',
        body: { firstName, lastName, email, password }
      })
      token.value = res.token || res.access_token
      await fetchMe()
      
      authPage.value = null
      viewAsCitizen.value = false
      activeTab.value = 'home_pin'
      addNotification('Inscription réussie', `Bienvenue ${currentUser.value.firstName} !`, 'success')
      navigateTo('/dashboard')
    } catch (e) {
      console.error(e)
      addNotification('Erreur d\'inscription', 'Veuillez vérifier vos informations', 'error')
      throw e
    }
  }

  async function logout() {
    try {
      if (token.value) {
        await useApi()('/auth/logout', { method: 'POST' })
      }
    } catch (e) {}
    
    token.value = null
    isAuthenticated.value = false
    viewAsCitizen.value = false
    activeTab.value = 'home_pin'
    currentUser.value = { ...INITIAL_USER }
    addNotification('Déconnexion', 'Vous avez été déconnecté avec succès', 'info')
    navigateTo('/')
  }

  async function fetchAddresses() {
    try {
      const data: any = await useApi()('/addresses')
      addresses.value = Array.isArray(data) ? data : (data.items || [])
    } catch (e) {
      console.error('Failed to fetch addresses', e)
    }
  }

  async function saveAddress(newAddr: Address) {
    try {
      if (addressToEdit.value) {
        const data: any = await useApi()(`/addresses/${newAddr.id}`, {
          method: 'PUT',
          body: newAddr
        })
        const idx = addresses.value.findIndex(a => a.id === newAddr.id)
        if (idx !== -1) addresses.value[idx] = data
        
        addNotification(t.value.success, language.value === 'fr' ? 'Adresse mise à jour avec succès' : 'Address updated successfully', 'success')
        addressToEdit.value = null
      } else {
        const data: any = await useApi()('/addresses', {
          method: 'POST',
          body: newAddr
        })
        addresses.value = [data, ...addresses.value]
        if (currentUser.value) {
          currentUser.value.addressesCreatedCount = (currentUser.value.addressesCreatedCount || 0) + 1
        }
        addNotification(t.value.success, language.value === 'fr' ? 'Adresse générée avec succès' : 'Address generated successfully', 'success')
      }
      activeTab.value = currentUser.value.role === 'admin' ? 'addresses' : 'home_pin'
      navigateTo(currentUser.value.role === 'admin' ? '/admin' : '/dashboard')
    } catch (e) {
      console.error(e)
      addNotification('Erreur', 'Impossible de sauvegarder l\'adresse', 'error')
    }
  }

  async function deleteAddress(id: string) {
    try {
      await useApi()(`/addresses/${id}`, { method: 'DELETE' })
      addresses.value = addresses.value.filter(a => a.id !== id)
      addNotification('Adresse supprimée', 'L\'adresse a été supprimée définitivement', 'warning')
    } catch (e) {
      console.error(e)
      addNotification('Erreur', 'Impossible de supprimer l\'adresse', 'error')
    }
  }

  async function verifyAddress(id: string) {
    try {
      const data: any = await useApi()(`/addresses/${id}/verify`, { method: 'PATCH' })
      addresses.value = addresses.value.map(a =>
        a.id === id ? { ...a, status: 'Vérifié' as const } : a,
      )
      addNotification('Adresse vérifiée', 'Le statut de l\'adresse a été mis à jour', 'success')
    } catch (e) {
      console.error(e)
      addNotification('Erreur', 'Impossible de vérifier l\'adresse', 'error')
    }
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

  function addNotification(title: string, description: string, type: 'success' | 'info' | 'warning' | 'error') {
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
    token,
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
    register,
    fetchMe,
    fetchAddresses,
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
      pick: ['token', 'isAuthenticated', 'currentUser', 'language', 'theme', 'activeTab', 'registeredUsers', 'viewAsCitizen'],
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
