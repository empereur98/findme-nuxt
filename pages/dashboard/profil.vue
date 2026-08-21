<script setup lang="ts">
definePageMeta({
  layout: 'dashboard'
})
const store = useAppStore()
</script>

<template>
  <UserProfile
    :current-user="store.currentUser"
    :language="store.language"
    :theme="store.theme"
    :user-addresses="store.userAddresses"
    @edit-address="(addr) => { store.addressToEdit = addr; navigateTo('/dashboard/ajouter') }"
  />
</template>
