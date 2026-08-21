<script setup lang="ts">
import { CheckCircle, Info, AlertTriangle, X } from 'lucide-vue-next'

const store = useAppStore()
</script>

<template>
  <div>
    <!-- Generic Notifications Stack -->
    <div class="fixed top-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      <TransitionGroup name="fade">
        <div
          v-for="notif in store.notifications"
          :key="notif.id"
          class="pointer-events-auto bg-white dark:bg-neutral-900 border shadow-2xl rounded-xl p-4 w-80 flex gap-3 items-start transition-all"
          :class="{
            'border-emerald-500': notif.type === 'success',
            'border-blue-500': notif.type === 'info',
            'border-amber-500': notif.type === 'warning',
          }"
        >
          <div class="shrink-0 mt-0.5">
            <CheckCircle v-if="notif.type === 'success'" class="w-5 h-5 text-emerald-500" />
            <Info v-else-if="notif.type === 'info'" class="w-5 h-5 text-blue-500" />
            <AlertTriangle v-else class="w-5 h-5 text-amber-500" />
          </div>
          <div class="flex-1">
            <h4 class="text-sm font-bold text-neutral-900 dark:text-neutral-100">{{ notif.title }}</h4>
            <p class="text-xs text-neutral-500 mt-1">{{ notif.description }}</p>
          </div>
          <button @click="store.removeNotification(notif.id)" class="text-neutral-400 hover:text-neutral-600 transition-colors shrink-0">
            <X class="w-4 h-4" />
          </button>
        </div>
      </TransitionGroup>
    </div>

    <!-- Toast copie Code Plus -->
    <Transition name="fade">
      <div
        v-if="store.copiedCodePlus"
        class="fixed bottom-6 right-6 bg-emerald-600 text-white text-xs font-bold px-4 py-3 rounded-xl shadow-2xl z-50 flex items-center gap-2 border border-emerald-500/30"
      >
        <CheckCircle class="w-4 h-4 text-emerald-300" />
        <span>Code Plus copié : <strong class="font-mono">{{ store.copiedCodePlus }}</strong></span>
      </div>
    </Transition>

    <!-- Main Nuxt App -->
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<style>
/* Page & Layout Transitions */
.page-enter-active,
.page-leave-active,
.layout-enter-active,
.layout-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.page-enter-from,
.page-leave-to,
.layout-enter-from,
.layout-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

/* Modal/Toast Fade Transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
