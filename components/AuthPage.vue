<script setup lang="ts">
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MailCheck,
  MapPin,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-vue-next'

const props = defineProps<{
  page: 'signin' | 'signup'
}>()

const emit = defineEmits<{
  setPage: ['signin' | 'signup']
  authSuccess: []
  goBack: []
}>()

const store = useAppStore()
const t = computed(() => store.t)

// Flow state: 'form' | 'verify_email' | 'forgot_password' | 'reset_password'
const flowState = ref<'form' | 'verify_email' | 'forgot_password' | 'reset_password'>('form')

// Form state
const firstName = ref('')
const lastName = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)

// OTP & Reset state
const emailOtpCode = ref('')
const resetOtpCode = ref('')
const newPassword = ref('')
const confirmNewPassword = ref('')
const showNewPassword = ref(false)

// Status & errors
const isLoading = ref(false)
const isResending = ref(false)
const emailError = ref('')
const passwordError = ref('')
const otpError = ref('')

// Password strength
const strength = computed(() => {
  const p = password.value
  if (!p) return { label: '', color: 'bg-neutral-200', score: 0 }
  let score = 0
  if (p.length >= 8) score++
  if (/[A-Z]/.test(p)) score++
  if (/[0-9]/.test(p)) score++
  if (/[!@#$%^&*]/.test(p)) score++
  if (score <= 1) return { label: t.value.weak, color: 'bg-red-500', score: 25 }
  if (score === 2) return { label: t.value.medium, color: 'bg-yellow-500', score: 50 }
  return { label: t.value.strong, color: 'bg-emerald-500', score: 100 }
})

function validateEmail(val: string) {
  email.value = val
  emailError.value = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)
    ? ''
    : store.language === 'fr'
      ? 'Adresse email invalide.'
      : 'Invalid email address.'
}

// ─── Soumission du formulaire principal (Connexion / Inscription) ─────────────
async function handleFormSubmit(e: Event) {
  e.preventDefault()
  emailError.value = ''
  passwordError.value = ''
  otpError.value = ''

  if (!email.value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    emailError.value = store.language === 'fr' ? 'Email invalide.' : 'Invalid email.'
    return
  }

  if (props.page === 'signup') {
    if (password.value !== confirmPassword.value) {
      passwordError.value = store.language === 'fr' ? 'Les mots de passe ne correspondent pas.' : 'Passwords do not match.'
      return
    }

    if (await store.checkEmailExists(email.value)) {
      emailError.value = store.language === 'fr' 
        ? 'Cet email est déjà associé à un compte.' 
        : 'This email is already associated with an account.'
      
      store.addNotification(
        store.language === 'fr' ? 'Erreur d\'inscription' : 'Signup Error',
        emailError.value,
        'warning'
      )
      return
    }
  }

  isLoading.value = true

  try {
    if (props.page === 'signin') {
      await store.login(email.value, password.value)
      emit('authSuccess')
    } else {
      // Inscription: crée le compte + envoie l'OTP
      await store.register(firstName.value, lastName.value, email.value, password.value)
      // Bascule vers l'étape de saisie du code OTP
      flowState.value = 'verify_email'
    }
  } catch (e) {
    console.error('Erreur d\'authentification', e)
  } finally {
    isLoading.value = false
  }
}

// ─── Validation du code OTP d'email ──────────────────────────────────────────
async function handleVerifyEmailSubmit(e: Event) {
  e.preventDefault()
  otpError.value = ''

  if (!emailOtpCode.value || emailOtpCode.value.trim().length === 0) {
    otpError.value = store.language === 'fr' ? 'Veuillez saisir le code de vérification.' : 'Please enter verification code.'
    return
  }

  isLoading.value = true
  try {
    await store.verifyEmail(email.value, emailOtpCode.value.trim())

    // Si on a gardé le mot de passe en mémoire, on connecte automatiquement l'utilisateur
    if (password.value) {
      await store.login(email.value, password.value)
      emit('authSuccess')
    } else {
      // Sinon on bascule sur la page de connexion
      flowState.value = 'form'
      emit('setPage', 'signin')
    }
  } catch (e) {
    console.error('Erreur vérification email OTP', e)
  } finally {
    isLoading.value = false
  }
}

// ─── Renvoi du code OTP d'email ──────────────────────────────────────────────
async function handleResendEmailOtp() {
  if (isResending.value || !email.value) return
  isResending.value = true
  try {
    await store.sendEmailVerification(email.value)
  } catch (e) {
    console.error('Erreur renvoi OTP email', e)
  } finally {
    isResending.value = false
  }
}

// ─── Demande de réinitialisation de mot de passe (Envoi OTP) ──────────────────
async function handleForgotPasswordSubmit(e: Event) {
  e.preventDefault()
  emailError.value = ''

  if (!email.value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    emailError.value = store.language === 'fr' ? 'Email invalide.' : 'Invalid email.'
    return
  }

  isLoading.value = true
  try {
    await store.requestPasswordReset(email.value)
    flowState.value = 'reset_password'
  } catch (e) {
    console.error('Erreur demande reset password', e)
  } finally {
    isLoading.value = false
  }
}

// ─── Validation OTP et nouveau mot de passe ──────────────────────────────────
async function handleResetPasswordSubmit(e: Event) {
  e.preventDefault()
  otpError.value = ''
  passwordError.value = ''

  if (!resetOtpCode.value || resetOtpCode.value.trim().length === 0) {
    otpError.value = store.language === 'fr' ? 'Veuillez saisir le code OTP.' : 'Please enter the OTP code.'
    return
  }

  if (!newPassword.value || newPassword.value.length < 6) {
    passwordError.value = store.language === 'fr' ? 'Le mot de passe doit contenir au moins 6 caractères.' : 'Password must be at least 6 characters.'
    return
  }

  if (newPassword.value !== confirmNewPassword.value) {
    passwordError.value = store.language === 'fr' ? 'Les nouveaux mots de passe ne correspondent pas.' : 'New passwords do not match.'
    return
  }

  isLoading.value = true
  try {
    await store.resetPassword(email.value, resetOtpCode.value.trim(), newPassword.value)
    // Réinitialisation réussie -> basculer sur la connexion
    flowState.value = 'form'
    emit('setPage', 'signin')
    password.value = ''
    newPassword.value = ''
    confirmNewPassword.value = ''
    resetOtpCode.value = ''
  } catch (e) {
    console.error('Erreur réinitialisation password', e)
  } finally {
    isLoading.value = false
  }
}

// ─── Renvoi OTP Reset ────────────────────────────────────────────────────────
async function handleResendResetOtp() {
  if (isResending.value || !email.value) return
  isResending.value = true
  try {
    await store.requestPasswordReset(email.value)
  } catch (e) {
    console.error('Erreur renvoi OTP reset password', e)
  } finally {
    isResending.value = false
  }
}

// ─── Google SSO ──────────────────────────────────────────────────────────────
const isGoogleLoading = ref(false)
let tokenClient: any = null

useHead({
  script: [
    {
      src: 'https://accounts.google.com/gsi/client',
      async: true,
      defer: true,
    },
  ],
})

onMounted(() => {
  if (typeof window !== 'undefined') {
    const checkGoogle = setInterval(() => {
      if ((window as any).google) {
        clearInterval(checkGoogle)
        initializeGoogle()
      }
    }, 100)
  }
})

function initializeGoogle() {
  const config = useRuntimeConfig()
  const clientId = config.public.googleClientId
  if (!clientId) return

  try {
    tokenClient = (window as any).google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid email profile',
      callback: async (response: any) => {
        if (response.error) {
          console.error(response)
          store.addNotification('Erreur', 'La connexion Google a échoué.', 'error')
          return
        }

        try {
          isGoogleLoading.value = true
          const res = await fetch(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${response.access_token}`)
          if (!res.ok) {
            throw new Error(`Google userinfo request failed: ${res.status}`)
          }
          const userInfo = await res.json()

          // Simulation du login Google via API
          try {
            await store.login(userInfo.email, 'google_sso_dummy')
          } catch (loginErr) {
            // store.login a déjà notifié l'utilisateur
            return
          }
          emit('authSuccess')
        } catch (err) {
          console.error('Error fetching Google profile:', err)
          store.addNotification('Erreur', 'Impossible de récupérer votre profil Google.', 'error')
        } finally {
          isGoogleLoading.value = false
        }
      },
    })
  } catch (err) {
    console.error('Error initializing Google client:', err)
  }
}

function handleGoogleLogin() {
  const config = useRuntimeConfig()
  const clientId = config.public.googleClientId

  if (!clientId) {
    alert(
      store.language === 'fr'
        ? "Google Client ID non configuré. Veuillez définir NUXT_PUBLIC_GOOGLE_CLIENT_ID dans votre fichier .env et redémarrer le serveur de développement."
        : "Google Client ID is not configured. Please define NUXT_PUBLIC_GOOGLE_CLIENT_ID in your .env file and restart the development server."
    )
    return
  }

  if (tokenClient) {
    tokenClient.requestAccessToken()
  } else {
    initializeGoogle()
    if (tokenClient) {
      tokenClient.requestAccessToken()
    } else {
      alert(
        store.language === 'fr'
          ? "Le SDK Google est en cours de chargement ou a échoué. Veuillez réessayer dans un instant."
          : "The Google SDK is loading or failed to load. Please try again in a moment."
      )
    }
  }
}
</script>

<template>
  <div
    :class="[
      'min-h-screen flex flex-col justify-center items-center p-6 transition-colors relative',
      store.theme === 'dark' ? 'bg-neutral-950 text-neutral-100' : 'bg-[#FAF9F5] text-neutral-900',
    ]"
  >
    <!-- Bouton Retour -->
    <button
      class="absolute top-6 left-6 flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700 transition-all"
      @click="flowState !== 'form' ? (flowState = 'form') : emit('goBack')"
    >
      <ArrowLeft class="w-4 h-4" />
      {{ flowState !== 'form' ? (store.language === 'fr' ? 'Retour' : 'Back') : t.back }}
    </button>

    <main class="w-full max-w-md">
      <div
        :class="[
          'rounded-xl border shadow-lg p-8 flex flex-col gap-6 transition-all',
          store.theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200',
        ]"
      >
        <!-- ─── 1. VÉRIFICATION EMAIL OTP APRÈS INSCRIPTION ───────────────── -->
        <div v-if="flowState === 'verify_email'" class="text-center flex flex-col items-center">
          <div class="w-16 h-16 mb-4 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center border border-emerald-200 dark:border-emerald-800/50">
            <ShieldCheck class="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
          </div>

          <h2 class="font-display font-bold text-2xl text-neutral-900 dark:text-white mb-2">
            {{ t.emailOtpTitle || 'Vérification de l\'email' }}
          </h2>
          <p class="text-xs text-neutral-600 dark:text-neutral-400 mb-6 leading-relaxed">
            {{ t.emailOtpDesc || 'Un code OTP de validation a été envoyé à votre adresse email.' }}
            <br />
            <strong class="text-emerald-600 dark:text-emerald-400 font-semibold">{{ email }}</strong>
          </p>

          <form class="w-full flex flex-col gap-4" @submit="handleVerifyEmailSubmit">
            <div class="flex flex-col gap-1 text-left">
              <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">
                {{ t.enterOtp || 'Code OTP de vérification' }}
              </label>
              <div class="relative">
                <KeyRound class="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                <input
                  v-model="emailOtpCode"
                  type="text"
                  required
                  placeholder="123456"
                  maxlength="10"
                  class="w-full border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 rounded-lg pl-10 pr-3 py-3 text-center text-lg tracking-widest font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  :class="{ 'border-red-400': otpError }"
                />
              </div>
              <p v-if="otpError" class="text-xs text-red-500 flex items-center gap-1 mt-1">
                <AlertCircle class="w-3.5 h-3.5" /> {{ otpError }}
              </p>
            </div>

            <button
              type="submit"
              :disabled="isLoading"
              class="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-md mt-2"
            >
              <Loader2 v-if="isLoading" class="w-4 h-4 animate-spin" />
              <CheckCircle2 v-else class="w-4 h-4" />
              {{ t.verifyOtpBtn || 'Valider mon compte' }}
            </button>

            <!-- Renvoyer OTP -->
            <div class="text-center pt-2">
              <p class="text-xs text-neutral-500">
                {{ t.didNotReceiveOtp || "Vous n'avez pas reçu le code ?" }}
                <button
                  type="button"
                  :disabled="isResending"
                  class="text-emerald-600 font-bold hover:underline ml-1 inline-flex items-center gap-1"
                  @click="handleResendEmailOtp"
                >
                  <RefreshCw v-if="isResending" class="w-3 h-3 animate-spin" />
                  {{ t.resendOtp || 'Renvoyer le code' }}
                </button>
              </p>
            </div>
          </form>
        </div>

        <!-- ─── 2. MOT DE PASSE OUBLIÉ (DEMANDE CODE) ─────────────────────── -->
        <div v-else-if="flowState === 'forgot_password'" class="text-center flex flex-col items-center">
          <div class="w-16 h-16 mb-4 rounded-full bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center border border-amber-200 dark:border-amber-800/50">
            <Lock class="w-8 h-8 text-amber-600 dark:text-amber-400" />
          </div>

          <h2 class="font-display font-bold text-2xl text-neutral-900 dark:text-white mb-2">
            {{ t.forgotPassword }}
          </h2>
          <p class="text-xs text-neutral-600 dark:text-neutral-400 mb-6 leading-relaxed max-w-[320px]">
            {{ store.language === 'fr' 
              ? 'Saisissez votre adresse email pour recevoir le code OTP de réinitialisation.' 
              : 'Enter your email address to receive the password reset OTP code.' }}
          </p>

          <form class="w-full flex flex-col gap-4 text-left" @submit="handleForgotPasswordSubmit">
            <div class="flex flex-col gap-1">
              <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">{{ t.email }}</label>
              <div class="relative">
                <Mail class="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                <input
                  type="email"
                  required
                  :value="email"
                  placeholder="nom@exemple.com"
                  class="w-full border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 rounded-lg pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  :class="{ 'border-red-400': emailError }"
                  @input="validateEmail(($event.target as HTMLInputElement).value)"
                />
              </div>
              <p v-if="emailError" class="text-xs text-red-500 flex items-center gap-1 mt-1">
                <AlertCircle class="w-3.5 h-3.5" /> {{ emailError }}
              </p>
            </div>

            <button
              type="submit"
              :disabled="isLoading"
              class="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-md mt-2"
            >
              <Loader2 v-if="isLoading" class="w-4 h-4 animate-spin" />
              {{ store.language === 'fr' ? 'Envoyer le code OTP' : 'Send OTP Code' }}
            </button>

            <button
              type="button"
              class="text-xs text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 text-center mt-2"
              @click="flowState = 'form'"
            >
              {{ t.backToLogin }}
            </button>
          </form>
        </div>

        <!-- ─── 3. SAISIE OTP + NOUVEAU MOT DE PASSE ──────────────────────── -->
        <div v-else-if="flowState === 'reset_password'" class="text-center flex flex-col items-center">
          <div class="w-16 h-16 mb-4 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center border border-emerald-200 dark:border-emerald-800/50">
            <KeyRound class="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
          </div>

          <h2 class="font-display font-bold text-2xl text-neutral-900 dark:text-white mb-2">
            {{ t.resetOtpTitle || 'Réinitialiser le mot de passe' }}
          </h2>
          <p class="text-xs text-neutral-600 dark:text-neutral-400 mb-6 leading-relaxed">
            {{ t.resetOtpDesc || 'Saisissez le code OTP reçu par email ainsi que votre nouveau mot de passe.' }}
            <br />
            <span class="text-emerald-600 dark:text-emerald-400 font-semibold">{{ email }}</span>
          </p>

          <form class="w-full flex flex-col gap-4 text-left" @submit="handleResetPasswordSubmit">
            <!-- Code OTP -->
            <div class="flex flex-col gap-1">
              <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">
                {{ t.enterOtp || 'Code OTP de vérification' }}
              </label>
              <div class="relative">
                <KeyRound class="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                <input
                  v-model="resetOtpCode"
                  type="text"
                  required
                  placeholder="123456"
                  maxlength="10"
                  class="w-full border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 rounded-lg pl-10 pr-3 py-2.5 text-center text-base tracking-widest font-mono font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  :class="{ 'border-red-400': otpError }"
                />
              </div>
              <p v-if="otpError" class="text-xs text-red-500 flex items-center gap-1 mt-0.5">
                <AlertCircle class="w-3.5 h-3.5" /> {{ otpError }}
              </p>
            </div>

            <!-- Nouveau Mot de passe -->
            <div class="flex flex-col gap-1">
              <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">
                {{ t.newPassword || 'Nouveau mot de passe' }}
              </label>
              <div class="relative">
                <Lock class="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                <input
                  v-model="newPassword"
                  :type="showNewPassword ? 'text' : 'password'"
                  required
                  placeholder="••••••••"
                  class="w-full border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 rounded-lg pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                  @click="showNewPassword = !showNewPassword"
                >
                  <component :is="showNewPassword ? EyeOff : Eye" class="w-4 h-4" />
                </button>
              </div>
            </div>

            <!-- Confirmer Nouveau Mot de passe -->
            <div class="flex flex-col gap-1">
              <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">
                {{ t.confirmPassword }}
              </label>
              <div class="relative">
                <Lock class="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                <input
                  v-model="confirmNewPassword"
                  :type="showNewPassword ? 'text' : 'password'"
                  required
                  placeholder="••••••••"
                  class="w-full border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 rounded-lg pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  :class="{ 'border-red-400': confirmNewPassword && confirmNewPassword !== newPassword }"
                />
              </div>
              <p v-if="passwordError" class="text-xs text-red-500 flex items-center gap-1 mt-0.5">
                <AlertCircle class="w-3.5 h-3.5" /> {{ passwordError }}
              </p>
            </div>

            <button
              type="submit"
              :disabled="isLoading"
              class="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-md mt-2"
            >
              <Loader2 v-if="isLoading" class="w-4 h-4 animate-spin" />
              {{ t.resetPasswordBtn || 'Enregistrer le nouveau mot de passe' }}
            </button>

            <!-- Renvoyer OTP -->
            <div class="text-center pt-1">
              <button
                type="button"
                :disabled="isResending"
                class="text-xs text-emerald-600 font-bold hover:underline inline-flex items-center gap-1"
                @click="handleResendResetOtp"
              >
                <RefreshCw v-if="isResending" class="w-3 h-3 animate-spin" />
                {{ t.resendOtp || 'Renvoyer le code' }}
              </button>
            </div>
          </form>
        </div>

        <!-- ─── 4. FORMULAIRE PRINCIPAL (CONNEXION & INSCRIPTION) ─────────── -->
        <template v-else>
          <!-- Header -->
          <div class="text-center flex flex-col items-center">
            <div
              class="flex items-center gap-2 cursor-pointer hover:opacity-85 transition-all select-none mb-4"
              @click="emit('goBack')"
            >
              <div class="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
                <MapPin class="w-4 h-4 text-white" />
              </div>
              <div class="text-left">
                <span class="font-display font-extrabold text-emerald-600 text-base block leading-none">ADREES</span>
                <span class="text-[10px] text-neutral-400 block leading-none mt-0.5">findMe</span>
              </div>
            </div>
            <h1 class="font-display font-extrabold text-2xl">
              {{ page === 'signin' ? t.welcomeBack : t.signUpTitle }}
            </h1>
            <p class="text-sm text-neutral-500 mt-1">
              {{ page === 'signin' ? t.signInSubtitle : t.signUpSubtitle }}
            </p>
          </div>

          <!-- Form -->
          <form class="flex flex-col gap-4" @submit="handleFormSubmit">
            <!-- Prénom / Nom (signup) -->
            <template v-if="page === 'signup'">
              <div class="grid grid-cols-2 gap-3">
                <div class="flex flex-col gap-1">
                  <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">{{ t.firstName }}</label>
                  <input
                    v-model="firstName"
                    required
                    type="text"
                    placeholder="Jean"
                    class="border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div class="flex flex-col gap-1">
                  <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">{{ t.lastName }}</label>
                  <input
                    v-model="lastName"
                    required
                    type="text"
                    placeholder="Dupont"
                    class="border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </template>

            <!-- Email -->
            <div class="flex flex-col gap-1">
              <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">{{ t.email }}</label>
              <div class="relative">
                <Mail class="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                <input
                  type="email"
                  required
                  :value="email"
                  placeholder="nom@exemple.com"
                  class="w-full border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 rounded-lg pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  :class="{ 'border-red-400': emailError }"
                  @input="validateEmail(($event.target as HTMLInputElement).value)"
                />
              </div>
              <p v-if="emailError" class="text-xs text-red-500 flex items-center gap-1 mt-0.5">
                <AlertCircle class="w-3 h-3" /> {{ emailError }}
              </p>
            </div>

            <!-- Mot de passe -->
            <div class="flex flex-col gap-1">
              <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">{{ t.password }}</label>
              <div class="relative">
                <Lock class="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                <input
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  placeholder="••••••••"
                  class="w-full border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 rounded-lg pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                  @click="showPassword = !showPassword"
                >
                  <component :is="showPassword ? EyeOff : Eye" class="w-4 h-4" />
                </button>
              </div>
              <!-- Force du mot de passe (signup) -->
              <div v-if="page === 'signup' && password" class="mt-1">
                <div class="h-1 rounded-full bg-neutral-200 overflow-hidden">
                  <div
                    :class="['h-full rounded-full transition-all', strength.color]"
                    :style="{ width: `${strength.score}%` }"
                  />
                </div>
                <p class="text-[10px] text-neutral-500 mt-0.5">{{ t.passwordStrength }}: {{ strength.label }}</p>
              </div>
            </div>

            <!-- Confirmer mot de passe (signup) -->
            <div v-if="page === 'signup'" class="flex flex-col gap-1">
              <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">{{ t.confirmPassword }}</label>
              <div class="relative">
                <Lock class="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                <input
                  v-model="confirmPassword"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  placeholder="••••••••"
                  class="w-full border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 rounded-lg pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  :class="{ 'border-red-400': confirmPassword && confirmPassword !== password }"
                />
              </div>
              <p v-if="passwordError" class="text-xs text-red-500 flex items-center gap-1 mt-0.5">
                <AlertCircle class="w-3 h-3" /> {{ passwordError }}
              </p>
            </div>

            <!-- Mot de passe oublié (signin) -->
            <div v-if="page === 'signin'" class="text-right">
              <button
                type="button"
                class="text-xs text-emerald-600 hover:underline font-semibold"
                @click="flowState = 'forgot_password'"
              >
                {{ t.forgotPassword }}
              </button>
            </div>

            <!-- Bouton submit -->
            <button
              type="submit"
              :disabled="isLoading"
              class="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <Loader2 v-if="isLoading" class="w-4 h-4 animate-spin" />
              {{ page === 'signin' ? t.login : t.signup }}
            </button>
          </form>

          <!-- Divider -->
          <div class="flex items-center my-1">
            <div class="flex-1 border-t border-neutral-200 dark:border-neutral-800"></div>
            <span class="px-3 text-[10px] uppercase font-bold text-neutral-400 select-none">
              {{ store.language === 'fr' ? 'Ou continuer avec' : 'Or continue with' }}
            </span>
            <div class="flex-1 border-t border-neutral-200 dark:border-neutral-800"></div>
          </div>

          <!-- Bouton Google -->
          <button
            type="button"
            :disabled="isLoading || isGoogleLoading"
            class="w-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800 disabled:opacity-50 text-neutral-700 dark:text-neutral-300 font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2.5 transition-all shadow-sm active:scale-[0.98]"
            @click="handleGoogleLogin"
          >
            <Loader2 v-if="isGoogleLoading" class="w-4 h-4 animate-spin text-emerald-600" />
            <svg v-else class="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12 5.04c1.65 0 3.13.57 4.3 1.69L20 3.03C17.58 1.05 14.47 0 12 0 7.35 0 3.39 2.67 1.48 6.56l4.13 3.2C6.58 7.22 9.07 5.04 12 5.04z"
              />
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.82-.07-1.61-.21-2.37H12v4.58h6.44c-.28 1.46-1.1 2.7-2.34 3.53l3.64 2.82c2.13-1.97 3.75-4.86 3.75-8.56z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.64-2.82c-1.1.74-2.5 1.17-4.3 1.17-2.93 0-5.42-2.18-6.3-5.12L1.48 17.5C3.39 21.34 7.35 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.7 14.32c-.22-.66-.35-1.37-.35-2.12c0-.75.13-1.46.35-2.12L1.48 6.88C.54 8.78 0 10.89 0 13c0 2.11.54 4.22 1.48 6.12l4.22-3.8z"
              />
            </svg>
            {{ store.language === 'fr' ? 'Continuer avec Google' : 'Continue with Google' }}
          </button>

          <!-- Switcher -->
          <p class="text-center text-xs text-neutral-500">
            {{ page === 'signin' ? t.noAccount : t.haveAccount }}
            <button
              class="text-emerald-600 font-bold hover:underline ml-1"
              @click="emit('setPage', page === 'signin' ? 'signup' : 'signin')"
            >
              {{ page === 'signin' ? t.signup : t.login }}
            </button>
          </p>
        </template>
      </div>
    </main>
  </div>
</template>
