<script setup lang="ts">
import {
  ArrowLeft,
  Share2,
  FileText,
  MapPin,
  Camera,
  Copy,
  User,
  ShieldCheck,
  ImageIcon,
  CheckCircle,
  PlusCircle,
  Trash2,
  QrCode,
  MessageCircle
} from 'lucide-vue-next'
import { computed } from 'vue'

const store = useAppStore()
const { generatePdf } = usePdfExport()
const address = computed(() => store.selectedAddress)

const showDeleteModal = ref(false)

function goBack() {
  store.selectedAddress = null
  store.selectTab('home_pin')
}

function handleDelete() {
  showDeleteModal.value = true
}

function executeDelete() {
  if (address.value) {
    store.deleteAddress(address.value.id)
    store.selectedAddress = null
    store.selectTab('home_pin')
  }
  showDeleteModal.value = false
}

const showUpgradeModal = ref(false)
const upgradeFeatureName = ref('')

function triggerUpgrade(feature: string) {
  if (store.currentUser.plan === 'pro') {
    // If Pro, allow action. For PDF, we could trigger a toast or navigate.
    store.addNotification('Succès', `${feature} en cours de traitement.`, 'success')
    return
  }
  upgradeFeatureName.value = feature
  showUpgradeModal.value = true
}

async function handleExportPdf() {
  if (store.currentUser.plan !== 'pro') {
    triggerUpgrade('Certificat opposable (PDF HD)')
    return
  }
  if (address.value) {
    store.addNotification('Génération', 'Préparation du document PDF en cours...', 'info')
    const filename = await generatePdf(address.value)
    if (filename) {
      store.addNotification('Succès', 'Document PDF généré avec succès !', 'success')
    } else {
      store.addNotification('Erreur', 'Échec de la génération du PDF. Vérifiez votre connexion.', 'error')
    }
  }
}

function handleUpgrade() {
  showUpgradeModal.value = false
  store.selectTab('upgrade')
}

const mapIframeUrl = computed(() => {
  if (!address.value) return ''
  const lat = address.value.gps.lat
  const lng = address.value.gps.lng
  return `https://maps.google.com/maps?q=${lat},${lng}&t=&z=16&ie=UTF8&iwloc=&output=embed`
})

