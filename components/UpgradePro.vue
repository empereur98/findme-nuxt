<script setup lang="ts">
import { 
  ArrowLeft, 
  ShieldCheck, 
  FileText, 
  BadgeCheck, 
  QrCode, 
  BellRing, 
  CheckCircle,
  ArrowRight
} from 'lucide-vue-next'

const props = defineProps<{
  language: 'fr' | 'en'
  theme: 'light' | 'dark'
}>()

const store = useAppStore()

const features = [
  {
    icon: FileText,
    title: "Certificat d'adresse opposable",
    description: "Obtenez un certificat officiel reconnu par les banques et les administrations publiques, facilitant l'ouverture de comptes et les démarches légales."
  },
  {
    icon: BadgeCheck,
    title: "Badge Adresse Vérifiée",
    description: "Affichez un badge de confiance sur votre profil numérique pour prouver l'authenticité de votre localisation à vos partenaires et clients."
  },
  {
    icon: QrCode,
    title: "QR Code Physique",
    description: "Générez un QR code personnalisé et imprimable à apposer sur votre portail ou porte pour faciliter les livraisons et visites."
  },
  {
    icon: BellRing,
    title: "Alertes de Scan en temps réel",
    description: "Soyez notifié instantanément sur votre appareil dès que quelqu'un scanne votre QR code d'adresse, augmentant votre sécurité."
  }
]
</script>

<template>
  <div class="flex flex-col gap-8 animate-fade-in text-left font-sans w-full relative">
    
    <!-- Pattern Background (subtle) -->
    <div class="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05]" 
         style="background-image: radial-gradient(#000 2px, transparent 2px); background-size: 24px 24px;">
    </div>

    <!-- Top Bar -->
    <div class="flex justify-between items-center pb-4 border-b border-neutral-200 dark:border-neutral-800 relative z-10">
      <button 
        @click="navigateTo('/dashboard/settings')" 
        class="flex items-center gap-2 text-sm font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft class="w-4 h-4" />
        Retour à la facturation
      </button>
      <div class="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-100 dark:bg-neutral-800/50 rounded-full text-sm font-medium text-neutral-500 dark:text-neutral-400">
        <ShieldCheck class="w-4 h-4" />
        Paiement Sécurisé
      </div>
    </div>

    <!-- Hero Title -->
    <div class="text-center max-w-3xl mx-auto mt-4 relative z-10">
      <h1 class="font-display font-extrabold text-3xl md:text-5xl text-neutral-900 dark:text-white leading-tight mb-4">
        Passez à la vitesse supérieure <br class="hidden md:block" />
        avec <span class="text-[#004c46] dark:text-emerald-500">ADREES Pro</span>
      </h1>
      <p class="text-neutral-600 dark:text-neutral-400 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
        Débloquez des fonctionnalités institutionnelles pour sécuriser votre identité géographique et simplifier vos démarches administratives.
      </p>
    </div>

    <!-- Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-5 gap-8 mt-4 relative z-10">
      
      <!-- Left Column: Features -->
      <div class="lg:col-span-3 flex flex-col gap-4">
        <div 
          v-for="(feat, idx) in features" 
          :key="idx"
          :class="[
            'flex gap-4 p-5 rounded-2xl border transition-colors',
            theme === 'dark' ? 'bg-neutral-900/80 border-neutral-800' : 'bg-white border-neutral-200 shadow-sm'
          ]"
        >
          <div class="shrink-0 w-10 h-10 rounded-full bg-[#004c46]/10 dark:bg-emerald-900/30 flex items-center justify-center">
            <component :is="feat.icon" class="w-5 h-5 text-[#004c46] dark:text-emerald-400" />
          </div>
          <div>
            <h3 class="font-bold text-neutral-900 dark:text-white mb-1.5">
              {{ feat.title }}
            </h3>
            <p class="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
              {{ feat.description }}
            </p>
          </div>
        </div>
      </div>

      <!-- Right Column: Pricing Card -->
      <div class="lg:col-span-2">
        <div 
          :class="[
            'rounded-2xl border overflow-hidden transition-colors flex flex-col h-full',
            theme === 'dark' ? 'bg-neutral-900/80 border-emerald-900/50 shadow-2xl shadow-emerald-900/20' : 'bg-[#fcfafa] border-[#004c46]/20 shadow-xl shadow-[#004c46]/5'
          ]"
        >
          <div class="bg-[#004c46] py-2.5 text-center">
            <span class="text-white text-sm font-bold uppercase tracking-wider">Choix Recommandé</span>
          </div>
          
          <div class="p-6 md:p-8 flex flex-col flex-1">
            <h2 class="text-2xl font-display font-bold text-neutral-900 dark:text-white mb-2">
              Plan Pro
            </h2>
            <p class="text-sm text-neutral-500 dark:text-neutral-400 mb-6">
              L'expérience complète pour une identité géographique certifiée.
            </p>
            
            <div class="mb-8 flex items-baseline gap-1">
              <span class="font-display font-extrabold text-4xl md:text-5xl text-neutral-900 dark:text-white">2500</span>
              <span class="font-display font-bold text-xl text-neutral-900 dark:text-white">FCFA</span>
              <span class="text-sm text-neutral-500 dark:text-neutral-400">/mois</span>
            </div>

            <ul class="space-y-4 mb-8 flex-1">
              <li class="flex items-start gap-3 text-sm text-neutral-700 dark:text-neutral-300">
                <CheckCircle class="w-4 h-4 text-[#004c46] dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>Tous les avantages du plan Gratuit</span>
              </li>
              <li class="flex items-start gap-3 text-sm text-neutral-700 dark:text-neutral-300">
                <CheckCircle class="w-4 h-4 text-[#004c46] dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>Certificat opposable illimité</span>
              </li>
              <li class="flex items-start gap-3 text-sm text-neutral-700 dark:text-neutral-300">
                <CheckCircle class="w-4 h-4 text-[#004c46] dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>Support prioritaire 24/7</span>
              </li>
            </ul>

            <button 
              @click="navigateTo('/dashboard/checkout')"
              class="w-full bg-[#004c46] hover:bg-[#003a35] dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 mb-4 group"
            >
              Confirmer la mise à niveau
              <ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <p class="text-xs text-center text-neutral-400 dark:text-neutral-500 leading-tight mt-4">
              Annulation possible à tout moment. Aucun frais caché.
            </p>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>
