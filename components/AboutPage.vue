<script setup lang="ts">
import { 
  MapPin, 
  Menu,
  X,
  ChevronDown,
  Globe,
  Truck,
  Stethoscope,
  TrendingUp,
  Instagram,
  Twitter,
  Linkedin
} from 'lucide-vue-next';
import type { Language, Theme } from '~/types'

const props = defineProps<{
  language: Language;
  theme: Theme;
}>();

const emit = defineEmits<{
  (e: 'setAuthPage', page: 'signin' | 'signup'): void;
}>();

const store = useAppStore()
const t = computed(() => store.t)
const mobileMenuOpen = ref(false)

function closeMobileMenu() {
  mobileMenuOpen.value = false
}

function goToHome() {
  store.publicPage = 'home'
  closeMobileMenu()
  if (typeof window !== 'undefined') window.scrollTo(0, 0)
}

function goToHomeAndScroll(id: string) {
  store.publicPage = 'home'
  closeMobileMenu()
  if (typeof window !== 'undefined') {
    setTimeout(() => {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }
}

function scrollTop() {
  if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
}

function scrollToMission() {
  if (typeof window !== 'undefined') {
    const el = document.getElementById('mission')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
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
      <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <!-- Logo -->
        <div
          class="flex items-center gap-2 cursor-pointer hover:opacity-85 transition-all select-none shrink-0"
          @click="goToHome"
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
            class="text-sm font-semibold text-neutral-500 hover:text-emerald-500 transition-colors"
            @click="goToHome"
          >
            {{ t.accueil }}
          </button>
          <button
            class="text-sm font-semibold text-emerald-600 border-b-2 border-emerald-600 pb-0.5 transition-colors"
            @click="scrollTop"
          >
            {{ language === 'fr' ? 'À propos' : 'About' }}
          </button>
          <button
            class="text-sm font-semibold text-neutral-500 hover:text-emerald-500 transition-colors"
            @click="goToHomeAndScroll('how-it-works')"
          >
            {{ t.howItWorks }}
          </button>
          <button
            class="text-sm font-semibold text-neutral-500 hover:text-emerald-500 transition-colors"
            @click="goToHomeAndScroll('testimonials')"
          >
            {{ t.testimonials }}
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
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <component :is="mobileMenuOpen ? X : Menu" class="w-6 h-6" />
          </button>
        </div>
      </div>

      <!-- Menu mobile overlay -->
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
          <button
            class="flex items-center px-3 py-3 rounded-xl text-sm font-semibold transition-colors"
            :class="theme === 'dark' ? 'text-neutral-300 hover:bg-neutral-800 hover:text-emerald-400' : 'text-neutral-600 hover:bg-emerald-50 hover:text-emerald-600'"
            @click="() => { store.publicPage = 'home'; closeMobileMenu(); }"
          >
            {{ t.accueil }}
          </button>
          <button
            class="flex items-center px-3 py-3 rounded-xl text-sm font-semibold transition-colors"
            :class="theme === 'dark' ? 'text-emerald-400 bg-neutral-800' : 'text-emerald-600 bg-emerald-50'"
            @click="closeMobileMenu"
          >
            {{ language === 'fr' ? 'À propos' : 'About' }}
          </button>
          
          <div :class="['my-2 border-t', theme === 'dark' ? 'border-neutral-800' : 'border-neutral-100']" />

          <button
            class="w-full text-sm font-bold py-3 px-4 rounded-xl transition-all"
            :class="theme === 'dark' ? 'text-neutral-200 hover:bg-neutral-800' : 'text-neutral-700 hover:bg-neutral-50 border border-neutral-200'"
            @click="emit('setAuthPage', 'signin'); closeMobileMenu()"
          >
            {{ t.login }}
          </button>
          <button
            class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3 px-4 rounded-xl transition-all shadow-sm mt-1"
            @click="emit('setAuthPage', 'signup'); closeMobileMenu()"
          >
            {{ t.signup }}
          </button>
        </div>
      </Transition>
    </nav>

    <!-- SECTION 1 : Hero -->
    <section class="relative pt-16 pb-20 md:py-24 overflow-hidden">
      <div class="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <!-- Text -->
        <div class="flex flex-col gap-6 text-left max-w-xl">
          <div class="inline-flex bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 text-xs font-bold uppercase px-3 py-1.5 rounded-full w-fit">
            {{ language === 'fr' ? "L'avenir de la géolocalisation" : "The Future of Geolocation" }}
          </div>
          <h1 class="font-display font-extrabold text-4xl md:text-5xl lg:text-5xl leading-tight text-neutral-900 dark:text-zinc-50">
            {{ language === 'fr' ? "Connecter chaque mètre carré d'Afrique au monde numérique." : "Connecting every square meter of Africa to the digital world." }}
          </h1>
          <p class="text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
            {{ language === 'fr' 
              ? "ADREES redéfinit la navigation urbaine en créant des adresses numériques précises pour les zones non répertoriées, facilitant l'accès aux services essentiels pour des millions de citoyens." 
              : "ADREES redefines urban navigation by creating precise digital addresses for uncharted areas, facilitating access to essential services for millions of citizens." }}
          </p>
          <div>
            <button 
              @click="scrollToMission"
              class="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-6 py-3 rounded-lg flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
            >
              {{ language === 'fr' ? "Découvrir notre vision" : "Discover our vision" }}
              <ChevronDown class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- Image with badge -->
        <div class="relative">
          <div class="relative rounded-2xl overflow-hidden shadow-2xl h-[400px]">
            <img 
              src="https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=800&q=80" 
              alt="Sunset over African city" 
              class="w-full h-full object-cover"
            />
          </div>
          <div class="absolute -bottom-6 -left-6 bg-white dark:bg-neutral-900 rounded-xl p-4 shadow-xl border border-neutral-100 dark:border-neutral-800 flex flex-col items-center gap-2 animate-bounce-slow">
            <div class="w-10 h-10 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center border border-emerald-100 dark:border-neutral-800 dark:bg-neutral-800">
              <MapPin class="w-5 h-5" />
            </div>
            <p class="text-xs font-semibold text-neutral-800 dark:text-neutral-200 w-24 text-center leading-tight">
              {{ language === 'fr' ? "Précision garantie partout." : "Guaranteed precision everywhere." }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 2 : Mission -->
    <section id="mission" class="py-20 relative bg-white dark:bg-neutral-900 transition-colors duration-300 border-y border-neutral-200 dark:border-neutral-900">
      <div class="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-4 gap-12">
        <div class="lg:col-span-1 flex items-start">
          <h2 class="font-display font-bold text-3xl md:text-4xl text-neutral-900 dark:text-zinc-50">
            {{ language === 'fr' ? "Notre Mission" : "Our Mission" }}
          </h2>
        </div>
        
        <div class="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div class="bg-neutral-50 dark:bg-neutral-950 rounded-2xl p-6 shadow-sm border border-neutral-100 dark:border-neutral-800 hover:shadow-md transition-shadow">
            <div class="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
              <Globe class="w-6 h-6" />
            </div>
            <h3 class="font-display font-semibold text-neutral-900 dark:text-white mb-2">{{ language === 'fr' ? "Inclusion Numérique" : "Digital Inclusion" }}</h3>
            <p class="text-xs text-neutral-500 leading-relaxed">
              {{ language === 'fr' ? "Permettre à chaque foyer, même dans les quartiers les plus reculés, d'avoir une identité géographique reconnue par les services publics et privés." : "Enable every household, even in the most remote areas, to have a geographic identity recognized by public and private services." }}
            </p>
          </div>

          <div class="bg-neutral-50 dark:bg-neutral-950 rounded-2xl p-6 shadow-sm border border-neutral-100 dark:border-neutral-800 hover:shadow-md transition-shadow">
            <div class="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
              <Truck class="w-6 h-6" />
            </div>
            <h3 class="font-display font-semibold text-neutral-900 dark:text-white mb-2">{{ language === 'fr' ? "Logistique Optimisée" : "Optimized Logistics" }}</h3>
            <p class="text-xs text-neutral-500 leading-relaxed">
              {{ language === 'fr' ? "Réduire les délais de livraison et les coûts opérationnels pour les entreprises en fournissant des données de localisation fiables au mètre près." : "Reduce delivery times and operational costs for businesses by providing reliable location data down to the meter." }}
            </p>
          </div>

          <div class="bg-neutral-50 dark:bg-neutral-950 rounded-2xl p-6 shadow-sm border border-neutral-100 dark:border-neutral-800 hover:shadow-md transition-shadow">
            <div class="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
              <Stethoscope class="w-6 h-6" />
            </div>
            <h3 class="font-display font-semibold text-neutral-900 dark:text-white mb-2">{{ language === 'fr' ? "Services d'Urgence" : "Emergency Services" }}</h3>
            <p class="text-xs text-neutral-500 leading-relaxed">
              {{ language === 'fr' ? "Aider les services de secours à intervenir plus rapidement grâce à un système de repérage universel et instantané." : "Help emergency services respond faster thanks to a universal and instantaneous tracking system." }}
            </p>
          </div>

          <div class="bg-neutral-50 dark:bg-neutral-950 rounded-2xl p-6 shadow-sm border border-neutral-100 dark:border-neutral-800 hover:shadow-md transition-shadow">
            <div class="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
              <TrendingUp class="w-6 h-6" />
            </div>
            <h3 class="font-display font-semibold text-neutral-900 dark:text-white mb-2">{{ language === 'fr' ? "Essor Économique" : "Economic Growth" }}</h3>
            <p class="text-xs text-neutral-500 leading-relaxed">
              {{ language === 'fr' ? "Favoriser le commerce local et l'entrepreneuriat, en rendant les entreprises visibles et accessibles sur toutes les plateformes numériques." : "Foster local commerce and entrepreneurship by making businesses visible and accessible on all digital platforms." }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 3 : Impact -->
    <section class="py-20 bg-neutral-900 dark:bg-neutral-950 text-center px-6">
      <div class="max-w-7xl mx-auto">
        <h2 class="font-display font-extrabold text-3xl md:text-4xl text-white mb-4">
          {{ language === 'fr' ? "Notre Impact en Chiffres" : "Our Impact in Numbers" }}
        </h2>
        <p class="text-neutral-400 text-sm md:text-base max-w-2xl mx-auto mb-12">
          {{ language === 'fr' ? "Chaque adresse créée est une nouvelle opportunité de connexion, de croissance et de sécurité." : "Every address created is a new opportunity for connection, growth, and security." }}
        </p>

        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div class="bg-neutral-800/50 border border-neutral-700/50 rounded-2xl py-8 flex flex-col items-center justify-center">
            <span class="font-display font-extrabold text-4xl text-white mb-1">1.2M+</span>
            <span class="text-[10px] uppercase font-bold tracking-wider text-emerald-400">{{ language === 'fr' ? "Adresses Créées" : "Addresses Created" }}</span>
          </div>
          
          <div class="bg-neutral-800/50 border border-neutral-700/50 rounded-2xl py-8 flex flex-col items-center justify-center">
            <span class="font-display font-extrabold text-4xl text-white mb-1">45</span>
            <span class="text-[10px] uppercase font-bold tracking-wider text-emerald-400">{{ language === 'fr' ? "Villes Couvertes" : "Cities Covered" }}</span>
          </div>
          
          <div class="bg-neutral-800/50 border border-neutral-700/50 rounded-2xl py-8 flex flex-col items-center justify-center">
            <span class="font-display font-extrabold text-4xl text-white mb-1">300k+</span>
            <span class="text-[10px] uppercase font-bold tracking-wider text-emerald-400">{{ language === 'fr' ? "Familles Aidées" : "Families Helped" }}</span>
          </div>
          
          <div class="bg-neutral-800/50 border border-neutral-700/50 rounded-2xl py-8 flex flex-col items-center justify-center">
            <span class="font-display font-extrabold text-4xl text-white mb-1">99.8%</span>
            <span class="text-[10px] uppercase font-bold tracking-wider text-emerald-400">{{ language === 'fr' ? "Précision" : "Precision" }}</span>
          </div>
        </div>
        
        <div class="mt-4 bg-emerald-600/10 border border-emerald-500/20 rounded-2xl py-6 flex flex-col items-center justify-center">
          <span class="font-display font-extrabold text-3xl text-emerald-500 mb-1">15 min</span>
          <span class="text-[10px] uppercase font-bold tracking-wider text-emerald-600 dark:text-emerald-400">{{ language === 'fr' ? "Temps de secours moyen gagné" : "Average emergency response time saved" }}</span>
        </div>
      </div>
    </section>

    <!-- SECTION 4 : Valeurs -->
    <section class="py-24 relative overflow-hidden bg-background-sand dark:bg-neutral-950 transition-colors duration-300 border-y border-neutral-200 dark:border-neutral-900">
      <div class="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <!-- Images alignées style masonry -->
        <div class="relative h-[450px] w-full hidden md:block">
          <div class="absolute left-0 bottom-0 w-3/5 h-64 rounded-2xl overflow-hidden shadow-xl z-20 border border-white dark:border-neutral-800">
            <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80" alt="Authentic African team member" class="w-full h-full object-cover" />
          </div>
          <div class="absolute right-0 top-0 w-3/4 h-80 rounded-2xl overflow-hidden shadow-md z-10 border border-white dark:border-neutral-800">
            <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80" alt="Progressive team collaborating" class="w-full h-full object-cover" />
          </div>
        </div>
        
        <!-- Contenu valeurs -->
        <div class="flex flex-col gap-10">
          <h2 class="font-display font-extrabold text-3xl md:text-4xl text-neutral-900 dark:text-zinc-50">
            {{ language === 'fr' ? "Nos Valeurs Fondatrices" : "Our Core Values" }}
          </h2>
          
          <div class="flex gap-4">
            <div class="w-10 h-10 shrink-0 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shadow-md">1</div>
            <div>
              <h4 class="font-bold text-neutral-900 dark:text-white mb-1">{{ language === 'fr' ? "Progressisme" : "Progressivism" }}</h4>
              <p class="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {{ language === 'fr' ? "Nous embrassons les technologies de pointe pour résoudre les défis ancestraux de l'urbanisation, en restant toujours tournés vers l'avenir." : "We embrace cutting-edge technologies to solve ancestral urbanization challenges, always looking forward." }}
              </p>
            </div>
          </div>
          
          <div class="flex gap-4">
            <div class="w-10 h-10 shrink-0 rounded-full bg-emerald-500 text-white font-bold flex items-center justify-center shadow-md">2</div>
            <div>
              <h4 class="font-bold text-neutral-900 dark:text-white mb-1">{{ language === 'fr' ? "Sincérité" : "Sincerity" }}</h4>
              <p class="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {{ language === 'fr' ? "La confiance est notre monnaie. Nous traitons les données de nos utilisateurs avec le plus haut niveau d'intégrité et de transparence." : "Trust is our currency. We handle our users' data with the highest level of integrity and transparency." }}
              </p>
            </div>
          </div>
          
          <div class="flex gap-4">
            <div class="w-10 h-10 shrink-0 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shadow-md">3</div>
            <div>
              <h4 class="font-bold text-neutral-900 dark:text-white mb-1">{{ language === 'fr' ? "Authenticité" : "Authenticity" }}</h4>
              <p class="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {{ language === 'fr' ? "Nos solutions sont pensées par des Africains, pour des Africains, respectant la géographie et les réalités socio-culturelles locales." : "Our solutions are designed by Africans, for Africans, respecting local geography and socio-cultural realities." }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 5 : CTA -->
    <section class="py-20 px-6 mb-10">
      <div class="max-w-5xl mx-auto bg-emerald-600 rounded-[32px] p-12 text-center text-white shadow-2xl relative overflow-hidden">
        <!-- Decoration -->
        <div class="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute -bottom-24 -left-24 w-64 h-64 bg-black/20 rounded-full blur-3xl pointer-events-none"></div>
        
        <div class="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
          <h2 class="font-display font-extrabold text-3xl md:text-4xl mb-4 leading-tight">
            {{ language === 'fr' ? "Prêt à mettre votre quartier sur la carte ?" : "Ready to put your neighborhood on the map?" }}
          </h2>
          <p class="text-emerald-100 text-sm md:text-base mb-10">
            {{ language === 'fr' ? "Rejoignez le mouvement ADREES et contribuez à construire une Afrique plus connectée, plus accessible et plus prospère." : "Join the ADREES movement and help build a more connected, accessible, and prosperous Africa." }}
          </p>
          <div class="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <button
              @click="emit('setAuthPage', 'signup')"
              class="bg-white text-emerald-800 hover:bg-neutral-100 font-display font-bold px-8 py-3.5 rounded-xl shadow-lg transition-all active:scale-95 text-base"
            >
              {{ language === 'fr' ? "Ajouter mon adresse" : "Add my address" }}
            </button>
            <button
              class="border-2 border-white/30 text-white hover:bg-white/10 font-display font-bold px-8 py-3.5 rounded-xl transition-all active:scale-95 text-base"
            >
              {{ language === 'fr' ? "Partenariats Pro" : "Pro Partnerships" }}
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="bg-neutral-900 text-neutral-500 py-12 px-6 text-center border-t border-neutral-800 font-sans mt-auto">
      <div class="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div
          class="flex items-center gap-2 cursor-pointer hover:opacity-85 transition-all select-none"
          @click="scrollTop"
        >
          <span class="p-1 rounded bg-emerald-500 text-white flex items-center justify-center">
            <MapPin class="w-4 h-4" />
          </span>
          <span class="font-display font-bold text-base text-white tracking-tight">
            {{ t.appName }}
          </span>
        </div>

        <div class="flex gap-6 mt-2 md:mt-0 flex-wrap justify-center text-xs">
          <a href="#" class="hover:text-neutral-300">Mentions légales</a>
          <a href="#" class="hover:text-neutral-300">Confidentialité</a>
          <a href="#" class="hover:text-neutral-300">Conditions d'utilisation</a>
        </div>

        <div class="flex gap-4">
          <a href="#" class="text-neutral-500 hover:text-emerald-500"><Instagram class="w-4 h-4" /></a>
          <a href="#" class="text-neutral-500 hover:text-emerald-500"><Twitter class="w-4 h-4" /></a>
          <a href="#" class="text-neutral-500 hover:text-emerald-500"><Linkedin class="w-4 h-4" /></a>
        </div>
      </div>
      <p class="text-xs text-neutral-600 mt-6 pt-6 border-t border-neutral-800/50">
        © 2026 {{ t.appName }} GeoLink Africa. Tous droits réservés.
      </p>
    </footer>
  </div>
</template>
