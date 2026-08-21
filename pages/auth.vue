<script setup lang="ts">
definePageMeta({
  layout: 'default'
})
const store = useAppStore()
const { fire: fireConfetti } = useConfetti()

const pageMode = ref<'signin' | 'signup'>('signin')

async function handleAuthSuccess() {
  await fireConfetti()
}
</script>

<template>
  <AuthPage
    :page="pageMode"
    @set-page="(p) => pageMode = p"
    @auth-success="handleAuthSuccess"
    @go-back="() => navigateTo('/')"
  />
</template>
