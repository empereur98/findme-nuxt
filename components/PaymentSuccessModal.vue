<script setup lang="ts">
import { CheckCircle, X } from 'lucide-vue-next'

const props = defineProps<{
  show: boolean;
}>()

const emit = defineEmits<{
  (e: 'close'): void;
}>()

const store = useAppStore()
</script>

<template>
  <Transition name="modal">
    <div v-if="show" class="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-sm">
      <div 
        :class="[
          'rounded-xl border shadow-2xl p-8 flex flex-col gap-6 w-full max-w-sm relative animate-modal-pop text-center',
          store.theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200'
        ]"
      >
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
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.animate-modal-pop {
  animation: modal-pop 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
@keyframes modal-pop {
  0% { opacity: 0; transform: scale(0.9) translateY(15px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}
</style>
