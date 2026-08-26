<script setup lang="ts">
import { computed } from 'vue'
import { 
  MapPin, 
  Twitter,
  Linkedin,
  Facebook,
  Instagram,
  Mail,
  ArrowRight
} from 'lucide-vue-next';
import { useAppStore } from '~/stores/app'

const store = useAppStore()
const language = computed(() => store.language)
const t = computed(() => store.t)

function scrollToTop() {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function goToAbout() {
  navigateTo('/about')
}

function scrollToId(id: string) {
  const route = useRoute()
  if (route.path !== '/') {
    navigateTo({ path: '/', hash: '#' + id })
  } else {
    if (typeof window !== 'undefined') {
      setTimeout(() => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    }
  }
}
</script>

<template>
  <footer class="bg-[#0A0A0A] text-neutral-400 py-16 px-6 border-t border-neutral-900 font-sans mt-auto">
    <div class="max-w-7xl mx-auto">
      <!-- Top Section: Brand & Newsletter & Links -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8 mb-16">
        
        <!-- Column 1: Brand & Desc -->
        <div class="lg:col-span-2 flex flex-col gap-6">
          <div
            class="flex items-center gap-2 cursor-pointer hover:opacity-85 transition-all select-none w-fit"
            @click="scrollToTop"
          >
            <span class="p-1.5 rounded-lg bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <MapPin class="w-5 h-5" />
            </span>
            <span class="font-display font-extrabold text-xl text-white tracking-tight">
              {{ t.appName }}
            </span>
          </div>
          <p class="text-sm leading-relaxed max-w-sm text-neutral-400">
            {{ language === 'fr' 
              ? 'La solution d\'adressage numérique intelligente pour l\'Afrique. Générez, certifiez et partagez votre localisation géographique avec précision.' 
              : 'The smart digital addressing solution for Africa. Generate, certify, and share your geographic location with precision.' }}
          </p>
          <div class="flex items-center gap-4 mt-2">
            <a href="#" class="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-950/30 transition-all">
              <Twitter class="w-4 h-4" />
            </a>
            <a href="#" class="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-950/30 transition-all">
              <Linkedin class="w-4 h-4" />
            </a>
            <a href="#" class="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-950/30 transition-all">
              <Facebook class="w-4 h-4" />
            </a>
            <a href="#" class="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-950/30 transition-all">
              <Instagram class="w-4 h-4" />
            </a>
          </div>
        </div>

        <!-- Column 2: Product Links -->
        <div class="flex flex-col gap-4">
          <h4 class="text-white font-bold tracking-wider uppercase text-xs mb-2">
            {{ language === 'fr' ? 'Produit' : 'Product' }}
          </h4>
          <a href="#" class="text-sm hover:text-emerald-400 transition-colors w-fit">{{ language === 'fr' ? 'Fonctionnalités' : 'Features' }}</a>
          <a href="#" class="text-sm hover:text-emerald-400 transition-colors w-fit">{{ language === 'fr' ? 'Tarifs & Plans' : 'Pricing & Plans' }}</a>
          <a href="#" class="text-sm hover:text-emerald-400 transition-colors w-fit">{{ language === 'fr' ? 'Pour les Entreprises' : 'For Business' }}</a>
          <a href="#" class="text-sm hover:text-emerald-400 transition-colors w-fit">{{ language === 'fr' ? 'API Développeurs' : 'Developer API' }}</a>
        </div>

        <!-- Column 3: Company Links -->
        <div class="flex flex-col gap-4">
          <h4 class="text-white font-bold tracking-wider uppercase text-xs mb-2">
            {{ language === 'fr' ? 'Entreprise' : 'Company' }}
          </h4>
          <a href="#" @click.prevent="goToAbout()" class="text-sm hover:text-emerald-400 transition-colors w-fit">{{ language === 'fr' ? 'À propos' : 'About Us' }}</a>
          <a href="#" class="text-sm hover:text-emerald-400 transition-colors w-fit">{{ language === 'fr' ? 'Carrières' : 'Careers' }}</a>
          <a href="#" class="text-sm hover:text-emerald-400 transition-colors w-fit">{{ language === 'fr' ? 'Blog & Actualités' : 'Blog & News' }}</a>
          <a href="#" @click.prevent="scrollToId('contact')" class="text-sm hover:text-emerald-400 transition-colors w-fit">{{ language === 'fr' ? 'Contact' : 'Contact' }}</a>
        </div>

        <!-- Column 4: Newsletter -->
        <div class="flex flex-col gap-4">
          <h4 class="text-white font-bold tracking-wider uppercase text-xs mb-2">
            {{ language === 'fr' ? 'Restez Informé' : 'Stay Updated' }}
          </h4>
          <p class="text-xs text-neutral-500 leading-relaxed mb-1">
            {{ language === 'fr' ? 'Recevez nos dernières annonces et mises à jour.' : 'Get our latest news and product updates.' }}
          </p>
          <form class="relative group" @submit.prevent>
            <Mail class="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 group-focus-within:text-emerald-500 transition-colors" />
            <input 
              type="email" 
              placeholder="Email..." 
              class="w-full bg-neutral-900 border border-neutral-800 text-white text-sm rounded-lg pl-9 pr-10 py-2.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all placeholder-neutral-600"
            />
            <button type="submit" class="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 bg-emerald-600 hover:bg-emerald-500 text-white rounded flex items-center justify-center transition-colors">
              <ArrowRight class="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>

      <!-- Bottom Section: Legal & Copyright -->
      <div class="pt-8 border-t border-neutral-900 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-neutral-600">
        <div class="flex gap-6 flex-wrap justify-center">
          <a href="#" class="hover:text-white transition-colors">{{ language === 'fr' ? 'Mentions légales' : 'Legal Notice' }}</a>
          <a href="#" class="hover:text-white transition-colors">{{ language === 'fr' ? 'Politique de confidentialité' : 'Privacy Policy' }}</a>
          <a href="#" class="hover:text-white transition-colors">{{ language === 'fr' ? 'Conditions d\'utilisation' : 'Terms of Service' }}</a>
        </div>
        <p>
          © 2026 {{ t.appName }} GeoLink Africa. {{ language === 'fr' ? 'Tous droits réservés.' : 'All rights reserved.' }}
        </p>
      </div>
    </div>
  </footer>
</template>
