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

const pdfMake = usePDFMake()

const showUpgradeModal = ref(false)
const upgradeFeatureName = ref('')

function triggerUpgrade(feature: string) {
  upgradeFeatureName.value = feature
  showUpgradeModal.value = true
}

function handleUpgrade() {
  showUpgradeModal.value = false
  store.selectTab('upgrade')
}

const handlePdfGeneration = async (addr: Address) => {
  if (store.currentUser.plan !== 'pro') {
    triggerUpgrade('Certificat opposable (PDF HD)')
    return
  }
  
  try {
    if (!pdfMake) {
      console.error('pdfMake is not available (server-side render context).')
      return
    }

    let base64Image = null
    if (addr.imageFacade) {
      try {
        base64Image = await new Promise((resolve) => {
          const img = new Image()
          img.crossOrigin = 'Anonymous'
          img.onload = () => {
            const canvas = document.createElement('canvas')
            canvas.width = img.width
            canvas.height = img.height
            const ctx = canvas.getContext('2d')
            if (ctx) {
              ctx.drawImage(img, 0, 0)
              resolve(canvas.toDataURL('image/jpeg'))
            } else {
              resolve(null)
            }
          }
          img.onerror = () => resolve(null)
          img.src = addr.imageFacade as string
        })
      } catch (err) {
        console.warn('Failed to load imageFacade for PDF', err)
      }
    }

    const docDefinition: any = {
      pageSize: 'A4' as const,
      pageMargins: [40, 50, 40, 60] as [number, number, number, number],

      // ── Header repeated on each page ─────────────────────────────
      header: {
        columns: [
          {
            text: 'ADREES findMe',
            style: 'headerTitle',
            margin: [40, 20, 0, 0] as [number, number, number, number],
          },
          {
            text: `Certificat Officiel · ${new Date().toLocaleDateString('fr-FR')}`,
            style: 'headerDate',
            alignment: 'right' as const,
            margin: [0, 20, 40, 0] as [number, number, number, number],
          },
        ],
      },

      // ── Footer repeated on each page ─────────────────────────────
      footer: (_currentPage: number, _pageCount: number) => ({
        text: 'DOCUMENT OFFICIEL ADREES – GEOLINK AFRICA NODE · Secure digital addressing · verification compliant',
        style: 'footerText',
        alignment: 'center' as const,
        margin: [40, 10, 40, 0] as [number, number, number, number],
      }),

      content: [
        // ── Titre principal ────────────────────────────────────────
        {
          text: 'CERTIFICAT D\'ADRESSAGE NUMÉRIQUE OFFICIEL',
          style: 'mainTitle',
          alignment: 'center' as const,
        },
        {
          text: 'Official Digital Geolocation Address Certificate',
          style: 'subTitle',
          alignment: 'center' as const,
        },
        {
          text: `Réf. : findMe-${addr.id}-${Date.now().toString().slice(-4)}`,
          style: 'docRef',
          alignment: 'center' as const,
          margin: [0, 4, 0, 20] as [number, number, number, number],
        },

        // ── Séparateur ────────────────────────────────────────────
        { canvas: [{ type: 'line' as const, x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 2, lineColor: '#059669' }] },
        { text: ' ', margin: [0, 8, 0, 8] as [number, number, number, number] },

        // ── Code Plus mis en valeur ───────────────────────────────
        {
          columns: [
            {
              width: '*',
              stack: [
                { text: 'CODE LOCALISATEUR (CODE PLUS)', style: 'sectionLabel' },
                { text: addr.codePlus, style: 'codePlus' },
                { text: 'Scanner le QR code pour la navigation en temps réel', fontSize: 8, color: '#6B7280', margin: [0, 10, 0, 0] },
              ],
            },
            {
              width: 100,
              qr: `https://findme.africa/go/${addr.codePlus}`, 
              fit: 80,
              alignment: 'right'
            },
            {
              width: 'auto',
              stack: [
                { text: 'STATUT', style: 'sectionLabel', alignment: 'right' },
                {
                  text: addr.status || 'Vérifié',
                  style: addr.status === 'Vérifié' ? 'statusVerified' : 'statusPending',
                  alignment: 'right',
                },
              ],
            },
          ],
          margin: [0, 0, 0, 16],
        },

        // ── Section : Identification de l'adresse ─────────────────
        { text: "IDENTIFICATION DE L'ADRESSE", style: 'sectionTitle' },
        {
          table: {
            widths: [160, '*'] as [number, string],
            body: [
              [{ text: 'Nom / Libellé', style: 'tableLabel' }, { text: addr.name || 'N/A', style: 'tableValue' }],
              [{ text: 'Usage sectoriel', style: 'tableLabel' }, { text: addr.type || 'N/A', style: 'tableValue' }],
              [{ text: 'Pays / Ville', style: 'tableLabel' }, { text: `${addr.city}, ${addr.country.toUpperCase()}`, style: 'tableValue' }],
              [{ text: 'Quartier / Rue / Numéro', style: 'tableLabel' }, { text: `${addr.number}, ${addr.street}, ${addr.district}`, style: 'tableValue' }],
              ...(addr.zip ? [[{ text: 'Code Postal', style: 'tableLabel' }, { text: addr.zip, style: 'tableValue' }]] : []),
              [{ text: 'Latitude GPS', style: 'tableLabel' }, { text: String(addr.gps.lat), style: 'tableValue' }],
              [{ text: 'Longitude GPS', style: 'tableLabel' }, { text: String(addr.gps.lng), style: 'tableValue' }],
            ],
          },
          layout: 'lightHorizontalLines' as const,
          margin: [0, 6, 0, 20] as [number, number, number, number],
        },

        ...(base64Image ? [
          { text: 'FAÇADE DU BÂTIMENT / REPRÉSENTATION', style: 'sectionTitle' },
          {
            image: base64Image,
            width: 300,
            alignment: 'center' as const,
            margin: [0, 6, 0, 20] as [number, number, number, number],
          }
        ] : []),

        // ── Section : Titulaire & Certification ───────────────────
        { text: 'AUTHENTIFICATION & CERTIFICATION', style: 'sectionTitle' },
        {
          table: {
            widths: [160, '*'] as [number, string],
            body: [
              [{ text: 'Bénéficiaire', style: 'tableLabel' }, { text: addr.ownerName || 'N/A', style: 'tableValue' }],
              [{ text: 'Email', style: 'tableLabel' }, { text: addr.ownerEmail || 'N/A', style: 'tableValue' }],
              [{ text: "Date d'émission", style: 'tableLabel' }, { text: addr.date || new Date().toISOString().split('T')[0], style: 'tableValue' }],
            ],
          },
          layout: 'lightHorizontalLines' as const,
          margin: [0, 6, 0, 0] as [number, number, number, number],
        },
      ],

      // ── Styles ────────────────────────────────────────────────────
      styles: {
        headerTitle: { fontSize: 10, bold: true, color: '#059669' },
        headerDate:  { fontSize: 8,  color: '#6B7280' },
        footerText:  { fontSize: 7,  color: '#9CA3AF' },
        mainTitle:   { fontSize: 18, bold: true, color: '#059669', margin: [0, 0, 0, 4] as [number, number, number, number] },
        subTitle:    { fontSize: 10, color: '#374151', margin: [0, 0, 0, 4] as [number, number, number, number] },
        docRef:      { fontSize: 8,  color: '#9CA3AF', italics: true },
        sectionTitle:{ fontSize: 12, bold: true, color: '#111827', margin: [0, 0, 0, 4] as [number, number, number, number] },
        sectionLabel:{ fontSize: 8,  bold: true, color: '#6B7280', margin: [0, 0, 0, 2] as [number, number, number, number] },
        codePlus:    { fontSize: 22, bold: true, color: '#047857', margin: [0, 2, 0, 0] as [number, number, number, number] },
        statusVerified:{ fontSize: 12, bold: true, color: '#059669' },
        statusPending: { fontSize: 12, bold: true, color: '#D97706' },
        tableLabel:  { fontSize: 9,  bold: true, color: '#374151', fillColor: '#F9FAFB' },
        tableValue:  { fontSize: 9,  color: '#111827' },
      },

      defaultStyle: { font: 'Roboto' },
    }

    const filename = `ADREES_Certificat_${addr.name.replace(/\s+/g, '_')}.pdf`
    pdfMake.createPdf(docDefinition).download(filename)

    // Register export in the history ledger
    const newExp = {
      id: `EXP-${Math.floor(100 + Math.random() * 900)}`,
      name: filename,
      date: "À l'instant",
      size: '~1.2 MB',
    }
    historyList.value = [newExp, ...historyList.value]
    emit('triggerPdf', addr)
  } catch (err) {
    console.error('PDF generation failure', err)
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
            <div class="flex items-center gap-1.5 mt-1">
              <span class="bg-emerald-500 bg-opacity-10 text-emerald-600 dark:text-emerald-400 text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <CheckCircle class="w-3.5 h-3.5 text-emerald-500" />
                {{ t.verifiedCard }}
              </span>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mt-2 border-t pt-4 border-neutral-250 dark:border-neutral-800">
          <div class="flex flex-col gap-1">
            <span class="text-xs text-neutral-400 font-medium">{{ t.email }}</span>
            <p class="font-bold flex items-center gap-1.5 text-neutral-850 dark:text-neutral-200">
              <Mail class="w-4 h-4 text-neutral-400 shrink-0" />
              {{ store.currentUser.email }}
            </p>
          </div>
          
          <div class="flex flex-col gap-1">
            <span class="text-xs text-neutral-400 font-medium">Téléphone</span>
            <p class="font-bold flex items-center gap-1.5 text-neutral-850 dark:text-neutral-200">
              <Phone class="w-4 h-4 text-neutral-400 shrink-0" />
              {{ store.currentUser.phone || 'Non renseigné' }}
            </p>
          </div>

          <div class="flex flex-col gap-1">
            <span class="text-xs text-neutral-400 font-medium">{{ t.defaultLocation }}</span>
            <p class="font-bold flex items-center gap-1.5 text-neutral-850 dark:text-neutral-200">
              <MapPin class="w-4 h-4 text-neutral-400 shrink-0" />
              {{ store.currentUser.defaultLocation || 'Non renseigné' }}
            </p>
          </div>

          <div class="flex flex-col gap-1">
            <span class="text-xs text-neutral-400 font-medium">Date d'inscription</span>
            <p class="font-bold flex items-center gap-1.5 text-neutral-850 dark:text-neutral-200">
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
              <span :class="['text-xs font-bold uppercase tracking-wider', store.currentUser.plan === 'pro' ? 'text-[#8B3A1C] dark:text-[#E8734A]' : 'text-neutral-400']">
                {{ store.currentUser.plan === 'pro' ? 'Pro Citizen' : 'Free Citizen' }}
              </span>
              <span class="text-[10px] bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 font-bold px-1.5 py-0.5 rounded uppercase">Active</span>
            </div>
            <p class="text-xs font-sans leading-relaxed mt-2" :class="store.currentUser.plan === 'pro' ? 'text-neutral-700 dark:text-neutral-300' : 'text-neutral-500'">
              {{ store.currentUser.plan === 'pro' 
                 ? 'Vous disposez d\'un accès illimité et de la certification de vos adresses.' 
                 : 'Standard citizen account capping addresses creation.' }}
            </p>
            <ClientOnly>
              <div class="mt-4 space-y-1.5 font-sans">
                <div class="flex justify-between text-xs font-semibold text-neutral-500">
                  <span>{{ t.createdCount }}</span>
                  <span :class="['font-bold', store.currentUser.plan === 'pro' ? 'text-[#8B3A1C] dark:text-[#E8734A]' : 'text-emerald-600 dark:text-emerald-400']">
                    {{ store.userAddresses.length }} / {{ store.currentUser.plan === 'pro' ? '∞' : store.currentUser.maxAddresses }}
                  </span>
                </div>
                <div class="w-full bg-neutral-200 dark:bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                  <div 
                    :class="['h-full rounded-full transition-all', store.currentUser.plan === 'pro' ? 'bg-[#8B3A1C]' : 'bg-emerald-500']" 
                    :style="{ width: store.currentUser.plan === 'pro' ? '100%' : `${(store.userAddresses.length / store.currentUser.maxAddresses) * 100}%` }"
                  />
                </div>
              </div>
              <template #fallback>
                <div class="mt-4 space-y-1.5 font-sans opacity-50">
                  <div class="flex justify-between text-xs font-semibold text-neutral-500">
                    <span>{{ t.createdCount }}</span>
                    <span class="font-bold text-emerald-600 dark:text-emerald-400">...</span>
                  </div>
                  <div class="w-full bg-neutral-200 dark:bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                    <div class="h-full bg-emerald-500 rounded-full transition-all" style="width: 0%" />
                  </div>
                </div>
              </template>
            </ClientOnly>
          </div>
        </div>

        <button 
          v-if="store.currentUser.plan !== 'pro'"
          @click="store.selectTab('upgrade')"
          class="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95 text-xs md:text-sm"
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
            <p class="text-xs text-neutral-500 mt-0.5 font-sans">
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
                  <h4 class="text-sm font-bold text-neutral-900 dark:text-neutral-100 truncate">{{ addr.name }}</h4>
                  <p class="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono tracking-wider font-semibold truncate">{{ addr.codePlus }}</p>
                  <p class="text-[10px] text-neutral-405 font-sans truncate">{{ addr.number }}, {{ addr.street }}, {{ addr.city }}</p>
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
          <span class="text-xs text-neutral-500 font-sans">Citizens ledger</span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse font-sans">
            <thead>
              <tr class="border-b border-neutral-200 dark:border-neutral-800 text-xs text-neutral-400 font-bold uppercase tracking-wider">
                <th class="py-3 font-semibold">{{ t.docName }}</th>
                <th class="py-3 font-semibold">Date</th>
                <th class="py-3 font-semibold">{{ t.docSize }}</th>
                <th class="py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody class="text-xs md:text-sm text-neutral-600 dark:text-neutral-350 divide-y divide-neutral-100 dark:divide-neutral-800">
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
