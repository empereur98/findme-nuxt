<script setup lang="ts">
definePageMeta({
  layout: 'default'
})
const store = useAppStore()
</script>

<template>
  <LandingPage
    :language="store.language"
    :theme="store.theme"
    @set-auth-page="() => navigateTo('/auth')"
    @enter-app="() => navigateTo('/dashboard')"
  />
</template>
