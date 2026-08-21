<script setup lang="ts">
import { Copy, Download, Globe, MapPin, PlusCircle, CheckCircle } from 'lucide-vue-next'

const store = useAppStore()
const { query, typeFilter, sortOrder, filtered } = useAddressFilter(computed(() => store.userAddresses))

const FILTER_TYPES = ['Tous', 'Personnel', 'Professionnel'] as const

function filterLabel(type: typeof FILTER_TYPES[number]) {
  if (type === 'Tous') return 'Tous'
  if (type === 'Personnel') return store.t.addressTypePersonal
  return store.t.addressTypeBiz
}

onMounted(() => {
  store.fetchAddresses()
})
</script>

<template>
  <div class="flex flex-col gap-6 animate-fade-in text-left font-sans">

    <!-- En-tête section -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h1 class="font-display font-extrabold text-2xl md:text-3xl text-emerald-600 dark:text-emerald-400 leading-tight">
          {{ store.t.mesAdresses }}
        </h1>
        <p class="text-sm text-neutral-500 mt-1">
          {{ store.t.addressesSubtitle }}
        </p>
      </div>
      <button
        class="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm py-2 px-4 rounded-lg shadow-sm flex items-center gap-1.5 transition-all"
        @click="() => { store.addressToEdit = null; navigateTo('/dashboard/ajouter'); }"
      >
        <PlusCircle class="w-4 h-4" />
        {{ store.t.ajouterAdresse }}
      </button>
    </div>

    <!-- Barre de recherche et filtres -->
    <div
      :class="[
        'p-4 rounded-xl border flex flex-col sm:flex-row gap-4 items-center justify-between transition-colors',
        store.theme === 'dark'
          ? 'bg-neutral-900 border-neutral-800'
          : 'bg-white border-neutral-200',
      ]"
    >
      <!-- Recherche -->
      <div class="relative w-full sm:flex-1">
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 text-sm">🔍</span>
        <input
          v-model="query"
          :placeholder="store.t.rechercherAdresse"
          class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 text-neutral-900 dark:text-white"
        />
      </div>

      <!-- Filtres et Tri -->
      <div class="flex flex-wrap sm:flex-nowrap gap-2 w-full sm:w-auto">
        <select
          v-model="sortOrder"
          class="bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 text-neutral-900 dark:text-white"
        >
          <option value="recent">Plus récent</option>
          <option value="oldest">Plus ancien</option>
          <option value="name-asc">Nom (A-Z)</option>
          <option value="name-desc">Nom (Z-A)</option>
        </select>
        
        <div class="flex gap-2 overflow-x-auto">
          <button
          v-for="type in FILTER_TYPES"
          :key="type"
          :class="[
            'px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap border transition-all',
            typeFilter === type
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
              : 'bg-neutral-50 dark:bg-neutral-950 text-neutral-500 border-neutral-200 dark:border-neutral-800 hover:text-emerald-600',
          ]"
          @click="typeFilter = type"
        >
          {{ filterLabel(type) }}
        </button>
        </div>
      </div>
    </div>

    <ClientOnly>
      <!-- État vide -->
      <div
        v-if="filtered.length === 0"
        :class="[
          'p-12 text-center border-2 border-dashed rounded-xl',
          store.theme === 'dark'
            ? 'border-neutral-800 bg-neutral-900/40'
            : 'border-neutral-200 bg-white',
        ]"
      >
        <MapPin class="w-12 h-12 text-neutral-400 mx-auto mb-4 animate-pulse" />
        <h3 class="font-display font-semibold text-base mb-1">Aucune adresse trouvée</h3>
        <p class="text-sm text-neutral-400 max-w-sm mx-auto mb-4 leading-relaxed">
          Générez votre premier certificat d'adressage officiel en cliquant sur le bouton ci-dessous.
        </p>
        <button
          class="bg-emerald-600 text-white font-bold text-sm py-2.5 px-5 rounded-lg hover:bg-emerald-700 shadow"
          @click="() => { store.addressToEdit = null; navigateTo('/dashboard/ajouter'); }"
        >
          + {{ store.t.ajouterAdresse }}
        </button>
      </div>

      <!-- Grille d'adresses -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AddressCard
          v-for="addr in filtered"
          :key="addr.id"
          :address="addr"
          :theme="store.theme"
          @copy-code="store.copyCode"
          @view-profile="navigateTo('/dashboard/profil')"
          @view-details="() => { store.selectedAddress = addr; navigateTo('/dashboard/details'); }"
        />
      </div>
      <template #fallback>
        <div class="p-12 text-center rounded-xl flex justify-center items-center">
          <span class="animate-pulse text-emerald-600 font-semibold">Chargement des adresses...</span>
        </div>
      </template>
    </ClientOnly>

  </div>
</template>
