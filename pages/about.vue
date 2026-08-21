<script setup lang="ts">
definePageMeta({
  layout: 'default'
})
const store = useAppStore()
</script>

<template>
  <AboutPage
    :language="store.language"
    :theme="store.theme"
    @set-auth-page="() => navigateTo('/auth')"
  />
</template>
