<script setup lang="ts">
definePageMeta({
  layout: 'dashboard'
})
const store = useAppStore()
</script>

<template>
  <SupportClient
    :language="store.language"
    :theme="store.theme"
    :support-messages="store.supportMessages"
    @submit-message="store.addSupportTicket"
  />
</template>
