<script setup lang="ts">
import { CheckCircle, Info, AlertTriangle, X, ShieldAlert, Sparkles } from 'lucide-vue-next'
import AddressDetails from '~/components/AddressDetails.vue'
import AboutPage from '~/components/AboutPage.vue'
const store = useAppStore()
const { fire: fireConfetti } = useConfetti()

useHead({
  title: 'ADREES – findMe | Adresse Numérique Officielle',
})

async function handleLoginSuccess(name: string, email: string) {
  store.login(name, email)
  await fireConfetti()
}
</script>

<template>
  <div>
    <!-- Generic Notifications Stack -->
    <div class="fixed top-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      <TransitionGroup name="fade">
        <div
          v-for="notif in store.notifications"
          :key="notif.id"
          class="pointer-events-auto bg-white dark:bg-neutral-900 border shadow-2xl rounded-xl p-4 w-80 flex gap-3 items-start transition-all"
          :class="{
            'border-emerald-500': notif.type === 'success',
            'border-blue-500': notif.type === 'info',
            'border-amber-500': notif.type === 'warning',
          }"
        >
          <div class="shrink-0 mt-0.5">
            <CheckCircle v-if="notif.type === 'success'" class="w-5 h-5 text-emerald-500" />
            <Info v-else-if="notif.type === 'info'" class="w-5 h-5 text-blue-500" />
            <AlertTriangle v-else class="w-5 h-5 text-amber-500" />
          </div>
          <div class="flex-1">
            <h4 class="text-sm font-bold text-neutral-900 dark:text-neutral-100">{{ notif.title }}</h4>
            <p class="text-xs text-neutral-500 mt-1">{{ notif.description }}</p>
          </div>
          <button @click="store.removeNotification(notif.id)" class="text-neutral-400 hover:text-neutral-600 transition-colors shrink-0">
            <X class="w-4 h-4" />
          </button>
        </div>
      </TransitionGroup>
    </div>

    <!-- Toast copie Code Plus -->
    <Transition name="fade">
      <div
        v-if="store.copiedCodePlus"
        class="fixed bottom-6 right-6 bg-emerald-600 text-white text-xs font-bold px-4 py-3 rounded-xl shadow-2xl z-50 flex items-center gap-2 border border-emerald-500/30"
      >
        <CheckCircle class="w-4 h-4 text-emerald-300" />
        <span>Code Plus copié : <strong class="font-mono">{{ store.copiedCodePlus }}</strong></span>
      </div>
    </Transition>

    <!-- Vue non authentifiée -->
    <template v-if="!store.isAuthenticated">
      <AuthPage
        v-if="store.authPage"
        :language="store.language"
        :theme="store.theme"
        :page="store.authPage"
        @set-page="(p) => store.authPage = p"
        @login-success="handleLoginSuccess"
        @go-back="store.authPage = null"
      />
      <LandingPage
        v-else-if="store.publicPage === 'home'"
        :language="store.language"
        :theme="store.theme"
        @set-auth-page="(p) => store.authPage = p"
        @enter-app="store.isAuthenticated = true"
      />
      <AboutPage
        v-else-if="store.publicPage === 'about'"
        :language="store.language"
        :theme="store.theme"
        @set-auth-page="(p) => store.authPage = p"
      />
    </template>

    <!-- Vue authentifiée -->
    <div
      v-else
      class="flex flex-col md:flex-row min-h-screen relative"
    >
      <AppNavigation />

      <main class="flex-1 md:pl-64 min-h-screen flex flex-col pt-4 md:pt-0">
        <div class="p-4 md:p-8 flex-1 max-w-7xl w-full mx-auto pb-24">

          <!-- Vue Admin -->
          <AdminConsole
            v-if="store.currentUser.role === 'admin' && !store.viewAsCitizen"
            :language="store.language"
            :theme="store.theme"
            :addresses="store.addresses"
            :support-messages="store.supportMessages"
            :system-settings="store.systemSettings"
            @delete-address="store.deleteAddress"
            @verify-address="store.verifyAddress"
            @triage-message="store.triageMessage"
            @save-settings="store.saveSettings"
            @add-address-directly="store.saveAddress"
          />

          <!-- Vue Citoyen -->
          <template v-else>
            <CitizenDashboard v-if="store.activeTab === 'home_pin'" />
            <AddressCreationFlow
              v-else-if="store.activeTab === 'ajouter'"
              :current-user="store.currentUser"
              :language="store.language"
              :theme="store.theme"
              :existing-addresses-count="store.userAddresses.length"
              @address-saved="(addr) => { store.saveAddress(addr); store.addressToEdit = null; store.activeTab = 'home_pin'; }"
              @cancel="() => { store.activeTab = 'home_pin'; store.addressToEdit = null; }"
            />
            <AddressDetails
              v-else-if="store.activeTab === 'details'"
            />
            <UserProfile
              v-else-if="store.activeTab === 'profil'"
              :current-user="store.currentUser"
              :language="store.language"
              :theme="store.theme"
              :user-addresses="store.userAddresses"
              @edit-address="(addr) => { store.addressToEdit = addr; store.activeTab = 'ajouter'; }"
            />
            <SubscriptionBilling
              v-else-if="store.activeTab === 'settings'"
              :language="store.language"
              :theme="store.theme"
            />
            <UpgradePro
              v-else-if="store.activeTab === 'upgrade'"
              :language="store.language"
              :theme="store.theme"
            />
            <CheckoutPayment
              v-else-if="store.activeTab === 'checkout'"
              :language="store.language"
              :theme="store.theme"
            />
            <SupportClient
              v-else-if="store.activeTab === 'support-client'"
              :language="store.language"
              :theme="store.theme"
              :support-messages="store.supportMessages"
              @submit-message="store.addSupportTicket"
            />
          </template>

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
            @click="store.viewAsCitizen = false; store.activeTab = 'overview'"
            class="w-full bg-[#009b68] hover:bg-[#008256] text-white font-bold text-sm py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles class="w-4 h-4" />
            Switch to Admin
          </button>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