const getInitials = (firstName: string, lastName: string) => {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

const whatsappUrl = computed(() => {
  if (!address.value) return ''
  const text = `Voici mon adresse ADREES : ${address.value.name}\n📍 Repère : ${address.value.landmark || address.value.district}\n🔖 Code Plus : ${address.value.codePlus}\n🗺️ GPS : ${mapIframeUrl.value.replace('&output=embed', '')}\n🌐 Lien : https://findme.africa/go/${address.value.codePlus}`
  return `https://wa.me/?text=${encodeURIComponent(text)}`
})
</script>

<template>
  <div v-if="address" class="flex flex-col gap-6 animate-fade-in font-sans max-w-6xl mx-auto w-full">
    
    <!-- Navigation de retour -->
    <div>
      <button 
        @click="goBack" 
        class="flex items-center gap-2 text-emerald-700 hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300 font-semibold text-sm transition-colors w-fit"
      >
        <ArrowLeft class="w-4 h-4" />
        Retour à Mes Adresses
      </button>
    </div>

    <!-- En-tête : Titre et Actions -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
      <div>
        <h1 class="font-display font-extrabold text-3xl md:text-4xl text-neutral-900 dark:text-white leading-tight mb-2">
          {{ address.name }}
        </h1>
        <div class="flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400 text-sm">
          <MapPin class="w-4 h-4 text-emerald-600" />
          <span>Quartier {{ address.district }}, {{ address.city }}, {{ address.country }}</span>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-3 w-full md:w-auto">
        <button 
          v-if="store.currentUser.email === address.ownerEmail"
          @click="handleDelete"
          class="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border-2 border-red-200 text-red-600 dark:text-red-400 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-900/30 font-semibold text-sm transition-all"
        >
          <Trash2 class="w-4 h-4" />
          {{ store.language === 'fr' ? 'Supprimer' : 'Delete' }}
        </button>
        <a 
          :href="whatsappUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border-2 border-emerald-600 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 font-semibold text-sm transition-all"
        >
          <MessageCircle class="w-4 h-4" />
          WhatsApp
        </a>
        <button 
          @click="handleExportPdf"
          class="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 font-semibold text-sm shadow-sm transition-all"
        >
          <FileText class="w-4 h-4" />
          Exporter PDF
        </button>
        <button 
          @click="triggerUpgrade('Badge Adresse Vérifiée')"
          class="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#8B3A1C] hover:bg-[#6e2e16] text-white font-semibold text-sm shadow-sm transition-all"
        >
          <ShieldCheck class="w-4 h-4" />
          Badge Vérifié
        </button>
      </div>
    </div>

    <!-- Section Principale : Carte & Infos Clés -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <!-- Carte (Gauche, plus large) -->
      <div class="lg:col-span-2 relative h-[400px] md:h-[450px] rounded-2xl overflow-hidden shadow-sm border border-neutral-200 dark:border-neutral-800 bg-neutral-100">
        <!-- Iframe Map -->
        <iframe 
          :src="mapIframeUrl" 
          width="100%" 
          height="100%" 
          style="border:0;" 
          allowfullscreen="false" 
          loading="lazy" 
          referrerpolicy="no-referrer-when-downgrade"
          class="absolute inset-0 pointer-events-auto z-0 filter dark:invert dark:hue-rotate-180 dark:opacity-80"
        ></iframe>
        
        <!-- Pilule Coordonnées (Overlay) -->
        <div class="absolute top-4 left-4 z-10 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-sm rounded-full px-4 py-2.5 shadow-md flex items-center gap-2 border border-neutral-100 dark:border-neutral-800">
          <MapPin class="w-4 h-4 text-emerald-600" />
          <span class="font-mono text-sm font-bold text-neutral-800 dark:text-neutral-200">
            {{ address.gps.lat.toFixed(4) }}° N, {{ Math.abs(address.gps.lng).toFixed(4) }}° W
          </span>
        </div>
      </div>

      <!-- Colonne Droite : Façade & Code Plus -->
      <div class="flex flex-col gap-6">
        
        <!-- Façade -->
        <div class="relative h-[220px] md:h-[260px] lg:flex-1 rounded-2xl overflow-hidden shadow-sm border border-neutral-200 dark:border-neutral-800 bg-neutral-200 group">
          <NuxtImg 
            v-if="address.imageFacade"
            :src="address.imageFacade" 
            format="webp"
            alt="Façade" 
            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div v-else class="w-full h-full flex items-center justify-center bg-neutral-100 dark:bg-neutral-800">
            <Camera class="w-8 h-8 text-neutral-300" />
          </div>
          <div class="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md rounded-lg px-3 py-1.5 flex items-center gap-1.5 text-white">
            <Camera class="w-3.5 h-3.5" />
            <span class="text-xs font-semibold tracking-wide">Façade Principale</span>
          </div>
        </div>

        <!-- Code Plus -->
        <div class="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-sm flex flex-col items-center justify-center text-center gap-3">
          <span class="text-xs font-bold uppercase tracking-widest text-neutral-400">Code Plus</span>
          <div class="bg-emerald-100 dark:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-800 w-full rounded-xl py-4">
            <span class="font-mono text-4xl font-extrabold text-emerald-700 dark:text-emerald-400 tracking-wider">
              {{ address.codePlus }}
            </span>
          </div>
          <button 
            @click="store.copyCode(address.codePlus)"
            class="flex items-center gap-1.5 text-sm font-semibold text-neutral-500 hover:text-emerald-600 transition-colors mt-1"
          >
            <Copy class="w-4 h-4" />
            Copier
          </button>
        </div>

        <!-- QR Code Officiel -->
        <div class="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-sm flex flex-col items-center justify-center text-center gap-3 relative overflow-hidden">
          <span class="text-xs font-bold uppercase tracking-widest text-neutral-400">QR Code</span>
          
          <div v-if="store.currentUser.plan === 'pro'" class="p-2 bg-white rounded-xl shadow-sm border border-neutral-100 mt-2">
            <img 
              :src="`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://findme.africa/go/${address.codePlus}`" 
              alt="QR Code" 
              class="w-32 h-32 object-contain"
            />
          </div>
          
          <div v-else class="relative w-full flex flex-col items-center mt-2 group cursor-pointer" @click="triggerUpgrade('QR Code Interactif')">
            <div class="p-2 bg-white rounded-xl shadow-sm border border-neutral-100 blur-sm opacity-40 transition-all group-hover:blur-md">
              <img 
                :src="`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://findme.africa/go/${address.codePlus}`" 
                alt="QR Code Blurred" 
                class="w-32 h-32 object-contain"
              />
            </div>
            <!-- Overlay PRO -->
            <div class="absolute inset-0 flex flex-col items-center justify-center">
              <div class="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center text-white shadow-lg mb-2">
                <QrCode class="w-5 h-5" />
              </div>
              <span class="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full shadow-sm tracking-wide">DÉBLOQUER PRO</span>
            </div>
          </div>
        </div>

      </div>
    </div>

    <!-- Section du bas : 3 Cartes (Propriétaire, Statut, Historique) -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 pb-8">
      
      <!-- Carte Propriétaire -->
      <div class="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-sm flex flex-col justify-between">
        <div class="flex items-center gap-2 text-neutral-900 dark:text-white font-bold text-lg mb-4">
          <User class="w-5 h-5 text-emerald-600" />
          Propriétaire
        </div>
        
        <div class="flex items-center gap-4 mb-6">
          <div class="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-lg shrink-0">
            {{ getInitials(store.currentUser.firstName, store.currentUser.lastName) }}
          </div>
          <div>
            <div class="font-bold text-neutral-900 dark:text-white">{{ store.currentUser.firstName }} {{ store.currentUser.lastName }}</div>
            <div class="text-xs text-neutral-500">Résident Principal</div>
          </div>
        </div>

        <div class="space-y-3 pt-4 border-t border-neutral-100 dark:border-neutral-800 text-sm">
          <div class="flex justify-between">
            <span class="text-neutral-500">Contact:</span>
            <span class="font-semibold text-neutral-800 dark:text-neutral-200">+221 77 XXX XX XX</span>
          </div>
          <div class="flex justify-between">
            <span class="text-neutral-500">Type:</span>
            <span class="font-semibold text-neutral-800 dark:text-neutral-200">{{ address.type }}</span>
          </div>
        </div>
      </div>

      <!-- Carte Statut -->
      <div class="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
        <ShieldCheck class="absolute -right-6 -bottom-6 w-32 h-32 text-neutral-100 dark:text-neutral-800/50 pointer-events-none" />
        
        <div>
          <div class="flex items-center gap-2 text-neutral-900 dark:text-white font-bold text-lg mb-4">
            <ShieldCheck class="w-5 h-5 text-emerald-600" />
            Statut
          </div>
          
          <div class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 font-bold text-sm mb-4">
            <CheckCircle class="w-4 h-4" />
            {{ address.status }}
          </div>
          
          <p class="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed mb-6">
            Cette adresse a été confirmée physiquement par nos agents et liée à l'identité du propriétaire.
          </p>
        </div>

        <div class="flex items-center gap-1.5 text-xs text-neutral-400 pt-4 border-t border-neutral-100 dark:border-neutral-800">
          <CheckCircle class="w-3.5 h-3.5" />
          Dernière vérification: {{ address.date }}
        </div>
      </div>

      <!-- Carte Historique Récent -->
      <div class="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-sm">
        <div class="flex items-center gap-2 text-neutral-900 dark:text-white font-bold text-lg mb-6">
          <PlusCircle class="w-5 h-5 text-emerald-600" />
          Historique Récent
        </div>
        
        <div class="relative border-l-2 border-neutral-200 dark:border-neutral-800 ml-3 space-y-6">
          
          <!-- Item 1 -->
          <div class="relative pl-6">
            <div class="absolute -left-[9px] top-0.5 w-4 h-4 rounded-full bg-emerald-600 border-2 border-white dark:border-neutral-900"></div>
            <div class="font-bold text-sm text-neutral-800 dark:text-neutral-200 mb-0.5">Mise à jour photo</div>
            <div class="text-xs text-neutral-400">Il y a 2 semaines</div>
          </div>
          
          <!-- Item 2 -->
          <div class="relative pl-6">
            <div class="absolute -left-[9px] top-0.5 w-4 h-4 rounded-full bg-neutral-300 dark:bg-neutral-600 border-2 border-white dark:border-neutral-900"></div>
            <div class="font-bold text-sm text-neutral-800 dark:text-neutral-200 mb-0.5">Vérification complétée</div>
            <div class="text-xs text-neutral-400">{{ address.date }}</div>
          </div>
          
          <!-- Item 3 -->
          <div class="relative pl-6">
            <div class="absolute -left-[9px] top-0.5 w-4 h-4 rounded-full bg-neutral-300 dark:bg-neutral-600 border-2 border-white dark:border-neutral-900"></div>
            <div class="font-bold text-sm text-neutral-800 dark:text-neutral-200 mb-0.5">Adresse créée</div>
            <div class="text-xs text-neutral-400">{{ address.date }}</div>
          </div>
          
        </div>
      </div>

    </div>

    <!-- Modale de confirmation de suppression -->
    <DeleteConfirmModal 
      :show="showDeleteModal" 
      @confirm="executeDelete" 
      @cancel="showDeleteModal = false" 
    />

    <!-- Modale Upgrade Pro -->
    <ProUpgradeModal
      :show="showUpgradeModal"
      :feature-name="upgradeFeatureName"
      @cancel="showUpgradeModal = false"
      @upgrade="handleUpgrade"
    />

  </div>
</template>
