// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: process.env.NODE_ENV !== 'production' },

  // Modules Nuxt officiels
  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    '@pinia-plugin-persistedstate/nuxt',
    'nuxt-pdfmake',
    '@nuxt/image',
  ],

  // Configuration Nuxt Image
  image: {
    domains: ['images.unsplash.com'],
  },

  // Configuration Pinia PersistedState pour le SSR (Cookies)
  piniaPersistedstate: {
    storage: 'cookies',
    cookieOptions: {
      maxAge: 60 * 60 * 24 * 7, // 7 jours
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
    },
  },

  // ... reste de la config
  // vite config removed – jspdf no longer used
  // CSS global
  css: ['~/assets/css/main.css'],

  // Variables d'environnement exposées côté client
  runtimeConfig: {
    // Clés privées (serveur uniquement)
    geminiApiKey: process.env.GEMINI_API_KEY,
    // Clés publiques (préfixe NUXT_PUBLIC_)
    public: {
      googleClientId: process.env.NUXT_PUBLIC_GOOGLE_CLIENT_ID ?? '',
      appUrl: process.env.NUXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
      apiUrl: process.env.NUXT_PUBLIC_API_URL ?? 'http://localhost:8080/api',
    },
  },

  // En-têtes de sécurité appliqués à toutes les routes
  routeRules: {
    '/**': {
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=(self)',
      },
    },
  },

  // Configuration TypeScript stricte
  typescript: {
    strict: true,
    typeCheck: false,
  },

  // Auto-imports Nuxt (composables, utils, composants)
  imports: {
    dirs: ['stores', 'composables', 'utils'],
  },

  // Configuration de l'app (head global)
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    layoutTransition: { name: 'layout', mode: 'out-in' },
    head: {
      title: 'ADREES – findMe',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Générez votre adresse numérique officielle en quelques clics. Sécurisez votre identité digitale.',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        {
          rel: 'preconnect',
          href: 'https://fonts.googleapis.com',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Montserrat:wght@500;600;700;800&display=swap',
        },
      ],
    },
  },
})
