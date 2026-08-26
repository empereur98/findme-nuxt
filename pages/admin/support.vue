<script setup lang="ts">
definePageMeta({
  layout: 'dashboard'
})

const store = useAppStore()

onMounted(async () => {
  if (store.currentUser.role === 'admin' || store.currentUser.role === 'support_admin') {
    await Promise.all([
      store.fetchAllSupportMessages(),
      store.fetchAllUsers()
    ])
  }
})
</script>

<template>
  <div v-if="store.currentUser.role === 'admin' || store.currentUser.role === 'support_admin'">
    <SupportAdminConsole
      :language="store.language"
      :theme="store.theme"
      :support-messages="store.supportMessages"
      :users="store.allUsers"
    />
  </div>
  <div v-else class="min-h-screen flex flex-col items-center justify-center p-6 text-center">
    <div class="w-16 h-16 rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center mb-4">
      <AlertCircle class="w-8 h-8" />
    </div>
    <h2 class="font-display font-bold text-xl text-neutral-900 dark:text-white mb-2">Accès restreint</h2>
    <p class="text-sm text-neutral-500 max-w-sm mb-6">
      Cette section est réservée aux administrateurs du support client ADREES.
    </p>
    <button
      @click="navigateTo('/')"
      class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 px-6 rounded-xl transition-all shadow-sm"
    >
      Retour à l'accueil
    </button>
  </div>
</template>
