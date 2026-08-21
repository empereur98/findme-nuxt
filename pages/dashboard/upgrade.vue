<script setup lang="ts">
definePageMeta({
  layout: 'dashboard'
})
const store = useAppStore()
</script>

<template>
  <UpgradePro
    :language="store.language"
    :theme="store.theme"
  />
</template>
