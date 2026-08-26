<script setup lang="ts">
import { 
  MapPin, 
  ChevronRight, 
  Award, 
  Compass, 
  FileEdit, 
  Share2, 
  Star, 
  Smartphone, 
  CheckCircle,
  Menu,
  X,
  Twitter,
  Linkedin,
  Facebook,
  Instagram,
  Mail,
  Phone,
  ArrowRight,
  Loader2,
  Send
} from 'lucide-vue-next';
import type { Language, Theme } from '~/types'
const props = defineProps<{
  language: Language;
  theme: Theme;
}>();

const emit = defineEmits<{
  (e: 'setAuthPage', page: 'signin' | 'signup'): void;
  (e: 'enterApp'): void;
}>();

const store = useAppStore()
const t = computed(() => store.t)
const mobileMenuOpen = ref(false)

function closeMobileMenu() {
  mobileMenuOpen.value = false
}

function scrollToId(id: string) {
  closeMobileMenu()
  if (typeof window !== 'undefined') {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }
}

function scrollToTop() {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function goToAbout(closeMenu = false) {
  if (closeMenu) {
    closeMobileMenu()
  }
  navigateTo('/about')
}

const testimonials = computed(() => [
  {
    name: 'Mamadou T.',
    role: store.language === 'fr' ? 'Chauffeur VTC & Livreur, Dakar' : 'Ride-hail & Courier, Dakar',
    text: store.language === 'fr' 
      ? '"Grâce au code ADREES, je trouve instantanément les maisons même au fond des ruelles non numérotées. Mes temps de livraison ont été divisés par deux !"'
      : '"Thanks to ADREES codes, I accurately pinpoint residential units tucked away in unmapped streets. Route fulfillment velocity doubled!"',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100'
  },
  {
    name: 'Aïssatou B.',
    role: store.language === 'fr' ? 'Entrepreneure, Yaoundé' : 'Entrepreneur, Yaounde',
    text: store.language === 'fr'
      ? '"Ouvrir un compte bancaire demandait un justificatif de domicile officiel que je n\'avais pas. Mon adresse générée a été acceptée sans problème par ma banque."'
      : '"Opening a commercial bank account required a physical address utility which I lacked. My generated ADREES digital certificate was accepted with zero friction."',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100'
  },
  {
    name: 'Kofi O.',
    role: store.language === 'fr' ? 'Résident, Douala' : 'Resident, Douala',
    text: store.language === 'fr'
      ? '"Je me sens tellement plus en sécurité en sachant que je peux partager des coordonnées précises et une photo de ma façade avec les services d\'urgence en cas de pépin."'
      : '"I feel immensely safer knowing I can dispatch highly accurate coordinate vectors and entry photos to local ambulance nodes if crises ever occur."',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100'
  }
]);

const contactName = ref('')
const contactEmail = ref('')
const contactPhone = ref('')
const contactSubject = ref('question')
const contactMessage = ref('')
const isSubmittingContact = ref(false)
const contactSuccess = ref(false)

async function handleContactSubmit() {
  if (!contactName.value || !contactEmail.value || !contactMessage.value) return

  isSubmittingContact.value = true
  try {
    const subjectLabels: Record<string, string> = {
      question: store.language === 'fr' ? 'Question générale' : 'General Question',
      support: store.language === 'fr' ? 'Support technique' : 'Technical Support',
      suggestion: store.language === 'fr' ? 'Suggestion d\'amélioration' : 'Improvement Suggestion',
      other: store.language === 'fr' ? 'Autre' : 'Other'
    }

    const typeMapping: Record<string, 'support' | 'billing' | 'feedback' | 'other'> = {
      question: 'other',
      support: 'support',
      suggestion: 'feedback',
      other: 'other'
    }

    const subjectText = subjectLabels[contactSubject.value] || contactSubject.value
    const fullSubject = contactPhone.value 
      ? `[Contact Landing] ${subjectText} (Tél: ${contactPhone.value})` 
      : `[Contact Landing] ${subjectText}`
    const fullMessage = contactPhone.value
      ? `${contactMessage.value}\n\nNuméro de téléphone : ${contactPhone.value}`
      : contactMessage.value

    const success = await store.addSupportTicket({
      userName: contactName.value.trim(),
      userEmail: contactEmail.value.trim(),
      subject: fullSubject,
      message: fullMessage,
      type: typeMapping[contactSubject.value] || 'other'
    })

    if (success !== false) {
      contactSuccess.value = true
      contactName.value = ''
      contactEmail.value = ''
      contactPhone.value = ''
      contactMessage.value = ''
      contactSubject.value = 'question'
      setTimeout(() => {
        contactSuccess.value = false
      }, 5000)
    }
  } finally {
    isSubmittingContact.value = false
  }
}
</script>

<template>
  <div :class="`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
    theme === 'dark' ? 'bg-neutral-950 text-neutral-100' : 'bg-[#FAF9F5] text-neutral-900'
  }`">
    
    <!-- Banner / Header -->
    <nav :class="[
      'w-full border-b transition-colors sticky top-0 z-50 backdrop-blur-md',
      theme === 'dark' ? 'bg-neutral-950/90 border-neutral-900' : 'bg-white/90 border-neutral-200',
    ]">
      <!-- Row principale -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

        <!-- Logo -->
        <div
          class="flex items-center gap-2 cursor-pointer hover:opacity-85 transition-all select-none shrink-0"
          @click="scrollToTop"
        >
          <span class="p-1.5 rounded-lg bg-emerald-500 text-white flex items-center justify-center">
            <MapPin class="w-4 h-4 sm:w-5 sm:h-5" />
          </span>
          <span class="font-display font-extrabold text-lg sm:text-xl tracking-tight text-emerald-600 dark:text-emerald-400">
            {{ t.appName }}
          </span>
          <span class="hidden xs:inline text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 rounded font-mono font-bold">
            {{ t.findMe }}
          </span>
        </div>

        <!-- Nav liens (desktop) -->
        <div class="hidden md:flex gap-6 lg:gap-8 items-center">
          <button
            class="text-sm font-semibold text-emerald-600 border-b-2 border-emerald-600 pb-0.5 transition-colors"
            @click="store.publicPage = 'home'"
          >
            {{ t.accueil }}
          </button>
          <button
            class="text-sm font-semibold text-neutral-500 hover:text-emerald-500 transition-colors"
            @click="goToAbout(false)"
          >
            {{ store.language === 'fr' ? 'À propos' : 'About' }}
          </button>
          <button
            class="text-sm font-semibold text-neutral-500 hover:text-emerald-500 transition-colors"
            @click="scrollToId('how-it-works')"
          >
            {{ t.howItWorks }}
          </button>
          <button
            class="text-sm font-semibold text-neutral-500 hover:text-emerald-500 transition-colors"
            @click="scrollToId('testimonials')"
          >
            {{ t.testimonials }}
          </button>
          <button
            class="text-sm font-semibold text-neutral-500 hover:text-emerald-500 transition-colors"
            @click="scrollToId('contact')"
          >
            {{ store.language === 'fr' ? 'Contact' : 'Contact' }}
          </button>
        </div>

        <!-- Boutons auth (desktop) + Hamburger (mobile) -->
        <div class="flex items-center gap-2">
          <!-- Desktop auth buttons -->
          <div class="hidden md:flex items-center gap-3">
            <button
              @click="emit('setAuthPage', 'signin')"
              class="text-sm font-bold text-neutral-600 dark:text-neutral-300 hover:text-emerald-500 px-4 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-all"
            >
              {{ t.login }}
            </button>
            <button
              @click="emit('setAuthPage', 'signup')"
              class="bg-emerald-600 text-white font-bold text-sm px-5 py-2 rounded-full hover:bg-emerald-700 transition-all shadow-sm active:scale-95"
            >
              {{ t.signup }}
            </button>
          </div>

          <!-- Hamburger button (mobile only) -->
          <button
            class="md:hidden p-2 rounded-lg transition-colors focus:outline-none"
            :class="theme === 'dark' ? 'hover:bg-neutral-800 text-neutral-300' : 'hover:bg-neutral-100 text-neutral-700'"
            :aria-label="mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <component :is="mobileMenuOpen ? X : Menu" class="w-6 h-6" />
          </button>
        </div>
      </div>

      <!-- Menu mobile overlay (slide-down) -->
      <Transition
        enter-active-class="transition-all duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition-all duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <div
          v-if="mobileMenuOpen"
          :class="[
            'md:hidden border-t px-4 pb-5 pt-4 flex flex-col gap-1',
            theme === 'dark' ? 'bg-neutral-950 border-neutral-800' : 'bg-white border-neutral-100',
          ]"
        >
          <!-- Nav links -->
          <button
            class="flex items-center px-3 py-3 rounded-xl text-sm font-semibold transition-colors"
            :class="theme === 'dark' ? 'text-emerald-400 bg-neutral-800' : 'text-emerald-600 bg-emerald-50'"
            @click="() => { store.publicPage = 'home'; closeMobileMenu(); }"
          >
            {{ t.accueil }}
          </button>
          <button
            class="flex items-center px-3 py-3 rounded-xl text-sm font-semibold transition-colors"
            :class="theme === 'dark' ? 'text-neutral-300 hover:bg-neutral-800 hover:text-emerald-400' : 'text-neutral-600 hover:bg-emerald-50 hover:text-emerald-600'"
            @click="goToAbout(true)"
          >
            {{ store.language === 'fr' ? 'À propos' : 'About' }}
          </button>
          <button
            class="flex items-center px-3 py-3 rounded-xl text-sm font-semibold transition-colors"
            :class="theme === 'dark' ? 'text-neutral-300 hover:bg-neutral-800 hover:text-emerald-400' : 'text-neutral-600 hover:bg-emerald-50 hover:text-emerald-600'"
            @click="scrollToId('how-it-works')"
          >
            {{ t.howItWorks }}
          </button>
          <button
            class="flex items-center px-3 py-3 rounded-xl text-sm font-semibold transition-colors"
            :class="theme === 'dark' ? 'text-neutral-300 hover:bg-neutral-800 hover:text-emerald-400' : 'text-neutral-600 hover:bg-emerald-50 hover:text-emerald-600'"
            @click="scrollToId('testimonials')"
          >
            {{ t.testimonials }}
          </button>
          <button
            class="flex items-center px-3 py-3 rounded-xl text-sm font-semibold transition-colors"
            :class="theme === 'dark' ? 'text-neutral-300 hover:bg-neutral-800 hover:text-emerald-400' : 'text-neutral-600 hover:bg-emerald-50 hover:text-emerald-600'"
            @click="scrollToId('contact')"
          >
            {{ store.language === 'fr' ? 'Contact' : 'Contact' }}
          </button>

          <!-- Séparateur -->
          <div :class="['my-2 border-t', theme === 'dark' ? 'border-neutral-800' : 'border-neutral-100']" />

          <!-- Auth buttons -->
          <button
            class="w-full text-sm font-bold py-3 px-4 rounded-xl transition-all"
            :class="theme === 'dark' ? 'text-neutral-200 hover:bg-neutral-800' : 'text-neutral-700 hover:bg-neutral-50 border border-neutral-200'"
            @click="emit('setAuthPage', 'signin'); closeMobileMenu()"
          >
            {{ t.login }}
          </button>
          <button
            class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3 px-4 rounded-xl transition-all shadow-sm active:scale-[0.98] mt-1"
            @click="emit('setAuthPage', 'signup'); closeMobileMenu()"
          >
            {{ t.signup }}
          </button>
        </div>
      </Transition>
    </nav>

    <!-- Hero Section -->
    <section class="relative overflow-hidden pt-20 pb-16 md:py-28">
      <div class="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10 w-full">
        
        <!-- Hero Left Content -->
        <div class="flex flex-col gap-6 max-w-xl text-left">
          <div class="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full w-fit">
            <Award class="w-4 h-4 text-emerald-500" />
            <span class="font-display text-sm font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              {{ t.heroBadge }}
            </span>
          </div>
          
          <h1 class="font-display font-extrabold text-4xl md:text-5xl lg:text-5xl text-neutral-900 dark:text-zinc-50 leading-tight tracking-tight">
            {{ t.heroTitle }}
          </h1>
          
          <p class="text-base md:text-lg text-neutral-600 dark:text-neutral-300 leading-relaxed font-sans">
            {{ t.heroDesc }}
          </p>
          
          <div class="flex flex-col sm:flex-row gap-4 mt-2">
            <button 
              @click="emit('setAuthPage', 'signup')"
              class="bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-base px-8 py-4 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 active:scale-95"
            >
              {{ t.heroCtaMain }}
            </button>
            <button 
              @click="emit('enterApp')"
              class="border-2 border-emerald-500 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white font-display font-bold text-base px-8 py-4 rounded-xl transition-all transform hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-2"
            >
              Launch Demo App <ChevronRight class="w-5 h-5 inline" />
            </button>
          </div>
          
          <div class="flex items-center gap-4 mt-6 pt-6 border-t border-neutral-300 dark:border-neutral-805">
            <div class="flex -space-x-3">
              <img alt="User" class="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50" />
              <img alt="User" class="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=50" />
              <img alt="User" class="w-10 h-10 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=50" />
            </div>
            <p class="text-sm md:text-base text-neutral-500 font-sans font-medium">
              {{ t.joinedBy }} <strong class="text-emerald-600 dark:text-emerald-405 font-bold">25,000+</strong> {{ t.joinedSuffix }}
            </p>
          </div>
        </div>

        <!-- Hero Right Visual Column -->
        <div class="relative h-[450px] w-full flex items-center justify-center lg:justify-end">
          <div class="relative w-full max-w-md h-[400px] rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-2xl overflow-hidden group">
            <div class="absolute inset-0 bg-neutral-900 bg-opacity-10 group-hover:bg-opacity-5 transition-all"></div>
            
            <img 
              src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80" 
              alt="Urban community maps" 
              class="absolute inset-0 w-full h-full object-cover grayscale opacity-45 dark:opacity-25"
            />
            
            <div class="absolute inset-0 bg-gradient-to-t from-emerald-900/60 via-transparent to-transparent"></div>
            
            <!-- Bottom Card representation -->
            <div class="absolute bottom-6 left-6 right-6 bg-white dark:bg-neutral-900 rounded-xl p-4 shadow-lg border border-neutral-100 dark:border-neutral-800 flex items-start gap-4">
              <div class="bg-emerald-500 bg-opacity-10 p-2.5 rounded-full text-emerald-500">
                <MapPin class="w-6 h-6" />
              </div>
              <div class="text-left font-sans">
                <span class="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-1">
                  GeoLink Certified Node
                </span>
                <h3 class="font-display font-bold text-base text-neutral-900 dark:text-white leading-none">
                  Plateau Riviera, Lot-409
                </h3>
                <p class="text-sm text-neutral-500 mt-1.5">Dakar, Senegal • Lat: 14.692 • Long: -17.44</p>
                
                <div class="flex items-center gap-2 mt-3">
                  <span class="text-xs bg-emerald-500 text-white font-bold px-2 py-1 rounded uppercase tracking-wider">
                    Verified
                  </span>
                  <span class="text-xs font-medium text-neutral-400">
                    Code Plus: 7CQQ+23
                  </span>
                </div>
              </div>
            </div>
          </div>
          <!-- Ambient glows -->
          <div class="absolute top-10 right-10 w-28 h-28 bg-emerald-500 bg-opacity-15 dark:bg-opacity-20 rounded-full blur-2xl pointer-events-none"></div>
          <div class="absolute bottom-10 left-10 w-36 h-36 bg-emerald-600 bg-opacity-10 dark:bg-opacity-15 rounded-full blur-3xl pointer-events-none"></div>
        </div>

      </div>
    </section>

    <!-- How it Works Section -->
    <section id="how-it-works" class="py-20 bg-white dark:bg-neutral-900 transition-colors duration-300">
      <div class="max-w-7xl mx-auto px-6">
        <div class="text-center mb-16 max-w-2xl mx-auto">
          <h2 class="font-display font-extrabold text-3xl md:text-4xl text-neutral-900 dark:text-zinc-50 mb-4 leading-tight">
            {{ t.howTitle }}
          </h2>
          <p class="text-base md:text-lg text-neutral-500 font-sans">
            {{ t.howDesc }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          <!-- decorative line -->
          <div class="hidden md:block absolute top-[20%] left-[15%] right-[15%] h-[2px] bg-neutral-200 dark:bg-neutral-800 z-0"></div>

          <!-- Step 1 -->
          <div class="relative z-10 flex flex-col items-center text-center group">
            <div class="w-16 h-16 rounded-full bg-emerald-500 bg-opacity-10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-6 border-4 border-white dark:border-neutral-900 group-hover:-translate-y-1 transition-all duration-200 shadow-sm">
              <Compass class="w-8 h-8" />
            </div>
            <h3 class="font-display font-extrabold text-lg text-neutral-950 dark:text-white mb-2">
              {{ t.step1Title }}
            </h3>
            <p class="text-sm text-neutral-500 max-w-xs leading-relaxed font-sans">
              {{ t.step1Desc }}
            </p>
          </div>

          <!-- Step 2 -->
          <div class="relative z-10 flex flex-col items-center text-center group">
            <div class="w-16 h-16 rounded-full bg-emerald-500 bg-opacity-10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-6 border-4 border-white dark:border-neutral-900 group-hover:-translate-y-1 transition-all duration-200 shadow-sm">
              <FileEdit class="w-8 h-8" />
            </div>
            <h3 class="font-display font-extrabold text-lg text-neutral-950 dark:text-white mb-2">
              {{ t.step2Title }}
            </h3>
            <p class="text-sm text-neutral-500 max-w-xs leading-relaxed font-sans">
              {{ t.step2Desc }}
            </p>
          </div>

          <!-- Step 3 -->
          <div class="relative z-10 flex flex-col items-center text-center group">
            <div class="w-16 h-16 rounded-full bg-emerald-500 bg-opacity-10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-6 border-4 border-white dark:border-neutral-900 group-hover:-translate-y-1 transition-all duration-200 shadow-sm">
              <Share2 class="w-8 h-8" />
            </div>
            <h3 class="font-display font-extrabold text-lg text-neutral-950 dark:text-white mb-2">
              {{ t.step3Title }}
            </h3>
            <p class="text-sm text-neutral-500 max-w-xs leading-relaxed font-sans">
              {{ t.step3Desc }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Value Propositions / Quality Feature Section -->
    <section id="features" class="py-20 bg-background-sand dark:bg-neutral-950 transition-colors duration-300 border-y border-neutral-200 dark:border-neutral-900">
      <div class="max-w-7xl mx-auto px-6">
        <div class="flex flex-col lg:flex-row items-center gap-16">
          
          <div class="w-full lg:w-1/2 flex flex-col gap-6 text-left">
            <div class="bg-emerald-500 bg-opacity-10 text-emerald-600 dark:text-emerald-400 p-2 w-fit rounded-lg">
              <Smartphone class="w-6 h-6" />
            </div>
            <h2 class="font-display font-extrabold text-3xl md:text-4xl text-neutral-900 dark:text-zinc-50">
              {{ t.featureTitle }}
            </h2>
            
            <p class="text-base md:text-lg text-neutral-600 dark:text-neutral-300 leading-relaxed font-sans">
              {{ t.featureDesc2 }}
            </p>
            
            <ul class="space-y-4 mt-2">
              <li class="flex items-start gap-3">
                <CheckCircle class="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <span class="text-sm md:text-base font-semibold text-neutral-800 dark:text-neutral-200">
                  {{ t.feature1 }}
                </span>
              </li>
              <li class="flex items-start gap-3">
                <CheckCircle class="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <span class="text-sm md:text-base font-semibold text-neutral-800 dark:text-neutral-200">
                  {{ t.feature2 }}
                </span>
              </li>
              <li class="flex items-start gap-3">
                <CheckCircle class="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <span class="text-sm md:text-base font-semibold text-neutral-800 dark:text-neutral-200">
                  {{ t.feature3 }}
                </span>
              </li>
            </ul>
          </div>

          <!-- Interactive Visual screens container -->
          <div class="w-full lg:w-1/2 flex justify-center gap-6 relative">
            <div class="w-48 h-80 bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-md transform -rotate-6 translate-y-8 p-3 hidden sm:flex flex-col">
              <div class="h-full w-full bg-neutral-50 dark:bg-neutral-950 rounded-2xl flex flex-col p-4 opacity-75">
                <div class="w-8 h-8 rounded-full bg-emerald-500 bg-opacity-20 mb-4"></div>
                <div class="w-3/4 h-3 bg-neutral-300 dark:bg-neutral-800 rounded mb-2"></div>
                <div class="w-1/2 h-3 bg-neutral-300 dark:bg-neutral-800 rounded mb-8"></div>
                <div class="flex-1 bg-white dark:bg-neutral-900 rounded-lg p-2 border border-neutral-200 dark:border-neutral-800">
                  <div class="w-full h-full bg-neutral-200 dark:bg-neutral-800 rounded animate-pulse"></div>
                </div>
              </div>
            </div>

            <!-- Central mobile focus block -->
            <div class="w-52 h-[380px] bg-white dark:bg-neutral-900 rounded-3xl border-4 border-emerald-500 shadow-xl flex flex-col p-2.5 z-10">
              <div class="h-full w-full bg-neutral-50 dark:bg-neutral-950 rounded-2xl flex flex-col relative overflow-hidden text-left font-sans">
                
                <!-- Top notch simulated screen -->
                <div class="bg-emerald-600 text-white p-3 py-4 text-center">
                  <span class="text-sm font-bold uppercase tracking-wider block">Completed Sheet</span>
                  <span class="text-xs text-neutral-300">findMe • standard system</span>
                </div>

                <div class="p-3 flex-1 flex flex-col items-center justify-center gap-3">
                  <div class="w-24 h-24 bg-white dark:bg-neutral-900 rounded-lg border-2 border-emerald-500 border-opacity-35 flex items-center justify-center shadow-inner">
                    <Share2 class="w-12 h-12 text-emerald-500" />
                  </div>
                  <div class="text-center">
                    <span class="text-xs text-neutral-400 font-mono block">Registered Address</span>
                    <strong class="text-base font-display text-neutral-900 dark:text-white">DKR-Renaissance-24</strong>
                    <span class="text-xs text-neutral-500 block">Dakar, Senegal</span>
                  </div>
                </div>

                <div class="p-3 bg-white dark:bg-neutral-900 border-t border-neutral-100">
                  <button class="w-full py-1.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-all">
                    Share to WhatsApp
                  </button>
                </div>
              </div>
            </div>

            <!-- Decorative side badge -->
            <div class="absolute top-1/2 -right-4 -translate-y-1/2 p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-lg text-left hidden lg:block">
              <span class="text-sm font-semibold text-neutral-500 block">System Metric</span>
              <span class="text-lg font-bold text-emerald-600 dark:text-emerald-400 font-display">Offline Cache ON</span>
              <p class="text-xs text-neutral-400 mt-1">Saves draft coordinates automatically</p>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- Testimonials section -->
    <section id="testimonials" class="py-20 bg-white dark:bg-neutral-900 transition-colors duration-300">
      <div class="max-w-7xl mx-auto px-6">
        <div class="text-center mb-16">
          <h2 class="font-display font-extrabold text-3xl md:text-4xl text-neutral-900 dark:text-zinc-50 mb-4 leading-tight">
            {{ t.testTitle }}
          </h2>
          <p class="text-base md:text-lg text-neutral-500 font-sans">
            {{ t.testDesc }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div 
            v-for="(test, index) in testimonials" 
            :key="index"
            class="bg-neutral-50 dark:bg-zinc-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-sm flex flex-col text-left hover:shadow-md transition-shadow"
          >
            <div class="flex gap-1 text-amber-500 mb-4">
              <Star v-for="i in 5" :key="i" class="w-4 h-4 fill-current" />
            </div>
            
            <p class="text-sm md:text-base text-neutral-600 dark:text-neutral-300 italic flex-1 mb-6 font-sans leading-relaxed">
              {{ test.text }}
            </p>

            <div class="flex items-center gap-4 mt-auto">
              <img 
                :src="test.avatar" 
                :alt="test.name"
                class="w-12 h-12 rounded-full object-cover border border-emerald-500 shrink-0"
              />
              <div>
                <h4 class="font-display font-bold text-sm text-neutral-900 dark:text-white">
                  {{ test.name }}
                </h4>
                <p class="text-sm text-neutral-400 font-sans">
                  {{ test.role }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Contact Section -->
    <section id="contact" class="py-20 bg-background-sand dark:bg-neutral-950 transition-colors duration-300 border-t border-neutral-200 dark:border-neutral-900">
      <div class="max-w-3xl mx-auto px-6">
        <div class="text-center mb-12">
          <h2 class="font-display font-extrabold text-3xl md:text-4xl text-neutral-900 dark:text-zinc-50 mb-4 leading-tight">
            {{ language === 'fr' ? 'Contactez-nous' : 'Contact Us' }}
          </h2>
          <p class="text-base md:text-lg text-neutral-500 font-sans">
            {{ language === 'fr' ? 'Une question ? Une suggestion ? Notre équipe est là pour vous répondre.' : 'A question? A suggestion? Our team is here to help you.' }}
          </p>
        </div>

        <form @submit.prevent="handleContactSubmit" class="bg-white dark:bg-zinc-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-8 shadow-sm flex flex-col gap-6 text-left">
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="flex flex-col gap-2">
              <label class="text-sm font-bold text-neutral-700 dark:text-neutral-300">
                {{ language === 'fr' ? 'Nom complet' : 'Full Name' }}
              </label>
              <input 
                v-model="contactName"
                type="text" 
                required
                :placeholder="language === 'fr' ? 'Ex: Amadou Diallo' : 'Ex: John Doe'"
                class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm text-neutral-900 dark:text-white transition-all"
              />
            </div>
            
            <div class="flex flex-col gap-2">
              <label class="text-sm font-bold text-neutral-700 dark:text-neutral-300">
                {{ language === 'fr' ? 'Adresse Email' : 'Email Address' }}
              </label>
              <input 
                v-model="contactEmail"
                type="email" 
                required
                placeholder="contact@example.com"
                class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm text-neutral-900 dark:text-white transition-all"
              />
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-bold text-neutral-700 dark:text-neutral-300">
              {{ language === 'fr' ? 'Numéro de téléphone (optionnel)' : 'Phone Number (optional)' }}
            </label>
            <input 
              v-model="contactPhone"
              type="tel" 
              :placeholder="language === 'fr' ? 'Ex: +221 77 123 45 67' : 'Ex: +1 234 567 8900'"
              class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm text-neutral-900 dark:text-white transition-all"
            />
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-bold text-neutral-700 dark:text-neutral-300">
              {{ language === 'fr' ? 'Sujet' : 'Subject' }}
            </label>
            <select 
              v-model="contactSubject"
              required
              class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm text-neutral-900 dark:text-white transition-all appearance-none"
            >
              <option value="question">{{ language === 'fr' ? 'Question générale' : 'General Question' }}</option>
              <option value="support">{{ language === 'fr' ? 'Support technique' : 'Technical Support' }}</option>
              <option value="suggestion">{{ language === 'fr' ? 'Suggestion d\'amélioration' : 'Improvement Suggestion' }}</option>
              <option value="other">{{ language === 'fr' ? 'Autre' : 'Other' }}</option>
            </select>
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-sm font-bold text-neutral-700 dark:text-neutral-300">
              {{ language === 'fr' ? 'Message' : 'Message' }}
            </label>
            <textarea 
              v-model="contactMessage"
              required
              rows="4"
              :placeholder="language === 'fr' ? 'Comment pouvons-nous vous aider ?' : 'How can we help you?'"
              class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm text-neutral-900 dark:text-white transition-all resize-none"
            ></textarea>
          </div>

          <button 
            type="submit"
            :disabled="isSubmittingContact"
            class="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm py-4 px-6 rounded-xl transition-all shadow-sm active:scale-[0.98] mt-2 flex items-center justify-center gap-2"
          >
            <Loader2 v-if="isSubmittingContact" class="w-4 h-4 animate-spin" />
            <Send v-else class="w-4 h-4" />
            {{ language === 'fr' ? 'Envoyer le message' : 'Send message' }}
          </button>
          
          <p v-if="contactSuccess" class="text-emerald-600 dark:text-emerald-400 text-sm font-bold text-center mt-2 bg-emerald-50 dark:bg-emerald-900/20 py-2 rounded-lg">
            {{ language === 'fr' ? 'Votre demande a bien été envoyée en tant que ticket de support !' : 'Your request has been sent as a support ticket!' }}
          </p>
        </form>
      </div>
    </section>

    <!-- CTA Final -->
    <section class="bg-emerald-600 py-20 relative overflow-hidden text-center text-white">
      <div class="max-w-4xl mx-auto px-6 relative z-10">
        <h2 class="font-display font-extrabold text-3xl md:text-5xl mb-6 tracking-tight leading-tight text-white">
          Prêt à exister numériquement ?
        </h2>
        <p class="text-base md:text-lg text-emerald-100 mb-10 max-w-2xl mx-auto font-sans">
          Rejoignez des milliers de citoyens et d'entreprises qui ont déjà validé leur identité géographique. Générez un certificat unique d'adressage officiel.
        </p>
        <button 
          @click="emit('setAuthPage', 'signup')"
          class="bg-[#FAF9F5] hover:bg-neutral-100 text-emerald-800 font-display font-semibold text-base py-4 px-10 rounded-xl shadow-xl transition-all transform hover:-translate-y-0.5 active:scale-95"
        >
          Créer mon adresse gratuitement
        </button>
      </div>
    </section>

    <AppFooter />
  </div>
</template>
