<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Loader2, XCircle, ArrowLeft } from 'lucide-vue-next'
import PaymentSuccessModal from '~/components/PaymentSuccessModal.vue'
import confetti from 'canvas-confetti'

definePageMeta({
  layout: 'dashboard'
})

const store = useAppStore()
const route = useRoute()
const router = useRouter()
const api = useApi()

const status = ref<'loading' | 'success' | 'error'>('loading')
const errorMessage = ref('')
const showSuccessModal = ref(false)

onMounted(async () => {
  const transactionId = route.query.transactionId || route.query.transaction_id || route.query.tx_ref || route.query.txRef

  if (!transactionId) {
    status.value = 'error'
    errorMessage.value = "Aucun identifiant de transaction n'a été trouvé dans l'URL."
    return
  }

  try {
    // TEMPORAIRE (TEST) : Simule le webhook Campay car l'API Démo n'en envoie pas
    try {
      await api(`/payments/test/webhook/campay?email=${store.currentUser?.email}`, {
        method: 'POST'
      })
    } catch (e) {
      console.warn('Simulation du webhook ignorée', e)
    }

    const res: any = await api(`/payments/verify/${transactionId}`)
    
    if (res && res.success !== false) {
      status.value = 'success'
      await store.fetchMe() // Recharge le profil
      showSuccessModal.value = true
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } })
    } else {
      throw new Error(res.message || 'Le paiement n\'a pas pu être validé.')
    }
  } catch (error: any) {
    console.error('Erreur lors de la vérification du paiement:', error)
    status.value = 'error'
    errorMessage.value = error.data?.message || error.response?._data?.message || error.message || 'La vérification du paiement a échoué.'
  }
})

function finishPayment() {
  showSuccessModal.value = false
  navigateTo('/dashboard')
}

function returnToCheckout() {
  navigateTo('/dashboard/checkout')
}
</script>

<template>
  <div class="flex flex-col items-center justify-center min-h-[60vh] gap-6 animate-fade-in font-sans w-full max-w-2xl mx-auto text-center px-4">
    
    <div v-if="status === 'loading'" class="flex flex-col items-center gap-4">
      <div class="w-16 h-16 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mb-2 animate-pulse">
        <Loader2 class="w-8 h-8 text-emerald-600 dark:text-emerald-400 animate-spin" />
      </div>
      <h1 class="font-display font-bold text-2xl text-neutral-900 dark:text-white">Vérification du paiement</h1>
      <p class="text-neutral-500 dark:text-neutral-400 max-w-md">
        Veuillez patienter pendant que nous confirmons la transaction avec notre partenaire financier. Ne fermez pas cette page.
      </p>
    </div>
    
    <div v-else-if="status === 'error'" class="flex flex-col items-center gap-4">
      <div class="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center mb-2">
        <XCircle class="w-8 h-8 text-red-600 dark:text-red-400" />
      </div>
      <h1 class="font-display font-bold text-2xl text-neutral-900 dark:text-white">Échec de la vérification</h1>
      <p class="text-neutral-500 dark:text-neutral-400 max-w-md mb-4">
        {{ errorMessage }}
      </p>
      <button 
        @click="returnToCheckout"
        class="flex items-center gap-2 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-neutral-900 font-bold py-3 px-6 rounded-xl shadow-lg transition-all"
      >
        <ArrowLeft class="w-5 h-5" />
        Retourner à la caisse
      </button>
    </div>

    <!-- The modal shown on success -->
    <PaymentSuccessModal :show="showSuccessModal" @close="finishPayment" />
  </div>
</template>
