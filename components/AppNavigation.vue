<script setup lang="ts">
import {
  BarChart3,
  Bell,
  CheckCheck,
  Globe,
  HelpCircle,
  LogOut,
  MapPin,
  Menu,
  Moon,
  PlusCircle,
  Settings,
  ShieldAlert,
  Sliders,
  Sparkles,
  Sun,
  User as UserIcon,
  Users,
  X,
  Download,
  ShieldCheck,
  Eye,
} from 'lucide-vue-next'
import type { Notification } from '~/types'

const store = useAppStore()

const mobileMenuOpen = ref(false)
const showNotifications = ref(false)
const readNotificationIds = ref<string[]>([])

const notifications = computed<Notification[]>(() => {
  const list: Notification[] = []
  if (store.currentUser.role === 'admin' && !store.viewAsCitizen) {
    const pending = store.addresses.filter(a => a.status === 'En cours')
    pending.forEach(addr => {
      list.push({
        id: `notif-pending-${addr.id}`,
        title: store.language === 'fr' ? 'Adresse à valider' : 'Address to Approve',
        description:
          store.language === 'fr'
            ? `« ${addr.name} » nécessite votre validation.`
            : `"${addr.name}" requires your validation.`,
        type: 'warning',
        date: addr.date || 'Today',
      })
    })
    list.push({
      id: 'notif-admin-operational',
      title: store.language === 'fr' ? 'Système Opérationnel' : 'System Operational',
      description:
        store.language === 'fr'
          ? 'Tous les services du cadastre sont en ligne.'
          : 'All land registry services are online.',
      type: 'success',
      date: 'Today',
    })
  }
  else {
    const userList = store.addresses.filter(a => a.ownerEmail === store.currentUser.email)
    userList.forEach((addr) => {
      if (addr.status === 'Vérifié') {
        list.push({
          id: `notif-verified-${addr.id}`,
          title: store.language === 'fr' ? 'Adresse vérifiée !' : 'Address Verified!',
          description:
            store.language === 'fr'
              ? `Le certificat officiel pour « ${addr.name} » est disponible.`
              : `The official certificate for "${addr.name}" is available.`,
          type: 'success',
          date: addr.date || 'Today',
        })
      }
    })
  }
  return list
})

const unreadCount = computed(
  () => notifications.value.filter(n => !readNotificationIds.value.includes(n.id)).length,
)

const adminTabs = computed(() => [
  { id: 'overview', label: store.t.overview, icon: Sparkles },
  { id: 'addresses', label: store.t.addresses, icon: MapPin },
  { id: 'users', label: store.t.users, icon: Users },
  { id: 'support', label: store.t.support, icon: HelpCircle },
  { id: 'settings', label: store.t.settings, icon: Sliders },
])

const citizenTabs = computed(() => [
  { id: 'home_pin', label: store.t.dashboard, icon: MapPin },
  { id: 'ajouter', label: store.t.create, icon: PlusCircle },
  { id: 'profil', label: store.t.userProfile, icon: UserIcon },
  { id: 'settings', label: store.t.settings, icon: Settings },
  { id: 'support-client', label: store.t.help, icon: HelpCircle },
])

const navTabs = computed(() =>
  store.currentUser.role === 'admin' && !store.viewAsCitizen ? adminTabs.value : citizenTabs.value,
)

function markAllRead() {
  readNotificationIds.value = notifications.value.map(n => n.id)
}
function exportData() {
  store.addNotification(
    'Export Réussi',
    'Les données ont été exportées avec succès.',
    'success'
  )
}
</script>

