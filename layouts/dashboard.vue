<script setup lang="ts">
import { ShieldAlert, Sparkles } from 'lucide-vue-next'
const store = useAppStore()
</script>

<template>
  <div class="flex flex-col md:flex-row min-h-screen relative">
    <AppNavigation />

    <main class="flex-1 md:pl-64 min-h-screen flex flex-col pt-4 md:pt-0">
      <div class="p-4 md:p-8 flex-1 max-w-7xl w-full mx-auto pb-24">
        <slot />
      </div>

      <!-- Right Sidebar Floating Widget for Admin Preview Mode -->
      <div 
        v-if="store.currentUser.role === 'admin' && store.viewAsCitizen"
        class="hidden xl:block fixed top-8 right-8 w-72 bg-[#fcf9f8] dark:bg-neutral-900 border border-[#e5e2e1] dark:border-neutral-800 rounded-xl shadow-sm p-4 z-40"
      >
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2 text-emerald-600 font-bold tracking-widest text-xs uppercase">
            <ShieldAlert class="w-4 h-4" />
            <span>Mode Preview</span>
          </div>
          <span class="bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded">USER</span>
        </div>
        <p class="text-xs text-neutral-500 dark:text-neutral-400 mb-4 font-sans">
          Citizen view, create & print adr.
        </p>
        <button 
          @click="store.viewAsCitizen = false; navigateTo('/admin')"
          class="w-full bg-[#009b68] hover:bg-[#008256] text-white font-bold text-sm py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
        >
          <Sparkles class="w-4 h-4" />
          Switch to Admin
        </button>
      </div>
    </main>
  </div>
</template>
