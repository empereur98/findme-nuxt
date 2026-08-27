<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
import { computed } from 'vue'

const props = defineProps<{
  show: boolean;
  title?: string;
  description?: string;
}>()

const emit = defineEmits<{
  (e: 'confirm'): void;
  (e: 'cancel'): void;
}>()

const store = useAppStore()

const displayTitle = computed(() => props.title || (store.language === 'fr' ? 'Supprimer l\'adresse ?' : 'Delete Address?'))
const displayDesc = computed(() => props.description || (store.language === 'fr' ? 'Êtes-vous sûr de vouloir supprimer cette adresse ? Cette action est irréversible.' : 'Are you sure you want to delete this address? This action cannot be undone.'))
</script>

<template>
  <BaseModal :show="show" @close="emit('cancel')">
    <div class="text-center flex flex-col items-center py-2 px-2">
      <div class="w-20 h-20 mb-6 rounded-full bg-red-50 dark:bg-red-900/30 flex items-center justify-center">
        <Trash2 class="w-10 h-10 text-red-600 dark:text-red-400" stroke-width="2" />
      </div>
      <h2 class="font-display font-bold text-2xl mb-4 text-neutral-900 dark:text-white">{{ displayTitle }}</h2>
      <p class="text-sm text-neutral-600 dark:text-neutral-400 mb-8 leading-relaxed max-w-[280px] mx-auto">
        {{ displayDesc }}
      </p>

      <div class="flex flex-col gap-3 w-full">
        <button
          class="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all active:scale-[0.98]"
          @click="emit('confirm')"
        >
          {{ store.language === 'fr' ? 'Oui, supprimer' : 'Yes, delete' }}
        </button>
        <button
          class="w-full text-sm font-bold py-3 px-4 rounded-xl transition-all border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 active:scale-[0.98]"
          @click="emit('cancel')"
        >
          {{ store.language === 'fr' ? 'Annuler' : 'Cancel' }}
        </button>
      </div>
    </div>
  </BaseModal>
</template>
