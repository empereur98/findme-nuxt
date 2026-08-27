<script setup lang="ts">
import { Rocket, CheckCircle, ArrowRight } from 'lucide-vue-next'

defineProps<{
  show: boolean;
  featureName?: string;
}>()

const emit = defineEmits<{
  (e: 'upgrade'): void;
  (e: 'cancel'): void;
}>()
</script>

<template>
  <BaseModal :show="show" @close="emit('cancel')">
    <div class="text-center flex flex-col items-center py-2 px-2">
      <div class="w-16 h-16 mb-4 rounded-full bg-[#8B3A1C]/10 dark:bg-[#E8734A]/20 flex items-center justify-center text-[#8B3A1C] dark:text-[#E8734A]">
        <Rocket class="w-8 h-8" />
      </div>
      <h2 class="font-display font-bold text-xl mb-2 text-neutral-900 dark:text-white">Fonctionnalité Pro</h2>
      <p class="text-sm text-neutral-600 dark:text-neutral-400 mb-6 leading-relaxed">
        <span v-if="featureName">L'option <strong>{{ featureName }}</strong> nécessite un abonnement. </span>
        Passez au Plan Pro pour sécuriser votre identité géographique certifiée.
      </p>

      <div class="bg-neutral-50 dark:bg-neutral-800/50 rounded-xl p-4 w-full mb-6 text-left border border-neutral-100 dark:border-neutral-800">
        <div class="font-bold text-sm text-neutral-900 dark:text-white mb-3 flex items-center justify-between">
          <span>Plan Pro</span>
          <span class="text-[#004c46] dark:text-emerald-400">2500 FCFA/mois</span>
        </div>
        <ul class="space-y-2 text-xs text-neutral-600 dark:text-neutral-300">
          <li class="flex items-center gap-2"><CheckCircle class="w-3.5 h-3.5 text-[#004c46] dark:text-emerald-400" /> Certificat opposable</li>
          <li class="flex items-center gap-2"><CheckCircle class="w-3.5 h-3.5 text-[#004c46] dark:text-emerald-400" /> QR Code Physique & Badge</li>
          <li class="flex items-center gap-2"><CheckCircle class="w-3.5 h-3.5 text-[#004c46] dark:text-emerald-400" /> Adresses illimitées</li>
        </ul>
      </div>

      <div class="flex flex-col gap-3 w-full">
        <button
          class="w-full bg-[#004c46] hover:bg-[#003a35] dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          @click="emit('upgrade')"
        >
          Mettre à niveau
          <ArrowRight class="w-4 h-4" />
        </button>
        <button
          class="w-full text-sm font-bold py-3 px-4 rounded-xl transition-all border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 active:scale-[0.98]"
          @click="emit('cancel')"
        >
          Plus tard
        </button>
      </div>
    </div>
  </BaseModal>
</template>
