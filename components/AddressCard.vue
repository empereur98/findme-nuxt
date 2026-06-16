<script setup lang="ts">
import { Copy, Download, Globe, Eye } from 'lucide-vue-next'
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
          'absolute top-3 left-3 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider',
          address.type === 'Personnel' ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white',
        ]"
      >
        {{ address.type === 'Personnel' ? store.t.addressTypePersonal : store.t.addressTypeBiz }}
      </span>

      <!-- Badge statut -->
      <span :class="['absolute top-3 right-3 px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase flex items-center gap-1', statusClass]">
        <span :class="['w-1.5 h-1.5 rounded-full', statusDotClass]" />
        {{ statusLabel }}
      </span>
    </div>

    <!-- Détails -->
    <div class="p-5 flex-1 flex flex-col justify-between gap-4">
      <div class="space-y-2">
        <div class="flex justify-between items-start">
          <h3 class="font-display font-extrabold text-base leading-none">
            {{ address.name }}
          </h3>
          <span class="text-[10px] text-neutral-400 font-mono">{{ address.id }}</span>
        </div>
        <p class="text-xs text-neutral-500 leading-relaxed">
          {{ address.number }}, {{ address.street }}, {{ address.district }}, {{ address.city }} • {{ address.country.toUpperCase() }}
        </p>
      </div>

      <!-- Code Plus -->
      <div class="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
        <div>
          <span class="text-[10px] text-neutral-400 block leading-none">Code Plus Certifié</span>
          <strong class="text-sm font-mono tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
            {{ address.codePlus }}
          </strong>
        </div>
        <button
          class="p-1.5 rounded-md hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-500 hover:text-emerald-600 transition-colors flex items-center gap-1 active:scale-90"
          :title="store.t.copyCode"
          @click="emit('copyCode', address.codePlus)"
        >
          <Copy class="w-4 h-4" />
          <span class="text-[10px] font-bold">COPIER</span>
        </button>
      </div>

      <!-- Actions -->
      <div class="flex justify-between items-center pt-3 border-t border-neutral-150 dark:border-neutral-800">
        <span class="text-[10px] text-neutral-400">Enrolled: {{ address.date }}</span>
        <div class="flex items-center gap-2">
          <a
            :href="mapsUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="p-1.5 rounded text-neutral-400 hover:text-emerald-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors flex items-center gap-1"
            title="Google Maps"
          >
            <Globe class="w-3.5 h-3.5" />
            <span class="text-[10px] font-bold uppercase">GPS</span>
          </a>
          <button
            class="p-1.5 bg-neutral-100 dark:bg-neutral-800 rounded font-bold text-[10px] text-emerald-600 flex items-center gap-1 hover:bg-emerald-600 hover:text-white transition-all"
            @click="emit('viewDetails')"
          >
            <Eye class="w-3.5 h-3.5" />
            <span>DÉTAILS</span>
          </button>
        </div>
      </div>
    </div>
  </article>
</template>
