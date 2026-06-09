<script setup lang="ts">
const store = useAppStore()
</script>

<template>
  <div
    :class="[
      'min-h-screen font-sans transition-colors duration-300',
      store.theme === 'dark'
        ? 'bg-neutral-950 text-neutral-100'
        : 'bg-[#FAF9F5] text-neutral-900',
    ]"
  >
    <slot />
  </div>
</template>
