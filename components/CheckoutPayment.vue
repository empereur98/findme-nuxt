<script setup lang="ts">
import { ArrowLeft, ShieldCheck, CheckCircle, Smartphone, Building, Loader2 } from 'lucide-vue-next'
import { ref } from 'vue'
import PaymentSuccessModal from './PaymentSuccessModal.vue'
import confetti from 'canvas-confetti'

const store = useAppStore()
const props = defineProps<{
  language: 'fr' | 'en'
  theme: 'light' | 'dark'
}>()

const selectedMethod = ref<'orange' | 'mtn' | 'bank'>('orange')
const phoneNumber = ref('')
const formattedPhoneNumber = ref('')
const selectedCountryCode = ref('+221')
const isProcessing = ref(false)
const showSuccessModal = ref(false)

const handlePhoneInput = (event: Event) => {
  const target = event.target as HTMLInputElement;
  // Keep only digits
  let raw = target.value.replace(/\D/g, '');
  
  // Limit to 9 digits
  if (raw.length > 9) {
    raw = raw.slice(0, 9);
  }
  
  phoneNumber.value = raw;
  
  // Format with space every 3 digits
  let formatted = '';
  for (let i = 0; i < raw.length; i++) {
    if (i > 0 && i % 3 === 0) {
      formatted += ' ';
    }
    formatted += raw[i];
  }
  
  formattedPhoneNumber.value = formatted;
};

const methods = [
  { id: 'orange', name: 'Orange Money', icon: Smartphone, color: 'text-orange-500' },
  { id: 'mtn', name: 'MTN Mobile Money', icon: Smartphone, color: 'text-yellow-500' },
  { id: 'bank', name: 'Virement Bancaire', icon: Building, color: 'text-blue-500' }
]

const handlePayment = async () => {
  if (selectedMethod.value !== 'bank' && !phoneNumber.value) {
    store.addNotification('Erreur', 'Veuillez entrer votre numéro de téléphone.', 'warning')
    return
  }
  isProcessing.value = true
  
  try {
    const api = useApi()
    
    // Génération d'une référence de transaction unique
    const txRef = `TX-${Date.now()}-${Math.floor(Math.random() * 1000)}`
    
    // Payload selon la spécification backend
    const payload = {
      amount: 10, // TODO: REMETTRE A 2500 EN PRODUCTION
      currency: "XOF",
      email: store.currentUser.email || 'user@email.com',
      phoneNumber: selectedMethod.value !== 'bank' ? selectedCountryCode.value + phoneNumber.value : '',
      name: `${store.currentUser.firstName} ${store.currentUser.lastName}`,
      txRef: txRef,
      redirectUrl: `${window.location.origin}/dashboard/payment-callback`,
      paymentMethod: selectedMethod.value === 'bank' ? 'banktransfer' : 'mobilemoney'
    }
    
    const res: any = await api('/payments/initiate', {
      method: 'POST',
      body: payload
    })
    
    if (res && res.paymentLink) {
      window.location.href = res.paymentLink
    } else if (res && res.success) {
      // TEMPORAIRE (TEST) : Simule le webhook Campay car l'API Démo n'en envoie pas (et pas de redirection)
      try {
        await api(`/payments/test/webhook/campay?email=${store.currentUser?.email}`, { method: 'POST' })
      } catch (e) {
        console.error('Erreur lors de l\'appel du webhook (probablement CORS):', e)
      }

      // Fallback in case it's auto-validated or no payment link provided
      await store.fetchMe()
      
      showSuccessModal.value = true
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } })
      isProcessing.value = false
    } else {
      throw new Error("Aucun lien de paiement n'a été retourné.")
    }
    
  } catch (error: any) {
    console.error('Erreur lors du paiement:', error)
    const errorMsg = error.data?.message || error.response?._data?.message || 'Le paiement a échoué. Veuillez réessayer.'
    store.addNotification('Erreur', errorMsg, 'error')
    isProcessing.value = false
  }
}

const finishPayment = () => {
  showSuccessModal.value = false
  navigateTo('/dashboard')
}
</script>

