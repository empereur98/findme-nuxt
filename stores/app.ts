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
import { mapBackendUserToFrontend, mapBackendAddressToFrontend, mapBackendSupportMessageToFrontend } from '~/utils/mappers'

export const useAppStore = defineStore('app', () => {
  // ─── Langue & Thème ───────────────────────────────────────
  const language = ref<Language>('fr')
  const theme = ref<Theme>('light')

  // ─── Authentification ─────────────────────────────────────
  const isAuthenticated = ref(false)
  const authPage = ref<'signin' | 'signup' | null>(null)
  const token = ref<string | null>(null)

  // ─── Données métier ───────────────────────────────────────
  const currentUser = ref<User>({
    id: '',
    firstName: '',
    lastName: '',
    email: '',
    defaultLocation: '',
    verified: false,
    role: 'user',
    addressesCreatedCount: 0,
    maxAddresses: 5,
    plan: 'free'
  })
  const registeredUsers = ref<string[]>([])
  const allUsers = ref<User[]>([])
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

  const userAddresses = computed(() => {
    // Si nous sommes dans le tableau de bord citoyen, ou si l'utilisateur est un simple user,
    // on considère que l'API a déjà filtré les adresses pour lui.
    return addresses.value;
  })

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
      const rawData: any = await api('/users/me')
      const foundUser = rawData.user || rawData.data?.user || rawData.data || rawData;
      const data = mapBackendUserToFrontend(foundUser)
      currentUser.value = data
      isAuthenticated.value = true
    } catch (e) {
      console.error('[fetchMe] Error fetching user profile:', e)
      logout()
      throw e // RE-THROW so login() doesn't continue!
    }
  }

  async function login(email: string, password?: string) {
    try {
      const api = useApi()
      const res: any = await api('/auth/login', {
        method: 'POST',
        body: { email, password }
      })
      console.log('[Login Response]', res)

      // Try multiple common property names for the token, including nested 'data' objects
      const dataObj = res.data || res.body || res;
      token.value = res.token || res.access_token || res.jwt || res.accessToken || dataObj.token || dataObj.access_token || dataObj.jwt || dataObj.accessToken

      if (!token.value) {
        console.warn('⚠️ Aucun token trouvé dans la réponse du backend !')
      }

      if (import.meta.client && token.value) {
        localStorage.setItem('jwtToken', token.value)
      }

      const foundUser = res.user || dataObj.user || (dataObj && typeof dataObj === 'object' && !Array.isArray(dataObj) && Object.keys(dataObj).length > 0 && !dataObj.token ? dataObj : null) || res;
      if (foundUser) {
        currentUser.value = mapBackendUserToFrontend(foundUser)
        if (!currentUser.value.email && email) currentUser.value.email = email
        isAuthenticated.value = true
      } else {
        await fetchMe()
        if (!currentUser.value.email && email) currentUser.value.email = email
      }

      authPage.value = null
      viewAsCitizen.value = false
      activeTab.value = currentUser.value.role === 'admin' ? 'overview' : 'home_pin'
      addNotification('Connexion réussie', res.message || `Bienvenue ${currentUser.value.firstName} !`, 'success')

      if (currentUser.value.role === 'support_admin') {
        navigateTo('/admin/support')
      } else if (currentUser.value.role === 'admin') {
        navigateTo('/admin')
      } else {
        navigateTo('/dashboard')
      }
    } catch (e: any) {
      console.error(e)
      const errorMsg = e.data?.message || e.response?._data?.message || 'Identifiants invalides'
      addNotification('Erreur de connexion', errorMsg, 'error')
      throw e
    }
  }

  async function sendEmailVerification(email: string) {
    try {
      const api = useApi()
      const res: any = await api('/auth/otp/send-email-verification', {
        method: 'POST',
        body: { email }
      })
      addNotification('Code envoyé', res?.message || 'Un code de validation a été envoyé à votre adresse email.', 'info')
      return res
    } catch (e: any) {
      console.error('Erreur envoi OTP vérification email:', e)
      const errorMsg = e.data?.message || e.response?._data?.message || 'Impossible d\'envoyer le code de vérification'
      addNotification('Erreur', errorMsg, 'error')
      throw e
    }
  }

  async function verifyEmail(email: string, code: string) {
    try {
      const api = useApi()
      const res: any = await api('/auth/otp/verify-email', {
        method: 'POST',
        body: { email, code }
      })
      addNotification('Email vérifié', res?.message || 'Votre adresse email a été validée avec succès.', 'success')
      return res
    } catch (e: any) {
      console.error('Erreur validation code OTP email:', e)
      const errorMsg = e.data?.message || e.response?._data?.message || 'Code de vérification invalide ou expiré'
      addNotification('Erreur de validation', errorMsg, 'error')
      throw e
    }
  }

  async function requestPasswordReset(email: string) {
    try {
      const api = useApi()
      const res: any = await api('/auth/forgot-password', {
        method: 'POST',
        body: { email }
      })
      addNotification('Code envoyé', res?.message || 'Un code OTP de réinitialisation a été envoyé à votre email.', 'info')
      return res
    } catch (e: any) {
      console.error('Erreur demande reset password:', e)
      const errorMsg = e.data?.message || e.response?._data?.message || 'Impossible de demander la réinitialisation'
      addNotification('Erreur', errorMsg, 'error')
      throw e
    }
  }

  async function resetPassword(email: string, otp: string, newPassword: string) {
    try {
      const api = useApi()
      const res: any = await api('/auth/reset-password', {
        method: 'POST',
        body: { email, otp, newPassword }
      })
      addNotification('Succès', res?.message || 'Votre mot de passe a été réinitialisé avec succès.', 'success')
      return res
    } catch (e: any) {
      console.error('Erreur reset password:', e)
      const errorMsg = e.data?.message || e.response?._data?.message || 'Code OTP invalide ou expiré'
      addNotification('Erreur', errorMsg, 'error')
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
      console.log('[Register Response]', res)

      // Envoi du code OTP par email si non envoyé automatiquement par le backend
      try {
        await api('/auth/otp/send-email-verification', {
          method: 'POST',
          body: { email }
        })
      } catch (otpErr) {
        console.warn('Note sur send-email-verification:', otpErr)
      }

      addNotification('Compte créé', res?.message || 'Veuillez saisir le code de vérification envoyé à votre adresse email.', 'success')
      return res
    } catch (e: any) {
      console.error(e)
      const errorMsg = e.data?.message || e.response?._data?.message || 'Veuillez vérifier vos informations'
      addNotification('Erreur d\'inscription', errorMsg, 'error')
      throw e
    }
  }

  async function logout() {
    try {
      if (token.value) {
        await useApi()('/auth/logout', { method: 'POST' })
      }
    } catch (e) {
      console.warn('Logout API call failed, proceeding with local logout', e)
    }

    token.value = null
    if (import.meta.client) {
      localStorage.removeItem('jwtToken')
    }
    isAuthenticated.value = false
    viewAsCitizen.value = false
    activeTab.value = 'home_pin'
    currentUser.value = {
      id: '',
      firstName: '',
      lastName: '',
      email: '',
      defaultLocation: '',
      verified: false,
      role: 'user',
      addressesCreatedCount: 0,
      maxAddresses: 5,
      plan: 'free'
    }
    addresses.value = []
    addNotification('Déconnexion', 'Vous avez été déconnecté avec succès', 'info')
    navigateTo('/')
  }

  async function fetchAddresses() {
    try {
      const data: any = await useApi()('/addresses?page=0&size=100')
      // useApi automatically unwraps the backend envelope { status, message, data, path }
      // So `data` here is the Spring Page object: { content: [...], totalElements: N, ... }
      let foundArray: any[] | null = null
      if (data && Array.isArray(data.content)) {
        foundArray = data.content
      } else if (Array.isArray(data)) {
        foundArray = data
      } else if (data && typeof data === 'object') {
        foundArray = data.items || data.addresses || data.results || data['hydra:member'] || null
      }
      addresses.value = (foundArray || []).map(mapBackendAddressToFrontend)
    } catch (e) {
      console.error('Failed to fetch addresses', e)
      addNotification('Erreur', 'Impossible de charger les adresses', 'error')
    }
  }

  async function saveAddress(newAddr: Address) {
    try {
      const payload = {
        ...newAddr,
        gpsLat: newAddr.gps?.lat,
        gpsLng: newAddr.gps?.lng
      }

      if (addressToEdit.value) {
        const data: any = await useApi()(`/addresses/${addressToEdit.value.id}`, {
          method: 'PUT',
          body: payload
        })
        const idx = addresses.value.findIndex(a => a.id === newAddr.id)
        if (idx !== -1) addresses.value[idx] = data

        addNotification(t.value.success, data?.message || (language.value === 'fr' ? 'Adresse mise à jour avec succès' : 'Address updated successfully'), 'success')
        addressToEdit.value = null
      } else {
        const data: any = await useApi()('/addresses', {
          method: 'POST',
          body: payload
        })
        addresses.value = [data, ...addresses.value]
        if (currentUser.value) {
          currentUser.value.addressesCreatedCount = (currentUser.value.addressesCreatedCount || 0) + 1
        }
        addNotification(t.value.success, data?.message || (language.value === 'fr' ? 'Adresse générée avec succès' : 'Address generated successfully'), 'success')
      }
      activeTab.value = currentUser.value.role === 'admin' ? 'addresses' : 'home_pin'
      navigateTo(currentUser.value.role === 'admin' ? '/admin' : '/dashboard')
    } catch (e: any) {
      console.error(e)
      const errorMsg = e.data?.message || e.response?._data?.message || 'Impossible de sauvegarder l\'adresse'
      addNotification('Erreur', errorMsg, 'error')
    }
  }

  async function deleteAddress(id: string) {
    try {
      const data: any = await useApi()(`/addresses/${id}`, { method: 'DELETE' })
      addresses.value = addresses.value.filter(a => a.id !== id)
      addNotification('Adresse supprimée', data?.message || 'L\'adresse a été supprimée définitivement', 'warning')
    } catch (e: any) {
      console.error(e)
      const errorMsg = e.data?.message || e.response?._data?.message || 'Impossible de supprimer l\'adresse'
      addNotification('Erreur', errorMsg, 'error')
    }
  }

  async function verifyAddress(id: string) {
    try {
      const data: any = await useApi()(`/addresses/${id}/verify`, { method: 'PATCH' })
      addresses.value = addresses.value.map(a =>
        a.id === id ? { ...a, status: 'Vérifié' as const } : a,
      )
      addNotification('Adresse vérifiée', data?.message || 'Le statut de l\'adresse a été mis à jour', 'success')
    } catch (e: any) {
      console.error(e)
      const errorMsg = e.data?.message || e.response?._data?.message || 'Impossible de vérifier l\'adresse'
      addNotification('Erreur', errorMsg, 'error')
    }
  }

  async function fetchAllUsers() {
    try {
      let data: any = await useApi()('/users?page=0&size=100')
      if (typeof data === 'string') { data = JSON.parse(data) }
      const rawArray = Array.isArray(data) ? data : (data.content || data.items || data.data || [])
      allUsers.value = rawArray.map(mapBackendUserToFrontend)
    } catch (e) {
      console.error('Failed to fetch users', e)
      addNotification('Erreur', 'Impossible de charger les utilisateurs', 'error')
    }
  }

  async function fetchAllSupportMessages() {
    try {
      let data: any = await useApi()('/support/tickets?page=0&size=100')
      if (typeof data === 'string') { data = JSON.parse(data) }
      console.log('[DEBUG] Support tickets API response:', data)
      const rawArray = Array.isArray(data) ? data : (data?.content || data?.items || data?.data || [])
      console.log('[DEBUG] Support tickets rawArray:', rawArray)
      supportMessages.value = rawArray.map(mapBackendSupportMessageToFrontend)
      console.log('[DEBUG] Support tickets mapped:', supportMessages.value)
    } catch (e) {
      console.error('Failed to fetch support messages', e)
      addNotification('Erreur', 'Impossible de charger les tickets de support', 'error')
    }
  }

  async function triageMessage(id: string, status: SupportStatus | string, responseNotes?: string) {
    try {
      let data: any
      try {
        data = await useApi()(`/support/tickets/${id}`, {
          method: 'PUT',
          body: { status, responseNotes }
        })
      } catch (err1) {
        data = await useApi()(`/support/tickets/${id}/triage?status=${encodeURIComponent(status)}`, { method: 'PUT' })
      }
      
      supportMessages.value = supportMessages.value.map(m =>
        m.id === id ? { ...m, status, responseNotes: responseNotes || m.responseNotes } : m,
      )
      addNotification('Ticket mis à jour', data?.message || 'Le statut du ticket a été mis à jour avec succès', 'success')
      return true
    } catch (e: any) {
      console.error('Erreur mise à jour ticket:', e)
      const errorMsg = e.data?.message || e.response?._data?.message || 'Impossible de mettre à jour le statut du ticket'
      addNotification('Erreur', errorMsg, 'error')
      return false
    }
  }

  async function addSupportTicket(msgData: NewSupportMessage) {
    try {
      // POST the new ticket to the backend
      const response: any = await useApi()('/support/tickets', {
        method: 'POST',
        body: msgData
      })
      
      const newMsg = mapBackendSupportMessageToFrontend(response)
      supportMessages.value = [...supportMessages.value, newMsg]
      addNotification('Message envoyé', response?.message || 'Votre demande de support a été envoyée avec succès', 'success')
      return true
    } catch (e: any) {
      console.error('Failed to create support ticket', e)
      const errorMsg = e.data?.message || e.response?._data?.message || 'Impossible d\'envoyer le message'
      addNotification('Erreur', errorMsg, 'error')
      return false
    }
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
    allUsers,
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
    sendEmailVerification,
    verifyEmail,
    requestPasswordReset,
    resetPassword,
    fetchMe,
    fetchAddresses,
    fetchAllUsers,
    fetchAllSupportMessages,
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
