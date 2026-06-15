<script setup lang="ts">
import { AlertTriangle, X } from 'lucide-vue-next'
import { computed } from 'vue'

const props = defineProps<{
  show: boolean;
}>()

const emit = defineEmits<{
  (e: 'confirm'): void;
  (e: 'cancel'): void;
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
        <button 
          @click="emit('cancel')"
          class="absolute top-4 right-4 p-1.5 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 dark:hover:text-neutral-300 dark:hover:bg-neutral-800 transition-colors"
        >
          <X class="w-5 h-5" />
        </button>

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
  animation: modal-pop 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
@keyframes modal-pop {
  0% { opacity: 0; transform: scale(0.95) translateY(10px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}
</style>