<template>
  <div class="flex flex-col gap-6 animate-fade-in text-left font-sans w-full max-w-5xl mx-auto">
    <!-- Top Bar -->
    <div class="flex justify-between items-center pb-4 border-b border-neutral-200 dark:border-neutral-800">
      <button 
        @click="navigateTo('/dashboard/upgrade')" 
        class="flex items-center gap-2 text-sm font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft class="w-4 h-4" />
        Retour
      </button>
      <div class="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-100 dark:bg-neutral-800/50 rounded-full text-xs font-medium text-emerald-600 dark:text-emerald-400">
        <ShieldCheck class="w-3.5 h-3.5" />
        Paiement 100% Sécurisé
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
      
      <!-- Left Column: Summary -->
      <div>
        <h1 class="font-display font-bold text-2xl text-neutral-900 dark:text-white mb-6">Résumé de la commande</h1>
        <div :class="['rounded-2xl border p-6 flex flex-col gap-6 h-[calc(100%-3rem)]', theme === 'dark' ? 'bg-neutral-900/80 border-neutral-800' : 'bg-[#fcfafa] border-neutral-200 shadow-sm']">
          <div class="flex justify-between items-center pb-6 border-b border-neutral-200 dark:border-neutral-800">
            <div>
              <h2 class="font-display font-extrabold text-xl text-[#004c46] dark:text-emerald-400 mb-1">Plan Pro</h2>
              <p class="text-sm text-neutral-500">Abonnement mensuel</p>
            </div>
            <div class="text-right">
              <span class="font-display font-extrabold text-2xl text-neutral-900 dark:text-white">2500</span>
              <span class="font-display font-bold text-neutral-900 dark:text-white ml-1">FCFA</span>
            </div>
          </div>
          
          <ul class="space-y-4">
            <li class="flex items-start gap-3 text-sm text-neutral-700 dark:text-neutral-300">
              <CheckCircle class="w-4 h-4 text-[#004c46] dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>Certificat opposable illimité</span>
            </li>
            <li class="flex items-start gap-3 text-sm text-neutral-700 dark:text-neutral-300">
              <CheckCircle class="w-4 h-4 text-[#004c46] dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>QR Code Physique personnalisé</span>
            </li>
            <li class="flex items-start gap-3 text-sm text-neutral-700 dark:text-neutral-300">
              <CheckCircle class="w-4 h-4 text-[#004c46] dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>Création d'adresses illimitée</span>
            </li>
            <li class="flex items-start gap-3 text-sm text-neutral-700 dark:text-neutral-300">
              <CheckCircle class="w-4 h-4 text-[#004c46] dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>Badge "Adresse Vérifiée"</span>
            </li>
          </ul>

          <div class="mt-auto pt-6 border-t border-neutral-200 dark:border-neutral-800 flex justify-between items-center">
            <span class="font-bold text-neutral-900 dark:text-white">Total à payer</span>
            <span class="font-display font-extrabold text-2xl text-[#004c46] dark:text-emerald-400">2500 FCFA</span>
          </div>
        </div>
      </div>

      <!-- Right Column: Payment Options -->
      <div>
        <h1 class="font-display font-bold text-2xl text-neutral-900 dark:text-white mb-6">Moyen de paiement</h1>
        <div class="flex flex-col gap-4">
          
          <!-- Payment method selectors -->
          <div 
            v-for="method in methods" 
            :key="method.id"
            @click="selectedMethod = method.id as any"
            :class="[
              'rounded-xl border p-4 flex items-center gap-4 cursor-pointer transition-all',
              selectedMethod === method.id 
                ? 'border-[#004c46] dark:border-emerald-500 bg-[#004c46]/5 dark:bg-emerald-900/20 shadow-sm' 
                : (theme === 'dark' ? 'bg-neutral-900 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-800' : 'bg-white border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50')
            ]"
          >
            <div :class="['w-5 h-5 rounded-full border flex items-center justify-center shrink-0', selectedMethod === method.id ? 'border-[#004c46] dark:border-emerald-500' : 'border-neutral-300 dark:border-neutral-700']">
              <div v-if="selectedMethod === method.id" class="w-2.5 h-2.5 rounded-full bg-[#004c46] dark:bg-emerald-500"></div>
            </div>
            <component :is="method.icon" :class="['w-6 h-6 shrink-0', method.color]" />
            <span class="font-bold text-neutral-900 dark:text-white">{{ method.name }}</span>
          </div>

          <!-- Mobile Money Form -->
          <div v-if="selectedMethod !== 'bank'" class="mt-4 animate-fade-in p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm">
            <label class="block text-sm font-bold text-neutral-700 dark:text-neutral-300 mb-3">
              Numéro de téléphone
            </label>
            <div class="relative flex items-center border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#004c46]/50 dark:focus-within:ring-emerald-500/50 transition-shadow bg-neutral-50 dark:bg-neutral-950">
              <select 
                v-model="selectedCountryCode"
                class="bg-transparent text-neutral-600 dark:text-neutral-400 font-bold py-3 pl-3 pr-1 border-r border-neutral-200 dark:border-neutral-800 focus:outline-none cursor-pointer"
              >
                <option value="+221">🇸🇳 +221</option>
                <option value="+225">🇨🇮 +225</option>
                <option value="+237">🇨🇲 +237</option>
                <option value="+223">🇲🇱 +223</option>
                <option value="+224">🇬🇳 +224</option>
                <option value="+228">🇹🇬 +228</option>
                <option value="+241">🇬🇦 +241</option>
              </select>
              <input 
                v-model="formattedPhoneNumber"
                @input="handlePhoneInput"
                type="tel"
                placeholder="000 000 000"
                class="w-full bg-transparent py-3 px-4 focus:outline-none text-sm font-medium text-neutral-900 dark:text-white"
              />
            </div>
            <p class="text-xs text-neutral-500 mt-3 flex items-start gap-1.5">
              <ShieldCheck class="w-4 h-4 shrink-0 text-emerald-500" />
              Une notification de paiement vous sera envoyée sur ce numéro pour valider la transaction.
            </p>
          </div>

          <!-- Bank Transfer Form -->
          <div v-else class="mt-4 animate-fade-in p-5 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-900/50">
            <div class="flex items-start gap-3">
              <Building class="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <p class="text-sm text-blue-800 dark:text-blue-300 leading-relaxed font-medium">
                Vous recevrez nos coordonnées bancaires (IBAN/RIB) par email juste après votre confirmation. L'activation de votre compte Pro sera effective à la réception des fonds (1 à 3 jours ouvrables).
              </p>
            </div>
          </div>

          <!-- Pay Button -->
          <button 
            @click="handlePayment"
            :disabled="isProcessing"
            class="w-full mt-4 bg-[#004c46] hover:bg-[#003a35] dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white font-bold py-4 px-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <Loader2 v-if="isProcessing" class="w-5 h-5 animate-spin" />
            <ShieldCheck v-else class="w-5 h-5" />
            <span>{{ selectedMethod === 'bank' ? 'Confirmer la commande' : 'Payer 2500 FCFA' }}</span>
          </button>
          
        </div>
      </div>
    </div>

    <!-- Success Modal -->
    <PaymentSuccessModal :show="showSuccessModal" @close="finishPayment" />
  </div>
</template>
