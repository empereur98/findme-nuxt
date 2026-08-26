<script setup lang="ts">
import { 
  User as UserIcon, 
  Settings, 
  MapPin, 
  Compass, 
  Calendar, 
  Mail, 
  Phone, 
  Sparkles, 
  Download, 
  ArrowLeft,
  CheckCircle,
  FileCheck,
  Zap,
  Lock,
  Building,
  Pencil
} from 'lucide-vue-next';
import type { Address, Language, Theme, User } from '~/types';
import { EXPORT_HISTORY_MOCK } from '~/utils/data';

const props = defineProps<{
  // On garde les props pour compatibilité mais on privilégiera le store pour la réactivité
  currentUser?: User;
  language?: Language;
  theme?: Theme;
  userAddresses?: Address[];
}>();

const emit = defineEmits<{
  (e: 'triggerPdf', addr: Address): void;
  (e: 'editAddress', addr: Address): void;
}>();

const store = useAppStore()
const t = computed(() => store.t)
const historyList = ref([...EXPORT_HISTORY_MOCK]);

const { generatePdf } = usePdfExport()

const showUpgradeModal = ref(false)
const upgradeFeatureName = ref('')

function triggerUpgrade(feature: string) {
  upgradeFeatureName.value = feature
  showUpgradeModal.value = true
}

function handleUpgrade() {
  showUpgradeModal.value = false
  navigateTo('/dashboard/upgrade')
}

const handlePdfGeneration = async (addr: Address) => {
  if (store.currentUser.plan !== 'pro') {
    triggerUpgrade('Certificat opposable (PDF HD)')
    return
  }
  
  const filename = await generatePdf(addr)
  
  if (filename) {
    const newExp = {
      id: `EXP-${Math.floor(100 + Math.random() * 900)}`,
      name: filename,
      date: "À l'instant",
      size: '~1.2 MB',
    }
    historyList.value = [newExp, ...historyList.value]
    emit('triggerPdf', addr)
    store.addNotification('Succès', 'Document PDF généré avec succès !', 'success')
  } else {
    store.addNotification('Erreur', 'Échec de la génération du PDF. Vérifiez votre connexion.', 'error')
  }
}

const handleAlertHistory = (name: string) => {
  console.log(`Recheck download for ${name}`)
}

const handleEditAddress = (addr: Address) => {
  emit('editAddress', addr)
}
</script>

