<script setup lang="ts">
import { AlertTriangle } from 'lucide-vue-next'

defineProps<{
  show: boolean;
}>()

const emit = defineEmits<{
  (e: 'confirm'): void;
  (e: 'cancel'): void;
}>()
</script>

<template>
  <BaseModal :show="show" z-class="z-[300]" center-text @close="emit('cancel')">
    <div class="flex justify-center mb-2 mt-2">
      <div class="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center relative">
        <AlertTriangle class="w-8 h-8 text-red-500 dark:text-red-400" />
      </div>
    </div>

    <h2 class="font-display font-bold text-xl text-neutral-900 dark:text-white mb-1">
      Résilier l'abonnement ?
    </h2>
    <p class="text-sm text-neutral-600 dark:text-neutral-400 mb-6 leading-relaxed">
      Vous perdrez l'accès à la certification officielle, au QR code physique et à la création d'adresses illimitée. Cette action prendra effet immédiatement.
    </p>

    <div class="flex flex-col gap-3">
      <button
        class="w-full bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-bold py-3 px-4 rounded-xl shadow-sm transition-all active:scale-[0.98]"
        @click="emit('cancel')"
      >
        Garder mon plan Pro
      </button>
      <button
        class="w-full text-red-600 dark:text-red-400 font-semibold py-2 px-4 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/10 transition-all text-sm"
        @click="emit('confirm')"
      >
        Oui, résilier
      </button>
    </div>
  </BaseModal>
</template>
