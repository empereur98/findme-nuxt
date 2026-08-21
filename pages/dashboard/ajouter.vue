<script setup lang="ts">
definePageMeta({
  layout: 'dashboard'
})
const store = useAppStore()
</script>

<template>
  <AddressCreationFlow
    :current-user="store.currentUser"
    :language="store.language"
    :theme="store.theme"
    :existing-addresses-count="store.userAddresses.length"
    @address-saved="(addr) => { store.saveAddress(addr); store.addressToEdit = null; }"
    @cancel="() => { store.addressToEdit = null; navigateTo('/dashboard') }"
  />
</template>