<template>
  <div class="w-full max-w-5xl mx-auto flex flex-col gap-6 animate-fade-in p-1 md:p-6 text-left">
    
    <!-- Title -->
    <div>
      <h1 class="font-display font-extrabold text-2xl md:text-3xl text-emerald-600 dark:text-emerald-400">
        {{ t.userProfile }}
      </h1>
      <p class="text-sm text-neutral-500 font-sans mt-1">
        {{ t.userProfileSub }}
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
      
      <!-- Personal data panel card matching Amina Profile accurately -->
      <div :class="`col-span-1 md:col-span-2 rounded-xl border p-6 flex flex-col gap-6 relative overflow-hidden transition-colors ${
        theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200'
      }`">
        <div class="absolute top-0 right-0 w-32 h-32 bg-emerald-500 bg-opacity-5 rounded-bl-full pointer-events-none"></div>
        
        <div class="flex justify-between items-start">
          <h2 class="font-display font-extrabold text-lg text-emerald-600 dark:text-emerald-400">
            Informations Personnelles
          </h2>
          <button class="text-neutral-400 hover:text-emerald-500 transition-colors">
            <Settings class="w-5 h-5" />
          </button>
        </div>

        <div class="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
          <div class="relative w-20 h-20 rounded-full overflow-hidden border-2 border-emerald-500 shrink-0 bg-neutral-100 dark:bg-neutral-950">
            <img 
              :src="store.currentUser.avatarUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100'" 
              alt="Amina" 
              class="w-full h-full object-cover"
            />
          </div>
          <div>
            <h3 class="font-display font-extrabold text-xl text-neutral-900 dark:text-neutral-100 leading-tight">
              {{ store.currentUser.firstName }} {{ store.currentUser.lastName }}
            </h3>
            <div class="flex items-center gap-1.5 mt-2">
              <span class="bg-emerald-500 bg-opacity-10 text-emerald-600 dark:text-emerald-400 text-sm font-semibold px-3 py-1 rounded-full flex items-center gap-1.5">
                <CheckCircle class="w-4 h-4 text-emerald-500" />
                {{ t.verifiedCard }}
              </span>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-base mt-2 border-t pt-4 border-neutral-250 dark:border-neutral-800">
          <div class="flex flex-col gap-1">
            <span class="text-sm text-neutral-500 font-medium">{{ t.email }}</span>
            <p class="font-bold flex items-center gap-2 text-neutral-850 dark:text-neutral-200">
              <Mail class="w-4 h-4 text-neutral-400 shrink-0" />
              {{ store.currentUser.email }}
            </p>
          </div>
          
          <div class="flex flex-col gap-1">
            <span class="text-sm text-neutral-500 font-medium">Téléphone</span>
            <p class="font-bold flex items-center gap-2 text-neutral-850 dark:text-neutral-200">
              <Phone class="w-4 h-4 text-neutral-400 shrink-0" />
              {{ store.currentUser.phone || 'Non renseigné' }}
            </p>
          </div>

          <div class="flex flex-col gap-1">
            <span class="text-sm text-neutral-500 font-medium">{{ t.defaultLocation }}</span>
            <p class="font-bold flex items-center gap-2 text-neutral-850 dark:text-neutral-200">
              <MapPin class="w-4 h-4 text-neutral-400 shrink-0" />
              {{ store.currentUser.defaultLocation || 'Non renseigné' }}
            </p>
          </div>

          <div class="flex flex-col gap-1">
            <span class="text-sm text-neutral-500 font-medium">Date d'inscription</span>
            <p class="font-bold flex items-center gap-2 text-neutral-850 dark:text-neutral-200">
              <Calendar class="w-4 h-4 text-neutral-400 shrink-0" />
              {{ store.currentUser.registrationDate || 'Non renseignée' }}
            </p>
          </div>
        </div>
      </div>

      <!-- Subscription pro promotion Card -->
      <div :class="`col-span-1 rounded-xl border p-6 flex flex-col justify-between shadow-sm transition-colors ${
        store.currentUser.plan === 'pro' 
          ? (theme === 'dark' ? 'bg-[#8B3A1C]/10 border-[#8B3A1C]/30 text-white' : 'bg-orange-50 border-orange-200 text-neutral-900')
          : (theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900')
      }`">
        <div class="space-y-4">
          <h2 :class="['font-display font-extrabold text-lg', store.currentUser.plan === 'pro' ? 'text-[#8B3A1C] dark:text-[#E8734A]' : 'text-emerald-600 dark:text-emerald-400']">
            {{ store.currentUser.plan === 'pro' ? 'Abonnement Actif' : 'Subscription Node Plan' }}
          </h2>
          
          <div :class="['p-4 rounded-lg border relative', store.currentUser.plan === 'pro' ? 'bg-white/60 dark:bg-black/20 border-orange-200/50 dark:border-[#8B3A1C]/20' : 'bg-neutral-50 dark:bg-neutral-950 border-neutral-100 dark:border-neutral-800']">
            <div class="flex justify-between items-center mb-1">
              <span :class="['text-sm font-bold uppercase tracking-wider', store.currentUser.plan === 'pro' ? 'text-[#8B3A1C] dark:text-[#E8734A]' : 'text-neutral-500']">
                {{ store.currentUser.plan === 'pro' ? 'Pro Citizen' : 'Free Citizen' }}
              </span>
              <span class="text-xs bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 font-bold px-2 py-1 rounded uppercase">Active</span>
            </div>
            <p class="text-sm font-sans leading-relaxed mt-2" :class="store.currentUser.plan === 'pro' ? 'text-neutral-700 dark:text-neutral-300' : 'text-neutral-500'">
              {{ store.currentUser.plan === 'pro' 
                 ? 'Vous disposez d\'un accès illimité et de la certification de vos adresses.' 
                 : 'Standard citizen account capping addresses creation.' }}
            </p>
            <ClientOnly>
              <div class="mt-4 space-y-1.5 font-sans">
                <div class="flex justify-between text-sm font-semibold text-neutral-500">
                  <span>{{ t.createdCount }}</span>
                  <span :class="['font-bold', store.currentUser.plan === 'pro' ? 'text-[#8B3A1C] dark:text-[#E8734A]' : 'text-emerald-600 dark:text-emerald-400']">
                    {{ store.userAddresses.length }} / {{ store.currentUser.plan === 'pro' ? '∞' : store.currentUser.maxAddresses }}
                  </span>
                </div>
                <div class="w-full bg-neutral-200 dark:bg-neutral-800 h-2 rounded-full overflow-hidden mt-1.5">
                  <div 
                    :class="['h-full rounded-full transition-all', store.currentUser.plan === 'pro' ? 'bg-[#8B3A1C]' : 'bg-emerald-500']" 
                    :style="{ width: store.currentUser.plan === 'pro' ? '100%' : `${(store.userAddresses.length / store.currentUser.maxAddresses) * 100}%` }"
                  >
                  </div>
                </div>
              </div>
              <template #fallback>
                <div class="mt-4 space-y-1.5 font-sans opacity-50">
                  <div class="flex justify-between text-sm font-semibold text-neutral-500">
                    <span>{{ t.createdCount }}</span>
                    <span class="font-bold text-emerald-600 dark:text-emerald-400">...</span>
                  </div>
                  <div class="w-full bg-neutral-200 dark:bg-neutral-800 h-2 rounded-full overflow-hidden mt-1.5">
                    <div class="h-full bg-emerald-500 rounded-full transition-all" style="width: 0%" />
                  </div>
                </div>
              </template>
            </ClientOnly>
          </div>
        </div>

        <button 
          v-if="store.currentUser.plan !== 'pro'"
          @click="navigateTo('/dashboard/upgrade')"
          class="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95 text-sm md:text-base"
        >
          <Zap class="w-4 h-4 fill-white" />
          <span>{{ t.passPro }}</span>
        </button>
      </div>

      <!-- Dynamic certificate printing and address history list -->
      <div :class="`col-span-1 md:col-span-3 rounded-xl border p-6 shadow-sm transition-colors ${
        theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
      }`">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h2 class="font-display font-extrabold text-lg text-emerald-600 dark:text-emerald-400">
              Download Official Geolocation Certificate
            </h2>
            <p class="text-sm text-neutral-500 mt-1 font-sans">
              Generate high quality cadaster PDFs directly from your registered coordinates!
            </p>
          </div>
        </div>

        <ClientOnly>
          <div v-if="store.userAddresses.length === 0" class="p-8 text-center border-2 border-dashed border-neutral-300 dark:border-neutral-800 rounded-lg">
            <Compass class="w-8 h-8 text-neutral-400 mx-auto animate-spin mb-2" />
            <p class="text-sm font-semibold text-neutral-500">No active addresses found. Create one to enable print exports!</p>
          </div>
          <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div v-for="addr in store.userAddresses" :key="addr.id" class="p-4 rounded-xl border bg-neutral-50 dark:bg-neutral-950 flex justify-between items-center gap-4 hover:border-emerald-500 transition-all">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-10 h-10 rounded-lg bg-emerald-500 bg-opacity-10 flex items-center justify-center text-emerald-600 shrink-0">
                  <Building class="w-5 h-5" />
                </div>
                <div class="min-w-0">
                  <h4 class="text-base font-bold text-neutral-900 dark:text-neutral-100 truncate">{{ addr.name }}</h4>
                  <p class="text-xs text-emerald-600 dark:text-emerald-400 font-mono tracking-wider font-semibold truncate">{{ addr.codePlus }}</p>
                  <p class="text-xs text-neutral-500 font-sans truncate">{{ addr.landmark }}, {{ addr.district }}, {{ addr.city }}</p>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <button 
                  v-if="addr.ownerEmail === store.currentUser.email"
                  @click="handleEditAddress(addr)"
                  class="p-2.5 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-emerald-100 dark:hover:bg-emerald-900 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all shadow-sm flex items-center justify-center active:scale-95"
                  title="Modifier l'adresse"
                >
                  <Pencil class="w-4 h-4" />
                </button>
                <button 
                  @click="handlePdfGeneration(addr)"
                  class="p-2.5 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 transition-all shadow-sm flex items-center justify-center active:scale-95"
                  title="Export PDF Document"
                >
                  <Download class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          <template #fallback>
            <div class="p-8 text-center rounded-lg flex justify-center items-center">
              <Compass class="w-8 h-8 text-neutral-400 mx-auto animate-spin mb-2" />
            </div>
          </template>
        </ClientOnly>
      </div>

      <!-- Historical pdf download ledger log section -->
      <div :class="`col-span-1 md:col-span-3 rounded-xl border p-6 shadow-sm transition-colors ${
        theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
      }`">
        <div class="flex justify-between items-center mb-4">
          <h2 class="font-display font-extrabold text-lg text-emerald-600 dark:text-emerald-400">{{ t.pdfHistoryTitle }}</h2>
          <span class="text-sm text-neutral-500 font-sans">Citizens ledger</span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse font-sans">
            <thead>
              <tr class="border-b border-neutral-200 dark:border-neutral-800 text-sm text-neutral-400 font-bold uppercase tracking-wider">
                <th class="py-3 font-semibold">{{ t.docName }}</th>
                <th class="py-3 font-semibold">Date</th>
                <th class="py-3 font-semibold">{{ t.docSize }}</th>
                <th class="py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody class="text-sm md:text-base text-neutral-600 dark:text-neutral-350 divide-y divide-neutral-100 dark:divide-neutral-800">
              <tr v-for="item in historyList" :key="item.id" class="hover:bg-neutral-100 dark:hover:bg-neutral-850/50 transition-colors">
                <td class="py-3">
                  <div class="flex items-center gap-2">
                    <FileCheck class="w-4 h-4 text-emerald-500 shrink-0" />
                    <span class="font-semibold text-neutral-850 dark:text-neutral-200">{{ item.name }}</span>
                  </div>
                </td>
                <td class="py-3 text-neutral-402">{{ item.date }}</td>
                <td class="py-3 text-neutral-402">{{ item.size }}</td>
                <td class="py-3 text-right">
                  <button 
                    @click="handleAlertHistory(item.name)"
                    class="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 p-1 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800"
                  >
                    <Download class="w-4 h-4" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>

    <!-- Modale Upgrade Pro -->
    <ProUpgradeModal
      :show="showUpgradeModal"
      :feature-name="upgradeFeatureName"
      @cancel="showUpgradeModal = false"
      @upgrade="handleUpgrade"
    />

  </div>
</template>
