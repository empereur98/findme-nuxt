<script setup lang="ts">
import { CheckCircle } from 'lucide-vue-next'

defineProps<{
  show: boolean;
}>()

const emit = defineEmits<{
  (e: 'close'): void;
}>()
</script>

<template>
  <BaseModal :show="show" z-class="z-[300]" :closable="false" center-text @close="emit('close')">
    <div class="flex justify-center mb-2 mt-4">
      <div class="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center relative animate-bounce">
        <CheckCircle class="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
      </div>
    </div>

    <h2 class="font-display font-bold text-2xl text-neutral-900 dark:text-white mb-2">
      Paiement Réussi !
    </h2>
    <p class="text-sm text-neutral-600 dark:text-neutral-400 mb-6 leading-relaxed">
      Merci pour votre abonnement. Vous bénéficiez désormais de toutes les fonctionnalités d'ADREES Pro.
    </p>

    <button
      class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all active:scale-[0.98]"
      @click="emit('close')"
    >
      Accéder au tableau de bord
    </button>
  </BaseModal>
</template>
