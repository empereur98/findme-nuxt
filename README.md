# ADREES findMe — Nuxt 3

Application d'adressage numérique officiel refactorisée en **Nuxt 3** avec les meilleures pratiques.

## Stack technique

| Outil | Usage |
|---|---|
| **Nuxt 3** | Framework SSR/SPA |
| **Vue 3 + `<script setup>`** | Composition API |
| **Pinia** | État global |
| **@nuxtjs/tailwindcss** | CSS utilitaire |
| **TypeScript strict** | Typage complet |
| **lucide-vue-next** | Icônes |

## Démarrage rapide

```bash
# Installer les dépendances
npm install

# Copier les variables d'environnement
cp .env.example .env

# Développement (HMR)
npm run dev

# Build production
npm run build

# Prévisualisation du build
npm run preview

# Vérification TypeScript
npm run lint
```

### Tests

```bash
# Exécuter les tests unitaires
npm run test

# Exécuter les tests avec le rapport de couverture
npm run test:coverage
```

## Structure du projet

```
findme-nuxt/
├── assets/
│   └── css/main.css          # CSS global + thème Tailwind
├── components/
│   ├── AppNavigation.vue     # Sidebar + header mobile
│   ├── AddressCard.vue       # Carte adresse réutilisable
│   ├── AuthPage.vue          # Connexion / Inscription
│   ├── CitizenDashboard.vue  # Dashboard citoyen
│   ├── LandingPage.vue       # Page d'accueil publique
│   ├── AddressCreationFlow.vue # Création adresse multi-étapes
│   ├── AdminConsole.vue      # Console administrateur
│   ├── UserProfile.vue       # Profil utilisateur
│   └── SupportClient.vue     # Support client
├── composables/
│   ├── useAddressFilter.ts   # Filtrage/recherche d'adresses
│   └── useConfetti.ts        # Effet confetti (lazy import)
├── layouts/
│   └── default.vue           # Layout racine (theme wrapper)
├── pages/
│   └── index.vue             # Route principale
├── stores/
│   └── app.ts                # Store Pinia (état global)
├── types/
│   └── index.ts              # Tous les types TypeScript
├── utils/
│   ├── data.ts               # Mock data & constantes
│   └── translations.ts       # Traductions fr/en
└── nuxt.config.ts            # Configuration Nuxt
```

## Bonnes pratiques appliquées

### 🏗️ Architecture
- **Auto-imports Nuxt** : composables, stores, utils — plus aucun `import` manuel
- **`~/` alias** : tous les imports utilisent `~/` au lieu de chemins relatifs
- **Types centralisés** : `types/index.ts` est la source unique de vérité

### 🗄️ État global
- **Pinia** remplace les `ref()` éparpillés dans `App.vue`
- Store découpé en state / computed / actions
- Les composants accèdent au store via `useAppStore()`

### 🧩 Composants
- Un composant = une responsabilité (`AddressCard`, `CitizenDashboard`...)
- Props typées strictement avec TypeScript
- Émissions typées avec `defineEmits<{}>()`

### ⚡ Performance
- `canvas-confetti` chargé en **lazy import** via le composable `useConfetti`
- `import.meta.client` pour tout code DOM/browser
- Pas de `localStorage` dans le SSR

### 🔒 Sécurité env
- Variables serveur privées dans `runtimeConfig` (sans préfixe)
- Variables client avec `NUXT_PUBLIC_` obligatoire

## Variables d'environnement

```env
# Serveur uniquement
GEMINI_API_KEY=your_key

# Exposé côté client
NUXT_PUBLIC_GOOGLE_CLIENT_ID=your_client_id
NUXT_PUBLIC_APP_URL=https://yourdomain.com
```
