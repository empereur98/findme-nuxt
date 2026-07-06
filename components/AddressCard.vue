<script setup lang="ts">
import { Copy, Download, Globe, Eye, MessageCircle } from 'lucide-vue-next'
import type { Address, Theme } from '~/types'

const props = defineProps<{
  address: Address
  theme: Theme
}>()

const emit = defineEmits<{
  copyCode: [code: string]
  viewProfile: []
  viewDetails: []
}>()

const store = useAppStore()

const statusClass = computed(() => {
  switch (props.address.status) {
    case 'Vérifié': return 'bg-green-100 text-green-800'
    case 'En cours': return 'bg-blue-100 text-blue-800'
    default: return 'bg-red-100 text-red-800'
  }
})

const statusDotClass = computed(() => {
  switch (props.address.status) {
    case 'Vérifié': return 'bg-green-600'
    case 'En cours': return 'bg-blue-600'
    default: return 'bg-red-600'
  }
})

const statusLabel = computed(() => {
  switch (props.address.status) {
    case 'Vérifié': return store.t.verified
    case 'En cours': return store.t.pending
    default: return store.t.attention
  }
})

const mapsUrl = computed(
  () =>
    `https://www.google.com/maps/search/?api=1&query=${props.address.gps.lat},${props.address.gps.lng}`,
)

const whatsappUrl = computed(() => {
  const text = `Voici mon adresse officielle ADREES :\n📍 Repère : ${props.address.landmark || props.address.district}\n🔖 Code Plus : ${props.address.codePlus}\n🗺️ GPS : ${mapsUrl.value}\n🌐 Lien : https://findme.africa/go/${props.address.codePlus}`
  return `https://wa.me/?text=${encodeURIComponent(text)}`
})
</script>

<template>
  <article
    :class="[
      'rounded-xl border shadow-sm overflow-hidden flex flex-col justify-between transition-all hover:shadow-md',
      theme === 'dark'
        ? 'bg-neutral-900 border-neutral-800 text-white'
        : 'bg-white border-neutral-200 text-neutral-900',
    ]"
  >
    <!-- Facade image -->
    <div class="relative h-44 w-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden group">
      <NuxtImg
        v-if="address.imageFacade"
        :src="address.imageFacade"
        format="webp"
        :alt="address.name"
        class="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300 pointer-events-none"
      />

      <!-- Badge type -->
      <span
        :class="[
          'absolute top-3 left-3 px-3 py-1 rounded text-xs font-bold uppercase tracking-wider',
          address.type === 'Personnel' ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white',
        ]"
      >
        {{ address.type === 'Personnel' ? store.t.addressTypePersonal : store.t.addressTypeBiz }}
      </span>

      <!-- Badge statut -->
      <span :class="['absolute top-3 right-3 px-2.5 py-1 rounded text-xs font-bold tracking-widest uppercase flex items-center gap-1.5', statusClass]">
        <span :class="['w-2 h-2 rounded-full', statusDotClass]" />
        {{ statusLabel }}
      </span>
    </div>

    <!-- Détails -->
    <div class="p-5 flex-1 flex flex-col justify-between gap-4">
      <div class="space-y-2">
        <div class="flex justify-between items-start">
          <h3 class="font-display font-extrabold text-lg leading-none">
            {{ address.name }}
          </h3>
          <span class="text-xs text-neutral-400 font-mono">{{ address.id }}</span>
        </div>
        <p class="text-sm text-neutral-500 leading-relaxed font-sans line-clamp-2">
          {{ address.landmark }}, {{ address.district }}, {{ address.city }} ({{ address.country.toUpperCase() }})<template v-if="address.street">, {{ address.street }}</template>
        </p>
      </div>

      <!-- Code Plus -->
      <div class="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 flex items-center justify-between mt-1">
        <div>
          <span class="text-xs text-neutral-400 block leading-none mb-1">Code Plus Certifié</span>
          <strong class="text-base font-mono tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
            {{ address.codePlus }}
          </strong>
        </div>
        <button
          class="p-2 rounded-md hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 hover:text-emerald-600 transition-colors flex items-center gap-1.5 active:scale-90"
          :title="store.t.copyCode"
          @click="emit('copyCode', address.codePlus)"
        >
          <Copy class="w-4 h-4" />
          <span class="text-xs font-bold">COPIER</span>
        </button>
      </div>

      <!-- Actions -->
      <div class="flex justify-between items-center pt-3 mt-1 border-t border-neutral-150 dark:border-neutral-800">
        <span class="text-xs text-neutral-400">Enrolled: {{ address.date }}</span>
        <div class="flex items-center gap-2">
          <a
            :href="whatsappUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="p-2 rounded text-emerald-600 hover:text-white hover:bg-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 dark:hover:bg-emerald-600 transition-colors flex items-center gap-1"
            title="Partager sur WhatsApp"
          >
            <MessageCircle class="w-4 h-4" />
          </a>
          <a
            :href="mapsUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="p-2 rounded text-neutral-400 hover:text-emerald-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors flex items-center gap-1"
            title="Google Maps"
          >
            <Globe class="w-4 h-4" />
            <span class="text-xs font-bold uppercase hidden sm:inline">GPS</span>
          </a>
          <button
            class="p-2 px-3 bg-neutral-100 dark:bg-neutral-800 rounded font-bold text-xs text-emerald-600 flex items-center gap-1.5 hover:bg-emerald-600 hover:text-white transition-all"
            @click="emit('viewDetails')"
          >
            <Eye class="w-4 h-4" />
            <span>DÉTAILS</span>
          </button>
        </div>
      </div>
    </div>
  </article>
</template>