<template>
  <!-- Sidebar desktop -->
  <aside
    :class="[
      'hidden md:flex flex-col fixed top-0 left-0 h-full w-64 z-30 border-r transition-colors',
      store.theme === 'dark'
        ? 'bg-neutral-900 border-neutral-800'
        : store.currentUser.role === 'admin' && !store.viewAsCitizen ? 'bg-[#f6f3f2] border-neutral-200' : 'bg-white border-neutral-200',
    ]"
  >
    <!-- Logo -->
    <div class="p-6 border-b border-neutral-200 dark:border-neutral-800">
      <div
        class="flex items-center gap-3 cursor-pointer hover:opacity-85 transition-all select-none"
        @click="store.logout()"
      >
        <div v-if="store.currentUser.role === 'admin' && !store.viewAsCitizen" class="w-10 h-10 bg-[#004c46] rounded-xl flex items-center justify-center shrink-0">
          <ShieldCheck class="w-5 h-5 text-white" />
        </div>
        <div v-else class="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center shrink-0">
          <MapPin class="w-4 h-4 text-white" />
        </div>
        
        <div v-if="store.currentUser.role === 'admin' && !store.viewAsCitizen">
          <span class="font-display font-extrabold text-[#004c46] dark:text-emerald-500 text-[17px] leading-tight block">Admin Console</span>
          <span class="text-[11px] text-neutral-500 block leading-none mt-0.5">System Management</span>
        </div>
        <div v-else>
          <span class="font-display font-extrabold text-emerald-600 text-base">ADREES</span>
          <span class="text-[10px] text-neutral-400 block leading-none">findMe</span>
        </div>
      </div>
    </div>

    <!-- User info (Caché pour l'admin car doublon avec "Admin Console") -->
    <div v-if="store.currentUser.role !== 'admin' || store.viewAsCitizen" class="p-4 border-b border-neutral-200 dark:border-neutral-800">
      <div class="flex items-center gap-3">
        <img
          v-if="store.currentUser.avatarUrl"
          :src="store.currentUser.avatarUrl"
          :alt="store.currentUser.firstName"
          class="w-9 h-9 rounded-full object-cover border-2 border-emerald-500"
        />
        <div v-else class="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center">
          <UserIcon class="w-4 h-4 text-emerald-600" />
        </div>
        <div class="min-w-0">
          <p class="text-xs font-bold text-neutral-900 dark:text-neutral-100 truncate">
            {{ store.currentUser.firstName }} {{ store.currentUser.lastName }}
          </p>
          <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wide bg-emerald-100 text-emerald-700">
            Citoyen
          </span>
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 p-4 space-y-1 overflow-y-auto">
      <button
        v-for="tab in navTabs"
        :key="tab.id"
        :class="[
          'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] transition-all text-left',
          store.activeTab === tab.id
            ? (store.currentUser.role === 'admin' && !store.viewAsCitizen ? 'bg-[#004c46] text-white font-bold shadow-sm' : 'bg-emerald-600 text-white font-semibold shadow-sm')
            : 'text-neutral-600 font-semibold dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800',
        ]"
        @click="store.selectTab(tab.id); mobileMenuOpen = false"
      >
        <component :is="tab.icon" v-if="store.currentUser.role !== 'admin' || store.viewAsCitizen" class="w-4 h-4 shrink-0" />
        {{ tab.label }}
      </button>
    </nav>

    <!-- Footer sidebar -->
    <div class="p-3 border-t border-neutral-200 dark:border-neutral-800 space-y-1">
      <!-- Notifications -->
      <div class="relative">
        <button
          class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all"
          @click="showNotifications = !showNotifications; markAllRead()"
        >
          <Bell class="w-4 h-4" />
          <span>Notifications</span>
          <ClientOnly>
            <span
              v-if="unreadCount > 0"
              class="ml-auto bg-red-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center"
            >
              {{ unreadCount }}
            </span>
          </ClientOnly>
        </button>
        <div
          v-if="showNotifications"
          :class="[
            'absolute bottom-full left-0 right-0 mb-2 rounded-xl border shadow-xl p-3 space-y-2 z-50',
            store.theme === 'dark'
              ? 'bg-neutral-800 border-neutral-700'
              : 'bg-white border-neutral-200',
          ]"
        >
          <div
            v-for="notif in notifications"
            :key="notif.id"
            class="text-xs p-2 rounded-lg"
            :class="{
              'bg-emerald-50 dark:bg-emerald-900/20': notif.type === 'success',
              'bg-amber-50 dark:bg-amber-900/20': notif.type === 'warning',
              'bg-blue-50 dark:bg-blue-900/20': notif.type === 'info',
            }"
          >
            <p class="font-bold text-neutral-800 dark:text-neutral-100">{{ notif.title }}</p>
            <p class="text-neutral-500 text-[11px] mt-0.5">{{ notif.description }}</p>
          </div>
        </div>
      </div>

      <!-- Langue -->
      <button
        class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all"
        @click="store.changeLanguage(store.language === 'fr' ? 'en' : 'fr')"
      >
        <Globe class="w-4 h-4" />
        {{ store.language === 'fr' ? 'English' : 'Français' }}
      </button>

      <!-- Thème -->
      <button
        class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-all"
        @click="store.toggleTheme()"
      >
        <component :is="store.theme === 'dark' ? Sun : Moon" class="w-4 h-4" />
        {{ store.theme === 'dark' ? 'Mode Clair' : 'Mode Sombre' }}
      </button>

      <!-- Preview Citizen View (Admin uniquement) -->
      <button
        v-if="store.currentUser.role === 'admin' && !store.viewAsCitizen"
        class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-all bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 mt-2 mb-1"
        @click="store.viewAsCitizen = true; store.activeTab = 'home_pin'"
      >
        <Eye class="w-4 h-4" />
        Preview Citizen View
      </button>

      <!-- Return to Admin View -->
      <button
        v-if="store.currentUser.role === 'admin' && store.viewAsCitizen"
        class="xl:hidden w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-all mt-2 mb-1 shadow-sm"
        @click="store.viewAsCitizen = false; store.activeTab = 'overview'"
      >
        <Sparkles class="w-4 h-4" />
        Retour Console Admin
      </button>

      <!-- Export Data (Admin uniquement) -->
      <button
        v-if="store.currentUser.role === 'admin' && !store.viewAsCitizen"
        class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-all bg-neutral-200/50 dark:bg-neutral-800/50 border border-neutral-300 dark:border-neutral-700 mb-1"
        @click="exportData"
      >
        <Download class="w-4 h-4" />
        Export Data
      </button>

      <!-- Déconnexion -->
      <button
        class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-all"
        @click="store.logout()"
      >
        <LogOut class="w-4 h-4" />
        {{ store.t.logout }}
      </button>
    </div>
  </aside>

  <!-- Header mobile -->
  <header
    :class="[
      'md:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 border-b',
      store.theme === 'dark'
        ? 'bg-neutral-900 border-neutral-800'
        : 'bg-white border-neutral-200',
    ]"
  >
    <div
      class="flex items-center gap-2 cursor-pointer hover:opacity-85 transition-all select-none"
      @click="store.logout(); mobileMenuOpen = false"
    >
      <div class="w-7 h-7 bg-emerald-600 rounded-lg flex items-center justify-center">
        <MapPin class="w-3.5 h-3.5 text-white" />
      </div>
      <span class="font-display font-extrabold text-emerald-600 text-sm">ADREES</span>
    </div>
    <button
      class="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
      @click="mobileMenuOpen = !mobileMenuOpen"
    >
      <component :is="mobileMenuOpen ? X : Menu" class="w-5 h-5" />
    </button>
  </header>

  <!-- Menu mobile overlay -->
  <Transition name="slide">
    <div
      v-if="mobileMenuOpen"
      :class="[
        'md:hidden fixed top-0 left-0 right-0 bottom-0 z-40 pt-16 p-4',
        store.theme === 'dark' ? 'bg-neutral-900' : 'bg-white',
      ]"
    >
      <nav class="space-y-1">
        <button
          v-for="tab in navTabs"
          :key="tab.id"
          :class="[
            'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all text-left',
            store.activeTab === tab.id
              ? 'bg-emerald-600 text-white'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800',
          ]"
          @click="store.selectTab(tab.id); mobileMenuOpen = false"
        >
          <component :is="tab.icon" class="w-5 h-5 shrink-0" />
          {{ tab.label }}
        </button>

        <button
          v-if="store.currentUser.role === 'admin' && !store.viewAsCitizen"
          class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all text-left"
          @click="store.viewAsCitizen = true; store.activeTab = 'home_pin'; mobileMenuOpen = false"
        >
          <Eye class="w-5 h-5" />
          Preview Citizen View
        </button>

        <button
          v-if="store.currentUser.role === 'admin' && store.viewAsCitizen"
          class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-all text-left shadow-sm"
          @click="store.viewAsCitizen = false; store.activeTab = 'overview'; mobileMenuOpen = false"
        >
          <Sparkles class="w-5 h-5" />
          Retour Console Admin
        </button>
        <button
          class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
          @click="store.logout()"
        >
          <LogOut class="w-5 h-5" />
          {{ store.t.logout }}
        </button>
      </nav>
    </div>
  </Transition>
</template>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.2s ease, opacity 0.2s ease;
}
.slide-enter-from,
.slide-leave-to {
  transform: translateX(-100%);
  opacity: 0;
}
</style>
