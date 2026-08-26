<script setup lang="ts">
definePageMeta({
  layout: 'dashboard'
})
const store = useAppStore()

onMounted(async () => {
  if (store.currentUser.role === 'admin') {
    await Promise.all([
      store.fetchAddresses(),
      store.fetchAllUsers(),
      store.fetchAllSupportMessages()
    ])
  }
})
</script>

<template>
  <div v-if="store.currentUser.role === 'admin'">
    <AdminConsole
      :language="store.language"
      :theme="store.theme"
      :addresses="store.addresses"
      :users="store.allUsers"
      :support-messages="store.supportMessages"
      :system-settings="store.systemSettings"
      @delete-address="store.deleteAddress"
      @verify-address="store.verifyAddress"
      @triage-message="store.triageMessage"
      @save-settings="store.saveSettings"
      @add-address-directly="store.saveAddress"
    />
  </div>
  <div v-else class="p-8 text-center">
    <p class="text-red-500 font-bold">Accès non autorisé.</p>
  </div>
</template>
