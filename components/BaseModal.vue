<script setup lang="ts">
import { X } from 'lucide-vue-next'

const props = withDefaults(defineProps<{
  show: boolean
  /** Tailwind z-index utility, modals stacking above others need a higher one. */
  zClass?: string
  closable?: boolean
  centerText?: boolean
}>(), {
  zClass: 'z-[200]',
  closable: true,
  centerText: false,
})

const emit = defineEmits<{
  (e: 'close'): void
}>()

const store = useAppStore()
</script>

<template>
  <Transition name="modal">
    <div
      v-if="show"
      :class="['fixed inset-0 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-sm', zClass]"
    >
      <div
        :class="[
          'rounded-xl border shadow-2xl p-8 flex flex-col gap-6 w-full max-w-sm relative animate-modal-pop',
          centerText ? 'text-center' : '',
          store.theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200',
        ]"
      >
        <button
          v-if="closable"
          class="absolute top-4 right-4 p-1.5 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 dark:hover:text-neutral-300 dark:hover:bg-neutral-800 transition-colors"
          @click="emit('close')"
        >
          <X class="w-5 h-5" />
        </button>

        <slot />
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
